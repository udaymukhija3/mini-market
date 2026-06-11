import { confidenceLabel, tradeActionLabel } from "@/lib/displayText";
import type { MarketAttempt, MarketPuzzle } from "@/lib/marketTypes";

export function buildShareText(puzzle: MarketPuzzle, attempt: MarketAttempt): string {
  const mark = attempt.isCorrect ? "✓" : "✗";

  return [
    `Mini Market #${puzzle.puzzleNumber}`,
    `${mark} ${attempt.score}/100`,
    `You: ${tradeActionLabel[attempt.selectedAction]} · Best: ${tradeActionLabel[attempt.bestAction]}`,
    `Confidence: ${confidenceLabel[attempt.confidence]}`,
    "mini.market"
  ].join("\n");
}
