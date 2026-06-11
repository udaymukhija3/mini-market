import { generatePuzzle } from "@/lib/puzzleGenerator";
import type { MarketPuzzle } from "@/lib/marketTypes";

/**
 * The published puzzle set is materialised deterministically from the generator
 * with fixed seeds, so content is stable, reviewable, and identical across
 * environments. Dates run consecutively up to the newest puzzle.
 */
const PUZZLE_COUNT = 12;
const NEWEST_PUBLISH_DATE = "2026-06-03";

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export const marketPuzzles: MarketPuzzle[] = Array.from(
  { length: PUZZLE_COUNT },
  (_, index) => {
    const puzzleNumber = index + 1;
    const publishDate = addDays(NEWEST_PUBLISH_DATE, -(PUZZLE_COUNT - 1 - index));

    return generatePuzzle({
      seed: 0x10000 + puzzleNumber,
      puzzleNumber,
      publishDate,
      status: "PUBLISHED"
    });
  }
);
