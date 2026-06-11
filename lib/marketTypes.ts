import { ACTIONS, type Action } from "@/lib/engine";

export const CONFIDENCES = ["LOW", "MEDIUM", "HIGH"] as const;
export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;

/** Trade actions a player can take, re-exported from the engine. */
export const TRADE_ACTIONS = ACTIONS;
export type TradeAction = Action;

export type Confidence = (typeof CONFIDENCES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type PuzzleStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

/** A signal as shown to the player: just the human-readable reading. */
export type PublicSignal = {
  id: string;
  label: string;
};

/** The public puzzle prompt — everything the player sees before deciding. */
export type PuzzlePrompt = {
  assetName: string;
  /** One sentence describing the payoff event, e.g. "monsoon demand is high". */
  eventDescription: string;
  /** Payout if the event happens; the asset pays 0 otherwise. */
  payout: number;
  signals: PublicSignal[];
  /** Market's quoted price for one unit. */
  price: number;
  question: string;
};

/** A signal with its hidden diagnostics, used only in the reveal. */
export type SolvedSignal = {
  id: string;
  label: string;
  direction: "up" | "down";
  reliability: number;
  /** Log-likelihood-ratio contribution to the posterior (sign = direction). */
  impact: number;
};

/** The hidden solution: the engine's view of the puzzle. */
export type PuzzleSolution = {
  prior: number;
  /** Posterior P(event) implied by the signals. */
  eventProbability: number;
  fairValue: number;
  price: number;
  /** No-trade band: minimum edge required to justify a trade. */
  edgeBand: number;
  bestAction: TradeAction;
  bestActionEv: number;
  signals: SolvedSignal[];
};

export type PuzzleExplanation = {
  short: string;
  fairValueRead: string;
  topSignals: string;
  lesson: string;
  temptingMistake: string;
};

export type MarketPuzzle = {
  id: string;
  puzzleNumber: number;
  publishDate: string;
  title: string;
  difficulty: Difficulty;
  status: PuzzleStatus;
  prompt: PuzzlePrompt;
  solution: PuzzleSolution;
  explanation: PuzzleExplanation;
};

export type PublicMarketPuzzle = Omit<MarketPuzzle, "solution" | "explanation">;

export type MarketAttempt = {
  id: string;
  puzzleId: string;
  sessionId: string;
  selectedAction: TradeAction;
  confidence: Confidence;
  isCorrect: boolean;
  score: number;
  /** Expected value per unit the player captured with their action. */
  capturedEv: number;
  bestAction: TradeAction;
  bestActionEv: number;
  fairValue: number;
  price: number;
  explanation: PuzzleExplanation;
  createdAt: string;
};

export type MarketAttemptResponse = MarketAttempt & {
  duplicate: boolean;
  shareText: string;
};

export type MarketStats = {
  totalAttempts: number;
  correctAttempts: number;
  accuracy: number | null;
};
