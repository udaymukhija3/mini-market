# Mini Market — Codex-Ready Product & Build Spec

## One-line pitch

**Mini Market is a daily market-making puzzle where players infer hidden value from partial information and choose prices/trades.**

## Product category

Serious daily game / strategy puzzle / market inference game.

## Inspirations

Mini Market is inspired by Figgie's core lessons:

- hidden information
- trading
- expected value
- market making
- adverse selection
- position management
- fast feedback

But Mini Market should start as a single-player daily puzzle, not a full multiplayer trading simulation.

## Core user promise

A daily 3-minute puzzle that teaches market intuition without requiring finance background.

The player learns:

- how to infer hidden states
- when to bid/offer
- how pricing reveals belief
- why winning a trade can be bad
- how to manage risk

## MVP game format

Each daily puzzle presents:

- a hidden asset state
- partial public signals
- a short trade history
- maybe your private signal
- current market prices
- one decision to make

The user chooses:

- bid/offer
- buy/sell/pass
- position size
- or probability estimate

The app scores based on expected value and outcome.

## MVP modes

Start with one mode only.

### Mode A: Price the Asset

User sees clues and must set a fair bid/offer.

Example:

```text
Asset: MONSOON COFFEE

It will pay:
₹100 if rain demand is high
₹0 otherwise

Signals:
- Umbrella futures jumped.
- Cafe footfall down 20%.
- Two players bought at ₹42 and ₹47.
- Your private signal: supplier shortage likely.

Question:
What bid/offer do you quote?
```

User enters:

- bid: 48
- offer: 56

Score:

- fair value was 62
- spread quality: good
- directional bias: underpriced
- expected value missed: moderate

### Mode B: Trade or Pass

User sees a quote.

```text
Market offers you 3 units at ₹54.
Your estimated fair value: uncertain.
Buy, sell, or pass?
```

### Mode C: Infer the Suit

Figgie-like simplified puzzle.

```text
Trade history:
A buys hearts at 12.
B sells clubs at 5.
C bids diamonds at 9.
A buys hearts again at 18.
D offers spades at 3.

Which suit is most likely valuable?
```

## Recommended MVP

Build **Mode C: Infer the Suit** first.

Why:

- Closest to Figgie.
- Easy to make daily puzzles manually.
- No complex continuous price input.
- Good teaching value.

## Core loop

```text
Open today's market puzzle
→ read private hand + trade tape
→ infer likely valuable suit/asset
→ choose answer + confidence
→ get explanation
→ share score
→ return tomorrow
```

## Game mechanics v1

- 4 suits/assets
- hidden deck distribution or hidden demand state
- user receives private info
- public trade tape reveals clues
- user makes one decision:
  - which asset is most likely valuable?
  - optional confidence: low/medium/high
- score based on correctness and confidence

## Example puzzle

```markdown
# Mini Market #001

You are trading 4 assets: Hearts, Diamonds, Clubs, Spades.

Known:

- One suit has 12 cards.
- One suit has 8 cards.
- Two suits have 10 cards.
- The goal suit is the same color as the 12-card suit.

Your hand:

- Hearts: 1
- Diamonds: 4
- Clubs: 2
- Spades: 3

Trade tape:

1. Player A buys Diamonds at 9.
2. Player B sells Hearts at 3.
3. Player C bids Diamonds at 12.
4. Player A buys Diamonds again at 16.
5. Player D offers Clubs at 4.

Question:
Which suit is most likely the goal suit?

Answer:
Hearts or Diamonds? Since Diamonds appear common/aggressively bought and goal suit is same color as 12-card suit, if Diamonds are the 12-card suit, Hearts is the goal suit. But if Diamonds itself is 10-card goal suit, it may be valuable. Need reason from hand + tape.
```

## Product teaching layer

Every puzzle should include an explanation.

Sections:

- What you knew privately
- What the tape suggested
- What other players may have inferred
- Why the answer was correct
- What mistake was tempting

This teaching layer is what makes Mini Market more than a guessing game.

## MVP features

### Must-have

- Daily puzzle
- Puzzle state display
- Answer submission
- Confidence selection
- Score
- Explanation
- Share result
- Archive
- Admin puzzle seed file

### Should-have

- Streak
- Difficulty
- Leaderboard
- Tutorial levels
- Glossary: bid, offer, spread, expected value, adverse selection

### Later

- Real-time multiplayer trading room
- Bot opponents
- Price chart
- Tournament mode
- Figgie-like 4-minute rounds
- Replay viewer

