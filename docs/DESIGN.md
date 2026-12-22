# Design

**Pitch:** Finish and submit your assignment before 11:59 PM while Murphy, an AI that watches how you play, makes things go wrong.

## Loop (about 30s)
Work at the desk, save, Murphy strikes and taunts, run to the fix, hold E, get back to work.

| Disaster | Effect | Fix | Habit it punishes |
|---|---|---|---|
| Power cut | Charging stops, room goes dark | Hold E at breaker, 3s | Not charging early |
| Wi-Fi down | Can't submit | Hold E at router, 3s | Submitting late |
| File crash | Unsaved work is lost | Hold E at desk, 2s | Not saving |

## Rules (starting numbers, to be tuned)
- Move: WASD/arrows, rotated to match the screen. Hold E: work, fix, submit. Q: save at the desk.
- E at the charger gives 20s of charge. At zero battery, unsaved work is lost and you must recharge.
- Win: 100% work, then hold E at the desk for 4s with Wi-Fi up.
- Lose: 11:59 PM. A run is 150s, starting at 10:00 PM.

## Cut list
1. Corridor, friend's room, print shop
2. Endless, Daily, leaderboard
3. Energy, ₹100, the other three disasters

## Assumptions
- Desktop Chrome, 60fps, single player, no accounts.
- Murphy receives gameplay numbers only, no personal data.

## Risks
- Isometric drawing order: fall back to angled top-down; the contract is unchanged.
- Slow or failed AI: rules take over after 2.5s.

## Decision log
| Decision | Alternatives | Why |
|---|---|---|
| Isometric room | Angled top-down, side-on parallax | Reads as 2.5D even when still, and keeps the scramble |
| LLM through a small proxy, rules as fallback | Rules only; rules first | Real AI, key stays private, still works offline |
| Power cut, Wi-Fi down, file crash | Laptop update, surprise guest | Each punishes a different habit and is fixable in one room |
| Vite, React, TypeScript, Canvas | Game or 3D libraries | Small and fast to build in 5 hours |
