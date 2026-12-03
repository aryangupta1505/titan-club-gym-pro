import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { addGymItem, getGymItems } from "@backend/gymProService";
import { COOKIE_NAME, isValidSessionToken } from "@backend/authService";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await getGymItems();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (!isValidSessionToken(cookieStore.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    if (!body.name || !body.category || body.price === undefined) {
      return NextResponse.json(
        { error: "Name, category, and price are required." },
        { status: 400 }
      );
    }
    const created = await addGymItem({
      name: String(body.name),
      category: String(body.category),
      price: Number(body.price),
      duration: String(body.duration || "1 Month"),
      description: String(body.description || ""),
      image_url: String(body.image_url || ""),
      badge: String(body.badge || "Popular"),
      is_available: body.is_available !== false,
    });
    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
