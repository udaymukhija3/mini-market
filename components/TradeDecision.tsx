"use client";

import { useMemo, useState } from "react";
import { ActionSelector } from "@/components/ActionSelector";
import { ConfidenceSelector } from "@/components/ConfidenceSelector";
import { ExplanationPanel } from "@/components/ExplanationPanel";
import { NextTrade } from "@/components/NextTrade";
import { ShareScore } from "@/components/ShareScore";
import { trackEvent } from "@/lib/clientAnalytics";
import type { Confidence, MarketAttemptResponse, TradeAction } from "@/lib/marketTypes";

export function TradeDecision({
  initialAttempt,
  puzzleId,
  question
}: {
  initialAttempt?: MarketAttemptResponse | null;
  puzzleId: string;
  question: string;
}) {
  const [action, setAction] = useState<TradeAction | null>(
    initialAttempt?.selectedAction ?? null
  );
  const [confidence, setConfidence] = useState<Confidence>(
    initialAttempt?.confidence ?? "MEDIUM"
  );
  const [attempt, setAttempt] = useState<MarketAttemptResponse | null>(
    initialAttempt ?? null
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = Boolean(action) && !isSubmitting && !attempt;
  const resultTone = useMemo(() => {
    if (!attempt) return "border-stone-200";
    return attempt.isCorrect ? "border-teal-300" : "border-amber-300";
  }, [attempt]);

  function chooseAction(nextAction: TradeAction) {
    setAction(nextAction);
    trackEvent("answer_selected", { action: nextAction, puzzleId });
  }

  function chooseConfidence(nextConfidence: Confidence) {
    setConfidence(nextConfidence);
    trackEvent("confidence_changed", { confidence: nextConfidence, puzzleId });
  }

  async function submitAnswer() {
    if (!action) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/market/${puzzleId}/attempt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedAction: action, confidence })
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error ?? "Unable to submit this attempt.");
        return;
      }

      setAttempt(payload);
      trackEvent("attempt_submitted", {
        confidence: payload.confidence,
        duplicate: payload.duplicate,
        isCorrect: payload.isCorrect,
        puzzleId,
        score: payload.score,
        selectedAction: payload.selectedAction
      });
    } catch {
      setError("Network error — please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className={`rounded-md border bg-white p-5 shadow-sm ${resultTone}`}>
        <p className="text-sm font-semibold text-teal-700">Decision</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950">{question}</h2>

        <div className="mt-5">
          <ActionSelector
            disabled={Boolean(attempt)}
            onChange={chooseAction}
            value={action}
          />
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Confidence
          </label>
          <ConfidenceSelector
            disabled={Boolean(attempt)}
            onChange={chooseConfidence}
            value={confidence}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            className="h-11 rounded-md bg-amber-500 px-5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
            disabled={!canSubmit}
            onClick={submitAnswer}
            type="button"
          >
            {attempt ? "Submitted" : isSubmitting ? "Submitting" : "Submit"}
          </button>
          {attempt?.duplicate ? (
            <span className="text-sm font-medium text-slate-500">
              Your original attempt was returned.
            </span>
          ) : null}
          {error ? (
            <span className="text-sm font-medium text-red-700">{error}</span>
          ) : null}
        </div>
      </section>

      {attempt ? (
        <>
          <ExplanationPanel attempt={attempt} />
          <ShareScore puzzleId={puzzleId} shareText={attempt.shareText} />
          <NextTrade />
        </>
      ) : null}
    </div>
  );
}
