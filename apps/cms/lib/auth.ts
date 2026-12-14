import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { loadMonorepoEnv } from "@workspace/db/env";

export const SESSION_COOKIE_NAME = "aura_cms_session";

export interface AdminSession {
  email: string;
  name: string;
  role: "admin";
}

function getSecretKey(): Uint8Array {
  loadMonorepoEnv();
  const secret =
    process.env.AUTH_SECRET?.trim() ||
    "aura-cms-dev-fallback-secret-replace-in-prod";
  return new TextEncoder().encode(secret);
}

export function getAdminCredentials() {
  loadMonorepoEnv();
  return {
    email: process.env.ADMIN_EMAIL?.trim() || "admin@auraops.io",
    password: process.env.ADMIN_PASSWORD?.trim() || "AuraAdmin@2026!",
    name: process.env.ADMIN_NAME?.trim() || "Aura Operations Admin",
  };
}

export async function signAdminToken(session: AdminSession): Promise<string> {
  return new SignJWT({
    email: session.email,
    name: session.name,
    role: session.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAdminToken(
  token: string | undefined | null
): Promise<AdminSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.email !== "string") return null;
    return {
      email: payload.email,
      name:
        typeof payload.name === "string"
          ? payload.name
          : "Aura Operations Admin",
      role: "admin",
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}
