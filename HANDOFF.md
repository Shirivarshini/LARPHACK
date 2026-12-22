# Handoff
Status notes for the next session. The project is built solo now; the slice plan is in `docs/PLAN_V2.md`.

## Engine
- **Contract v2 is live** (approved by both). Every field now holds real values.
- I added the new fields to `src/ui/mockState.ts` so the build passes. Its `open` and `close` already work, so close-ups can be tested on the mock.
- `src/App.tsx` connects `createGame` to `HudOverlay`, so the main page is the real game.
- Landed (slice 2): Murphy (rules version), Wi-Fi down, file crash, 3s warnings that can be dodged, a focus streak (up to 2x), sounds, and the three textures in the room.
- Live now: `murphy` (opening line, taunts, sulks) and `wifiOn`. The streak and "guard the breaker" show up in `prompt.label`.
- Mute: the M key, handled by the engine. There is no `muted` in the contract, so the UI can't show it.
- Balance: `WORK_RATE` in `src/engine/rules.ts` is the main difficulty knob.
- Preview: `/engine-dev.html` on the dev server.
- Landed (slice 3): AI Murphy. About 7s before each strike the game asks a model on Groq (`openai/gpt-oss-120b`) which disaster to use and what to say. If it is slow, wrong or missing, the rules take over. `murphy.source` says which one spoke (`ai` or `rules`), if the UI wants to show it.
- AI setup: make a file called `.env` in the project folder with one line, `GROQ_API_KEY=your-key`. Never commit it (git already ignores it). Without it the game still works, on rules.
- AI limits: the proxy lives in `server/` and runs inside `npm run dev` and `npm run preview`. A static host won't run it, so a deployed copy uses rules until we add a server function.
- Landed (slice 4): click an object to walk to it and open it. `openStation`, `router`, `open`, `close`, `act` and `hold` are real for the desk, charger, breaker and router.
- Close-up rules:
  - Actions that aren't possible right now are ignored, so a button can always call `act`.
  - Dead laptop: `prompt.label` starts with "Laptop is dead". Writing and saving do nothing until it has charged to 10%.
  - Router: it can only be unplugged while Wi-Fi is down, and takes 2.5s to restart.
  - Esc, WASD and the end of the night close a close-up. E and Q work inside one without the mouse.
