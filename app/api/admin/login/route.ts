import { NextRequest, NextResponse } from "next/server";
import { verifyPassword, signToken } from "@/lib/auth";
import { clientIp, isRateLimited } from "@/lib/rate-limit";

const COOKIE_NAME = "gorobel_admin";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 días

const RATE_LIMIT = { max: 10, windowMs: 15 * 60 * 1000 };

export async function POST(request: NextRequest) {
  if (isRateLimited(`admin-login:${clientIp(request)}`, RATE_LIMIT.max, RATE_LIMIT.windowMs)) {
    return NextResponse.json({ error: "Demasiados intentos. Prueba de nuevo en unos minutos." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!verifyPassword(password)) {
    return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
  }

  const token = signToken("admin");
  const expires = new Date(Date.now() + COOKIE_MAX_AGE * 1000);

  const response = NextResponse.json({ ok: true });
  response.headers.set(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/; Expires=${expires.toUTCString()}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`
  );
  return response;
}
