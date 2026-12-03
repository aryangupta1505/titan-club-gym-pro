import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { addCoach, getCoaches } from "@backend/gymProService";
import { COOKIE_NAME, isValidSessionToken } from "@backend/authService";

export const dynamic = "force-dynamic";

export async function GET() {
  const coaches = await getCoaches();
  return NextResponse.json({ coaches });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (!isValidSessionToken(cookieStore.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    if (!body.name || !body.role) {
      return NextResponse.json(
        { error: "Name and role are required." },
        { status: 400 }
      );
    }
    const created = await addCoach({
      name: String(body.name),
      role: String(body.role),
      experience: String(body.experience || "Certified Coach"),
      image_url: String(body.image_url || ""),
      bio: String(body.bio || ""),
    });
    return NextResponse.json({ coach: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
