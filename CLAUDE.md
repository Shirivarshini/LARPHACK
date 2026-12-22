# Murphy's Deadline

Contract: `src/types/game.ts` (frozen) and `CONTRACT_NOTES.md` (who owns what). Design: `docs/DESIGN.md`.
Check with `npm run build` (typecheck + build).

## Auto-Sync Rule (Zero-Bloat)
- At the start of each new task/slice, run:
  `git fetch origin; git diff HEAD..origin/main -- src/types/game.ts CONTRACT_NOTES.md HANDOFF.md`
- NEVER read the teammate's game/UI source files just to check status.
- If that 3-file diff is empty, skip syncing (0 wasted tokens). If any of those 3 files changed, summarize the update in 2 lines and adapt.
