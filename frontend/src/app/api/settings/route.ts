import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getGymSettings, updateGymSettings } from "@backend/gymProService";
import { COOKIE_NAME, isValidSessionToken } from "@backend/authService";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getGymSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const cookieStore = await cookies();
  if (!isValidSessionToken(cookieStore.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const settings = await updateGymSettings(body);
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
