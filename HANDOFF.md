# Handoff
Status notes for the next session. The project is built solo now; the slice plan is in `docs/PLAN_V2.md`.

## Engine
- **Contract v2 is live** (approved by both). Read `docs/PLAN_V2.md`, then start Slice 4. `room`, `hunger`, `tasks`, `cooking` and `washing` still hold stand-in values.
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
- Landed (slice 4): click an object to walk to it and open it. `openStation`, `router`, `open`, `close`, `act` and `hold` are real for the desk, charger, breaker and router.
- Close-up rules:
  - Actions that aren't possible right now are ignored, so a button can always call `act`.
  - Dead laptop: `prompt.label` starts with "Laptop is dead". Writing and saving do nothing until it has charged to 10%.
  - Router: it can only be unplugged while Wi-Fi is down, and takes 2.5s to restart.
  - Esc, WASD and the end of the night close a close-up. E and Q work inside one without the mouse.
- Next: Slice 5, the kitchen, hunger and tasks.
- Needs: run `npm install` after pulling.

## UI
- Landed: title screen, HUD, end screen with score, event popups.
- Landed (slice 4): `src/ui/closeups` with the laptop, breaker, charger and router. Each uses the `CloseUp` frame, and `useHold` for buttons that are held down.
- Preview: `/closeups-dev.html#laptop-crashed` shows one screen in one state. All the cases are listed in `src/ui/closeups/dev.tsx`.
- The HUD shows the E key only when `prompt.label` starts with "Hold E" or "Press E".
- Not tested yet: winning a whole night with only the on-screen buttons.
