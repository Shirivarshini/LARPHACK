# Handoff
Keep this short: what landed, what's next, what you need from the other person.

## Person A (engine)
- Contract: unchanged. `src/App.tsx` connects `createGame` to `HudOverlay`, so the main page is the real game.
- Landed (slice 2): Murphy (rules version), Wi-Fi down, file crash, 3s warnings that can be dodged, a focus streak (up to 1.5x), sounds, and the three textures in the room.
- Live now: `murphy` (opening line, taunts, sulks) and `wifiOn`. The streak and "guard the breaker" show up in `prompt.label`.
- Mute: the M key, handled by the engine. There is no `muted` in the contract, so the UI can't show it.
- Balance: `WORK_RATE` in `src/engine/rules.ts` is the main difficulty knob.
- Preview: `/engine-dev.html` on the dev server.
- Next: the AI proxy for Murphy, with a 2.5s fallback to these rules.
- Needs: nothing.

## Person B (UI)
- Landed (slice 1): title screen, HUD and end screen.
- Landed (slice 2): prompt moved clear of the power bank, E key shown only when it does something, event popups, controls list, score with a local high score.
- Not done: pause and mute. Pause needs `pause()`/`resume()` in `GameActions` (frozen contract, needs both of us). Mute now exists as the engine's M key, so add it to the controls list.
- Needs: nothing. The HUD reads the prompt labels "Hold E …" / "Press E …" to decide when to show the key.
