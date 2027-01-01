import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getExpectedAdminCredentials,
  isAdminRequest,
  signAdminToken,
} from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminRequest();
  return NextResponse.json({ ok: true, authenticated });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    const expected = getExpectedAdminCredentials();
    if (!expected.email || !expected.pass) {
      return NextResponse.json(
        { ok: false, error: "Admin authentication is not configured on the server." },
        { status: 503 }
      );
    }
    if (email !== expected.email.toLowerCase() || password !== expected.pass) {
      return NextResponse.json(
        { ok: false, error: "Invalid credentials. Access Denied." },
        { status: 401 }
      );
    }

    const isHttps = req.headers.get("x-forwarded-proto") === "https" || req.url.startsWith("https://");
    const token = signAdminToken(expected.email);
    const res = NextResponse.json({ ok: true, authenticated: true, email: expected.email });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, error: error?.message || "Authentication failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const isHttps = req.headers.get("x-forwarded-proto") === "https" || req.url.startsWith("https://");
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return res;
}
