/** Public surface of the One Good Trade inference + valuation engine. */
export {
  posterior,
  likelihoodRatio,
  directionalSignal,
  type Signal,
  type SignalDirection
} from "@/lib/engine/bayes";
export { fairValue, DEFAULT_PAYOUT, type FairValueInput } from "@/lib/engine/fairValue";
export {
  ACTIONS,
  expectedValue,
  bestAction,
  evRegret,
  type Action,
  type ActionEvaluation
} from "@/lib/engine/ev";
