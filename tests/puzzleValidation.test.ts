import { describe, expect, it } from "vitest";
import { marketPuzzles } from "@/data/puzzles";
import { validateMarketPuzzles } from "@/lib/puzzleValidation";

describe("puzzle validation", () => {
  it("accepts all generated puzzles", () => {
    expect(validateMarketPuzzles(marketPuzzles)).toEqual([]);
  });
});
