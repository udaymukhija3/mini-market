import { NextResponse } from "next/server";
import { getMarketStats } from "@/lib/marketService";
import { getPuzzleById } from "@/lib/puzzleLoader";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ puzzleId: string }> }
) {
  const { puzzleId } = await params;
  const puzzle = getPuzzleById(puzzleId);

  if (!puzzle) {
    return NextResponse.json({ error: "Puzzle not found." }, { status: 404 });
  }

  return NextResponse.json(await getMarketStats(puzzle.id));
}
