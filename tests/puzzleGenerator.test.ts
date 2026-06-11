import { describe, expect, it } from "vitest";
import { generatePuzzle } from "@/lib/puzzleGenerator";
import { validateMarketPuzzle } from "@/lib/puzzleValidation";
import { TRADE_ACTIONS } from "@/lib/marketTypes";

const SEEDS = 400;

function generate(seed: number) {
  return generatePuzzle({
    seed,
    puzzleNumber: seed,
    publishDate: "2026-01-01"
  });
}

describe("puzzle generator", () => {
  it("is deterministic for a given seed", () => {
    expect(generate(42)).toEqual(generate(42));
  });

  it("only emits logically consistent puzzles (answer key proven by the engine)", () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const puzzle = generate(seed);
      const errors = validateMarketPuzzle(puzzle);
      expect(errors, `seed ${seed}: ${errors.join("; ")}`).toEqual([]);
    }
  });

  it("keeps fair value and price within the payout range", () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const { prompt, solution } = generate(seed);
      expect(solution.fairValue).toBeGreaterThanOrEqual(0);
      expect(solution.fairValue).toBeLessThanOrEqual(prompt.payout);
      expect(prompt.price).toBeGreaterThanOrEqual(1);
      expect(prompt.price).toBeLessThanOrEqual(prompt.payout - 1);
    }
  });

  it("produces all three best actions across seeds", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      seen.add(generate(seed).solution.bestAction);
    }
    for (const action of TRADE_ACTIONS) {
      expect(seen.has(action), `expected to see ${action}`).toBe(true);
    }
  });
});
