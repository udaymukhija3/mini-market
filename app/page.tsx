import { redirect } from "next/navigation";
import { getTodayPuzzle } from "@/lib/puzzleLoader";

export default function HomePage() {
  const puzzle = getTodayPuzzle();

  redirect(`/market/${puzzle.publishDate}`);
}
