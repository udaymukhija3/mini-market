import { notFound } from "next/navigation";
import { ScenarioCard } from "@/components/ScenarioCard";
import { SignalList } from "@/components/SignalList";
import { TradeDecision } from "@/components/TradeDecision";
import { TrackEventOnMount } from "@/components/TrackEventOnMount";
import { difficultyLabel } from "@/lib/displayText";
import { getSessionAttempt } from "@/lib/marketService";
import { getPuzzleByDate } from "@/lib/puzzleLoader";
import { getSessionIdFromCookies } from "@/lib/session";

export default async function MarketPuzzlePage({
  params
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const puzzle = getPuzzleByDate(date);

  if (!puzzle) notFound();

  const sessionId = await getSessionIdFromCookies();
  const initialAttempt = sessionId ? await getSessionAttempt(puzzle, sessionId) : null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
      <TrackEventOnMount
        event="puzzle_viewed"
        properties={{
          difficulty: puzzle.difficulty,
          puzzleId: puzzle.id,
          puzzleNumber: puzzle.puzzleNumber
        }}
      />
      <section>
        <p className="text-sm font-semibold text-teal-700">
          Daily trade #{puzzle.puzzleNumber}
        </p>
        <h1 className="mt-2 text-4xl font-semibold text-slate-950 sm:text-5xl">
          {puzzle.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
          Read the signals, judge what the contract is really worth, and decide whether
          the market’s price gives you an edge.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          <span className="rounded-md bg-white px-3 py-1.5 text-slate-700 shadow-sm">
            {puzzle.publishDate}
          </span>
          <span className="rounded-md bg-teal-100 px-3 py-1.5 text-teal-900">
            {difficultyLabel[puzzle.difficulty]}
          </span>
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <ScenarioCard prompt={puzzle.prompt} />
        <SignalList signals={puzzle.prompt.signals} />
      </div>

      <section className="mt-6">
        <TradeDecision
          initialAttempt={initialAttempt}
          puzzleId={puzzle.id}
          question={puzzle.prompt.question}
        />
      </section>
    </main>
  );
}
