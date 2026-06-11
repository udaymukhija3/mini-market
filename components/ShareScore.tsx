"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/clientAnalytics";
import { buildSharePayload, type MiniMarketSharePayload } from "@/lib/sharePayload";

type ShareState = "idle" | "sharing" | "shared" | "copied" | "failed";

function isNativeShareAvailable(payload: MiniMarketSharePayload): boolean {
  return (
    typeof navigator.share === "function" &&
    (typeof navigator.canShare !== "function" || navigator.canShare(payload))
  );
}

function isShareAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function ShareScore({
  puzzleId,
  shareText
}: {
  puzzleId: string;
  shareText: string;
}) {
  const [state, setState] = useState<ShareState>("idle");

  async function copyScore(): Promise<boolean> {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(shareText);
      setState("copied");
      trackEvent("share_completed", { method: "clipboard", puzzleId });
      return true;
    } catch {
      // Clipboard can fail on insecure origins or unsupported browsers; the
      // user can still select the text below manually.
      setState("failed");
      return false;
    }
  }

  async function shareScore() {
    const payload = buildSharePayload(shareText, window.location.href);

    setState("sharing");

    if (isNativeShareAvailable(payload)) {
      try {
        await navigator.share(payload);
        setState("shared");
        trackEvent("share_completed", { method: "native", puzzleId });
        return;
      } catch (error) {
        if (isShareAbort(error)) {
          setState("idle");
          return;
        }
      }
    }

    await copyScore();
  }

  const label =
    state === "sharing"
      ? "Sharing"
      : state === "shared"
        ? "Shared"
        : state === "copied"
          ? "Copied"
          : state === "failed"
            ? "Copy failed"
            : "Share";

  return (
    <section className="rounded-md border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-950">Share score</h2>
        <button
          className="h-10 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-wait disabled:bg-stone-300"
          disabled={state === "sharing"}
          onClick={shareScore}
          type="button"
        >
          {label}
        </button>
      </div>
      <pre className="mt-4 overflow-auto rounded-sm bg-stone-100 p-4 text-sm leading-6 text-slate-700">
        {shareText}
      </pre>
      {state === "failed" ? (
        <p className="mt-2 text-xs text-slate-500">
          Couldn’t open sharing or access the clipboard — select the text above to copy
          it.
        </p>
      ) : null}
    </section>
  );
}
