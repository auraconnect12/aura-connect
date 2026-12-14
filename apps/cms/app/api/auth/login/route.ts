import { NextResponse } from "next/server";
import {
  getAdminCredentials,
  SESSION_COOKIE_NAME,
  signAdminToken,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    const expected = getAdminCredentials();
    if (
      email !== expected.email.toLowerCase() ||
      password !== expected.password
    ) {
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    const token = await signAdminToken({
      email: expected.email,
      name: expected.name,
      role: "admin",
    });

    const response = NextResponse.json({
      ok: true,
      user: { email: expected.email, name: expected.name },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process sign-in request." },
      { status: 400 }
    );
  }
}
