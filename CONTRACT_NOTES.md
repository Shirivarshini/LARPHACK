1. `src/types/game.ts` is frozen; changes need a yes from both people.
2. Person A owns `src/engine`, `src/assets`, `public` and the Murphy proxy.
3. Person B owns `src/ui`, `src/styles` and `src/App.tsx`.
4. The engine is the only writer of `GameState`; the UI only reads it.
5. The UI changes the game only through `GameActions`.
6. The engine handles all gameplay keys and draws only the 3D rooms.
7. The UI draws everything 2D: HUD, Murphy's lines, title, end screen, and the close-up for `openStation`.
8. The engine publishes a new state object at most 10 times a second.
9. Person B builds against a mock `GameHandle` until the engine lands.
10. The API key stays on the server and never in a `VITE_` variable.
