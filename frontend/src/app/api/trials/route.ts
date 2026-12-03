import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createTrialLead, getTrialLeads } from "@backend/gymProService";
import { COOKIE_NAME, isValidSessionToken } from "@backend/authService";

export const dynamic = "force-dynamic";

export async function GET() {
  const cookieStore = await cookies();
  if (!isValidSessionToken(cookieStore.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const leads = await getTrialLeads();
  return NextResponse.json({ leads });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.phone || !body.trial_date) {
      return NextResponse.json(
        { error: "Name, phone, and date are required." },
        { status: 400 }
      );
    }
    const lead = await createTrialLead({
      name: String(body.name),
      phone: String(body.phone),
      goal: String(body.goal || "Fat Loss"),
      trial_date: String(body.trial_date),
      slot: String(body.slot || "Evening (6:00 PM)"),
    });
    return NextResponse.json({ lead }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
