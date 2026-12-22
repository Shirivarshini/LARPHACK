# Handoff
Keep this short: what landed, what's next, what you need from the other person.

## Person A (engine)
- Contract: unchanged. The room uses Three.js, so run `npm install` after pulling.
- Landed (slice 1): a full playable run with movement, work, saving, battery, charging, clock, win and lose. One hazard (power cut) and one collectible (power bank, +25 battery).
- Wired up: `src/App.tsx` connects `createGame` to `HudOverlay`, so the main page is the real game. Person B still owns that file.
- Preview: `/engine-dev.html` on the dev server.
- Landed: `skyline.png`, `laptop-screen.png` and `poster.png` in `src/assets/`. They aren't used in the room yet.
- Not yet: `wifiOn` is always true and `murphy` is always null. The power cuts come at fixed times (35s and 90s).
- Next: Wi-Fi down, file crash and rules-based Murphy, then the AI proxy.
- Needs: nothing.

## Person B (UI)
- Landed (slice 1): title screen, HUD and end screen.
- Landed (slice 2): prompt moved clear of the power bank, E key shown only when it does something, event popups, controls list, score with a local high score.
- Not done: pause and mute. Pause needs `pause()`/`resume()` in `GameActions` (frozen contract, needs both of us). There is no audio to mute.
- Needs: nothing. The HUD reads the prompt labels "Hold E …" / "Press E …" to decide when to show the key.
