import { marketPuzzles } from "@/data/puzzles";
import type { MarketPuzzle } from "@/lib/marketTypes";

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getPublishedPuzzles(): MarketPuzzle[] {
  return marketPuzzles
    .filter((puzzle) => puzzle.status === "PUBLISHED")
    .sort((a, b) => a.publishDate.localeCompare(b.publishDate));
}

export function getArchivePuzzles(): MarketPuzzle[] {
  return [...getPublishedPuzzles()].sort((a, b) =>
    b.publishDate.localeCompare(a.publishDate)
  );
}

export function getTodayPuzzle(today = new Date()): MarketPuzzle {
  const todayKey = toDateKey(today);
  const published = getPublishedPuzzles();
  const exact = published.find((puzzle) => puzzle.publishDate === todayKey);

  if (exact) return exact;

  const latestAvailable = [...published]
    .reverse()
    .find((puzzle) => puzzle.publishDate <= todayKey);

  return latestAvailable ?? published[published.length - 1];
}

export function getPuzzleByDate(date: string): MarketPuzzle | undefined {
  if (date === "today") return getTodayPuzzle();

  return getPublishedPuzzles().find((puzzle) => puzzle.publishDate === date);
}

export function getPuzzleById(puzzleId: string): MarketPuzzle | undefined {
  return getPublishedPuzzles().find((puzzle) => puzzle.id === puzzleId);
}
