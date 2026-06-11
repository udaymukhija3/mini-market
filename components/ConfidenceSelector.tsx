"use client";

import { CONFIDENCES, type Confidence } from "@/lib/marketTypes";

const labels: Record<Confidence, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High"
};

export function ConfidenceSelector({
  disabled = false,
  value,
  onChange
}: {
  disabled?: boolean;
  value: Confidence;
  onChange: (confidence: Confidence) => void;
}) {
  return (
    <div className="grid grid-cols-3 rounded-md border border-stone-200 bg-stone-100 p-1">
      {CONFIDENCES.map((confidence) => (
        <button
          aria-pressed={value === confidence}
          className={[
            "h-10 rounded-sm text-sm font-semibold transition",
            value === confidence
              ? "bg-slate-950 text-white shadow-sm"
              : "text-slate-600 hover:bg-white",
            disabled ? "cursor-not-allowed opacity-60" : ""
          ].join(" ")}
          disabled={disabled}
          key={confidence}
          onClick={() => onChange(confidence)}
          type="button"
        >
          {labels[confidence]}
        </button>
      ))}
    </div>
  );
}
