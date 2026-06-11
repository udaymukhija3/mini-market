# Mini Market / One Good Trade — Later Product Decisions

## Product status

Mini Market is the **serious systems game** in the shortlist.

It should be gamified because it is a game. But the best first wedge is probably not the full Figgie-like market.

The later decision was:

# Start with One Good Trade

Then grow into Mini Market.

## Why One Good Trade first

Full Mini Market can become complex quickly:

- market state
- multiple agents
- trade tape
- hidden information
- timing
- inventory
- simulation
- bots
- RL

One Good Trade gives you a smaller daily loop:

> One scenario. One price. Buy, sell, or pass?

This is easier to ship while preserving the serious engine underneath.

## Final product positioning

### One Good Trade

**A daily market decision game where users decide whether to buy, sell, or pass based on noisy signals and a quoted price.**

Tagline options:

- One decision. One market. Don’t get picked off.
- Buy, sell, or pass.
- The price is talking. Are you listening?

### Mini Market

**A market-inference game where users read private signals and public trades to infer hidden value.**

## Surface simplicity

User sees:

```text
Asset pays ₹100 if event happens.
Signals suggest probability.
Market offers price ₹58.
Buy / Sell / Pass?
Confidence: Low / Medium / High
```

Then the app reveals:

- fair value
- best action
- expected value
- explanation
- calibration score

## Hidden engineering depth

### One Good Trade hidden systems

1. Scenario generator
2. Probability/fair value model
3. Signal reliability model
4. Expected value calculator
5. Confidence calibration
6. Explanation engine
7. User calibration profile
8. Daily puzzle publishing
9. Replay/attempt log

### Mini Market hidden systems later

1. Hidden-state engine
2. Trade tape generator
3. Heuristic bots
4. Event-sourced simulation
5. Replayable episodes
6. Bot evaluation dashboard
7. RL-ready state/action/reward interface
8. Optional real-time market rooms

## Example One Good Trade puzzle

```text
Rain Token pays ₹100 if it rains tomorrow.

Signals:
- Humidity is unusually high.
- Cloud cover has increased.
- Forecasts disagree.
- Umbrella vendors raised prices.

Market offer:
Buy at ₹58.

Your move:
Buy / Sell / Pass

Confidence:
Low / Medium / High
```

Reveal:

```text
Estimated fair value: ₹67.
Best action: Buy.
Expected value: +₹9 per unit.

Why:
The signal set implied roughly 67% rain probability. At ₹58, the market was underpricing the token.
```

## Serious game concepts taught

- expected value
- probability
- pricing under uncertainty
- confidence calibration
- adverse selection
- hidden information
- risk/reward
- noisy signals

## Scoring design

Score should reward decision quality, not just outcome.

```text
correct action + high confidence = high score
correct action + low confidence = moderate score
thin-edge miss = small penalty
obvious wrong-side trade = big penalty
```

Confidence sets the reward ceiling and mistake floor; EV regret decides how far
an incorrect answer falls between them. This teaches calibration without treating
a near-miss like a major blunder.

## User profile

Track:

- accuracy
- overconfidence
- underconfidence
- average EV captured
- best/worst concepts
- improvement over time

Concept tags:

- fair_value
- noisy_signal
- adverse_selection
- hidden_information
- overconfidence
- market_making
- risk_management

## Simulation path

After One Good Trade works, build Mini Market simulation.

### Bot types

- Noise Trader
- Value Trader
- Momentum Trader
- Market Maker
- Bluffer
- Risk Manager

### Simulation event log

Every simulated round should be replayable.

Events:

- episode_started
- hidden_state_created
- private_signal_assigned
- bot_bid
- bot_offer
- bot_buy
- bot_sell
- user_action
- market_resolved

## RL path

Only after:

1. core game works
2. simulation works
3. heuristic bots exist
4. baseline metrics exist

RL is a later layer, not v1.

## What not to do

Do not:

- build full multiplayer first
- build a real order book in v1
- use real money
- make it too finance-jargon-heavy
- use RL before heuristic bots
- optimize for outcome luck instead of decision quality

## Engineering talking points

Portfolio bullet for One Good Trade:

> Built a daily market decision game with fair-value modeling, noisy signal generation, confidence-based scoring, calibration profiles, and explanation-driven feedback.

Portfolio bullet for Mini Market later:

> Built a market-inference simulation engine with hidden state, heuristic trading bots, event-sourced replay logs, and an RL-ready state/action/reward interface.

## Go backend recommendation

Core modules:

```text
internal/scenarios
internal/signals
internal/pricing
internal/scoring
internal/calibration
internal/explanations
internal/events
internal/sim
internal/bots
```

## Product maturity path

### V1

One Good Trade daily puzzle.

### V2

Calibration profile + archive.

### V3

Scenario generator.

### V4

Mini Market trade-tape puzzles.

### V5

Simulation + bots.

### V6

RL experiments.

## Final recommendation

If you want a serious game after VibeGrid, build **One Good Trade** first.

It is simpler on the surface than Mini Market but gives you a strong path into simulation, bots, and RL later.
