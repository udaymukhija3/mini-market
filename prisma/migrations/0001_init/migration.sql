CREATE TYPE "Confidence" AS ENUM ('LOW', 'MEDIUM', 'HIGH');
CREATE TYPE "PuzzleStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

CREATE TABLE "MarketPuzzle" (
  "id" TEXT NOT NULL,
  "puzzleNumber" INTEGER NOT NULL,
  "publishDate" TIMESTAMP(3) NOT NULL,
  "title" TEXT NOT NULL,
  "difficulty" "Difficulty" NOT NULL DEFAULT 'MEDIUM',
  "status" "PuzzleStatus" NOT NULL DEFAULT 'DRAFT',
  "prompt" JSONB NOT NULL,
  "solution" JSONB NOT NULL,
  "explanation" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "MarketPuzzle_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MarketAttempt" (
  "id" TEXT NOT NULL,
  "puzzleId" TEXT NOT NULL,
  "userId" TEXT,
  "sessionId" TEXT,
  "selectedAnswer" TEXT NOT NULL,
  "confidence" "Confidence" NOT NULL,
  "isCorrect" BOOLEAN NOT NULL,
  "score" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "MarketAttempt_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MarketPuzzle_puzzleNumber_key" ON "MarketPuzzle"("puzzleNumber");
CREATE UNIQUE INDEX "MarketPuzzle_publishDate_key" ON "MarketPuzzle"("publishDate");
CREATE UNIQUE INDEX "MarketAttempt_puzzleId_userId_key" ON "MarketAttempt"("puzzleId", "userId");
CREATE UNIQUE INDEX "MarketAttempt_puzzleId_sessionId_key" ON "MarketAttempt"("puzzleId", "sessionId");
CREATE INDEX "MarketAttempt_puzzleId_idx" ON "MarketAttempt"("puzzleId");
CREATE INDEX "MarketAttempt_sessionId_idx" ON "MarketAttempt"("sessionId");

ALTER TABLE "MarketAttempt"
  ADD CONSTRAINT "MarketAttempt_puzzleId_fkey"
  FOREIGN KEY ("puzzleId")
  REFERENCES "MarketPuzzle"("id")
  ON DELETE CASCADE
  ON UPDATE CASCADE;
