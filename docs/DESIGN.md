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
- Battery starts at 60% and drains 0.8% a second. The charger gives 20s of charge (+44% net). At zero battery, unsaved work is lost and you must recharge to 10%.
- One power bank a run: walk over it for +25% battery.
- Win: 100% work, submit it (hold for 4s with Wi-Fi up), then print it, staple it and put it in the desk drawer. See `HARD_COPY.md`.
- Lose: 11:59 PM. A run is 210s, starting at 10:00 PM.

## Game flow (approved, not built yet)
Title, 210s night, end screen, "One more night?" (restarts straight into play).

| Act | Time | What happens |
|---|---|---|
| 1. Settle in | 0-30s | No disasters; Murphy watches |
| 2. Murphy strikes | 30-150s | A disaster about every 25s, aimed at the worst habit |
| 3. Last stretch | 150-210s | Wi-Fi is the likely target once work passes 80% |

- Each strike: taunt, 3s warning, disaster, fix, calm.
- Murphy's pick: unsaved work, file crash; low battery, power cut; nearly done, Wi-Fi down (never below 60% work). If nothing stands out, the one used least.
- One disaster at a time. Power and Wi-Fi return by themselves after 20s, so an unfixed one can't block the rest.
- Balance goal: narrowly lose the first try, win the second.

Replay hooks (no contract change):
1. **Focus streak (A):** holding E speeds work up to 2x. Saving or leaving the desk resets it. Shown in the prompt label.
2. **Dodge (A):** reacting during the warning, such as saving before a crash, makes Murphy sulk.
3. **Near miss (B):** the end screen says how close the player was.
4. **Grade (B):** a win earns C to S from `timeLeft`; the best is kept in the browser.
5. **Murphy remembers (A):** the next night opens with a line about the last mistake.

## Cut list
1. Corridor, friend's room, print shop
2. Endless, Daily, leaderboard
3. Energy, ₹100, the other three disasters

## Assumptions
- Desktop Chrome, 60fps, single player, no accounts.
- Murphy receives gameplay numbers only, no personal data.

## Risks
- Three.js lights and shadows may be slow on the demo laptop: lower the shadow map sizes first, then turn off the moon's shadow.
- Slow or failed AI: the game asks 7s before a strike, and the rules take over after 5.5s.
- The focus streak speeds up work, so the run needs rebalancing and playtesting.

## Decision log
| Decision | Alternatives | Why |
|---|---|---|
| Isometric room | Angled top-down, side-on parallax | Reads as 2.5D even when still, and keeps the scramble |
| LLM through a small proxy, rules as fallback | Rules only; rules first | Real AI, key stays private, still works offline |
| Power cut, Wi-Fi down, file crash | Laptop update, surprise guest | Each punishes a different habit and is fixable in one room |
| Vite, React, TypeScript | Other stacks | Small and fast to build in 5 hours |
| Three.js for the room (replaces plain Canvas; relaxes the "no heavy libs" rule) | Plain Canvas, Kaplay, Phaser, Babylon.js | Best look side by side, real light and shadow for the power cut, and drawing order is automatic. Adds about 136 KB gzipped |
| Three-act night | Fixed script, fully random | Murphy visibly reacts, and it still feels fair |
| Five replay hooks, led by the focus streak | Harder nights after each win | Makes not saving tempting; harder nights are Endless mode, which is cut |
