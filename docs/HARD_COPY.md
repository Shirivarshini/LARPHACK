# Slice 5b: Hard copy

**Status: approved by ASH on 2026-12-22, and built together with the kitchen (Slice 5).**

## Summary
- **What:** a new ending for the assignment. Submit online, print it, take the pages, staple them, and put the copy in the desk drawer.
- **Why:** the night ends in a dash around the room, not on a progress bar.
- **Winning:** the stapled copy is in the drawer before 11:59 PM. Submitting alone no longer wins.
- **Limits:** a small contract change, no new libraries, and it must make sense without a tutorial.
- **Not included:** paper jams, ink, paying for prints, a print shop, printing drafts.

## Flow

| Step | Where | What the player does | Moves on to |
|---|---|---|---|
| `locked` | Laptop | Hold Submit | `ready` |
| `ready` | Laptop | Click Print | `printing` |
| `printing` | Printer | Wait about 6s; a power cut pauses it | `printed` |
| `printed` | Printer | Take the pages from the tray | `carrying` |
| `carrying` | Desk | Press the stapler | `stapled` |
| `stapled` | Desk | Put the copy in the drawer | `filed`, and the night is won |

## Contract additions (`src/types/game.ts`)
Nothing existing is removed.

```ts
StationId:     | 'printer'
TaskId:        | 'hardcopy'
StationAction: | 'print' | 'take_pages' | 'staple' | 'file_copy'

// GameState
hardCopy: {
  step: 'locked' | 'ready' | 'printing' | 'printed' | 'carrying' | 'stapled' | 'filed';
  progress: number; // 0-1, while printing
};
```

Finishing Submit sets `ready` instead of ending the night. Actions that aren't possible right now are ignored, as with the other stations. `submit` and `hardcopy` are separate ticks on the task list.

## 3D room
- **Printer:** on a low cabinet at the front left of the bedroom, about `x 2.4, y 4.9`. Keep it clear of the kitchen door, charger, laundry basket and power bank.
- **Light:** off when idle, blinking while printing, solid green when done. Paper slides out as `progress` rises.
- **Player:** holds the pages while carrying them. They can't be lost.

## 2D screens
- **Laptop:** after submitting, shows "Submitted" and a Print button.
- **Printer (new):** pages feed out, then click to take them. With no power, it says so and points to the breaker.
- **Desktop (new):** replaces the laptop screen while the player has the pages. Press the stapler, then drag the copy into the drawer. A click works too.
- **E key:** every step also works with E.

## Murphy
- After submitting, cancel any Wi-Fi or file-crash warning. Only power cuts are allowed, whether the rules or the AI choose.
- Once the pages are printed, he can only taunt: "It's just paper now. Paper gets lost."
- On submitting: "Submitted? They want a hard copy too."

## Edge cases
- **Laptop dies before printing:** charge it to 10% first. Once printing starts, the laptop no longer matters.
- **Power is already out:** Print still works, and the job waits for power.
- **Closing the printer screen:** the job carries on.

## Wording
- End screen: a "Submitted, but never filed" loss.
- Win and title text mention the hard copy.

## Timing
About 12-15s in a calm run, or around 20s with a power cut (estimates). Keep the 210s night, and change `WORK_RATE` only if simulations show it's too tight.

## Testing
1. **Rules, simulated:** steps in order, steps out of order (ignored), a power cut while printing, a dead laptop before printing.
2. **Balance, simulated:** the same player types as before. Aim: narrowly lose the first try, win by the second or third.
3. **Browser:** win one night with only the mouse and one with only the keyboard. Run out of time while carrying the pages and check the end screen.
4. **Checks:** `npm run build`, no console errors, and both new screens added to `/closeups-dev.html`.

## Risks

| Risk | What we do |
|---|---|
| Players think submitting wins | Murphy's line, and the task list shows the next step |
| The ending drags | Shorten printing to 4s |
| Losing after submitting feels unfair | A clear "never filed" ending; playtest this first |
| Not enough time to build it | Use hold-E steps instead of the two new screens |

## Decision log

| Decision | Alternatives | Why |
|---|---|---|
| Submit, then file the copy | Copy only; copy as a bonus | Keeps all three disasters useful |
| Loss if it isn't filed in time | Submitting counts as a win | The drawer has to matter |
| Fixed steps | Inventory; no new screens | Smaller, easier to test, and matches cooking and washing |
| Printer at the front left | Near the door | A clear dash, close to the breaker |
| Only power cuts after submitting | All disasters | The others can't hurt the player by then |

## Build order
1. Contract and rules
2. Printer and pages in the room
3. The two 2D screens
4. Murphy, wording and balance
