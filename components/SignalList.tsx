import type { PublicSignal } from "@/lib/marketTypes";

export function SignalList({ signals }: { signals: PublicSignal[] }) {
  return (
    <section className="rounded-md border border-stone-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-950">Signals</h2>
        <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
          Noisy
        </span>
      </div>
      <ul className="space-y-2">
        {signals.map((signal, index) => (
          <li
            className="flex items-start gap-3 rounded-sm border border-stone-100 bg-stone-50 px-3 py-2 text-sm leading-6 text-slate-700"
            key={signal.id}
          >
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-sm bg-white text-xs font-semibold text-slate-500">
              {index + 1}
            </span>
            <span>{signal.label}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-5 text-slate-500">
        Each signal nudges the odds, but none is decisive. Weigh them against the quoted
        price.
      </p>
    </section>
  );
}
