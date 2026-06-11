import { execFileSync } from "node:child_process";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketPuzzles } from "@/data/puzzles";
import { getPrisma, disconnectPrisma } from "@/lib/prisma";
import {
  getCompletedPuzzleIds,
  getMarketStats,
  getSessionAttempt,
  getSessionAttempts,
  recordSessionAttempt
} from "@/lib/marketService";
import { TRADE_ACTIONS } from "@/lib/marketTypes";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const originalDatabaseUrl = process.env.DATABASE_URL;
const describeWithPostgres = testDatabaseUrl ? describe : describe.skip;

function requireTestDatabaseUrl(): string {
  if (!testDatabaseUrl) {
    throw new Error("TEST_DATABASE_URL is required for Postgres integration tests.");
  }

  return testDatabaseUrl;
}

function prismaBin(): string {
  return path.join(
    process.cwd(),
    "node_modules",
    ".bin",
    process.platform === "win32" ? "prisma.cmd" : "prisma"
  );
}

function applyMigrations(databaseUrl: string) {
  execFileSync(prismaBin(), ["migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: "pipe"
  });
}

describeWithPostgres("market service with Prisma/Postgres", () => {
  beforeAll(async () => {
    const databaseUrl = requireTestDatabaseUrl();

    process.env.DATABASE_URL = databaseUrl;
    await disconnectPrisma();
    applyMigrations(databaseUrl);
  }, 30_000);

  afterAll(async () => {
    await disconnectPrisma();

    if (originalDatabaseUrl) {
      process.env.DATABASE_URL = originalDatabaseUrl;
    } else {
      delete process.env.DATABASE_URL;
    }
  });

  it("records, deduplicates, and reads attempts through the production Prisma path", async () => {
    const puzzle = marketPuzzles[0];
    const sessionId = `postgres-${crypto.randomUUID()}`;
    const best = puzzle.solution.bestAction;
    const other = TRADE_ACTIONS.find((action) => action !== best)!;
    const beforeStats = await getMarketStats(puzzle.id);

    const firstAttempt = await recordSessionAttempt({
      puzzle,
      sessionId,
      selectedAction: best,
      confidence: "HIGH"
    });

    const duplicateAttempt = await recordSessionAttempt({
      puzzle,
      sessionId,
      selectedAction: other,
      confidence: "LOW"
    });

    const [hydratedAttempt, completedPuzzleIds, sessionAttempts, afterStats] =
      await Promise.all([
        getSessionAttempt(puzzle, sessionId),
        getCompletedPuzzleIds(sessionId),
        getSessionAttempts(sessionId),
        getMarketStats(puzzle.id)
      ]);

    const prisma = getPrisma();
    const storedAttempt = await prisma?.marketAttempt.findUnique({
      where: {
        puzzleId_sessionId: {
          puzzleId: puzzle.id,
          sessionId
        }
      }
    });

    expect(firstAttempt.duplicate).toBe(false);
    expect(firstAttempt.selectedAction).toBe(best);
    expect(firstAttempt.score).toBe(100);

    expect(duplicateAttempt.duplicate).toBe(true);
    expect(duplicateAttempt.id).toBe(firstAttempt.id);
    expect(duplicateAttempt.selectedAction).toBe(best);

    expect(hydratedAttempt?.id).toBe(firstAttempt.id);
    expect(completedPuzzleIds.has(puzzle.id)).toBe(true);
    expect(sessionAttempts.map((attempt) => attempt.id)).toEqual([firstAttempt.id]);

    expect(afterStats.totalAttempts).toBe(beforeStats.totalAttempts + 1);
    expect(afterStats.correctAttempts).toBe(beforeStats.correctAttempts + 1);
    expect(afterStats.accuracy).toBe(
      Math.round((afterStats.correctAttempts / afterStats.totalAttempts) * 100)
    );

    expect(storedAttempt?.selectedAnswer).toBe(best);
    expect(storedAttempt?.score).toBe(firstAttempt.score);
  });
});
