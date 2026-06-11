import { buildShareText } from "@/lib/explanation";
import {
  buildAttempt,
  getAttempt,
  getCompletedPuzzleIdsForSession,
  getPuzzleStats as getMemoryPuzzleStats,
  getSessionAttemptsFromMemory,
  recordAttempt
} from "@/lib/attemptStore";
import { getPrisma } from "@/lib/prisma";
import { getPuzzleById } from "@/lib/puzzleLoader";
import type {
  Confidence,
  MarketAttempt,
  MarketAttemptResponse,
  MarketPuzzle,
  MarketStats,
  TradeAction
} from "@/lib/marketTypes";

type StoredAttempt = {
  id: string;
  puzzleId: string;
  sessionId: string | null;
  selectedAnswer: string;
  confidence: Confidence;
  isCorrect: boolean;
  score: number;
  createdAt: Date;
};

function toAttemptResponse(
  puzzle: MarketPuzzle,
  attempt: MarketAttempt,
  duplicate: boolean
): MarketAttemptResponse {
  return {
    ...attempt,
    duplicate,
    shareText: buildShareText(puzzle, attempt)
  };
}

/** Rebuild the rich attempt view from the persisted row plus the puzzle. */
function fromStoredAttempt(
  puzzle: MarketPuzzle,
  attempt: StoredAttempt
): MarketAttempt {
  return buildAttempt(
    puzzle,
    attempt.sessionId ?? "",
    attempt.selectedAnswer as TradeAction,
    attempt.confidence,
    { id: attempt.id, createdAt: attempt.createdAt.toISOString() }
  );
}

function puzzlePersistencePayload(puzzle: MarketPuzzle) {
  return {
    id: puzzle.id,
    puzzleNumber: puzzle.puzzleNumber,
    publishDate: new Date(`${puzzle.publishDate}T00:00:00.000Z`),
    title: puzzle.title,
    difficulty: puzzle.difficulty,
    status: puzzle.status,
    prompt: puzzle.prompt,
    solution: puzzle.solution,
    explanation: puzzle.explanation
  };
}

async function ensurePuzzlePersisted(puzzle: MarketPuzzle) {
  const prisma = getPrisma();

  if (!prisma) return;

  const data = puzzlePersistencePayload(puzzle);

  await prisma.marketPuzzle.upsert({
    where: { id: puzzle.id },
    update: data,
    create: data
  });
}

async function findStoredAttempt(puzzleId: string, sessionId: string) {
  const prisma = getPrisma();

  if (!prisma) return null;

  return prisma.marketAttempt.findUnique({
    where: {
      puzzleId_sessionId: {
        puzzleId,
        sessionId
      }
    }
  });
}

export async function getSessionAttempt(
  puzzle: MarketPuzzle,
  sessionId: string
): Promise<MarketAttemptResponse | null> {
  const prisma = getPrisma();

  if (!prisma) {
    const attempt = getAttempt(puzzle.id, sessionId);
    return attempt ? toAttemptResponse(puzzle, attempt, false) : null;
  }

  const attempt = await findStoredAttempt(puzzle.id, sessionId);

  return attempt
    ? toAttemptResponse(puzzle, fromStoredAttempt(puzzle, attempt), false)
    : null;
}

export async function recordSessionAttempt({
  puzzle,
  sessionId,
  selectedAction,
  confidence
}: {
  puzzle: MarketPuzzle;
  sessionId: string;
  selectedAction: TradeAction;
  confidence: Confidence;
}): Promise<MarketAttemptResponse> {
  const prisma = getPrisma();

  if (!prisma) {
    const existing = getAttempt(puzzle.id, sessionId);
    const attempt = recordAttempt({ puzzle, sessionId, selectedAction, confidence });
    return toAttemptResponse(puzzle, attempt, Boolean(existing));
  }

  await ensurePuzzlePersisted(puzzle);

  const existing = await findStoredAttempt(puzzle.id, sessionId);

  if (existing) {
    return toAttemptResponse(puzzle, fromStoredAttempt(puzzle, existing), true);
  }

  const attempt = buildAttempt(puzzle, sessionId, selectedAction, confidence);

  try {
    const created = await prisma.marketAttempt.create({
      data: {
        puzzleId: puzzle.id,
        sessionId,
        selectedAnswer: selectedAction,
        confidence,
        isCorrect: attempt.isCorrect,
        score: attempt.score
      }
    });

    return toAttemptResponse(puzzle, fromStoredAttempt(puzzle, created), false);
  } catch (error) {
    const racedAttempt = await findStoredAttempt(puzzle.id, sessionId);

    if (racedAttempt) {
      return toAttemptResponse(puzzle, fromStoredAttempt(puzzle, racedAttempt), true);
    }

    throw error;
  }
}

export async function getMarketStats(puzzleId: string): Promise<MarketStats> {
  const prisma = getPrisma();

  if (!prisma) return getMemoryPuzzleStats(puzzleId);

  const [totalAttempts, correctAttempts] = await Promise.all([
    prisma.marketAttempt.count({ where: { puzzleId } }),
    prisma.marketAttempt.count({ where: { puzzleId, isCorrect: true } })
  ]);

  return {
    totalAttempts,
    correctAttempts,
    accuracy:
      totalAttempts === 0 ? null : Math.round((correctAttempts / totalAttempts) * 100)
  };
}

export async function getCompletedPuzzleIds(sessionId: string): Promise<Set<string>> {
  const prisma = getPrisma();

  if (!prisma) return getCompletedPuzzleIdsForSession(sessionId);

  const attempts = await prisma.marketAttempt.findMany({
    where: { sessionId },
    select: { puzzleId: true }
  });

  return new Set(attempts.map((attempt) => attempt.puzzleId));
}

/** Every attempt this session has made, oldest first, as rich attempt views. */
export async function getSessionAttempts(sessionId: string): Promise<MarketAttempt[]> {
  const prisma = getPrisma();

  if (!prisma) {
    return getSessionAttemptsFromMemory(sessionId).sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    );
  }

  const rows = await prisma.marketAttempt.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" }
  });

  // Rebuild rich views from each stored row plus its puzzle (skip orphans).
  return rows.flatMap((row) => {
    const puzzle = getPuzzleById(row.puzzleId);
    return puzzle ? [fromStoredAttempt(puzzle, row)] : [];
  });
}
