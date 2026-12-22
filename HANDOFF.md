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
- Next: move the prompt box so it doesn't cover the power bank, and hide the E key when E does nothing ("Laptop is dead", "No power", "No Wi-Fi", "Charging").
- Needs: nothing.
