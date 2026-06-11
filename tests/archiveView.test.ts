import { describe, expect, it } from "vitest";
import { marketPuzzles } from "@/data/puzzles";
import { toArchivePuzzleCards } from "@/lib/archiveView";

describe("toArchivePuzzleCards", () => {
  it("marks puzzles completed from the session's completed id set", () => {
    const [completedPuzzle, untouchedPuzzle] = marketPuzzles;
    const cards = toArchivePuzzleCards(
      [completedPuzzle, untouchedPuzzle],
      new Set([completedPuzzle.id])
    );

    expect(cards).toHaveLength(2);
    expect(cards[0]).toMatchObject({
      id: completedPuzzle.id,
      completed: true
    });
    expect(cards[1]).toMatchObject({
      id: untouchedPuzzle.id,
      completed: false
    });
  });

  it("keeps archive cards public even when adding completion state", () => {
    const [puzzle] = marketPuzzles;
    const [card] = toArchivePuzzleCards([puzzle], new Set([puzzle.id]));

    expect(card.completed).toBe(true);
    expect("solution" in card).toBe(false);
    expect("explanation" in card).toBe(false);
  });
});
