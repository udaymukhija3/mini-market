import {
  bestAction,
  directionalSignal,
  expectedValue,
  posterior,
  type Signal
} from "@/lib/engine";
import {
  DIFFICULTIES,
  TRADE_ACTIONS,
  type MarketPuzzle,
  type SolvedSignal
} from "@/lib/marketTypes";

const PAYOUT = 100;

function requireText(errors: string[], field: string, value: unknown): void {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(`${field} must be a non-empty string.`);
  }
}

function requireInteger(
  errors: string[],
  field: string,
  value: unknown,
  { min, max }: { min?: number; max?: number } = {}
): void {
  if (!Number.isInteger(value)) {
    errors.push(`${field} must be an integer.`);
    return;
  }
  const n = value as number;
  if (min !== undefined && n < min) errors.push(`${field} must be >= ${min}.`);
  if (max !== undefined && n > max) errors.push(`${field} must be <= ${max}.`);
}

function requireProbability(errors: string[], field: string, value: unknown): void {
  if (typeof value !== "number" || !(value > 0 && value < 1)) {
    errors.push(`${field} must be a probability in (0, 1).`);
  }
}

/** Recompute the engine's view of a solved signal so we can check it. */
function engineSignalFrom(signal: SolvedSignal): Signal {
  return directionalSignal(signal.id, signal.direction, signal.reliability);
}

export function validateMarketPuzzle(puzzle: MarketPuzzle): string[] {
  const errors: string[] = [];
  const label = `Puzzle ${puzzle.id}`;

  requireText(errors, `${label}.id`, puzzle.id);
  requireText(errors, `${label}.title`, puzzle.title);

  requireInteger(errors, `${label}.puzzleNumber`, puzzle.puzzleNumber, { min: 1 });

  if (!/^\d{4}-\d{2}-\d{2}$/.test(puzzle.publishDate)) {
    errors.push(`${label}.publishDate must use YYYY-MM-DD.`);
  }

  if (!DIFFICULTIES.includes(puzzle.difficulty)) {
    errors.push(`${label}.difficulty is invalid.`);
  }

  if (!["DRAFT", "PUBLISHED", "ARCHIVED"].includes(puzzle.status)) {
    errors.push(`${label}.status is invalid.`);
  }

  const { prompt, solution, explanation } = puzzle;

  // --- Prompt -----------------------------------------------------------
  requireText(errors, `${label}.prompt.assetName`, prompt.assetName);
  requireText(errors, `${label}.prompt.eventDescription`, prompt.eventDescription);
  requireText(errors, `${label}.prompt.question`, prompt.question);
  requireInteger(errors, `${label}.prompt.payout`, prompt.payout, { min: 1 });
  requireInteger(errors, `${label}.prompt.price`, prompt.price, {
    min: 0,
    max: prompt.payout
  });

  if (!Array.isArray(prompt.signals) || prompt.signals.length === 0) {
    errors.push(`${label}.prompt.signals must include at least one signal.`);
  } else {
    prompt.signals.forEach((signal, index) => {
      requireText(errors, `${label}.prompt.signals[${index}].id`, signal.id);
      requireText(errors, `${label}.prompt.signals[${index}].label`, signal.label);
    });
  }

  // --- Solution structure ----------------------------------------------
  requireProbability(errors, `${label}.solution.prior`, solution.prior);
  if (!TRADE_ACTIONS.includes(solution.bestAction)) {
    errors.push(`${label}.solution.bestAction is invalid.`);
  }
  solution.signals.forEach((signal, index) => {
    if (signal.direction !== "up" && signal.direction !== "down") {
      errors.push(`${label}.solution.signals[${index}].direction is invalid.`);
    }
    requireProbability(
      errors,
      `${label}.solution.signals[${index}].reliability`,
      signal.reliability
    );
  });

  // Stop before semantic checks if the structure is already broken, since the
  // engine helpers assume valid probabilities.
  if (errors.length > 0) return errors;

  // --- Logical consistency with the engine -----------------------------
  // The whole point of generating puzzles is that the answer key is provable.
  const engineSignals = solution.signals.map(engineSignalFrom);
  const probability = posterior(solution.prior, engineSignals);
  const expectedFairValue = Math.round(PAYOUT * probability);

  if (Math.abs(probability - solution.eventProbability) > 0.01) {
    errors.push(
      `${label}.solution.eventProbability (${solution.eventProbability}) does not match the posterior (${probability.toFixed(4)}).`
    );
  }

  if (solution.fairValue !== expectedFairValue) {
    errors.push(
      `${label}.solution.fairValue (${solution.fairValue}) should be ${expectedFairValue}.`
    );
  }

  if (solution.price !== prompt.price) {
    errors.push(`${label}.solution.price must match prompt.price.`);
  }

  const expectedBest = bestAction(
    solution.fairValue,
    solution.price,
    solution.edgeBand
  );

  if (expectedBest.action !== solution.bestAction) {
    errors.push(
      `${label}.solution.bestAction (${solution.bestAction}) should be ${expectedBest.action}.`
    );
  }

  const expectedBestEv = expectedValue(
    solution.bestAction,
    solution.fairValue,
    solution.price
  );
  if (solution.bestActionEv !== expectedBestEv) {
    errors.push(
      `${label}.solution.bestActionEv (${solution.bestActionEv}) should be ${expectedBestEv}.`
    );
  }

  if (prompt.signals.length !== solution.signals.length) {
    errors.push(`${label}: prompt and solution signal counts differ.`);
  }

  // --- Explanation ------------------------------------------------------
  requireText(errors, `${label}.explanation.short`, explanation.short);
  requireText(errors, `${label}.explanation.fairValueRead`, explanation.fairValueRead);
  requireText(errors, `${label}.explanation.topSignals`, explanation.topSignals);
  requireText(errors, `${label}.explanation.lesson`, explanation.lesson);
  requireText(
    errors,
    `${label}.explanation.temptingMistake`,
    explanation.temptingMistake
  );

  return errors;
}

export function validateMarketPuzzles(puzzles: MarketPuzzle[]): string[] {
  const errors = puzzles.flatMap(validateMarketPuzzle);
  const ids = new Set<string>();
  const numbers = new Set<number>();
  const dates = new Set<string>();

  for (const puzzle of puzzles) {
    if (ids.has(puzzle.id)) errors.push(`Duplicate puzzle id: ${puzzle.id}.`);
    if (numbers.has(puzzle.puzzleNumber)) {
      errors.push(`Duplicate puzzle number: ${puzzle.puzzleNumber}.`);
    }
    if (dates.has(puzzle.publishDate)) {
      errors.push(`Duplicate publish date: ${puzzle.publishDate}.`);
    }

    ids.add(puzzle.id);
    numbers.add(puzzle.puzzleNumber);
    dates.add(puzzle.publishDate);
  }

  return errors;
}
