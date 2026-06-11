import type { PuzzlePrompt } from "@/lib/marketTypes";

export function ScenarioCard({ prompt }: { prompt: PuzzlePrompt }) {
  return (
    <section className="rounded-md border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-950">The Contract</h2>
        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          Binary payoff
        </span>
      </div>
      <p className="mt-3 text-lg leading-7 text-slate-800">
        <strong className="font-semibold text-slate-950">{prompt.assetName}</strong>{" "}
        pays <span className="font-semibold text-teal-700">₹{prompt.payout}</span> if{" "}
        {prompt.eventDescription}, and ₹0 otherwise.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-4 rounded-md bg-slate-950 px-5 py-4 text-white">
        <div>
          <p className="text-xs font-semibold text-amber-300">Market quote</p>
          <p className="mt-1 text-3xl font-semibold">₹{prompt.price}</p>
        </div>
        <p className="text-sm leading-6 text-slate-200">
          You can buy one unit at this price, sell one at this price, or pass.
        </p>
      </div>
    </section>
  );
}
