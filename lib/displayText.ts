import type { Confidence, Difficulty, TradeAction } from "@/lib/marketTypes";

export const confidenceLabel: Record<Confidence, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High"
};

export const difficultyLabel: Record<Difficulty, string> = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard"
};

export const tradeActionLabel: Record<TradeAction, string> = {
  BUY: "Buy",
  SELL: "Sell",
  PASS: "Pass"
};
