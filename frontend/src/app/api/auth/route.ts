import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  COOKIE_NAME,
  SESSION_TOKEN,
  isValidSessionToken,
  verifyCredentials,
} from "@backend/authService";

export async function GET() {
  const cookieStore = await cookies();
  return NextResponse.json({
    authenticated: isValidSessionToken(cookieStore.get(COOKIE_NAME)?.value),
  });
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    if (!verifyCredentials(String(email || ""), String(password || ""))) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }
    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(COOKIE_NAME, SESSION_TOKEN, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
