"use client";

import { TRADE_ACTIONS, type TradeAction } from "@/lib/marketTypes";

const META: Record<TradeAction, { label: string; hint: string; active: string }> = {
  BUY: {
    label: "Buy",
    hint: "Price < value",
    active: "border-teal-600 bg-teal-600 text-white"
  },
  SELL: {
    label: "Sell",
    hint: "Price > value",
    active: "border-rose-600 bg-rose-600 text-white"
  },
  PASS: {
    label: "Pass",
    hint: "No edge",
    active: "border-slate-900 bg-slate-900 text-white"
  }
};

export function ActionSelector({
  disabled = false,
  value,
  onChange
}: {
  disabled?: boolean;
  value: TradeAction | null;
  onChange: (action: TradeAction) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {TRADE_ACTIONS.map((action) => {
        const meta = META[action];
        const selected = value === action;
        return (
          <button
            aria-pressed={selected}
            className={[
              "flex h-20 flex-col items-center justify-center rounded-md border text-sm font-semibold transition",
              selected
                ? meta.active
                : "border-stone-200 bg-stone-50 text-slate-700 hover:border-teal-500 hover:bg-white",
              disabled ? "cursor-not-allowed opacity-60" : ""
            ].join(" ")}
            disabled={disabled}
            key={action}
            onClick={() => onChange(action)}
            type="button"
          >
            <span className="text-base">{meta.label}</span>
            <span
              className={[
                "mt-1 text-xs font-medium",
                selected ? "text-white/80" : "text-slate-400"
              ].join(" ")}
            >
              {meta.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