- Landed (slice 5): kitchen, doors, hunger, task list and noodles.
- Rooms live in `ROOMS` and `ROOM_ORDER` in `src/engine/room.ts`. `ROOM_AT` says where each room stands and `DOORS` how they connect. Walls and floors are drawn in `src/engine/scene.ts`.
- Food starts at 70% and drops 0.3% a second. Below 25% work is half speed. Noodles give 60%.
- Landed (slice 5b): the hard copy ending. Submitting sets `hardCopy.step` to `ready` instead of winning. Then print, take the pages, staple, and file them in the drawer to win. Printing takes 6s and a power cut pauses it.
- After submitting, Murphy can only cut the power, and the AI isn't asked any more. Once the pages are printed he can only talk.
- Landed (slice 6): the laundry room. Load, add soap, start, then come back to collect. A wash takes 20s and a power cut pauses it. It can be done once a night.
- The three rooms are one flat, sharing low walls with doorways. The flat is an L: the bedroom is the corner, the laundry is on its right and the kitchen is in front of it. Clicking an object or floor in any room walks there. Only the room you are in has a full-strength lamp with shadows.
- The camera follows the player's room. Scroll (or + and -) zooms: 0 is the whole flat, 0.5 is this room and its neighbour (the default), 1 is this room alone. See `viewFor` in `src/engine/scene.ts`.
- Every night has dinner plus 3 random chores out of dishes, laundry, plant, cat and rubbish, never the same set twice in a row (`pickChores` in `src/engine/rules.ts`). They are optional and add points, set in `src/ui/score.ts`. A chore that isn't on the list starts out done.
- The cat, plant leaves and rubbish bag are drawn in `src/engine/props.ts`. The bed and the rubbish chute have no close-up.
- Landed (playtest changes): a night is now 300s. Hold Shift to sprint, which spends stamina. Sleeping in the bed refills energy, and writing runs from 0.7x when exhausted to 1.3x when rested.
- Dinner needs noodles, egg and vegetables from the fridge before they go in the pot. Eating leaves dishes to wash at the sink.
- Murphy cuts the power at most twice a night, at least 75s apart. If nothing would hurt, `chooseDisaster` returns null and he waits.
- The character and his moods (winded, stressed, tired, hungry, asleep) are in `src/engine/character.ts`.
- Landed (slice 7): `src/engine/taunts.ts` has Murphy's jokes about chores, each told once a night. Grades and points are in `src/ui/score.ts`. Test the end screen at `/end-dev.html`.
- Landed (plan v3, slice A): big moments in `src/engine/impact.ts` (shake, sparks, pages, stamp, slow motion) and Murphy's shadow in `src/engine/scene.ts`. They are only for show. After a win or a loss the room plays a 2.6s finale before the end screen. Reduced motion turns off the shake, flying pieces, slow motion and finale.
- Landed (plan v3, slice B): the golden sentence. After 7 to 11s of writing a letter shows for 2s (`golden` in the state). Hitting it gives 3% work and a full streak, missing it ends the streak. Writing itself is slower to match (0.6% a second). The rules are in `stepGolden` in `src/engine/rules.ts`.
- Landed (plan v3, slice C): coffee and tired eyes. Below 25 energy the eyelids close over 9s and Space (`blink`) pushes them back, a little less each time. Fully shut means 5s asleep. The coffee machine in the kitchen gives energy and faster writing; the third cup doubles speed, then makes his hands and feet wobble. Rules are in `stepEyes` and `stepCoffee`.
- Landed (plan v3, slice D): once or twice a night someone knocks (`stepDoor`). Open the front door in the bedroom within 10s: food, or your charger leaves for 25s. Ignoring it stops the writing streak for 15s. Each night also has a `twist`: storm (more power cuts on top of the usual strikes) or party (sleep at 0.55 speed).
- Landed (slice E): two dodges fill Murphy's `rage`, then the next strike breaks two things (`disaster` and `secondDisaster`) for 200 points. Use `isBroken(run, id)`, not `run.disaster`. The last minute has a pulse, a red clock and a creeping camera.
- Landed (slice F): `src/progress.ts` keeps the win streak, excuse cards, unlocks and what is on show, in localStorage. Each night won in a row brings strikes 6% closer together, up to 5 nights.
- Landed (slice G): sprinting into a wall or furniture bonks his head, and sprinting past the cat makes both jump (`src/engine/slapstick.ts`). Never while walking or on click-to-walk. Reduced motion keeps the bonk's sound and stars, without the stagger.
- Landed (plan v4): a pause (P, Esc, or leaving the window) stops the rules, drawing, animations and sound. The night's `dish` comes from `src/dishes.ts`. At the door there is a dark shape for 1.5s that can be slapped with F (`DARK_SECONDS`, `meetVisitor` in rules.ts).
- `src/progress.ts` also keeps the ten best nights and lifetime totals. `finishNight` records a night; giving up from the pause menu does not.
- Landed (room tweaks): the printer is by the front door, the bookshelf under the poster, and the charger is an amber unit beside the desk whose bolt goes dark in a power cut. The laundry sink is gone and the chute has a sign. Move furniture in `room.ts` and its standing spot in `STATIONS` (`rules.ts`) together, and leave a gap to the breaker.
- All slices of plan v3 are built. Next: the demo video.
- Needs: run `npm install` after pulling.

## UI
- Landed: title screen, HUD, end screen with score, event popups.
- Landed: Murphy behind the house on the title screen, one arm over the bedroom wall (`src/styles/title-murphy.css`). The canvas is now see-through; his position uses the same numbers as `VIEW_W` and `VIEW_H` in `scene.ts`, so change both together.
- Landed (plan v4): pause menu and best nights (`/nights-dev.html#pause`), fridge and stove for three dishes (`/closeups-dev.html#stove-rice-stir`), slap at the door (`#door-dark`). Anything new at the top level of `HudOverlay` is blurred while paused, except `.pause-screen`.
- Landed (slice C): coffee close-up, eyelids and the coffee badge. Preview at `/eyes-dev.html#half` and `/closeups-dev.html#coffee-third`.
- Landed (slice 4): `src/ui/closeups` with the laptop, breaker, charger and router. Each uses the `CloseUp` frame, and `useHold` for buttons that are held down.
- Landed (slices 5 and 5b): stove, printer and desk surface close-ups, food bar, task list, and a "Submitted, but never filed" ending.
- Preview: `/closeups-dev.html#laptop-crashed` shows one screen in one state. All the cases are listed in `src/ui/closeups/dev.tsx`.
- The HUD shows the E key only when `prompt.label` starts with "Hold E" or "Press E".
- Not tested yet: winning a whole night with only the on-screen buttons.
