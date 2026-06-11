import { tradeActionLabel } from "@/lib/displayText";
import type { MarketAttempt } from "@/lib/marketTypes";

function formatEv(ev: number): string {
  const rounded = Math.round(ev);
  return `${rounded >= 0 ? "+" : "−"}₹${Math.abs(rounded)}`;
}

export function ExplanationPanel({ attempt }: { attempt: MarketAttempt }) {
  const rows = [
    ["Why", attempt.explanation.fairValueRead],
    ["Top signals", attempt.explanation.topSignals],
    ["Lesson", attempt.explanation.lesson],
    ["Tempting mistake", attempt.explanation.temptingMistake]
  ];

  const stats = [
    ["Fair value", `₹${attempt.fairValue}`],
    ["Quoted price", `₹${attempt.price}`],
    ["Your action", tradeActionLabel[attempt.selectedAction]],
    ["Best action", tradeActionLabel[attempt.bestAction]],
    ["Your EV", formatEv(attempt.capturedEv)],
    ["Best EV", formatEv(attempt.bestActionEv)]
  ];

  return (
    <section className="rounded-md border border-slate-200 bg-slate-950 p-5 text-white shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-amber-300">Result</p>
          <h2 className="mt-1 text-2xl font-semibold">
            {attempt.isCorrect ? "Good trade" : "Edge missed"} — {attempt.score}/100
          </h2>
        </div>
        <span className="rounded-md bg-white/10 px-3 py-1.5 text-sm font-semibold">
          Best: {tradeActionLabel[attempt.bestAction]}
        </span>
      </div>

      <p className="border-b border-white/10 pb-4 text-base leading-7 text-slate-100">
        {attempt.explanation.short}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map(([title, value]) => (
          <div className="rounded-sm bg-white/5 px-3 py-2" key={title}>
            <dt className="text-xs font-semibold text-slate-400">{title}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <dl className="mt-5 space-y-4">
        {rows.map(([title, body]) => (
          <div key={title}>
            <dt className="text-sm font-semibold text-amber-200">{title}</dt>
            <dd className="mt-1 text-sm leading-6 text-slate-200">{body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
