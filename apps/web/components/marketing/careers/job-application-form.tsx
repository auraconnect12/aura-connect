"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	FileUploadIcon,
	File01Icon,
	Cancel01Icon,
	CheckmarkCircle02Icon,
	ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { Label } from "@workspace/ui/components/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import type { JobDepartment, JobHub } from "@/lib/cms/types";

interface JobApplicationFormProps {
	jobSlug: string;
	jobTitle: string;
	screeningQuestions?: string[];
	defaultShift?: string;
	showDepartmentHubSelect?: boolean;
	departments?: JobDepartment[];
	hubs?: JobHub[];
	heading?: string;
	subheading?: string;
}

const EXPERIENCE_BANDS = ["0–1 Years", "1–3 Years", "3–5 Years", "5+ Years"];
const SHIFT_OPTIONS = [
	"Day Shift",
	"Rotational Shift",
	"24/7 Follow-the-Sun",
	"Flexible",
];

function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function JobApplicationForm({
	jobSlug,
	jobTitle,
	screeningQuestions = [],
	defaultShift = "Flexible",
	showDepartmentHubSelect = false,
	departments = [],
	hubs = [],
	heading = "Apply for this position",
	subheading = "Takes under 2 minutes. Every application is reviewed directly by our hiring leads.",
}: JobApplicationFormProps) {
	const fileInputRef = React.useRef<HTMLInputElement | null>(null);

	const [fullName, setFullName] = React.useState("");
	const [email, setEmail] = React.useState("");
	const [phone, setPhone] = React.useState("");
	const [currentCity, setCurrentCity] = React.useState("");
	const [yearsExperience, setYearsExperience] = React.useState("1–3 Years");
	const [shiftPreference, setShiftPreference] = React.useState(defaultShift);
	const [linkedinUrl, setLinkedinUrl] = React.useState("");
	const [preferredDepartment, setPreferredDepartment] = React.useState(
		departments[0] ?? "Customer Experience"
	);
	const [preferredHub, setPreferredHub] = React.useState(hubs[0] ?? "Remote");
	const [notes, setNotes] = React.useState("");
	const [answers, setAnswers] = React.useState<string[]>(() =>
		screeningQuestions.map(() => "")
	);

	const [resumeFile, setResumeFile] = React.useState<File | null>(null);
	const [isDragging, setIsDragging] = React.useState(false);
	const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = React.useState(false);
	const [receipt, setReceipt] = React.useState<{
		referenceCode: string;
		jobTitle: string;
		resumeFileName: string;
	} | null>(null);

	const validateAndAttachFile = (file: File | undefined) => {
		if (!file) return;
		const lower = file.name.toLowerCase();
		if (!lower.endsWith(".pdf") && !lower.endsWith(".doc") && !lower.endsWith(".docx")) {
			setErrorMessage("Unsupported resume format. Please upload a PDF, DOC, or DOCX file.");
			return;
		}
		if (file.size > 5 * 1024 * 1024) {
			setErrorMessage("Resume file size must be 5 MB or smaller.");
			return;
		}
		setErrorMessage(null);
		setResumeFile(file);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setErrorMessage(null);

		if (!fullName.trim()) {
			setErrorMessage("Please enter your full name.");
			return;
		}
		if (!email.trim() || !email.includes("@")) {
			setErrorMessage("Please enter a valid email address.");
			return;
		}
		if (!phone.trim()) {
			setErrorMessage("Please enter your phone or WhatsApp number.");
			return;
		}
		if (!currentCity.trim()) {
			setErrorMessage("Please enter your current city and country.");
			return;
		}
		if (!resumeFile) {
			setErrorMessage("Please attach your resume or CV (.pdf, .doc, or .docx).");
			return;
		}

		setIsSubmitting(true);
		try {
			const payload = new FormData();
			payload.set("jobSlug", jobSlug);
			payload.set("fullName", fullName.trim());
			payload.set("email", email.trim());
			payload.set("phone", phone.trim());
			payload.set("currentCity", currentCity.trim());
			payload.set("yearsExperience", yearsExperience);
			payload.set("shiftPreference", shiftPreference);
			payload.set("linkedinUrl", linkedinUrl.trim());
			payload.set("notes", notes.trim());
			if (showDepartmentHubSelect) {
				payload.set("preferredDepartment", preferredDepartment);
				payload.set("preferredHub", preferredHub);
			}
			const screeningPayload = screeningQuestions.map((question, idx) => ({
				question,
				answer: (answers[idx] ?? "").trim(),
			}));
			payload.set("screeningAnswers", JSON.stringify(screeningPayload));
			payload.set("resume", resumeFile);

			const res = await fetch("/api/applications", {
				method: "POST",
				body: payload,
			});
			const data = (await res.json()) as {
				ok?: boolean;
				referenceCode?: string;
				jobTitle?: string;
				resumeFileName?: string;
				error?: string;
			};

			if (!res.ok || !data.referenceCode) {
				setErrorMessage(
					data.error ?? "Unable to submit your application. Please check your details."
				);
				return;
			}

			setReceipt({
				referenceCode: data.referenceCode,
				jobTitle: data.jobTitle ?? jobTitle,
				resumeFileName: data.resumeFileName ?? resumeFile.name,
			});
		} catch {
			setErrorMessage("Network error while submitting application. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleReset = () => {
		setReceipt(null);
		setNotes("");
		setResumeFile(null);
		setAnswers(screeningQuestions.map(() => ""));
		setErrorMessage(null);
	};

	if (receipt) {
		return (
			<div className="rounded-xl border border-border/75 bg-card p-6 sm:p-8 space-y-6">
				<div className="flex items-start gap-4">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
						<HugeiconsIcon
							icon={CheckmarkCircle02Icon}
							strokeWidth={2}
							className="size-6"
						/>
					</div>
					<div>
						<span className="font-mono text-xs uppercase tracking-wider text-forest-surface font-bold block mb-1">
							Application Logged • Ref {receipt.referenceCode}
						</span>
						<h3 className="text-lg sm:text-xl font-medium font-heading text-foreground tracking-normal">
							Thank you, {fullName}.
						</h3>
						<p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
							Your application for <span className="font-semibold text-foreground">{receipt.jobTitle}</span> has been queued for our People Excellence team. Updates will arrive at{" "}
							<span className="font-medium text-foreground">{email}</span>.
						</p>
					</div>
				</div>

				<div className="rounded-lg border border-border/70 bg-muted/30 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
					<div>
						<span className="font-mono uppercase text-muted-foreground block mb-1">
							Candidate
						</span>
						<span className="font-semibold text-foreground">{fullName}</span>
					</div>
					<div>
						<span className="font-mono uppercase text-muted-foreground block mb-1">
							Attached CV
						</span>
						<span className="font-semibold text-foreground truncate block">
							{receipt.resumeFileName}
						</span>
					</div>
					<div>
						<span className="font-mono uppercase text-muted-foreground block mb-1">
							Location
						</span>
						<span className="font-semibold text-foreground">{currentCity}</span>
					</div>
					<div>
						<span className="font-mono uppercase text-muted-foreground block mb-1">
							Next Step
						</span>
						<span className="font-semibold text-foreground">
							Screening review within 48h
						</span>
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-3 pt-1">
					<button
						type="button"
						onClick={handleReset}
						className="inline-flex items-center justify-center rounded-lg border border-border px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
					>
						Submit another application
					</button>
					<Link
						href="/careers#open-positions"
						className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
					>
						<span>Browse open roles</span>
						<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
					</Link>
				</div>
			</div>
		);
	}

	return (
		<div className="rounded-xl border border-border/75 bg-card p-6 sm:p-8">
			<div className="border-b border-border/60 pb-5 mb-6">
				<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-forest-surface block mb-1.5">
					Live Application
				</span>
				<h2 className="text-lg sm:text-xl font-medium font-heading text-foreground tracking-normal">
					{heading}
				</h2>
				<p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
					{subheading}
				</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4" noValidate>
				{errorMessage && (
					<div
						role="alert"
						className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs sm:text-sm font-medium text-destructive"
					>
						{errorMessage}
					</div>
				)}

				<div className="space-y-1.5">
					<Label htmlFor={`apply-name-${jobSlug}`}>
						Full Name <span className="text-destructive">*</span>
					</Label>
					<Input
						id={`apply-name-${jobSlug}`}
						type="text"
						placeholder="Hina Siddiqui"
						value={fullName}
						onChange={(e) => setFullName(e.target.value)}
						className="h-10 px-3.5 border-border/80 bg-background"
						required
					/>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div className="space-y-1.5">
						<Label htmlFor={`apply-email-${jobSlug}`}>
							Email Address <span className="text-destructive">*</span>
						</Label>
						<Input
							id={`apply-email-${jobSlug}`}
							type="email"
							placeholder="hina@example.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="h-10 px-3.5 border-border/80 bg-background"
							required
						/>
					</div>

					<div className="space-y-1.5">
						<Label htmlFor={`apply-phone-${jobSlug}`}>
							Phone / WhatsApp <span className="text-destructive">*</span>
						</Label>
						<Input
							id={`apply-phone-${jobSlug}`}
							type="tel"
							placeholder="+44 7700 900123"
							value={phone}
							onChange={(e) => setPhone(e.target.value)}
							className="h-10 px-3.5 border-border/80 bg-background"
							required
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div className="space-y-1.5">
						<Label htmlFor={`apply-city-${jobSlug}`}>
							Current City &amp; Country <span className="text-destructive">*</span>
						</Label>
						<Input
							id={`apply-city-${jobSlug}`}
							type="text"
							placeholder="London, UK"
							value={currentCity}
							onChange={(e) => setCurrentCity(e.target.value)}
							className="h-10 px-3.5 border-border/80 bg-background"
							required
						/>
					</div>

					<div className="space-y-1.5">
						<Label htmlFor={`apply-exp-${jobSlug}`}>Relevant Experience</Label>
						<Select
							value={yearsExperience}
							onValueChange={(value) => {
								if (value !== null) setYearsExperience(value);
							}}
						>
							<SelectTrigger
								id={`apply-exp-${jobSlug}`}
								className="h-10 w-full border-border/80 bg-background px-3 text-sm"
							>
								<SelectValue>{yearsExperience}</SelectValue>
							</SelectTrigger>
							<SelectContent alignItemWithTrigger={false}>
								{EXPERIENCE_BANDS.map((band) => (
									<SelectItem key={band} value={band}>
										{band}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</div>

				{showDepartmentHubSelect && (
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<div className="space-y-1.5">
							<Label htmlFor={`apply-dept-${jobSlug}`}>Preferred Department</Label>
							<Select
								value={preferredDepartment}
								onValueChange={(value) => {
									if (value !== null) setPreferredDepartment(value as JobDepartment);
								}}
							>
								<SelectTrigger
									id={`apply-dept-${jobSlug}`}
									className="h-10 w-full border-border/80 bg-background px-3 text-sm"
								>
									<SelectValue>{preferredDepartment}</SelectValue>
								</SelectTrigger>
								<SelectContent alignItemWithTrigger={false}>
									{departments.map((dept) => (
										<SelectItem key={dept} value={dept}>
											{dept}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor={`apply-hub-${jobSlug}`}>Preferred Region / Shift</Label>
							<Select
								value={preferredHub}
								onValueChange={(value) => {
									if (value !== null) setPreferredHub(value as JobHub);
								}}
							>
								<SelectTrigger
									id={`apply-hub-${jobSlug}`}
									className="h-10 w-full border-border/80 bg-background px-3 text-sm"
								>
									<SelectValue>{preferredHub}</SelectValue>
								</SelectTrigger>
								<SelectContent alignItemWithTrigger={false}>
									{hubs.map((hub) => (
										<SelectItem key={hub} value={hub}>
											{hub}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
				)}

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div className="space-y-1.5">
						<Label htmlFor={`apply-shift-${jobSlug}`}>Shift Availability</Label>
						<Select
							value={shiftPreference}
							onValueChange={(value) => {
								if (value !== null) setShiftPreference(value);
							}}
						>
							<SelectTrigger
								id={`apply-shift-${jobSlug}`}
								className="h-10 w-full border-border/80 bg-background px-3 text-sm"
							>
								<SelectValue>{shiftPreference}</SelectValue>
							</SelectTrigger>
							<SelectContent alignItemWithTrigger={false}>
								{SHIFT_OPTIONS.map((opt) => (
									<SelectItem key={opt} value={opt}>
										{opt}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className="space-y-1.5">
						<Label htmlFor={`apply-linkedin-${jobSlug}`}>LinkedIn / Portfolio</Label>
						<Input
							id={`apply-linkedin-${jobSlug}`}
							type="url"
							placeholder="https://linkedin.com/in/..."
							value={linkedinUrl}
							onChange={(e) => setLinkedinUrl(e.target.value)}
							className="h-10 px-3.5 border-border/80 bg-background"
						/>
					</div>
				</div>

				{/* ── Resume / CV File Upload Dropzone ── */}
				<div className="space-y-1.5">
					<Label htmlFor={`apply-resume-${jobSlug}`}>
						Resume / CV (PDF, DOC, DOCX · Max 5 MB) <span className="text-destructive">*</span>
					</Label>
					<input
						ref={fileInputRef}
						id={`apply-resume-${jobSlug}`}
						type="file"
						accept=".pdf,.doc,.docx"
						className="sr-only"
						onChange={(e) => validateAndAttachFile(e.target.files?.[0])}
					/>

					{resumeFile ? (
						<div className="flex items-center justify-between gap-3 rounded-lg border border-forest-surface/40 bg-muted/40 px-3.5 py-2.5">
							<div className="flex items-center gap-2.5 min-w-0">
								<HugeiconsIcon
									icon={File01Icon}
									strokeWidth={2}
									className="size-4.5 text-forest-surface shrink-0"
								/>
								<div className="min-w-0">
									<span className="block text-xs font-semibold text-foreground truncate">
										{resumeFile.name}
									</span>
									<span className="block font-mono text-[10px] text-muted-foreground">
										{formatBytes(resumeFile.size)}
									</span>
								</div>
							</div>
							<button
								type="button"
								onClick={() => {
									setResumeFile(null);
									if (fileInputRef.current) fileInputRef.current.value = "";
								}}
								aria-label="Remove attached resume"
								className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
							>
								<HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-4" />
							</button>
						</div>
					) : (
						<div
							role="button"
							tabIndex={0}
							onClick={() => fileInputRef.current?.click()}
							onKeyDown={(e) => {
								if (e.key === "Enter" || e.key === " ") {
									e.preventDefault();
									fileInputRef.current?.click();
								}
							}}
							onDragOver={(e) => {
								e.preventDefault();
								setIsDragging(true);
							}}
							onDragLeave={() => setIsDragging(false)}
							onDrop={(e) => {
								e.preventDefault();
								setIsDragging(false);
								validateAndAttachFile(e.dataTransfer.files?.[0]);
							}}
							className={cn(
								"flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors cursor-pointer",
								isDragging
									? "border-forest-surface bg-muted/60"
									: "border-border hover:border-foreground/40 hover:bg-muted/30"
							)}
						>
							<HugeiconsIcon
								icon={FileUploadIcon}
								strokeWidth={1.8}
								className="size-5 text-forest-surface mb-1.5"
							/>
							<span className="text-xs font-semibold text-foreground">
								Click to upload CV or drag &amp; drop
							</span>
							<span className="font-mono text-[10px] text-muted-foreground mt-0.5">
								PDF, DOC, or DOCX up to 5 MB
							</span>
						</div>
					)}
				</div>

				{/* ── Role-Specific Screening Questions ── */}
				{screeningQuestions.map((question, idx) => (
					<div key={question} className="space-y-1.5">
						<Label htmlFor={`apply-q-${jobSlug}-${idx}`}>{question}</Label>
						<Textarea
							id={`apply-q-${jobSlug}-${idx}`}
							rows={2}
							placeholder="Your brief response..."
							value={answers[idx] ?? ""}
							onChange={(e) => {
								const next = [...answers];
								next[idx] = e.target.value;
								setAnswers(next);
							}}
							className="min-h-[68px] px-3.5 py-2 border-border/80 bg-background text-sm"
						/>
					</div>
				))}

				<div className="space-y-1.5">
					<Label htmlFor={`apply-notes-${jobSlug}`}>Additional Notes (Optional)</Label>
					<Textarea
						id={`apply-notes-${jobSlug}`}
						rows={2}
						placeholder="Language certifications, notice period, or relevant tools..."
						value={notes}
						onChange={(e) => setNotes(e.target.value)}
						className="min-h-[68px] px-3.5 py-2 border-border/80 bg-background text-sm"
					/>
				</div>

				<div className="pt-2">
					<button
						type="submit"
						disabled={isSubmitting}
						className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:translate-y-px disabled:opacity-60 cursor-pointer"
					>
						<span>{isSubmitting ? "Submitting Application..." : "Submit Application"}</span>
						<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
					</button>
					<p className="font-mono text-[10px] text-muted-foreground text-center mt-2.5">
						Aura never charges recruitment fees or asks for banking details at application stage.
					</p>
				</div>
			</form>
		</div>
	);
}

export default JobApplicationForm;
