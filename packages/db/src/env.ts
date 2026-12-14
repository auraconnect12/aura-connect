import fs from "node:fs";
import path from "node:path";

let loaded = false;

function parseEnvLine(line: string): [string, string] | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) return null;
  const eqIndex = trimmed.indexOf("=");
  if (eqIndex <= 0) return null;
  const key = trimmed.slice(0, eqIndex).trim();
  let val = trimmed.slice(eqIndex + 1).trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1);
  }
  return [key, val];
}

/**
 * Loads monorepo root .env when running inside Next.js apps (apps/web, apps/cms)
 * or package CLIs without overriding existing environment variables.
 */
export function loadMonorepoEnv(): void {
  if (loaded || typeof process === "undefined") return;
  loaded = true;
  if (process.env.VERCEL === "1") return;

  const candidates = [
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), ".env"),
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), ".env.local"),
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), "../../.env"),
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), "../../.env.local"),
  ];

  for (const candidate of candidates) {
    try {
      if (!fs.existsSync(/*turbopackIgnore: true*/ candidate)) continue;
      const content = fs.readFileSync(/*turbopackIgnore: true*/ candidate, "utf8");
      for (const line of content.split(/\r?\n/)) {
        const parsed = parseEnvLine(line);
        if (!parsed) continue;
        const [key, val] = parsed;
        if (val && (process.env[key] === undefined || process.env[key] === "")) {
          process.env[key] = val;
        }
      }
    } catch {
      // Ignore unreadable env paths cleanly in edge/restricted sandboxes
    }
  }
}

export function getDatabaseUrl(): string | null {
  loadMonorepoEnv();
  const url = process.env.DATABASE_URL?.trim();
  if (!url || !url.startsWith("postgres")) return null;
  return url;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getDatabaseUrl());
}

export function getResendConfigStatus(): {
  configured: boolean;
  hasApiKey: boolean;
  fromEmail: string;
  toEmail: string;
} {
  loadMonorepoEnv();
  const hasApiKey = Boolean(process.env.RESEND_API_KEY?.trim());
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Aura Operations <onboarding@resend.dev>";
  const toEmail = process.env.RESEND_TO_EMAIL?.trim() || "";
  return {
    configured: hasApiKey && Boolean(toEmail),
    hasApiKey,
    fromEmail,
    toEmail,
  };
}
