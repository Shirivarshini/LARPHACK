# Handoff
Keep this short: what landed, what's next, what you need from the other person.

## Person A (engine)
- Contract: unchanged. The room uses Three.js, so run `npm install` after pulling.
- Landed (slice 1): a full playable run with movement, work, saving, battery, charging, clock, win and lose. One hazard (power cut) and one collectible (power bank, +25 battery).
- Use it: `import { IsoCanvas } from './engine/IsoCanvas'`, then `<IsoCanvas onStateChange={setState} actionsRef={actionsRef} />`. Call `actionsRef.current?.start()` to play. It cleans up after itself.
- Layout: it fills its parent, so give the parent a width and height.
- Preview: `/engine-dev.html` on the dev server.
- Landed: `skyline.png`, `laptop-screen.png` and `poster.png` in `src/assets/`. They aren't used in the room yet.
- Not yet: `wifiOn` is always true and `murphy` is always null. The power cuts come at fixed times (35s and 90s).
- Next: Wi-Fi down, file crash and rules-based Murphy, then the AI proxy.
- Needs: nothing.

## Person B (UI)
- Landed: nothing yet.
- Next: HUD, title and end screens on top of `IsoCanvas`. `src/App.tsx` is yours to replace.
- Needs: nothing.
