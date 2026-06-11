import type { MarketPuzzle, PublicMarketPuzzle } from "@/lib/marketTypes";

export function toPublicPuzzle(puzzle: MarketPuzzle): PublicMarketPuzzle {
  const { solution: _solution, explanation: _explanation, ...publicPuzzle } = puzzle;

  return publicPuzzle;
}
