/**
 * Fair value of a binary payoff asset.
 *
 * The asset pays `payout` if the event happens and 0 otherwise, so its
 * risk-neutral fair value is simply the payout scaled by the posterior
 * probability of the event.
 */
import { posterior, type Signal } from "@/lib/engine/bayes";

/** Default payout for a winning contract, in the game's play currency. */
export const DEFAULT_PAYOUT = 100;

export type FairValueInput = {
  prior: number;
  signals: readonly Signal[];
  /** Payout if the event happens. Defaults to {@link DEFAULT_PAYOUT}. */
  payout?: number;
};

export function fairValue({
  prior,
  signals,
  payout = DEFAULT_PAYOUT
}: FairValueInput): number {
  if (!Number.isFinite(payout) || payout <= 0) {
    throw new RangeError(`payout must be a positive number, got ${payout}.`);
  }

  return payout * posterior(prior, signals);
}
