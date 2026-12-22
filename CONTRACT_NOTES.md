1. `src/types/game.ts` is the line between engine and UI. Change it on purpose, in its own step.
2. The engine lives in `src/engine`, with art in `src/assets` and the Murphy proxy in `server`.
3. The UI lives in `src/ui`, `src/styles` and `src/App.tsx`. Close-ups are in `src/ui/closeups`.
4. The engine is the only writer of `GameState`; the UI only reads it.
5. The UI changes the game only through `GameActions`.
6. The engine handles all gameplay keys and draws only the 3D rooms.
7. The UI draws everything 2D: HUD, Murphy's lines, title, end screen, and the close-up for `openStation`.
8. The engine publishes a new state object at most 10 times a second.
9. Preview the engine at `/engine-dev.html` and every close-up at `/closeups-dev.html`.
10. The API key stays on the server and never in a `VITE_` variable.
