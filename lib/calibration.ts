import { CONFIDENCES, type Confidence, type MarketAttempt } from "@/lib/marketTypes";

/**
 * Player calibration metrics.
 *
 * A player is "calibrated" when their confidence matches their hit rate. We map
 * each confidence level to the accuracy it implicitly claims, then compare that
 * claim to what actually happened. A negative calibration gap means the player
 * was overconfident (claimed more than they delivered); positive means they were
 * underconfident and could afford to bet harder.
 *
 * We also track edge capture: how much of the available expected value the
 * player actually took, summed across trades.
 */

export const CONFIDENCE_CLAIM: Record<Confidence, number> = {
  LOW: 0.6,
  MEDIUM: 0.75,
  HIGH: 0.9
};

export type ConfidenceBreakdown = {
  confidence: Confidence;
  attempts: number;
  correct: number;
  /** Actual hit rate for this bucket, or null if unused. */
  accuracy: number | null;
  /** Accuracy this confidence level implicitly claims. */
  claimedAccuracy: number;
};

export type CalibrationProfile = {
  totalAttempts: number;
  correct: number;
  accuracy: number | null;
  /** Sum of EV the player captured (can be negative). */
  evCaptured: number;
  /** Sum of the best available EV (>= 0). */
  evAvailable: number;
  /** Share of available edge captured, or null when no edge was on offer. */
  evCapturedRatio: number | null;
  byConfidence: ConfidenceBreakdown[];
  /** actual accuracy − claimed accuracy; <0 overconfident, >0 underconfident. */
  calibrationGap: number | null;
};

function ratio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}

export function computeCalibration(attempts: MarketAttempt[]): CalibrationProfile {
  const totalAttempts = attempts.length;
  const correct = attempts.filter((attempt) => attempt.isCorrect).length;

  const evCaptured = attempts.reduce((sum, attempt) => sum + attempt.capturedEv, 0);
  const evAvailable = attempts.reduce((sum, attempt) => sum + attempt.bestActionEv, 0);

  const byConfidence: ConfidenceBreakdown[] = CONFIDENCES.map((confidence) => {
    const bucket = attempts.filter((attempt) => attempt.confidence === confidence);
    const bucketCorrect = bucket.filter((attempt) => attempt.isCorrect).length;

    return {
      confidence,
      attempts: bucket.length,
      correct: bucketCorrect,
      accuracy: ratio(bucketCorrect, bucket.length),
      claimedAccuracy: CONFIDENCE_CLAIM[confidence]
    };
  });

  const claimedTotal = attempts.reduce(
    (sum, attempt) => sum + CONFIDENCE_CLAIM[attempt.confidence],
    0
  );

  const accuracy = ratio(correct, totalAttempts);
  const claimedAccuracy = ratio(claimedTotal, totalAttempts);
  const calibrationGap =
    accuracy === null || claimedAccuracy === null ? null : accuracy - claimedAccuracy;

  return {
    totalAttempts,
    correct,
    accuracy,
    evCaptured,
    evAvailable,
    evCapturedRatio: ratio(evCaptured, evAvailable),
    byConfidence,
    calibrationGap
  };
}