## Non-goals for v1

Do not build:

- Real-time multiplayer
- Full order book
- Actual currency
- Complex trading engine
- User-generated markets
- Payments

## Data model

```prisma
model MarketPuzzle {
  id           String   @id @default(cuid())
  puzzleNumber Int     @unique
  publishDate DateTime @unique
  title        String
  difficulty   Difficulty @default(MEDIUM)
  status       PuzzleStatus @default(DRAFT)
  prompt       Json
  solution     Json
  explanation  Json
  createdAt    DateTime @default(now())

  attempts     MarketAttempt[]
}

model MarketAttempt {
  id              String   @id @default(cuid())
  puzzleId        String
  userId          String?
  sessionId       String?
  selectedAnswer  String
  confidence      Confidence
  isCorrect       Boolean
  score           Int
  createdAt       DateTime @default(now())

  puzzle          MarketPuzzle @relation(fields: [puzzleId], references: [id])

  @@unique([puzzleId, userId])
  @@unique([puzzleId, sessionId])
}

enum Confidence {
  LOW
  MEDIUM
  HIGH
}

enum PuzzleStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum Difficulty {
  EASY
  MEDIUM
  HARD
}
```

## Puzzle JSON shape

```json
{
  "assets": ["Hearts", "Diamonds", "Clubs", "Spades"],
  "privateInfo": {
    "hand": {
      "Hearts": 1,
      "Diamonds": 4,
      "Clubs": 2,
      "Spades": 3
    }
  },
  "publicTape": [
    { "actor": "A", "action": "buys", "asset": "Diamonds", "price": 9 },
    { "actor": "B", "action": "sells", "asset": "Hearts", "price": 3 }
  ],
  "question": "Which suit is most likely the goal suit?",
  "choices": ["Hearts", "Diamonds", "Clubs", "Spades"]
}
```

## API contract

```http
GET /api/market/today
POST /api/market/:puzzleId/attempt
GET /api/market/:puzzleId/stats
GET /api/market/archive
```

Attempt request:

```json
{
  "selectedAnswer": "Hearts",
  "confidence": "HIGH"
}
```

Response:

```json
{
  "isCorrect": true,
  "score": 100,
  "correctAnswer": "Hearts",
  "explanation": {
    "short": "Diamonds looked like the common 12-card suit, making Hearts the likely goal suit.",
    "privateInfo": "...",
    "tapeRead": "...",
    "lesson": "The suit being aggressively bought is not always the goal suit; it may reveal the common suit."
  }
}
```

## Scoring

```ts
function scoreAttempt(input: {
  isCorrect: boolean;
  confidence: Confidence;
  capturedEv: number;
  bestActionEv: number;
  payout?: number;
}): number {
  // Confidence sets the ceiling/floor; EV regret sets mistake severity.
}
```

## Engineering novelty

- game content modeling
- inference/explanation layer
- session-based attempts
- daily puzzle engine
- confidence scoring
- admin puzzle authoring
- eventual simulation engine
- eventual real-time multiplayer
- eventual bot market participants

## File scaffold

```text
minimarket/
  app/
    page.tsx
    market/[date]/page.tsx
    archive/page.tsx
    api/
      market/today/route.ts
      market/[puzzleId]/attempt/route.ts
  components/
    TradeTape.tsx
    PrivateInfoCard.tsx
    MarketQuestion.tsx
    ConfidenceSelector.tsx
    ExplanationPanel.tsx
    ShareScore.tsx
  lib/
    marketScoring.ts
    session.ts
    puzzleLoader.ts
    explanation.ts
  prisma/
    schema.prisma
    seed.ts
  data/
    sample-market-puzzles.ts
  tests/
    marketScoring.test.ts
```

## Acceptance tests

- User can load today’s puzzle.
- User can submit one answer per puzzle.
- Duplicate submission returns original attempt.
- Confidence affects score.
- Explanation appears after attempt.
- Archive shows past puzzles.

## First Codex prompt

```text
Build Mini Market MVP using Next.js, TypeScript, Tailwind, Prisma, and Postgres.

Implement:
1. Daily market puzzle page.
2. Puzzle display with private info, trade tape, and answer choices.
3. Anonymous session support.
4. One attempt per puzzle per session.
5. Confidence-based scoring.
6. Explanation panel after submission.
7. Shareable result text.
8. Seed data for 5 puzzles.

Do not implement real-time multiplayer, order books, payments, or AI generation yet.
```
