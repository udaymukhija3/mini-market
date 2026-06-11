# Mini Market — One Good Trade

A daily market-decision game. You read a binary contract ("pays ₹100 if monsoon
demand runs high"), weigh a handful of noisy signals against the market's quoted
price, and decide whether to **buy, sell, or pass** — plus how confident you are.
The reveal shows the contract's fair value, the expected value of your trade, and
why.

The point isn't luck. You're scored on **decision quality**: did you find the
edge, and were you appropriately confident?

## What's actually under the hood

Every puzzle is produced by an inference engine, not hand-authored — so the answer
key is provable and the explanations are derived, not guessed.

- **Bayesian engine** (`lib/engine`) — posterior P(event | signals) from an
  explicit generative model (prior × likelihood ratios, conditionally independent
  signals), fair value, and expected-value / best-action logic. The closed-form
  posterior is cross-checked against a Monte-Carlo simulation of the same model in
  the tests.
- **Procedural generator** (`lib/puzzleGenerator.ts`) — samples a hidden event and
  noisy signals, lets the engine compute fair value, then quotes a price in a
  buy / sell / pass zone. Difficulty and explanation fall out of the math.
- **Semantic validator** (`lib/puzzleValidation.ts`) — re-derives every puzzle's
  answer key from the engine and fails if it disagrees. The generator is tested
  for consistency across hundreds of seeds.

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS v4 via PostCSS
- Prisma ORM + Postgres for durable puzzle and attempt storage
- Vitest for domain tests; ESLint + Prettier; GitHub Actions CI

Attempts use Postgres through Prisma when `DATABASE_URL` is set; otherwise local
dev falls back to an in-memory store so the game runs with zero setup.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Database work (optional):

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

## Routes

- `/` redirects to today's trade.
- `/market/[date]` renders a daily trade.
- `/archive` lists past trades.
- `GET /api/market/today`
- `GET /api/market/archive`
- `POST /api/market/[puzzleId]/attempt`
- `GET /api/market/[puzzleId]/stats`
- `POST /api/analytics`

## Verification

```bash
npm run typecheck
npm run lint
npm run format:check
npm run validate:puzzles
npm run test
npm run build
```
