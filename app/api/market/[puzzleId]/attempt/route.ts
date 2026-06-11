import { NextResponse } from "next/server";
import { isConfidence, isTradeAction } from "@/lib/marketScoring";
import { recordSessionAttempt } from "@/lib/marketService";
import { getPuzzleById } from "@/lib/puzzleLoader";
import { checkAttemptSubmissionRateLimit } from "@/lib/rateLimit";
import {
  attachSessionCookie,
  createSessionId,
  getSessionIdFromCookies
} from "@/lib/session";

export const runtime = "nodejs";

function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function rateLimitSubject(request: Request, sessionId: string | undefined): string {
  return sessionId ? `session:${sessionId}` : `ip:${getClientIp(request)}`;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ puzzleId: string }> }
) {
  const { puzzleId } = await params;
  const puzzle = getPuzzleById(puzzleId);

  if (!puzzle) {
    return NextResponse.json({ error: "Puzzle not found." }, { status: 404 });
  }

  const existingSessionId = await getSessionIdFromCookies();
  const rateLimit = checkAttemptSubmissionRateLimit({
    puzzleId: puzzle.id,
    subject: rateLimitSubject(request, existingSessionId)
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Try again shortly." },
      {
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        status: 429
      }
    );
  }

  const body = await request.json().catch(() => null);
  const selectedAction = body?.selectedAction;
  const confidence = body?.confidence;

  if (!isTradeAction(selectedAction)) {
    return NextResponse.json({ error: "Choose buy, sell, or pass." }, { status: 400 });
  }

  if (!isConfidence(confidence)) {
    return NextResponse.json({ error: "Confidence is invalid." }, { status: 400 });
  }

  const sessionId = existingSessionId ?? createSessionId();
  const attempt = await recordSessionAttempt({
    puzzle,
    sessionId,
    selectedAction,
    confidence
  });

  const response = NextResponse.json(attempt);

  return attachSessionCookie(response, sessionId);
}
