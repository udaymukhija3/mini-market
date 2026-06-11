/**
 * Expected value of a trade against a quoted price.
 *
 * Given a fair value and the market's price, a player can BUY (pay the price to
 * receive the asset), SELL (receive the price to deliver the asset), or PASS.
 * Per unit:
 *
 *   EV(BUY)  = fairValue - price   (you gain when the asset is worth more than you paid)
 *   EV(SELL) = price - fairValue   (you gain when you sold above fair value)
 *   EV(PASS) = 0
 *
 * The best action is the one with the highest EV, but only if its edge clears
 * an `edgeBand` — a no-trade zone that models transaction cost / required margin
 * of safety. Inside the band the disciplined move is to PASS.
 */

export const ACTIONS = ["BUY", "SELL", "PASS"] as const;
export type Action = (typeof ACTIONS)[number];

export type ActionEvaluation = {
  action: Action;
  /** Expected value per unit of taking `action` at this price. */
  ev: number;
};

export function expectedValue(
  action: Action,
  fairValue: number,
  price: number
): number {
  switch (action) {
    case "BUY":
      return fairValue - price;
    case "SELL":
      return price - fairValue;
    case "PASS":
      return 0;
  }
}

/**
 * The EV-maximising action, with a symmetric no-trade band around fair value.
 *
 * `edgeBand` is the minimum edge (in payout units) required to justify a trade.
 * With the default band of 0, any non-zero edge trades and an exactly fair
 * price passes.
 */
export function bestAction(
  fairValue: number,
  price: number,
  edgeBand = 0
): ActionEvaluation {
  if (!Number.isFinite(edgeBand) || edgeBand < 0) {
    throw new RangeError(`edgeBand must be a non-negative number, got ${edgeBand}.`);
  }

  const buyEv = fairValue - price;

  if (buyEv > edgeBand) {
    return { action: "BUY", ev: buyEv };
  }

  if (-buyEv > edgeBand) {
    return { action: "SELL", ev: -buyEv };
  }

  return { action: "PASS", ev: 0 };
}

/** EV the player captured relative to the best available EV (>= 0; 0 is optimal). */
export function evRegret(
  chosen: Action,
  fairValue: number,
  price: number,
  edgeBand = 0
): number {
  const best = bestAction(fairValue, price, edgeBand);
  return best.ev - expectedValue(chosen, fairValue, price);
}
