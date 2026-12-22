# Murphy's Deadline: close-ups, kitchen and laundry

**Status: approved by both.** Slice 0 (the contract) is done. Start with Slice 4.

## What changes for the player
- **The 3D room stays as it is.** Click an object and the character walks to it, then it opens full screen in 2D. E next to the object also opens it, and Esc closes it.
- **The clock keeps running** while a close-up is open, and Murphy can still strike.
- **Three rooms:** bedroom, kitchen and laundry room, joined by doors. The laundry basket moves to the laundry room.
- **Hunger bar:** drops all night. When it's low, work goes at half speed. Eating fills it up.
- **Task list:** submit the assignment, eat dinner, do the laundry.
- **Longer night:** about 3.5 minutes instead of 2.5.
- **Winning:** submitting the assignment decides it. Dinner and laundry add to the score.

| Object | What you do in 2D |
|---|---|
| Laptop | Hold to write, click Save, reopen a crashed file, hold Submit |
| Breaker | Flip the tripped switch back on |
| Router | Unplug it, wait for the lights, plug it back in |
| Charger | Drag the plug into the socket |
| Stove | Instant noodles: add water, turn on the stove, add noodles, eat |
| Washing machine | Load, add soap, start, come back later to collect |

## Contract changes (`src/types/game.ts`)
Everything already in the file stays. These are changed or added:

```ts
export type StationId = 'desk' | 'charger' | 'breaker' | 'router' | 'stove' | 'washer';
export type RoomId = 'bedroom' | 'kitchen' | 'laundry';
export type TaskId = 'submit' | 'dinner' | 'laundry';

export type StationAction =
  | 'save' | 'reopen'                                  // desk
  | 'plug_charger'                                     // charger
  | 'flip_breaker'                                     // breaker
  | 'router_unplug' | 'router_plug'                    // router
  | 'add_water' | 'stove_on' | 'add_noodles' | 'eat'   // stove
  | 'load' | 'add_soap' | 'start_wash' | 'collect';    // washer

// Added to GameState
room: RoomId;
openStation: StationId | null; // which 2D close-up to show
hunger: number;                // 0-100, 100 is full
tasks: { id: TaskId; label: string; done: boolean }[];
cooking: { step: 'empty' | 'water' | 'boiling' | 'noodles' | 'ready'; progress: number };  // progress 0-1
washing: { step: 'empty' | 'loaded' | 'soaped' | 'running' | 'done'; progress: number };   // progress 0-1
router: 'on' | 'unplugged' | 'restarting';

// Added to GameActions
open(station: StationId): void;                  // the character walks there first
close(): void;
act(action: StationAction): void;                // ignored if it isn't possible right now
hold(action: 'write' | 'submit' | null): void;   // null when the button is released
```

**Who does what:** the engine draws the 3D rooms and owns every rule. The UI draws the 2D close-ups, reads `GameState`, and only calls `GameActions`.

## Slices
Slice 0 goes first. After that, both people build the same slice number at the same time.

### Slice 0: contract (Person A only)
Branch `feat/a-contract-v2`
- Update `src/types/game.ts` as above, with stub values so everything still builds.
- Update `CONTRACT_NOTES.md`, include the balance fixes, and push to `main`.

**Done when:** the current game still plays and Person B can pull the new types.

### Slice 4: close-ups for what we already have

**Person A:** `feat/a-slice4-closeups`, only `src/engine/`
- Click-to-walk, `openStation`, and E and Esc.
- Actions for write, save, reopen, submit, charger, breaker and router.
- Murphy can strike while a close-up is open.

**Person B:** `feat/b-slice4-closeups`, only `src/ui/` and `src/styles/`
- A full-screen frame with a close button. Keep the clock, battery and Murphy's lines visible.
- Four 2D screens: laptop, breaker panel, router and charger.
- Test with a mock `GameHandle` until Person A's slice lands.

**Done when:** you can win a full night using only the close-ups.

### Slice 5: hunger, tasks and kitchen

**Person A:** `feat/a-slice5-kitchen`
- The kitchen, its door, and the camera slide between rooms.
- Hunger, the task list, the noodle steps and the 3.5-minute night, then retune the balance.

**Person B:** `feat/b-slice5-kitchen`
- The hunger bar and the task list in the HUD.
- The 2D stove: water, turn on, noodles, eat. Make the next step obvious.

**Done when:** you can cook and eat during a night, and the dinner task ticks itself off.

### Slice 6: laundry room and finish

**Person A:** `feat/a-slice6-laundry`
- The laundry room, the basket moved there, and the wash timer.
- A final balance pass, and Murphy teasing you about hunger and laundry.

**Person B:** `feat/b-slice6-laundry`
- The 2D washing machine: load, soap, start, collect.
- Finished tasks on the end screen, and updated controls on the title screen.

**Done when:** all three tasks can be finished in one night.

## Working rules
1. Start every slice from a fresh `main`: `git switch main; git pull; npm.cmd install`
2. After each pair, combine both branches, play one full night, then push to `main`.
3. If time runs short, stop after Slice 5. Slice 6 is the one to drop.
4. In the last hour, only fix bugs and record the video.

## Prompt for Person B's Claude (Slice 4)
Paste this once Slice 0 is on `main`:

```text
Read CLAUDE.md, CONTRACT_NOTES.md, HANDOFF.md, src/types/game.ts and docs/PLAN_V2.md.
I am Person B. Build Slice 4 (Person B) on a new branch feat/b-slice4-closeups from a fresh main.
Only touch src/ui/ and src/styles/. Do not edit src/engine/ or src/types/game.ts.

When state.openStation is set, show a full-screen 2D close-up of that object, with a close
button that calls actions.close(). Keep the clock, battery and Murphy's lines visible.
- desk: a laptop screen with a document. Hold a Write button (actions.hold('write'), then
  hold(null) on release), a Save button (act('save')), "Reopen file" when state.disaster is
  'file_crash' (act('reopen')), and hold Submit at 100% work (hold('submit')).
- breaker: a panel of switches. The tripped one calls act('flip_breaker').
- router: act('router_unplug'), then act('router_plug'). Show state.router with its lights.
- charger: drag or click the plug into the socket, which calls act('plug_charger').
Every control must also work with a mouse click alone. Release a held button if the pointer
leaves it, the window loses focus, or the close-up closes.

Use a mock GameHandle to test every state. Run npm run build, update the Person B section of
HANDOFF.md, and ask me before committing or pushing.
```
