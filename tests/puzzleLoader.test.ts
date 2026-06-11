import { describe, expect, it } from "vitest";
import { marketPuzzles } from "@/data/puzzles";
import { getPuzzleByDate, getTodayPuzzle } from "@/lib/puzzleLoader";

const newest = marketPuzzles[marketPuzzles.length - 1];

describe("puzzleLoader", () => {
  it("loads a puzzle by publish date", () => {
    expect(getPuzzleByDate(newest.publishDate)?.id).toBe(newest.id);
  });

  it("falls back to the latest available puzzle for a future date", () => {
    expect(getTodayPuzzle(new Date("2026-12-01T00:00:00.000Z")).id).toBe(newest.id);
  });
});
