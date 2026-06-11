import { NextResponse } from "next/server";
import { parseAnalyticsEvent, recordAnalyticsEvent } from "@/lib/analytics";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const event = parseAnalyticsEvent(body);

  if (!event) {
    return NextResponse.json({ error: "Analytics event is invalid." }, { status: 400 });
  }

  recordAnalyticsEvent(event);

  return NextResponse.json({ ok: true }, { status: 202 });
}
