import { expectedValue } from "@/lib/engine";
import { scoreAttempt } from "@/lib/marketScoring";
import type {
  Confidence,
  MarketAttempt,
  MarketPuzzle,
  MarketStats,
  TradeAction
} from "@/lib/marketTypes";

type AttemptStore = Map<string, MarketAttempt>;

const globalForAttempts = globalThis as typeof globalThis & {
  miniMarketAttempts?: AttemptStore;
};

const attempts =
  globalForAttempts.miniMarketAttempts ??
  (globalForAttempts.miniMarketAttempts = new Map<string, MarketAttempt>());

function attemptKey(puzzleId: string, sessionId: string): string {
  return `${puzzleId}:${sessionId}`;
}

/** Build the full attempt view from a puzzle and a chosen action. */
export function buildAttempt(
  puzzle: MarketPuzzle,
  sessionId: string,
  selectedAction: TradeAction,
  confidence: Confidence,
  overrides: Partial<Pick<MarketAttempt, "id" | "createdAt">> = {}
): MarketAttempt {
  const { fairValue, price, bestAction, bestActionEv } = puzzle.solution;
  const isCorrect = selectedAction === bestAction;
  const capturedEv = expectedValue(selectedAction, fairValue, price);

  return {
    id: overrides.id ?? crypto.randomUUID(),
    puzzleId: puzzle.id,
    sessionId,
    selectedAction,
    confidence,
    isCorrect,
    score: scoreAttempt({
      isCorrect,
      confidence,
      capturedEv,
      bestActionEv,
      payout: puzzle.prompt.payout
    }),
    capturedEv,
    bestAction,
    bestActionEv,
    fairValue,
    price,
    explanation: puzzle.explanation,
    createdAt: overrides.createdAt ?? new Date().toISOString()
  };
}

export function getAttempt(
  puzzleId: string,
  sessionId: string
): MarketAttempt | undefined {
  return attempts.get(attemptKey(puzzleId, sessionId));
}

export function recordAttempt({
  puzzle,
  sessionId,
  selectedAction,
  confidence
}: {
  puzzle: MarketPuzzle;
  sessionId: string;
  selectedAction: TradeAction;
  confidence: Confidence;
}): MarketAttempt {
  const existing = getAttempt(puzzle.id, sessionId);

  if (existing) return existing;

  const attempt = buildAttempt(puzzle, sessionId, selectedAction, confidence);
  attempts.set(attemptKey(puzzle.id, sessionId), attempt);
  return attempt;
}

export function getPuzzleStats(puzzleId: string): MarketStats {
  const puzzleAttempts = [...attempts.values()].filter(
    (attempt) => attempt.puzzleId === puzzleId
  );
  const totalAttempts = puzzleAttempts.length;
  const correctAttempts = puzzleAttempts.filter((attempt) => attempt.isCorrect).length;

  return {
    totalAttempts,
    correctAttempts,
    accuracy:
      totalAttempts === 0 ? null : Math.round((correctAttempts / totalAttempts) * 100)
  };
}

export function getCompletedPuzzleIdsForSession(sessionId: string): Set<string> {
  return new Set(
    [...attempts.values()]
      .filter((attempt) => attempt.sessionId === sessionId)
      .map((attempt) => attempt.puzzleId)
  );
}

export function getSessionAttemptsFromMemory(sessionId: string): MarketAttempt[] {
  return [...attempts.values()].filter((attempt) => attempt.sessionId === sessionId);
}
