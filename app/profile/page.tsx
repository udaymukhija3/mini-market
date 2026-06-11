import Link from "next/link";
import { computeCalibration, type CalibrationProfile } from "@/lib/calibration";
import { confidenceLabel } from "@/lib/displayText";
import { getSessionAttempts } from "@/lib/marketService";
import { getSessionIdFromCookies } from "@/lib/session";

function formatPct(value: number | null): string {
  return value === null ? "—" : `${Math.round(value * 100)}%`;
}

function formatEv(value: number): string {
  const rounded = Math.round(value);
  return `${rounded >= 0 ? "+" : "−"}₹${Math.abs(rounded)}`;
}

function calibrationVerdict(gap: number | null): { label: string; tone: string } {
  if (gap === null) return { label: "Not enough data", tone: "text-slate-500" };
  if (Math.abs(gap) < 0.05) return { label: "Well calibrated", tone: "text-teal-700" };
  if (gap < 0)
    return {
      label: `Overconfident by ${Math.round(-gap * 100)} pts`,
      tone: "text-rose-700"
    };
  return {
    label: `Underconfident by ${Math.round(gap * 100)} pts`,
    tone: "text-amber-700"
  };
}

function StatCard({
  label,
  value,
  hint
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-md border border-stone-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-semibold text-slate-950">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-8 rounded-md border border-dashed border-stone-300 bg-white p-8 text-center">
      <p className="text-base font-medium text-slate-700">No trades yet.</p>
      <p className="mt-1 text-sm text-slate-500">
        Play today’s trade and your record will start building here.
      </p>
      <Link
        className="mt-4 inline-block rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        href="/"
      >
        Go to today’s trade
      </Link>
    </div>
  );
}

function Profile({ profile }: { profile: CalibrationProfile }) {
  const verdict = calibrationVerdict(profile.calibrationGap);

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Trades played" value={String(profile.totalAttempts)} />
        <StatCard
          label="Accuracy"
          value={formatPct(profile.accuracy)}
          hint={`${profile.correct} good trades`}
        />
        <StatCard
          label="Edge captured"
          value={formatPct(profile.evCapturedRatio)}
          hint={`${formatEv(profile.evCaptured)} of ${formatEv(profile.evAvailable)} available`}
        />
        <StatCard label="Calibration" value={verdict.label} />
      </div>

      <section className="mt-6 rounded-md border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-950">
          Confidence vs. reality
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Each confidence level implies a hit rate. Calibrated play keeps the two
          columns close. <span className={verdict.tone}>{verdict.label}.</span>
        </p>
        <div className="mt-4 overflow-hidden rounded-md border border-stone-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-2">Confidence</th>
                <th className="px-4 py-2">Trades</th>
                <th className="px-4 py-2">Your hit rate</th>
                <th className="px-4 py-2">Implied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {profile.byConfidence.map((row) => (
                <tr
                  key={row.confidence}
                  className={row.attempts === 0 ? "opacity-50" : ""}
                >
                  <td className="px-4 py-2 font-medium text-slate-700">
                    {confidenceLabel[row.confidence]}
                  </td>
                  <td className="px-4 py-2 tabular-nums text-slate-600">
                    {row.attempts}
                  </td>
                  <td className="px-4 py-2 tabular-nums font-semibold text-slate-950">
                    {formatPct(row.accuracy)}
                  </td>
                  <td className="px-4 py-2 tabular-nums text-slate-500">
                    {formatPct(row.claimedAccuracy)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default async function ProfilePage() {
  const sessionId = await getSessionIdFromCookies();
  const attempts = sessionId ? await getSessionAttempts(sessionId) : [];
  const profile = computeCalibration(attempts);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-teal-700">Your record</p>
        <h1 className="mt-2 text-4xl font-semibold text-slate-950">Calibration</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">
          The market doesn’t reward being right — it rewards being right at the correct
          confidence. Here’s how your reads have held up.
        </p>
      </div>

      {profile.totalAttempts === 0 ? <EmptyState /> : <Profile profile={profile} />}
    </main>
  );
}
