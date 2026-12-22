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
- Battery starts at 60% and drains 1% a second. E at the charger gives 20s of charge (+40% net). At zero battery, unsaved work is lost and you must recharge to 10%.
- One power bank a run: walk over it for +25% battery.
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
- Three.js lights and shadows may be slow on the demo laptop: lower the shadow map sizes first, then turn off the moon's shadow.
- Slow or failed AI: rules take over after 2.5s.

## Decision log
| Decision | Alternatives | Why |
|---|---|---|
| Isometric room | Angled top-down, side-on parallax | Reads as 2.5D even when still, and keeps the scramble |
| LLM through a small proxy, rules as fallback | Rules only; rules first | Real AI, key stays private, still works offline |
| Power cut, Wi-Fi down, file crash | Laptop update, surprise guest | Each punishes a different habit and is fixable in one room |
| Vite, React, TypeScript | Other stacks | Small and fast to build in 5 hours |
| Three.js for the room (replaces plain Canvas; relaxes the "no heavy libs" rule) | Plain Canvas, Kaplay, Phaser, Babylon.js | Best look side by side, real light and shadow for the power cut, and drawing order is automatic. Adds about 136 KB gzipped |
