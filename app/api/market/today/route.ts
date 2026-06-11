import { NextResponse } from "next/server";
import { getTodayPuzzle } from "@/lib/puzzleLoader";
import { toPublicPuzzle } from "@/lib/publicPuzzle";

export function GET() {
  return NextResponse.json(toPublicPuzzle(getTodayPuzzle()));
}
