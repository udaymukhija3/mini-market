import {
  CONFIDENCES,
  TRADE_ACTIONS,
  type Confidence,
  type TradeAction
} from "@/lib/marketTypes";

const DEFAULT_PAYOUT = 100;
const FULL_PENALTY_REGRET_SHARE = 0.5;

const CORRECT_SCORE: Record<Confidence, number> = {
  LOW: 70,
  MEDIUM: 85,
  HIGH: 100
};

const INCORRECT_FLOOR: Record<Confidence, number> = {
  LOW: 35,
  MEDIUM: 20,
  HIGH: 0
};

export type ScoreAttemptInput = {
  isCorrect: boolean;
  confidence: Confidence;
  /** Expected value per unit captured by the selected action. */
  capturedEv: number;
  /** Best available expected value per unit for the puzzle's answer key. */
  bestActionEv: number;
  /** Binary contract payout, used to normalize EV regret across puzzles. */
  payout?: number;
};

export function isConfidence(value: unknown): value is Confidence {
  return typeof value === "string" && CONFIDENCES.includes(value as Confidence);
}

export function isTradeAction(value: unknown): value is TradeAction {
  return typeof value === "string" && TRADE_ACTIONS.includes(value as TradeAction);
}

/**
 * Edge-weighted score for a decision.
 *
 * Confidence still sets the reward ceiling and mistake floor, but incorrect
 * answers are graded by EV regret. Missing a ₹5 edge is a light penalty; taking
 * the wrong side of a ₹25 edge hits the old "confident and wrong" floor.
 */
export function scoreAttempt({
  isCorrect,
  confidence,
  capturedEv,
  bestActionEv,
  payout = DEFAULT_PAYOUT
}: ScoreAttemptInput): number {
  const ceiling = CORRECT_SCORE[confidence];

  if (isCorrect) return ceiling;

  if (!Number.isFinite(capturedEv)) {
    throw new RangeError(`capturedEv must be a finite number, got ${capturedEv}.`);
  }

  if (!Number.isFinite(bestActionEv) || bestActionEv < 0) {
    throw new RangeError(
      `bestActionEv must be a non-negative finite number, got ${bestActionEv}.`
    );
  }

  if (!Number.isFinite(payout) || payout <= 0) {
    throw new RangeError(`payout must be a positive number, got ${payout}.`);
  }

  const floor = INCORRECT_FLOOR[confidence];
  const fullPenaltyRegret = payout * FULL_PENALTY_REGRET_SHARE;
  const evRegret =
    bestActionEv === 0 ? Math.abs(capturedEv) : Math.max(0, bestActionEv - capturedEv);
  const severity = Math.min(1, evRegret / fullPenaltyRegret);

  return Math.round(ceiling - (ceiling - floor) * severity);
}
