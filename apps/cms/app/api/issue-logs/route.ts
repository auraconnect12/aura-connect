import { NextResponse } from "next/server";
import { randomInt, randomUUID } from "node:crypto";
import { Resend } from "resend";
import {
  cmsIssueLogs,
  getDb,
  listCmsIssueLogs,
  loadMonorepoEnv,
  type CmsIssueDiagnosticJson,
} from "@workspace/db";
import { getAdminSession } from "@/lib/auth";

const DEVELOPER_LOG_EMAIL = "zain.ali.529001@gmail.com";

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderIssueEmailHtml(payload: {
  referenceCode: string;
  severity: string;
  module: string;
  route: string;
  title: string;
  description: string;
  stepsToReproduce: string;
  reporterName: string;
  reporterEmail: string;
  errorTrace: string;
  attachmentUrl: string;
  clientEnv: CmsIssueDiagnosticJson;
}): string {
  const severityColor =
    payload.severity === "Critical"
      ? "#DC2626"
      : payload.severity === "High"
        ? "#D97706"
        : payload.severity === "Medium"
          ? "#17ACBA"
          : "#64748B";

  const rows: { label: string; value: string }[] = [
    { label: "Reference ID", value: payload.referenceCode },
    { label: "Severity", value: payload.severity },
    { label: "CMS Module", value: payload.module },
    { label: "Active Route", value: payload.route },
    { label: "Reporter", value: `${payload.reporterName} (${payload.reporterEmail})` },
    { label: "Timestamp (UTC)", value: payload.clientEnv.capturedAt },
    { label: "Database Status", value: payload.clientEnv.dbConnected ? "Connected" : "Preview Mode" },
    { label: "Viewport", value: payload.clientEnv.viewport },
    { label: "Browser UA", value: payload.clientEnv.userAgent },
  ];

  const rowsHtml = rows
    .map(
      (r) => `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; width: 165px; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; vertical-align: top;">
          ${escapeHtml(r.label)}
        </td>
        <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #0f1523; line-height: 1.5; vertical-align: top; word-break: break-word;">
          ${escapeHtml(r.value)}
        </td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>[${escapeHtml(payload.referenceCode)}] CMS Issue Log</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; color: #0f1523; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <div style="height: 4px; background-color: ${severityColor}; width: 100%;"></div>
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 660px; margin: 0 auto; padding: 32px 24px 44px;">
    <tr>
      <td>
        <div style="padding-bottom: 18px; border-bottom: 1px solid #e5e7eb; margin-bottom: 24px;">
          <span style="font-size: 18px; font-weight: 800; letter-spacing: 0.08em; color: #0f1523; text-transform: uppercase;">AURA CMS</span>
          <span style="margin-left: 10px; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: ${severityColor}; text-transform: uppercase;">ISSUE DIAGNOSTIC LOG</span>
        </div>

        <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; line-height: 1.35; color: #0f1523;">
          [${escapeHtml(payload.severity.toUpperCase())}] ${escapeHtml(payload.title)}
        </h1>

        <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.65; color: #334155; white-space: pre-wrap;">
          ${escapeHtml(payload.description)}
        </p>

        ${
          payload.stepsToReproduce
            ? `<div style="margin: 0 0 22px; padding: 14px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
                <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 6px;">Steps / Attached Data Payload</div>
                <div style="font-size: 13px; line-height: 1.6; color: #0f1523; white-space: pre-wrap;">${escapeHtml(payload.stepsToReproduce)}</div>
              </div>`
            : ""
        }

        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-top: 1px solid #e5e7eb; margin-bottom: 22px;">
          ${rowsHtml}
        </table>

        ${
          payload.attachmentUrl
            ? `<div style="margin: 0 0 22px;">
                <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 8px;">Attached Screenshot</div>
                <a href="${escapeHtml(payload.attachmentUrl)}" style="color: #17acba; font-size: 13px; word-break: break-all;">${escapeHtml(payload.attachmentUrl)}</a>
              </div>`
            : ""
        }

        ${
          payload.errorTrace
            ? `<div style="margin: 0 0 22px;">
                <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 8px;">Captured Error Trace &amp; Module Diagnostics</div>
                <pre style="margin: 0; padding: 14px; background: #0f1523; color: #e2e8f0; border-radius: 8px; font-size: 12px; line-height: 1.5; overflow-x: auto; white-space: pre-wrap; word-break: break-word;">${escapeHtml(payload.errorTrace)}</pre>
              </div>`
            : ""
        }

        <div style="padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #94a3b8;">
          Aura Connect CMS Automated Issue Reporter &bull; Reference ${escapeHtml(payload.referenceCode)}
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const logs = await listCmsIssueLogs();
  return NextResponse.json({ ok: true, logs });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    loadMonorepoEnv();
    const body = (await request.json()) as Record<string, unknown>;

    const moduleName = String(body.module ?? "CMS General").trim();
    const route = String(body.route ?? "/").trim();
    const severity = String(body.severity ?? "Medium").trim();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const stepsToReproduce = String(body.stepsToReproduce ?? "").trim();
    const errorTrace = String(body.errorTrace ?? "").trim();
    const attachmentUrl = String(body.attachmentUrl ?? "").trim();
    const extraPayload = String(body.extraPayload ?? "").trim();
    const dbConnected = Boolean(body.dbConnected);

    if (!title) {
      return NextResponse.json(
        { error: "Please enter a brief issue title." },
        { status: 400 }
      );
    }
    if (!description) {
      return NextResponse.json(
        { error: "Please describe the issue or unexpected behavior." },
        { status: 400 }
      );
    }

    const referenceCode = `CMS-LOG-${randomInt(1000, 9999)}`;
    const id = `log_${randomUUID().slice(0, 12)}`;
    const capturedAt = new Date().toISOString();

    const clientEnv: CmsIssueDiagnosticJson = {
      pathname: route,
      userAgent: String(body.userAgent ?? "Unknown"),
      viewport: String(body.viewport ?? "Unknown"),
      dbConnected,
      capturedAt,
      extraPayload: extraPayload || undefined,
    };

    const fullTrace = [
      errorTrace,
      extraPayload ? `--- Extra Module State / Payload ---\n${extraPayload}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    // 1. Send email directly to developer email via Resend
    const apiKey = process.env.RESEND_API_KEY?.trim() || "";
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      "Aura CMS Diagnostics <onboarding@resend.dev>";
    const recipient = process.env.ISSUE_LOG_EMAIL?.trim() || DEVELOPER_LOG_EMAIL;

    let emailDispatched = false;
    let emailError: string | undefined;

    if (!apiKey) {
      emailError = "RESEND_API_KEY is not configured in environment variables.";
    } else {
      try {
        const resend = new Resend(apiKey);
        const sent = await resend.emails.send({
          from: fromEmail,
          to: [recipient],
          replyTo: session.email,
          subject: `[${referenceCode}][${severity}] ${moduleName}: ${title}`,
          html: renderIssueEmailHtml({
            referenceCode,
            severity,
            module: moduleName,
            route,
            title,
            description,
            stepsToReproduce,
            reporterName: session.name,
            reporterEmail: session.email,
            errorTrace: fullTrace,
            attachmentUrl,
            clientEnv,
          }),
        });
        if (!sent.error) {
          emailDispatched = true;
        } else {
          emailError = sent.error.message;
        }
      } catch (err) {
        emailError =
          err instanceof Error ? err.message : "Email dispatch failed.";
      }
    }

    // 2. Persist issue log in Neon Postgres if connected
    const db = getDb();
    let persisted = false;
    if (db) {
      try {
        await db.insert(cmsIssueLogs).values({
          id,
          referenceCode,
          module: moduleName,
          route,
          severity,
          title,
          description,
          stepsToReproduce,
          reporterEmail: session.email,
          reporterName: session.name,
          errorTrace: fullTrace,
          clientEnv,
          attachmentUrl,
          emailDispatched,
          status: "Open",
        });
        persisted = true;
      } catch {
        persisted = false;
      }
    }

    return NextResponse.json(
      {
        ok: true,
        id,
        referenceCode,
        recipient,
        persisted,
        emailDispatched,
        emailError,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create issue log right now." },
      { status: 500 }
    );
  }
}
