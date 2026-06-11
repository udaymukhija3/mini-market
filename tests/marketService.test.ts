import { describe, expect, it } from "vitest";
import { marketPuzzles } from "@/data/puzzles";
import { getSessionAttempt, recordSessionAttempt } from "@/lib/marketService";
import { TRADE_ACTIONS } from "@/lib/marketTypes";

describe("market service", () => {
  it("returns the original attempt for duplicate submissions in a session", async () => {
    const puzzle = marketPuzzles[0];
    const sessionId = `test-${crypto.randomUUID()}`;
    const best = puzzle.solution.bestAction;
    const other = TRADE_ACTIONS.find((action) => action !== best)!;

    const firstAttempt = await recordSessionAttempt({
      puzzle,
      sessionId,
      selectedAction: best,
      confidence: "MEDIUM"
    });

    const duplicateAttempt = await recordSessionAttempt({
      puzzle,
      sessionId,
      selectedAction: other,
      confidence: "HIGH"
    });

    const hydratedAttempt = await getSessionAttempt(puzzle, sessionId);

    expect(firstAttempt.duplicate).toBe(false);
    expect(firstAttempt.isCorrect).toBe(true);
    expect(firstAttempt.score).toBe(85);

    // The second submission must not overwrite the first.
    expect(duplicateAttempt.duplicate).toBe(true);
    expect(duplicateAttempt.selectedAction).toBe(best);
    expect(duplicateAttempt.score).toBe(85);
    expect(hydratedAttempt?.selectedAction).toBe(best);
  });
});
