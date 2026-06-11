/**
 * Bayesian inference over a single binary event.
 *
 * The generative model is deliberately explicit so that every number the game
 * shows is *derived*, not authored:
 *
 *   - There is one hidden binary event E (e.g. "demand is high").
 *   - We hold a prior belief P(E = true).
 *   - We observe a set of noisy signals. Each signal is summarised by how
 *     likely that observation is under each hypothesis: P(obs | E = true) and
 *     P(obs | E = false).
 *   - Signals are assumed conditionally independent given E. This is the one
 *     modelling assumption we make, and we state it openly.
 *
 * Under those assumptions the posterior follows from Bayes' rule in odds form:
 *
 *   posterior_odds = prior_odds * Π_i ( P(obs_i | true) / P(obs_i | false) )
 *
 * We compute in log space for numerical stability, then convert back to a
 * probability. The result is verified against a Monte-Carlo simulation of the
 * same generative model in the test suite.
 */

export type Signal = {
  /** Stable identifier, used to explain which signals moved the belief. */
  id: string;
  /** P(this observation | event = true). Must be in (0, 1]. */
  likelihoodIfTrue: number;
  /** P(this observation | event = false). Must be in (0, 1]. */
  likelihoodIfFalse: number;
};

export type SignalDirection = "up" | "down";

function assertProbability(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0 || value >= 1) {
    throw new RangeError(
      `${name} must be a probability in the open interval (0, 1), got ${value}.`
    );
  }
}

function assertLikelihood(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0 || value > 1) {
    throw new RangeError(`${name} must be a likelihood in (0, 1], got ${value}.`);
  }
}

/** Likelihood ratio P(obs | true) / P(obs | false) for a single signal. */
export function likelihoodRatio(signal: Signal): number {
  assertLikelihood(signal.likelihoodIfTrue, `signal "${signal.id}" likelihoodIfTrue`);
  assertLikelihood(signal.likelihoodIfFalse, `signal "${signal.id}" likelihoodIfFalse`);
  return signal.likelihoodIfTrue / signal.likelihoodIfFalse;
}

/**
 * Posterior P(event = true | signals).
 *
 * With no signals this returns the prior unchanged. Diagnostic signals
 * (likelihood ratio > 1) push the belief up; contrary signals push it down;
 * non-diagnostic signals (ratio == 1) leave it untouched.
 */
export function posterior(prior: number, signals: readonly Signal[]): number {
  assertProbability(prior, "prior");

  let logOdds = Math.log(prior) - Math.log(1 - prior);

  for (const signal of signals) {
    assertLikelihood(signal.likelihoodIfTrue, `signal "${signal.id}" likelihoodIfTrue`);
    assertLikelihood(
      signal.likelihoodIfFalse,
      `signal "${signal.id}" likelihoodIfFalse`
    );
    logOdds += Math.log(signal.likelihoodIfTrue) - Math.log(signal.likelihoodIfFalse);
  }

  // Logistic of the posterior log-odds, i.e. odds / (1 + odds).
  return 1 / (1 + Math.exp(-logOdds));
}

/**
 * Build a signal from a directional reading and a reliability.
 *
 * `reliability` is the chance the signal points the right way, i.e.
 * P(reads "up" | event = true) = P(reads "down" | event = false) = reliability.
 * A reliability near 0.5 is noise; near 1 is a strong tell.
 */
export function directionalSignal(
  id: string,
  direction: SignalDirection,
  reliability: number
): Signal {
  assertProbability(reliability, `signal "${id}" reliability`);

  return direction === "up"
    ? { id, likelihoodIfTrue: reliability, likelihoodIfFalse: 1 - reliability }
    : { id, likelihoodIfTrue: 1 - reliability, likelihoodIfFalse: reliability };
}
