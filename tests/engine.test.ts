import { describe, expect, it } from "vitest";
import {
  bestAction,
  directionalSignal,
  evRegret,
  expectedValue,
  fairValue,
  likelihoodRatio,
  posterior,
  type Signal
} from "@/lib/engine";

describe("posterior", () => {
  it("returns the prior unchanged when there are no signals", () => {
    expect(posterior(0.42, [])).toBeCloseTo(0.42, 12);
  });

  it("leaves the belief unchanged for a non-diagnostic signal", () => {
    const noise = directionalSignal("noise", "up", 0.5);
    expect(posterior(0.3, [noise])).toBeCloseTo(0.3, 12);
  });

  it("raises belief for a supporting signal and lowers it for a contrary one", () => {
    const prior = 0.5;
    const up = directionalSignal("up", "up", 0.8);
    const down = directionalSignal("down", "down", 0.8);

    expect(posterior(prior, [up])).toBeGreaterThan(prior);
    expect(posterior(prior, [down])).toBeLessThan(prior);
  });

  it("composes independent signals multiplicatively in odds space", () => {
    const prior = 0.4;
    const priorOdds = prior / (1 - prior);
    const s1 = directionalSignal("s1", "up", 0.7);
    const s2 = directionalSignal("s2", "down", 0.65);

    const p = posterior(prior, [s1, s2]);
    const expectedOdds = priorOdds * likelihoodRatio(s1) * likelihoodRatio(s2);
    const expectedPosterior = expectedOdds / (1 + expectedOdds);

    expect(p).toBeCloseTo(expectedPosterior, 12);
  });

  it("stays inside (0, 1) for ordinary evidence", () => {
    const signals: Signal[] = Array.from({ length: 6 }, (_, i) =>
      directionalSignal(`s${i}`, "up", 0.8)
    );
    const p = posterior(0.5, signals);

    expect(p).toBeGreaterThan(0);
    expect(p).toBeLessThan(1);
    expect(p).toBeGreaterThan(0.99);
  });

  it("saturates toward certainty under overwhelming evidence", () => {
    // With enough strong signals the true posterior is ~1 - 1e-16, which floats
    // round to exactly 1.0. The engine reports pure Bayes; guarding against
    // degenerate 0/1 belongs to the calibration layer, not here.
    const signals: Signal[] = Array.from({ length: 25 }, (_, i) =>
      directionalSignal(`s${i}`, "up", 0.95)
    );
    const p = posterior(0.5, signals);

    expect(p).toBeGreaterThan(0.999);
    expect(p).toBeLessThanOrEqual(1);
  });

  it("rejects priors outside the open unit interval", () => {
    expect(() => posterior(0, [])).toThrow(RangeError);
    expect(() => posterior(1, [])).toThrow(RangeError);
    expect(() => posterior(Number.NaN, [])).toThrow(RangeError);
  });

  it("rejects degenerate likelihoods", () => {
    const broken: Signal = { id: "x", likelihoodIfTrue: 0, likelihoodIfFalse: 0.5 };
    expect(() => posterior(0.5, [broken])).toThrow(RangeError);
  });
});

describe("directionalSignal", () => {
  it("encodes reliability as the chance of pointing the right way", () => {
    const up = directionalSignal("u", "up", 0.8);
    expect(up.likelihoodIfTrue).toBeCloseTo(0.8, 12);
    expect(up.likelihoodIfFalse).toBeCloseTo(0.2, 12);

    const down = directionalSignal("d", "down", 0.8);
    expect(down.likelihoodIfTrue).toBeCloseTo(0.2, 12);
    expect(down.likelihoodIfFalse).toBeCloseTo(0.8, 12);
  });

  it("rejects reliabilities outside (0, 1)", () => {
    expect(() => directionalSignal("x", "up", 1)).toThrow(RangeError);
    expect(() => directionalSignal("x", "up", 0)).toThrow(RangeError);
  });
});

describe("fairValue", () => {
  it("scales the posterior by the payout", () => {
    const up = directionalSignal("up", "up", 0.75);
    const expected = 100 * posterior(0.5, [up]);
    expect(fairValue({ prior: 0.5, signals: [up] })).toBeCloseTo(expected, 12);
  });

  it("honours a custom payout", () => {
    expect(fairValue({ prior: 0.5, signals: [], payout: 250 })).toBeCloseTo(125, 12);
  });

  it("rejects a non-positive payout", () => {
    expect(() => fairValue({ prior: 0.5, signals: [], payout: 0 })).toThrow(RangeError);
  });
});

describe("expectedValue and bestAction", () => {
  it("computes per-unit EV for each action", () => {
    expect(expectedValue("BUY", 67, 58)).toBe(9);
    expect(expectedValue("SELL", 67, 58)).toBe(-9);
    expect(expectedValue("PASS", 67, 58)).toBe(0);
  });

  it("buys when the asset is underpriced", () => {
    expect(bestAction(67, 58)).toEqual({ action: "BUY", ev: 9 });
  });

  it("sells when the asset is overpriced", () => {
    expect(bestAction(40, 55)).toEqual({ action: "SELL", ev: 15 });
  });

  it("passes when the price is exactly fair", () => {
    expect(bestAction(50, 50)).toEqual({ action: "PASS", ev: 0 });
  });

  it("passes inside the no-trade band and trades just outside it", () => {
    expect(bestAction(53, 50, 5).action).toBe("PASS");
    expect(bestAction(56, 50, 5)).toEqual({ action: "BUY", ev: 6 });
  });

  it("rejects a negative edge band", () => {
    expect(() => bestAction(50, 50, -1)).toThrow(RangeError);
  });
});

describe("evRegret", () => {
  it("is zero for the optimal action and positive otherwise", () => {
    expect(evRegret("BUY", 67, 58)).toBeCloseTo(0, 12);
    expect(evRegret("PASS", 67, 58)).toBeCloseTo(9, 12);
    expect(evRegret("SELL", 67, 58)).toBeCloseTo(18, 12);
  });
});
