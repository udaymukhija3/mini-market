import { toPublicPuzzle } from "@/lib/publicPuzzle";
import type { MarketPuzzle, PublicMarketPuzzle } from "@/lib/marketTypes";

export type ArchivePuzzleCard = PublicMarketPuzzle & {
  completed: boolean;
};

export function toArchivePuzzleCards(
  puzzles: MarketPuzzle[],
  completedPuzzleIds: Set<string>
): ArchivePuzzleCard[] {
  return puzzles.map((puzzle) => ({
    ...toPublicPuzzle(puzzle),
    completed: completedPuzzleIds.has(puzzle.id)
  }));
}
