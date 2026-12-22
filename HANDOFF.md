# Handoff
Keep this short: what landed, what's next, what you need from the other person.

## Person A (engine)
- Changed: the room now uses Three.js instead of plain Canvas. The contract is unchanged. Run `npm install` after pulling.
- Landed: `createGame` in `src/engine/createGame.ts`, with the room, movement and collision. Preview it at `/engine-dev.html` on the dev server.
- Not yet: clock, work, battery, saving, disasters and Murphy. Those `GameState` fields hold starting values for now.
- Next: work, save, battery, clock, win and lose.
- Needs: give the game `<canvas>` a width and height in CSS (the engine fits itself to that), and call `destroy()` on unmount.

## Person B (UI)
- Landed: nothing yet.
- Next: HUD, title and end screens against a mock `GameHandle`. `src/App.tsx` is yours to replace.
- Needs: nothing.
