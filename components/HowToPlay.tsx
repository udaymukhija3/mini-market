"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "mm:howto-seen";

const STEPS = [
  {
    title: "Read the contract",
    body: "An asset pays ₹100 if an event happens and ₹0 if it doesn’t. The market quotes one price — you can buy a unit at it, sell one at it, or pass."
  },
  {
    title: "Weigh the signals",
    body: "A handful of noisy clues hint at how likely the event is. None is decisive. Your job is to judge what the contract is really worth."
  },
  {
    title: "Make the call",
    body: "Buy if it looks cheap, sell if it looks rich, pass if the price is already fair — then set your confidence. You’re scored on decision quality and calibration: being sure and wrong costs the most."
  }
] as const;

export function HowToPlay() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Auto-open once for first-time visitors. localStorage is client-only, so this
  // read must happen after mount rather than during render or SSR.
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- post-mount storage gate
        setOpen(true);
      }
    } catch {
      // Private mode / disabled storage: just don't auto-open.
    }
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures; closing still works for this session.
    }
  }, []);

  // Escape to close + lock background scroll while open, and focus the dialog.
  useEffect(() => {
    if (!open) return;

    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  return (
    <>
      <button
        className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-stone-100"
        onClick={() => setOpen(true)}
        type="button"
      >
        How to play
      </button>

      {open ? (
        <div
          aria-labelledby="howto-title"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-4 sm:items-center"
          onClick={close}
          role="dialog"
        >
          <div
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-teal-700">One Good Trade</p>
                <h2
                  id="howto-title"
                  className="mt-1 text-2xl font-semibold text-slate-950"
                >
                  How to play
                </h2>
              </div>
              <button
                aria-label="Close"
                className="grid size-8 place-items-center rounded-md text-slate-400 hover:bg-stone-100 hover:text-slate-700"
                onClick={close}
                ref={closeRef}
                type="button"
              >
                ✕
              </button>
            </div>

            <ol className="mt-5 space-y-4">
              {STEPS.map((step, index) => (
                <li className="flex gap-3" key={step.title}>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-950 text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{step.title}</p>
                    <p className="mt-0.5 text-sm leading-6 text-slate-600">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mt-5 rounded-md bg-stone-50 px-3 py-2 text-xs text-slate-500">
              A new trade is published every day. No finance background needed.
            </p>

            <button
              className="mt-5 h-11 w-full rounded-md bg-amber-500 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              onClick={close}
              type="button"
            >
              Got it — let’s trade
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
