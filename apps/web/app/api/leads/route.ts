import { NextResponse } from "next/server";
import { randomInt, randomUUID } from "node:crypto";
import { getDb, contactLeads } from "@workspace/db";
import { getCachedSection } from "@/lib/cms/server";
import { sendContactInquiryEmails } from "@/lib/email/resend";

interface ContactFormEmailConfig {
  thankYouEmailSubject?: string;
  thankYouTitle?: string;
  thankYouMessage?: string;
  notifyRecipientOverride?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const fullName = String(body.fullName ?? "").trim();
    const workEmail = String(body.workEmail ?? "").trim();
    const company = String(body.company ?? "").trim();
    const intent = String(body.intent ?? "proposal").trim();

    if (!fullName) {
      return NextResponse.json({ error: "Please provide your name." }, { status: 400 });
    }
    if (!workEmail || !workEmail.includes("@")) {
      return NextResponse.json({ error: "Please provide a valid work email." }, { status: 400 });
    }

    const referenceCode = `AURA-LEAD-${randomInt(1000, 9999)}`;
    const id = `lead_${randomUUID().slice(0, 12)}`;
    const roleTitle = String(body.roleTitle ?? "").trim();
    const serviceInterest = String(body.serviceInterest ?? "").trim();
    const estimatedSeats = String(body.estimatedSeats ?? "").trim();
    const coverageWindow = String(body.coverageWindow ?? "").trim();
    const message = String(body.message ?? "").trim();

    const db = getDb();
    let persistence: "neon" | "memory" = "memory";

    if (db) {
      await db.insert(contactLeads).values({
        id,
        referenceCode,
        intent,
        fullName,
        workEmail,
        company: company || "Not specified",
        roleTitle,
        serviceInterest,
        engagementModel: String(body.engagementModel ?? "").trim(),
        estimatedSeats,
        coverageWindow,
        timeline: String(body.timeline ?? "").trim(),
        message,
        sourcePage: String(body.sourcePage ?? "/contact").trim(),
        status: "New",
      });
      persistence = "neon";
    }

    let formConfig: ContactFormEmailConfig = {};
    try {
      formConfig = await getCachedSection<ContactFormEmailConfig>("contact.form");
    } catch {
      // Optional config read failure should never block lead acceptance
    }

    const emailResult = await sendContactInquiryEmails({
      referenceCode,
      intent,
      fullName,
      workEmail,
      company: company || "Not specified",
      roleTitle,
      serviceInterest,
      estimatedSeats,
      coverageWindow,
      message,
      thankYouSubject: formConfig.thankYouEmailSubject,
      thankYouTitle: formConfig.thankYouTitle,
      thankYouMessage: formConfig.thankYouMessage,
      notifyEmailOverride: formConfig.notifyRecipientOverride,
    });

    return NextResponse.json(
      { ok: true, id, referenceCode, persistence, emailResult },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to record your inquiry right now." },
      { status: 500 }
    );
  }
}
