# Murphy's Deadline: close-ups, kitchen and laundry

**Status: approved.** Built solo from Slice 4 on, with Antigravity agents for heavy screens and art.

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
| # | Slice | Engine | Screens and art | Done when |
|---|---|---|---|---|
| 0 | Contract v2 | Done | Done | Done |
| 4 | Close-ups | Click-to-walk and actions | Laptop, breaker, charger, router, three backdrops | A full night can be won with the close-ups |
| 5 | Kitchen | Kitchen room, door, camera slide, hunger, tasks, noodle steps, longer night | Stove close-up, hunger bar, task list, kitchen backdrop | Cooking and eating ticks off dinner |
| 6 | Laundry room | Laundry room, basket moved, wash timer | Washing machine close-up and backdrop | All three tasks fit in one night |
| 7 | Murphy and score | Taunts about hunger and laundry, tasks in the score | End screen with tasks, grade and near miss; title controls | A win and a loss both read well |
| 8 | Playtest | Balance, bugs, slow-laptop check | Small-screen fixes | New players win by their second or third try |
| 9 | Demo | Optional public link with a server function | 60-90s video | Video recorded from a stable build |

If time runs short, drop Slice 6 first, then the optional link in Slice 9.

## Working rules
1. One branch per slice. Play a full night before it goes to `main`.
2. Each Antigravity agent works in its own copy of the project, on named files only. Review its work before copying it in.
3. In the last hour, only fix bugs and record the video.
