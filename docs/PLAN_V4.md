# Murphy's Deadline: pause, best nights, dishes and the slap

Status: design approved by ASH on 2026-12-22. Not built yet.

## Summary
- **What:** a pause menu, a personal leaderboard, a door light fix, a new poster, a different dish each night, and slapping whoever is at the door.
- **Why:** more variety and laughs, a reason to replay, and two visual fixes.
- **Who:** ASH and anyone trying the game at the hackathon, on one computer.
- **Not included:** online scores, player names, a third visitor, free mixing of ingredients, choosing your own dish.

## Design

### 1. The slap
The door opens on a dark silhouette for about 1.5s. Only then can you slap, with F or a large Slap button. After that you see who it is.

| | Slap | Wait |
|---|---|---|
| Flatmate | He runs off, you keep the charger | He takes it for 25s |
| Neighbour | The dish hits the floor: "I made you dinner." No food | +30 food |

The slap is cartoonish: "SLAP!", stars and a short shake. No blood or injury.

### 2. Tonight's dish
Random each night, never the same two nights in a row. The to-do list names it.

| Dish | From the fridge | At the stove |
|---|---|---|
| Egg noodles | Noodles, egg, veggies | Boil water, add, wait, eat |
| Fried rice | Rice, egg, veggies | Oil the pan, add, stir 3 times, eat |
| Cheese toastie | Bread, cheese, tomato | Butter the pan, add, flip, eat |

- All take about the same time and give +60 food. Nothing burns.
- The fridge shows every ingredient, but only tonight's can be taken.
- Each dish is one entry in a list of ingredients and steps, so adding another later is easy.

### 3. Pause menu
- Opens with P, a small button near the clock, Esc when no close-up is open, or when the tab or window loses focus.
- Freezes everything: clock, Murphy, cooking, knocks, animations and sound.
- A note on the fridge over a heavily blurred game, so a pause can't be used to study a gold letter or the silhouette.
- Resume (P or Esc), Restart night, Title screen, Mute, and the controls list.
- Restart and Title ask "Give up on tonight?" once. That night isn't recorded and the win streak is kept.
- Not available during the victory dance or on the end screen.

### 4. Best nights
- A "Best nights" button on the title screen, beside the collection.
- Top 10: place, score, grade, date and twist. Losses count. Ties go to the earlier night.
- Totals: nights played, nights survived, best streak, disasters dodged, people slapped, dishes cooked.
- The end screen says, for example, "3rd best night", and tonight's row is highlighted in the list.
- The old high score stays as the number to beat, shown as "Before the list" with no date. The saved best streak carries over. Other totals start at zero.
- Saved with the collection in `src/progress.ts`. If saved data is damaged or blocked, the list starts empty and the game carries on.

### 5. Door light
- The cause: the effect's lamp sits inside the room, just above the mat. It moves into the hallway, behind the door.
- Knock: a thin bright line under the door and a soft wedge of light that fades into the room.
- Open: warm light through the doorway. The mat is lit only as much as the floor around it.
- The party lights get the same fix.

### 6. Poster
The default bedroom poster says exactly "Everything that can work, will work", with a laptop, lamp and toaster running happily. It must be readable from the normal view. The unlockable posters stay.

## Assumptions
- The game runs as smoothly as now. Scores never leave the browser. ASH maintains it alone.
- Reduced motion keeps the slap's word and stars, without the shake.

## Testing
- Rule checks: all four slap results, each dish from fridge to plate, leaderboard order, ties and damaged saves.
- Nothing changes during a 60s pause.
- Balance nights for each dish: none makes winning noticeably harder.
- Full nights in the real game, and a speed comparison with commit `c479bbc`.

## Build order
1. Rules and shared fields.
2. agy workers side by side: pause and leaderboard screens; fridge and stove; door silhouette and slap; 3D light and poster.
3. Merge, test, report. Commit only when ASH says so.

## Risks
- The fridge and stove screens were drawn for one meal, so they are the biggest change.
- 1.5s for the slap may feel wrong. It is one number, to be tuned after ASH plays.

## Decision log
| Decision | Alternatives | Why |
|---|---|---|
| Slap anyone, at a risk | A new intruder; only the flatmate | ASH's pick |
| Silhouette before you see who it is | Show the visitor at once | Otherwise there is no gamble |
| A set dish each night | Pick from 3 recipes; mix any ingredients | ASH's pick |
| Top 10 plus totals | Top 10 only; several players | ASH's pick |
| Extend the current fridge, stove and door | A mini-game per dish; small items first | Least risk, and covers the whole list |
| Giving up keeps the win streak | Reset it | Reloading the page already keeps it, and only your own scores are affected |
| Blur the game while paused | Leave it visible | Stops pausing to gain time to think |
