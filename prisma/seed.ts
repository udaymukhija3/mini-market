import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { marketPuzzles } from "../data/puzzles";
import { PrismaClient } from "../generated/prisma/client";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to seed Mini Market.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
});

async function main() {
  await prisma.marketAttempt.deleteMany();
  await prisma.marketPuzzle.deleteMany();

  for (const puzzle of marketPuzzles) {
    await prisma.marketPuzzle.create({
      data: {
        id: puzzle.id,
        puzzleNumber: puzzle.puzzleNumber,
        publishDate: new Date(`${puzzle.publishDate}T00:00:00.000Z`),
        title: puzzle.title,
        difficulty: puzzle.difficulty,
        status: puzzle.status,
        prompt: puzzle.prompt,
        solution: puzzle.solution,
        explanation: puzzle.explanation
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
