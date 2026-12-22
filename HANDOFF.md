# Handoff
Keep this short: what landed, what's next, what you need from the other person.

## Person A (engine)
- **Contract v2 is live** (approved by both). Read `docs/PLAN_V2.md`, then start Slice 4. The new `GameState` fields hold stand-in values, and `open`, `close`, `act` and `hold` do nothing in the engine yet.
- I added the new fields to `src/ui/mockState.ts` so the build passes. Its `open` and `close` already work, so close-ups can be tested on the mock.
- `src/App.tsx` connects `createGame` to `HudOverlay`, so the main page is the real game.
- Landed (slice 2): Murphy (rules version), Wi-Fi down, file crash, 3s warnings that can be dodged, a focus streak (up to 2x), sounds, and the three textures in the room.
- Live now: `murphy` (opening line, taunts, sulks) and `wifiOn`. The streak and "guard the breaker" show up in `prompt.label`.
- Mute: the M key, handled by the engine. There is no `muted` in the contract, so the UI can't show it.
- Balance: `WORK_RATE` in `src/engine/rules.ts` is the main difficulty knob.
- Preview: `/engine-dev.html` on the dev server.
- Landed (slice 3): AI Murphy. About 7s before each strike the game asks Gemini (`gemini-3.5-flash-lite`) which disaster to use and what to say. If it is slow, wrong or missing, the rules take over. `murphy.source` says which one spoke (`ai` or `rules`), if the UI wants to show it.
- AI setup: make a file called `.env` in the project folder with one line, `GEMINI_API_KEY=your-key`. Never commit it (git already ignores it). Without it the game still works, on rules.
- AI limits: the proxy lives in `server/` and runs inside `npm run dev` and `npm run preview`. A static host won't run it, so a deployed copy uses rules until we add a server function.
- Next: Slice 4, click-to-walk and the close-up actions.
- Needs: run `npm install` after pulling.

## Person B (UI)
- Landed (slice 1): title screen, HUD and end screen.
- Landed (slice 2): prompt moved clear of the power bank, E key shown only when it does something, event popups, controls list, score with a local high score.
- Not done: pause and mute. Pause needs `pause()`/`resume()` in `GameActions` (frozen contract, needs both of us). Mute now exists as the engine's M key, so add it to the controls list.
- Needs: nothing. The HUD reads the prompt labels "Hold E …" / "Press E …" to decide when to show the key.
