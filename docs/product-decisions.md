# Product Decisions Waiting To Be Made

## Audience And Positioning

- Primary audience: finance-curious players, strategy game players, students, or Figgie-adjacent communities.
- Tone: playful puzzle, serious learning tool, or finance trainer.
- Brand: abstract suits only, or richer fictional assets like coffee, monsoon crops, and tickets.

## Puzzle Format

- Whether every MVP puzzle uses the exact Figgie-like suit rule or rotates simple inference rules.
- How much text a daily puzzle can carry before it stops feeling like a three-minute habit.
- Whether the player sees "known rules" every day or only in onboarding.
- Whether confidence is required or optional.

## Scoring

- Current score curve: correct low/medium/high = 70/85/100; incorrect answers fall toward the old 35/20/0 floors according to EV regret, so thin-edge misses stay mild and obvious wrong-side trades are punished.
- Decide whether streaks use correctness only or score thresholds.
- Decide whether low-confidence wrong answers should preserve streaks.
- Decide whether to show expected-value style feedback in Mode C or save it for pricing modes.

## Explanations

- Explanation length per puzzle.
- Whether explanations reveal all hidden deck state or only the reasoning path.
- Whether to show "what the market believed" as a separate section.
- Whether to include a glossary link inside explanations.

## Content Operations

- Manual puzzle authoring versus generated puzzle seeds.
- Admin format: TypeScript seed file, JSON file, database admin UI, or CMS.
- Review workflow for puzzle correctness before publish.
- Whether archive puzzles can be corrected after publish.

## Identity And Social

- Anonymous sessions only, optional accounts, or sign-in from day one.
- Share text format and whether it hides the answer.
- Leaderboard timing: not in v1, daily aggregate after enough traffic, or private friend groups first.
- Whether stats show immediately or after a delay to avoid spoiling answer distribution.

## Product Scope

- When to add tutorials.
- When to add glossary.
- Whether difficulty labels are visible before submission.
- Whether archive access is free-form or unlocked after daily completion.
- How many sample puzzles are needed before a private beta.

## Data And Analytics

- Events to track: puzzle view, answer selected, confidence changed, submit, share copied, archive opened.
- Privacy posture for anonymous sessions.
- Retention metrics: daily return, streak, completion rate, explanation open/read, share rate.
