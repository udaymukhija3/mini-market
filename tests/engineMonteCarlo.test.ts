import { describe, expect, it } from "vitest";
import { posterior, type Signal } from "@/lib/engine";
import { mulberry32 } from "@/lib/rng";

/**
 * Verify the analytic posterior against a Monte-Carlo simulation of the exact
 * same generative model. The simulation never touches the Bayes formula: it
 * samples the hidden event and each signal observation, keeps only the runs
 * whose signal pattern matches what we "observed" (rejection sampling), and
 * reads off the fraction of accepted runs in which the event was true. If the
 * closed-form posterior is right, those two numbers must agree.
 */

type GenerativeSignal = {
  id: string;
  /** P(reads "up" | event = true). */
  pUpIfTrue: number;
  /** P(reads "up" | event = false). */
  pUpIfFalse: number;
  /** The reading we actually observed for this signal. */
  observed: "up" | "down";
};

/** Translate the observed readings into the engine's per-observation likelihoods. */
function toSignals(model: GenerativeSignal[]): Signal[] {
  return model.map((s) => {
    const upObserved = s.observed === "up";
    return {
      id: s.id,
      likelihoodIfTrue: upObserved ? s.pUpIfTrue : 1 - s.pUpIfTrue,
      likelihoodIfFalse: upObserved ? s.pUpIfFalse : 1 - s.pUpIfFalse
    };
  });
}

function simulatePosterior(
  prior: number,
  model: GenerativeSignal[],
  samples: number,
  seed: number
): { estimate: number; accepted: number } {
  const rng = mulberry32(seed);
  let accepted = 0;
  let acceptedTrue = 0;

  for (let i = 0; i < samples; i++) {
    const eventTrue = rng() < prior;

    let matches = true;
    for (const s of model) {
      const pUp = eventTrue ? s.pUpIfTrue : s.pUpIfFalse;
      const reading = rng() < pUp ? "up" : "down";
      if (reading !== s.observed) {
        matches = false;
        break;
      }
    }

    if (matches) {
      accepted++;
      if (eventTrue) acceptedTrue++;
    }
  }

  return { estimate: acceptedTrue / accepted, accepted };
}

describe("posterior vs Monte-Carlo simulation", () => {
  it("matches rejection-sampled posteriors for a multi-signal model", () => {
    const prior = 0.4;
    const model: GenerativeSignal[] = [
      { id: "s1", pUpIfTrue: 0.8, pUpIfFalse: 0.3, observed: "up" },
      { id: "s2", pUpIfTrue: 0.7, pUpIfFalse: 0.4, observed: "up" },
      { id: "s3", pUpIfTrue: 0.6, pUpIfFalse: 0.5, observed: "down" }
    ];

    const analytic = posterior(prior, toSignals(model));
    const { estimate, accepted } = simulatePosterior(prior, model, 2_000_000, 0x5eed);

    expect(accepted).toBeGreaterThan(50_000);
    expect(estimate).toBeCloseTo(analytic, 2); // within ~0.005
  }, 30_000);

  it("matches for a single strong signal", () => {
    const prior = 0.5;
    const model: GenerativeSignal[] = [
      { id: "tell", pUpIfTrue: 0.9, pUpIfFalse: 0.2, observed: "up" }
    ];

    const analytic = posterior(prior, toSignals(model));
    const { estimate, accepted } = simulatePosterior(prior, model, 1_500_000, 0xc0ffee);

    expect(accepted).toBeGreaterThan(50_000);
    expect(estimate).toBeCloseTo(analytic, 2);
  }, 30_000);
});
