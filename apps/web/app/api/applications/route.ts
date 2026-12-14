import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getDb, jobApplications } from "@workspace/db";
import { getCachedJobBySlug } from "@/lib/cms/server";
import { uploadResumeToCloudinaryIfConfigured } from "@/lib/cloudinary";
import { sendCareerApplicationEmails } from "@/lib/email/resend";
import type { JobApplicationRecord } from "@/lib/cms/types";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB limit
const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx"]);

function validateResume(file: File | null): string | null {
	if (!file || file.size === 0) {
		return "Please attach your resume or CV (.pdf, .doc, or .docx).";
	}
	if (file.size > MAX_FILE_BYTES) {
		return "Resume file size must be 5 MB or smaller.";
	}
	const ext = path.extname(file.name).toLowerCase();
	if (!ALLOWED_EXTENSIONS.has(ext)) {
		return "Unsupported file format. Please upload a PDF, DOC, or DOCX resume.";
	}
	return null;
}

/**
 * Persists submitted applications in local dev storage when writable.
 * Gracefully no-ops in read-only serverless environments until Phase 4
 * wires Neon Postgres + Cloudinary raw asset storage.
 */
async function persistLocallyIfWritable(record: JobApplicationRecord): Promise<"local-dev" | "memory"> {
	try {
		const dataDir = path.join(process.cwd(), "data");
		const storePath = path.join(dataDir, "applications-pending.json");
		await fs.mkdir(dataDir, { recursive: true });
		let existing: JobApplicationRecord[] = [];
		try {
			const raw = await fs.readFile(storePath, "utf8");
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed)) existing = parsed;
		} catch {
			// File not initialized yet
		}
		existing.unshift(record);
		await fs.writeFile(storePath, JSON.stringify(existing, null, 2), "utf8");
		return "local-dev";
	} catch {
		return "memory";
	}
}

export async function POST(request: Request) {
	try {
		const formData = await request.formData();

		const jobSlug = String(formData.get("jobSlug") ?? "").trim();
		const fullName = String(formData.get("fullName") ?? "").trim();
		const email = String(formData.get("email") ?? "").trim();
		const phone = String(formData.get("phone") ?? "").trim();
		const currentCity = String(formData.get("currentCity") ?? "").trim();
		const yearsExperience = String(formData.get("yearsExperience") ?? "").trim() || "Not specified";
		const shiftPreference = String(formData.get("shiftPreference") ?? "").trim() || "Flexible";
		const linkedinUrl = String(formData.get("linkedinUrl") ?? "").trim();
		const notes = String(formData.get("notes") ?? "").trim();
		const preferredDepartment = String(formData.get("preferredDepartment") ?? "").trim();
		const preferredHub = String(formData.get("preferredHub") ?? "").trim();
		const screeningRaw = String(formData.get("screeningAnswers") ?? "[]");

		if (!fullName) {
			return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
		}
		if (!email || !email.includes("@")) {
			return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
		}
		if (!phone) {
			return NextResponse.json({ error: "Please provide a contact phone number." }, { status: 400 });
		}
		if (!currentCity) {
			return NextResponse.json({ error: "Please enter your current city and country." }, { status: 400 });
		}

		const isTalentNetwork = jobSlug === "general-talent-network";
		const matchedJob = isTalentNetwork ? null : await getCachedJobBySlug(jobSlug);

		if (!isTalentNetwork && !matchedJob) {
			return NextResponse.json(
				{ error: "Selected position is no longer active." },
				{ status: 404 }
			);
		}

		const resumeEntry = formData.get("resume");
		const resumeFile = resumeEntry instanceof File ? resumeEntry : null;
		const fileError = validateResume(resumeFile);
		if (fileError) {
			return NextResponse.json({ error: fileError }, { status: 400 });
		}

		let screeningAnswers: { question: string; answer: string }[] = [];
		try {
			const parsed = JSON.parse(screeningRaw);
			if (Array.isArray(parsed)) {
				screeningAnswers = parsed.filter(
					(item) =>
						item &&
						typeof item.question === "string" &&
						typeof item.answer === "string"
				);
			}
		} catch {
			// Ignore malformed optional screening JSON
		}

		const refSuffix = randomInt(1000, 9999);
		const referenceCode = `AURA-APP-${refSuffix}`;
		const submittedAt = new Date().toISOString();

		const cloudinaryUrl = await uploadResumeToCloudinaryIfConfigured(resumeFile!);
		const resumeUrl =
			cloudinaryUrl ??
			`pending-cloudinary://${referenceCode}/${encodeURIComponent(resumeFile!.name)}`;

		const record: JobApplicationRecord = {
			id: crypto.randomUUID(),
			referenceCode,
			jobSlug: matchedJob ? matchedJob.slug : "general-talent-network",
			jobTitle: matchedJob ? matchedJob.title : "General Talent Network",
			department: matchedJob ? matchedJob.department : preferredDepartment || "General",
			hub: matchedJob ? matchedJob.hub : preferredHub || "Flexible",
			fullName,
			email,
			phone,
			currentCity,
			yearsExperience,
			shiftPreference,
			linkedinUrl: linkedinUrl || undefined,
			resumeFileName: resumeFile!.name,
			resumeMimeType: resumeFile!.type || "application/octet-stream",
			resumeSizeBytes: resumeFile!.size,
			resumeUrl,
			screeningAnswers,
			notes: notes || undefined,
			status: "New",
			submittedAt,
		};

		let storageMode: "neon-postgres" | "local-dev" | "memory" = "memory";
		const db = getDb();
		if (db) {
			await db.insert(jobApplications).values({
				id: record.id,
				referenceCode: record.referenceCode,
				jobSlug: record.jobSlug,
				jobTitle: record.jobTitle,
				department: record.department,
				hub: record.hub,
				fullName: record.fullName,
				email: record.email,
				phone: record.phone,
				currentCity: record.currentCity,
				yearsExperience: record.yearsExperience,
				shiftPreference: record.shiftPreference,
				linkedinUrl: record.linkedinUrl || "",
				resumeFileName: record.resumeFileName,
				resumeMimeType: record.resumeMimeType,
				resumeSizeBytes: record.resumeSizeBytes,
				resumeUrl: record.resumeUrl,
				screeningAnswers: record.screeningAnswers,
				notes: record.notes || "",
				status: record.status,
			});
			storageMode = "neon-postgres";
		} else {
			storageMode = await persistLocallyIfWritable(record);
		}

		const emailResult = await sendCareerApplicationEmails({
			referenceCode: record.referenceCode,
			jobTitle: record.jobTitle,
			department: record.department,
			hub: record.hub,
			fullName: record.fullName,
			email: record.email,
			phone: record.phone,
			currentCity: record.currentCity,
			yearsExperience: record.yearsExperience,
			shiftPreference: record.shiftPreference,
			resumeFileName: record.resumeFileName,
			resumeUrl: record.resumeUrl,
		});

		return NextResponse.json(
			{
				ok: true,
				referenceCode: record.referenceCode,
				jobTitle: record.jobTitle,
				hub: record.hub,
				resumeFileName: record.resumeFileName,
				submittedAt: record.submittedAt,
				storageMode,
				emailResult,
			},
			{ status: 201 }
		);
	} catch {
		return NextResponse.json(
			{ error: "Unable to process your application right now. Please try again." },
			{ status: 500 }
		);
	}
}
