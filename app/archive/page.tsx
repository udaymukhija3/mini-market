import Link from "next/link";
import { TrackEventOnMount } from "@/components/TrackEventOnMount";
import { toArchivePuzzleCards } from "@/lib/archiveView";
import { difficultyLabel } from "@/lib/displayText";
import { getCompletedPuzzleIds } from "@/lib/marketService";
import { getArchivePuzzles } from "@/lib/puzzleLoader";
import { getSessionIdFromCookies } from "@/lib/session";

export default async function ArchivePage() {
  const sessionId = await getSessionIdFromCookies();
  const completedPuzzleIds = sessionId
    ? await getCompletedPuzzleIds(sessionId)
    : new Set<string>();
  const puzzles = toArchivePuzzleCards(getArchivePuzzles(), completedPuzzleIds);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <TrackEventOnMount
        event="archive_opened"
        properties={{
          completedCount: puzzles.filter((puzzle) => puzzle.completed).length,
          puzzleCount: puzzles.length
        }}
      />
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-teal-700">Archive</p>
        <h1 className="mt-2 text-4xl font-semibold text-slate-950">Past Markets</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">
          Replay earlier one-decision markets and practise pricing a contract from noisy
          signals.
        </p>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {puzzles.map((puzzle) => (
          <Link
            className={`rounded-md border bg-white p-5 shadow-sm transition hover:border-teal-400 hover:shadow-md ${
              puzzle.completed ? "border-teal-300" : "border-stone-200"
            }`}
            href={`/market/${puzzle.publishDate}`}
            key={puzzle.id}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-teal-700">
                  Daily Trade #{puzzle.puzzleNumber}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-950">
                  {puzzle.title}
                </h2>
              </div>
              <div className="flex flex-col items-end gap-2">
                {puzzle.completed ? (
                  <span className="rounded-md bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-900">
                    Played
                  </span>
                ) : null}
                <span className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {difficultyLabel[puzzle.difficulty]}
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              {puzzle.prompt.assetName} — pays ₹{puzzle.prompt.payout} if{" "}
              {puzzle.prompt.eventDescription}. Quoted at ₹{puzzle.prompt.price}.
            </p>
            <p className="mt-4 text-sm font-semibold text-slate-500">
              {puzzle.publishDate}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
