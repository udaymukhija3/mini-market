/**
 * Procedural generator for One Good Trade puzzles.
 *
 * A puzzle is built entirely from the engine: we sample a hidden event prior and
 * a set of noisy signals, let the engine compute the posterior and fair value,
 * then quote a price that sits in a buy / sell / pass zone. Because everything is
 * derived, the answer key and explanation are guaranteed consistent with the
 * math — no hand authoring, and the validator can prove it (see puzzleValidation).
 */
import { bestAction, directionalSignal, posterior, type Signal } from "@/lib/engine";
import { Rng } from "@/lib/rng";
import { SCENARIOS } from "@/lib/puzzleContent";
import type {
  Difficulty,
  MarketPuzzle,
  PublicSignal,
  PuzzleExplanation,
  PuzzleSolution,
  PuzzleStatus,
  SolvedSignal,
  TradeAction
} from "@/lib/marketTypes";

const PAYOUT = 100;
const EDGE_BAND = 4;

export type GeneratePuzzleOptions = {
  seed: number;
  puzzleNumber: number;
  publishDate: string;
  status?: PuzzleStatus;
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function difficultyFor(action: TradeAction, edge: number): Difficulty {
  if (action === "PASS") return edge <= 1 ? "MEDIUM" : "HARD";
  if (edge >= 14) return "EASY";
  if (edge >= 7) return "MEDIUM";
  return "HARD";
}

function buildExplanation(
  prior: number,
  probability: number,
  fairValue: number,
  price: number,
  action: TradeAction,
  solvedSignals: SolvedSignal[]
): PuzzleExplanation {
  const pct = Math.round(probability * 100);
  const basePct = Math.round(prior * 100);
  const ranked = [...solvedSignals].sort(
    (a, b) => Math.abs(b.impact) - Math.abs(a.impact)
  );
  const movers = ranked
    .slice(0, 2)
    .map((signal) => `“${signal.label.replace(/\.$/, "")}”`)
    .join(" and ");

  const verdict: Record<TradeAction, string> = {
    BUY: "it is underpricing the contract — the edge is to buy.",
    SELL: "it is overpricing the contract — the edge is to sell.",
    PASS: "it sits close to fair value, leaving no real edge — pass."
  };

  const lesson: Record<TradeAction, string> = {
    BUY: "When the crowd underreacts to the signals, fair value sits above the quote. Buy the gap.",
    SELL: "A price above fair value is a gift to the seller. You get paid to take the other side.",
    PASS: "Not every market has an edge. Discipline means passing when price ≈ value."
  };

  const temptingMistake: Record<TradeAction, string> = {
    BUY: "Passing because the quote merely felt high, instead of comparing it to fair value.",
    SELL: "Buying a loud story at a price that already overshoots its odds.",
    PASS: "Forcing a trade when the edge is smaller than the noise."
  };

  return {
    short: `The signals imply roughly a ${pct}% chance, a fair value near ₹${fairValue}. The market quoted ₹${price}, so ${verdict[action]}`,
    fairValueRead: `Starting from a ${basePct}% base rate, the signals move the probability to about ${pct}%, which is ₹${fairValue} on a ₹${PAYOUT} payout.`,
    topSignals: `Most of the move came from ${movers}.`,
    lesson: lesson[action],
    temptingMistake: temptingMistake[action]
  };
}

export function generatePuzzle({
  seed,
  puzzleNumber,
  publishDate,
  status = "PUBLISHED"
}: GeneratePuzzleOptions): MarketPuzzle {
  const rng = new Rng(seed);
  const scenario = rng.pick(SCENARIOS);

  const prior = round2(clamp(scenario.baseRate + rng.range(-0.1, 0.1), 0.3, 0.7));
  const signalCount = rng.int(3, Math.min(5, scenario.signals.length));
  const templates = rng.sample(scenario.signals, signalCount);

  const engineSignals: Signal[] = [];
  const solvedSignals: SolvedSignal[] = [];
  const publicSignals: PublicSignal[] = [];

  for (const template of templates) {
    const direction: "up" | "down" = rng.chance(0.5) ? "up" : "down";
    const reliability = round2(
      rng.range(template.minReliability, template.maxReliability)
    );
    const label = direction === "up" ? template.up : template.down;
    const engineSignal = directionalSignal(template.id, direction, reliability);

    engineSignals.push(engineSignal);
    publicSignals.push({ id: template.id, label });
    solvedSignals.push({
      id: template.id,
      label,
      direction,
      reliability,
      impact: round2(
        Math.log(engineSignal.likelihoodIfTrue / engineSignal.likelihoodIfFalse)
      )
    });
  }

  const probability = posterior(prior, engineSignals);
  const fairValue = Math.round(PAYOUT * probability);

  // Quote a price that lands in a buy / sell / pass zone, then read the truth
  // back off the rounded numbers so the stored answer is always consistent.
  const roll = rng.float();
  let price: number;
  if (roll < 0.4) {
    price = fairValue - rng.int(EDGE_BAND + 1, EDGE_BAND + 18);
  } else if (roll < 0.8) {
    price = fairValue + rng.int(EDGE_BAND + 1, EDGE_BAND + 18);
  } else {
    price = fairValue + rng.int(-EDGE_BAND, EDGE_BAND);
  }
  price = clamp(price, 1, PAYOUT - 1);

  const best = bestAction(fairValue, price, EDGE_BAND);
  const edge = Math.abs(fairValue - price);
  const difficulty = difficultyFor(best.action, edge);
  const title = rng.pick(scenario.titles);

  const solution: PuzzleSolution = {
    prior,
    eventProbability: round2(probability),
    fairValue,
    price,
    edgeBand: EDGE_BAND,
    bestAction: best.action,
    bestActionEv: best.ev,
    signals: solvedSignals
  };

  return {
    id: `ogt-${String(puzzleNumber).padStart(3, "0")}`,
    puzzleNumber,
    publishDate,
    title,
    difficulty,
    status,
    prompt: {
      assetName: scenario.assetName,
      eventDescription: scenario.eventDescription,
      payout: PAYOUT,
      signals: publicSignals,
      price,
      question: "Buy, sell, or pass?"
    },
    solution,
    explanation: buildExplanation(
      prior,
      probability,
      fairValue,
      price,
      best.action,
      solvedSignals
    )
  };
}
