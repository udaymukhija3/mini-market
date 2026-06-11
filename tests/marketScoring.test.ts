import { describe, expect, it } from "vitest";
import { scoreAttempt } from "@/lib/marketScoring";

describe("scoreAttempt", () => {
  it("rewards correct answers by confidence", () => {
    expect(
      scoreAttempt({
        isCorrect: true,
        confidence: "LOW",
        capturedEv: 5,
        bestActionEv: 5
      })
    ).toBe(70);
    expect(
      scoreAttempt({
        isCorrect: true,
        confidence: "MEDIUM",
        capturedEv: 5,
        bestActionEv: 5
      })
    ).toBe(85);
    expect(
      scoreAttempt({
        isCorrect: true,
        confidence: "HIGH",
        capturedEv: 5,
        bestActionEv: 5
      })
    ).toBe(100);
  });

  it("keeps a high-confidence near miss on a thin edge above a blunder", () => {
    const thinEdgePass = scoreAttempt({
      isCorrect: false,
      confidence: "HIGH",
      capturedEv: 0,
      bestActionEv: 5
    });

    const obviousWrongSide = scoreAttempt({
      isCorrect: false,
      confidence: "HIGH",
      capturedEv: -25,
      bestActionEv: 25
    });

    expect(thinEdgePass).toBe(90);
    expect(obviousWrongSide).toBe(0);
  });

  it("distinguishes missing an obvious edge from trading against it", () => {
    expect(
      scoreAttempt({
        isCorrect: false,
        confidence: "HIGH",
        capturedEv: 0,
        bestActionEv: 25
      })
    ).toBe(50);

    expect(
      scoreAttempt({
        isCorrect: false,
        confidence: "HIGH",
        capturedEv: -25,
        bestActionEv: 25
      })
    ).toBe(0);
  });

  it("treats forced trades inside a no-trade zone as small EV mistakes", () => {
    expect(
      scoreAttempt({
        isCorrect: false,
        confidence: "MEDIUM",
        capturedEv: 3,
        bestActionEv: 0
      })
    ).toBe(81);
  });

  it("still makes confidence matter for the same EV miss", () => {
    const miss = { isCorrect: false, capturedEv: 0, bestActionEv: 10 };

    expect(scoreAttempt({ ...miss, confidence: "LOW" })).toBe(63);
    expect(scoreAttempt({ ...miss, confidence: "MEDIUM" })).toBe(72);
    expect(scoreAttempt({ ...miss, confidence: "HIGH" })).toBe(80);
  });
});
