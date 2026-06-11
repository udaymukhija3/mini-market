import { describe, expect, it } from "vitest";
import { computeCalibration } from "@/lib/calibration";
import type { Confidence, MarketAttempt, TradeAction } from "@/lib/marketTypes";

function attempt(overrides: Partial<MarketAttempt> = {}): MarketAttempt {
  return {
    id: crypto.randomUUID(),
    puzzleId: "p",
    sessionId: "s",
    selectedAction: "BUY" as TradeAction,
    confidence: "MEDIUM" as Confidence,
    isCorrect: false,
    score: 0,
    capturedEv: 0,
    bestAction: "BUY" as TradeAction,
    bestActionEv: 0,
    fairValue: 50,
    price: 50,
    explanation: {
      short: "",
      fairValueRead: "",
      topSignals: "",
      lesson: "",
      temptingMistake: ""
    },
    createdAt: new Date().toISOString(),
    ...overrides
  };
}

describe("computeCalibration", () => {
  it("returns an empty profile for no attempts", () => {
    const profile = computeCalibration([]);
    expect(profile.totalAttempts).toBe(0);
    expect(profile.accuracy).toBeNull();
    expect(profile.evCapturedRatio).toBeNull();
    expect(profile.calibrationGap).toBeNull();
  });

  it("aggregates accuracy, edge capture, and confidence buckets", () => {
    const profile = computeCalibration([
      attempt({ confidence: "HIGH", isCorrect: true, capturedEv: 9, bestActionEv: 9 }),
      attempt({
        confidence: "HIGH",
        isCorrect: false,
        capturedEv: -5,
        bestActionEv: 10
      }),
      attempt({ confidence: "LOW", isCorrect: true, capturedEv: 0, bestActionEv: 0 })
    ]);

    expect(profile.totalAttempts).toBe(3);
    expect(profile.correct).toBe(2);
    expect(profile.accuracy).toBeCloseTo(2 / 3, 6);
    expect(profile.evCaptured).toBe(4);
    expect(profile.evAvailable).toBe(19);
    expect(profile.evCapturedRatio).toBeCloseTo(4 / 19, 6);

    const high = profile.byConfidence.find((row) => row.confidence === "HIGH")!;
    expect(high.attempts).toBe(2);
    expect(high.accuracy).toBeCloseTo(0.5, 6);
    expect(high.claimedAccuracy).toBe(0.9);

    const medium = profile.byConfidence.find((row) => row.confidence === "MEDIUM")!;
    expect(medium.attempts).toBe(0);
    expect(medium.accuracy).toBeNull();
  });

  it("flags overconfidence when the hit rate trails the claim", () => {
    // Two HIGH-confidence trades, one right: claims 90%, delivers 50%.
    const profile = computeCalibration([
      attempt({ confidence: "HIGH", isCorrect: true }),
      attempt({ confidence: "HIGH", isCorrect: false })
    ]);
    expect(profile.calibrationGap).toBeCloseTo(0.5 - 0.9, 6);
    expect(profile.calibrationGap! < 0).toBe(true);
  });
});
