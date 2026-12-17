import { Resend } from "resend";
import { loadMonorepoEnv } from "@workspace/db";

export interface EmailDispatchResult {
  configured: boolean;
  adminSent: boolean;
  userThankYouSent: boolean;
  error?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getResendConfig() {
  loadMonorepoEnv();
  const apiKey = process.env.RESEND_API_KEY?.trim() || "";
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Aura Operations <onboarding@resend.dev>";
  const toEmail = process.env.RESEND_TO_EMAIL?.trim() || "";
  return { apiKey, fromEmail, toEmail };
}

/**
 * Clean, plain editorial email layout (no heavy background boxes or card bloat).
 * Logo slot stays crisp text-first so an image logo can drop in later cleanly.
 */
function renderPlainEmailHtml({
  kicker,
  heading,
  greeting,
  intro,
  rows,
  closing,
  footerNote,
}: {
  kicker: string;
  heading: string;
  greeting: string;
  intro: string;
  rows: { label: string; value: string; href?: string }[];
  closing: string;
  footerNote: string;
}): string {
  const rowsHtml = rows
    .filter((r) => r.value.trim().length > 0)
    .map(
      (r) => `
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; width: 170px; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; vertical-align: top;">
          ${escapeHtml(r.label)}
        </td>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; font-size: 14px; color: #0f1523; line-height: 1.5; vertical-align: top;">
          ${
            r.href
              ? `<a href="${escapeHtml(r.href)}" style="color: #17acba; text-decoration: underline;">${escapeHtml(r.value)}</a>`
              : escapeHtml(r.value).replace(/\n/g, "<br />")
          }
        </td>
      </tr>`
    )
    .join("");

  const publicSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";
  const hasPublicHttpsLogo = publicSiteUrl.startsWith("https://");
  const brandHeaderHtml = hasPublicHttpsLogo
    ? `<img src="${escapeHtml(publicSiteUrl.replace(/\/$/, ""))}/logo/logo-primary.svg" alt="Aura Connect" height="30" style="height: 30px; width: auto; display: inline-block; vertical-align: middle; margin-right: 12px;" />`
    : `<span style="font-size: 20px; font-weight: 800; letter-spacing: 0.08em; color: #0f1523; text-transform: uppercase;">AURA</span>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; color: #0f1523; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <div style="height: 3px; background-color: #17acba; width: 100%;"></div>
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; padding: 36px 24px 44px;">
    <tr>
      <td>
        <div style="padding-bottom: 22px; border-bottom: 1px solid #e5e7eb; margin-bottom: 28px;">
          ${brandHeaderHtml}
          <span style="margin-left: ${hasPublicHttpsLogo ? "0" : "10px"}; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; color: #17acba; text-transform: uppercase; vertical-align: middle;">${escapeHtml(kicker)}</span>
        </div>

        <h1 style="margin: 0 0 14px; font-size: 21px; font-weight: 700; line-height: 1.3; color: #0f1523;">
          ${escapeHtml(heading)}
        </h1>

        <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6; color: #334155;">
          ${escapeHtml(greeting)}
        </p>

        <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #334155;">
          ${escapeHtml(intro)}
        </p>

        ${
          rowsHtml
            ? `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-top: 1px solid #e5e7eb; margin-bottom: 24px;">
                ${rowsHtml}
              </table>`
            : ""
        }

        <p style="margin: 0 0 28px; font-size: 14px; line-height: 1.65; color: #475569;">
          ${escapeHtml(closing)}
        </p>

        <div style="padding-top: 18px; border-top: 1px solid #e5e7eb; font-size: 12px; line-height: 1.5; color: #94a3b8;">
          ${escapeHtml(footerNote)}
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendContactInquiryEmails(input: {
  referenceCode: string;
  intent: string;
  fullName: string;
  workEmail: string;
  company: string;
  roleTitle: string;
  serviceInterest: string;
  estimatedSeats: string;
  coverageWindow: string;
  message: string;
  thankYouSubject?: string;
  thankYouTitle?: string;
  thankYouMessage?: string;
  notifyEmailOverride?: string;
}): Promise<EmailDispatchResult> {
  const { apiKey, fromEmail, toEmail } = getResendConfig();
  const recipientAdmin =
    input.notifyEmailOverride?.trim() || toEmail || "contact@auraconnectbpo.com";

  if (!apiKey) {
    return {
      configured: false,
      adminSent: false,
      userThankYouSent: false,
      error: "RESEND_API_KEY not configured yet.",
    };
  }

  const resend = new Resend(apiKey);
  let adminSent = false;
  let userThankYouSent = false;
  let errorMsg: string | undefined;

  const summaryRows = [
    { label: "Reference", value: input.referenceCode },
    { label: "Inquiry Type", value: input.intent.toUpperCase() },
    { label: "Full Name", value: input.fullName },
    { label: "Work Email", value: input.workEmail },
    { label: "Company / Hub", value: input.company },
    { label: "Service / Role", value: input.serviceInterest || input.roleTitle },
    { label: "Estimated Seats", value: input.estimatedSeats },
    { label: "Coverage Window", value: input.coverageWindow },
    { label: "Operational Brief", value: input.message },
  ];

  // 1. Send Notification Email to configured RESEND_TO_EMAIL
  if (recipientAdmin) {
    try {
      const res = await resend.emails.send({
        from: fromEmail,
        to: [recipientAdmin],
        replyTo: input.workEmail,
        subject: `[Aura Inquiry ${input.referenceCode}] ${input.company} — ${input.fullName}`,
        html: renderPlainEmailHtml({
          kicker: "New Inquiry",
          heading: `New ${input.intent} submission from ${input.fullName}`,
          greeting: "Hello Operations Team,",
          intro:
            "A new inquiry was submitted via the Aura Contact workspace and recorded in the CMS Leads inbox.",
          rows: summaryRows,
          closing:
            "You can reply directly to this email to respond to the sender, or inspect full details inside the Aura CMS Leads portal.",
          footerNote: "Aura Operations Inc. • Automated Lead Dispatch",
        }),
      });
      if (!res.error) adminSent = true;
      else errorMsg = res.error.message;
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : "Admin email send failed";
    }
  }

  // 2. Send Plain Thank-You Confirmation Email to the Visitor
  try {
    const thankYouSubject =
      input.thankYouSubject?.trim() ||
      `Thank you for contacting Aura Operations (${input.referenceCode})`;
    const thankYouTitle =
      input.thankYouTitle?.trim() ||
      "We have received your operations inquiry.";
    const thankYouBody =
      input.thankYouMessage?.trim() ||
      "Thank you for reaching out to Aura. A solutions director is reviewing your scope and will respond within 1 business day (target < 24h triage).";

    const res = await resend.emails.send({
      from: fromEmail,
      to: [input.workEmail],
      subject: thankYouSubject,
      html: renderPlainEmailHtml({
        kicker: "Confirmation",
        heading: thankYouTitle,
        greeting: `Hi ${input.fullName},`,
        intro: thankYouBody,
        rows: [
          { label: "Reference ID", value: input.referenceCode },
          { label: "Scope / Topic", value: input.serviceInterest || input.roleTitle || input.intent },
          { label: "Organization", value: input.company },
        ],
        closing:
          "Please keep your Reference ID for quick follow-up. If you have additional brief details to share, simply reply directly to this email.",
        footerNote:
          "Aura Strategic Customer Operations • Dedicated 24/7 Global Delivery",
      }),
    });
    if (!res.error) userThankYouSent = true;
    else if (!errorMsg) errorMsg = res.error.message;
  } catch (err) {
    if (!errorMsg) {
      errorMsg = err instanceof Error ? err.message : "Confirmation email failed";
    }
  }

  return { configured: true, adminSent, userThankYouSent, error: errorMsg };
}

export async function sendCareerApplicationEmails(input: {
  referenceCode: string;
  jobTitle: string;
  department: string;
  hub: string;
  fullName: string;
  email: string;
  phone: string;
  currentCity: string;
  yearsExperience: string;
  shiftPreference: string;
  resumeFileName: string;
  resumeUrl: string;
}): Promise<EmailDispatchResult> {
  const { apiKey, fromEmail, toEmail } = getResendConfig();
  if (!apiKey) {
    return {
      configured: false,
      adminSent: false,
      userThankYouSent: false,
      error: "RESEND_API_KEY not configured yet.",
    };
  }

  const resend = new Resend(apiKey);
  let adminSent = false;
  let userThankYouSent = false;
  let errorMsg: string | undefined;

  const recipientTalent = toEmail || "contact@auraconnectbpo.com";
  if (recipientTalent) {
    try {
      const res = await resend.emails.send({
        from: fromEmail,
        to: [recipientTalent],
        replyTo: input.email,
        subject: `[Aura Careers ${input.referenceCode}] ${input.jobTitle} — ${input.fullName}`,
        html: renderPlainEmailHtml({
          kicker: "New Application",
          heading: `New application for ${input.jobTitle}`,
          greeting: "Hello Talent Acquisition Team,",
          intro:
            "A new candidate application has been logged via Aura Careers and saved in the CMS Applications inbox.",
          rows: [
            { label: "Reference", value: input.referenceCode },
            { label: "Candidate", value: input.fullName },
            { label: "Email", value: input.email },
            { label: "Phone", value: input.phone },
            { label: "Role / Dept", value: `${input.jobTitle} (${input.department})` },
            { label: "Hub / City", value: `${input.hub} — ${input.currentCity}` },
            { label: "Experience", value: `${input.yearsExperience} • ${input.shiftPreference}` },
            {
              label: "Resume / CV",
              value: input.resumeFileName,
              href: input.resumeUrl.startsWith("http") ? input.resumeUrl : undefined,
            },
          ],
          closing:
            "Review screening answers and advance pipeline stages directly inside Aura CMS -> Applications.",
          footerNote: "Aura Talent Operations • Automated Recruitment Dispatch",
        }),
      });
      if (!res.error) adminSent = true;
      else errorMsg = res.error.message;
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : "Recruiting notification failed";
    }
  }

  try {
    const res = await resend.emails.send({
      from: fromEmail,
      to: [input.email],
      subject: `Application received: ${input.jobTitle} (${input.referenceCode})`,
      html: renderPlainEmailHtml({
        kicker: "Careers Update",
        heading: `Thank you for applying to Aura`,
        greeting: `Hi ${input.fullName},`,
        intro: `We have received your application for ${input.jobTitle} (${input.hub} Hub). Our talent team reviews every submission directly without automated black-box rejections.`,
        rows: [
          { label: "Application ID", value: input.referenceCode },
          { label: "Position", value: input.jobTitle },
          { label: "Preferred Hub", value: input.hub },
          { label: "Resume File", value: input.resumeFileName },
        ],
        closing:
          "If your experience aligns with this cohort, we will reach out within 3 business days to schedule an initial operational conversation.",
        footerNote:
          "Aura Talent & Operations Academy • contact@auraconnectbpo.com",
      }),
    });
    if (!res.error) userThankYouSent = true;
    else if (!errorMsg) errorMsg = res.error.message;
  } catch (err) {
    if (!errorMsg) errorMsg = err instanceof Error ? err.message : "Candidate email failed";
  }

  return { configured: true, adminSent, userThankYouSent, error: errorMsg };
}
