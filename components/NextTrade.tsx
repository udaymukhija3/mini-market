import Link from "next/link";

export function NextTrade() {
  return (
    <section className="rounded-md border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-950">That’s today’s trade</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        A new one is published every day. Check how your reads are holding up, or get
        more reps in the archive.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          className="h-10 rounded-md bg-slate-950 px-4 text-sm font-semibold leading-10 text-white transition hover:bg-slate-800"
          href="/profile"
        >
          See your record
        </Link>
        <Link
          className="h-10 rounded-md border border-stone-200 px-4 text-sm font-semibold leading-10 text-slate-700 transition hover:border-teal-400 hover:bg-stone-50"
          href="/archive"
        >
          Play past trades
        </Link>
      </div>
    </section>
  );
}
