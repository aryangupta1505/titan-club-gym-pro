import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { updateTrialLeadStatus } from "@backend/gymProService";
import { COOKIE_NAME, isValidSessionToken } from "@backend/authService";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  if (!isValidSessionToken(cookieStore.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateTrialLeadStatus(id, body.status);
    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
