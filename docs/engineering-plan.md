# Engineering Plan

## Already Scaffolded

- Next.js App Router shell.
- Daily puzzle page and archive page.
- Typed puzzle domain model.
- Five sample puzzle seeds.
- Confidence scoring.
- Session cookie helper.
- In-memory one-attempt-per-session behavior.
- API contracts for today, archive, attempt, and stats.
- Prisma schema and seed script for Postgres migration.
- Vitest tests for scoring and puzzle lookup.
- Prisma/Postgres repository boundary with in-memory fallback for unconfigured local dev.
- Completed-attempt hydration on puzzle reload.
- Archive completion state per session.
- Browser share API with clipboard fallback.
- Basic rate limiting on attempt submission.
- First-party analytics event capture.
- Puzzle seed validation script.
- Initial Postgres migration.

## MVP Engineering Work Remaining

1. Provision the production Postgres database and run migrations.
2. Add end-to-end tests for the daily loop.
3. Add admin preview and publish workflow.

## Database Work

- Persist `MarketPuzzle` and `MarketAttempt`.
- Keep `@@unique([puzzleId, sessionId])` for anonymous one-attempt enforcement.
- Add optional user identity later without changing the attempt model shape.
- Decide whether puzzle JSON stays flexible or moves into normalized columns after authoring stabilizes.

## Product Infrastructure

- Admin authoring workflow.
- Puzzle publish scheduler.
- Puzzle preview mode.
- Puzzle validation checks.

## Future Engineering Tracks

- Tutorial levels.
- Glossary.
- Streaks.
- Leaderboard.
- Bot-generated trade tapes.
- Price-the-asset mode.
- Trade-or-pass mode.
- Multiplayer market room.
