import { NextResponse } from "next/server";
import { getArchivePuzzles } from "@/lib/puzzleLoader";
import { toPublicPuzzle } from "@/lib/publicPuzzle";

export function GET() {
  return NextResponse.json(getArchivePuzzles().map(toPublicPuzzle));
}
