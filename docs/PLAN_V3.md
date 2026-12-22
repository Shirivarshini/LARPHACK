# Murphy's Deadline: making it exciting

**Status: approved by ASH, not built.** All numbers are starting guesses to tune.

## Why
- Writing is just holding a button, for well over a minute each night.
- Playing well makes the game quieter: if nothing would hurt, Murphy waits.
- Every night has the same shape, and the 3D room barely reacts to disasters.

This comes from reading the code and plan, not from watching people play.

## Slices
Play a full night after each one, and stop when the game feels right.

### A. Impact (no rule changes)
| Moment | Animation |
|---|---|
| Murphy's warning | His shadow slides across the wall toward his target |
| Power cut | Screen shake, sparks from the breaker, then darkness |
| File crash | Pages burst out of the laptop |
| Dodge | Half a second of slow motion and a "DODGED!" stamp |
| Win | He slams the drawer and dances |
| Lose | He slumps at the desk |

### B. Writing
- **Golden sentence:** while writing, a key flashes. Hit it in time for a burst of work; miss it and the streak is lost.
- **Full streak:** glowing keyboard and flying pages.

### C. Body
- **Coffee:** three cups a night in the kitchen. Each gives +25 energy and 1.5x writing for 20s. The third gives 2x, then 15s of wobbly walking and a shaking screen.
- **Tired eyes:** below 25% energy, eyelids slowly close. Space forces them open, and each tap helps less. If they shut, he sleeps for 5s wherever he is.

### D. Surprises
- **Knock at the door:** once or twice a night, with 10s to answer. A neighbour brings food (+30%), or the flatmate takes the charger for 25s. You can't tell who it is. Ignoring it blocks the focus streak for 15s.
- **Tonight's Twist:** one rule a night. Thunderstorm (more power cuts) or flatmate's party (sleep is harder).

### E. Tension
- **Murphy's rage:** each dodge fills a meter. When full, two disasters strike at once, for double points.
- **Final minute:** faster music, a pulsing red clock, and the camera creeps in.

### F. Coming back
- **Excuse cards:** each way to fail unlocks a funny card.
- **Win streak:** nights survived in a row, with Murphy nastier each time.
- **Unlocks:** grades earn posters, hoodies and lamps for the room.

### G. Slapstick movement
- **Bonk:** sprint into a wall, door frame or furniture and he bumps his head: a short stagger, stars and a thud.
- **Cat jump:** sprint past the cat and both of them leap.
- Only while sprinting, never at walking pace or on click-to-walk. A stagger lasts about 0.4s, with a few seconds before it can happen again, so it stays funny and never costs a night.
- With reduced motion on, keep the sound and stars but skip the stagger.

## Rules for all slices
- One surprise at a time. No knocks during a disaster or the final minute.
- Shake, slow motion and wobble respect the reduced-motion setting.
- B to F need new fields in `src/types/game.ts`. Agree them with ASH before building.

## Assumptions
Solo browser game, desktop first, progress saved only on the player's device.

## Risks
- Rage breaks the engine's current "one disaster at a time" rule, so it is the largest rule change.
- B, C and E change writing speed or difficulty, so each needs retuning.

## Decision log
| Decision | Alternatives | Why |
|---|---|---|
| Impact first | Golden sentence first | Adds excitement without touching the rules |
| Knock, coffee and tired eyes | Murphy's deals, cat on the keyboard, screen takeover | ASH's picks |
| Coffee's third cup backfires | A flat bonus | Makes it a gamble |
| No energy drink twist | Keep it beside coffee | Too similar to coffee |
