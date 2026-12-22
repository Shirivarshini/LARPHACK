<img width="1280" height="853" alt="image" src="https://github.com/user-attachments/assets/f646ffde-b0e0-4af3-9d7c-340e280cc496" />

# Murphy's Deadline

**One night. One assignment. Everything goes wrong.**

It's 10:00 PM and your assignment is due at 11:59. Write it, submit it, print it and file it before the clock runs out. The problem is Murphy, an AI that watches how you play and breaks whatever you're least ready for.

A 3D browser game built for the LARPATHON hackathon. One night takes five minutes.

## Murphy is a live AI

Before most strikes, the game sends Google Gemini a few facts about your night: your progress, your unsaved work, your battery and how long since you last saved. Murphy picks the disaster that punishes your weakest habit and writes a taunt that hints at what's coming.

| Your habit | What Murphy does | How to fix it |
|---|---|---|
| Not saving | Crashes the file, and unsaved work is gone | Reopen it at the desk |
| Not charging | Cuts the power | Flip the breaker |
| Leaving the submit until late | Takes down the Wi-Fi | Restart the router |

You get a three-second warning. React in time, such as by saving before a crash, and you dodge it. Dodge twice and Murphy loses his temper, then breaks two things at once.

If Gemini is slow or there's no API key, built-in rules take over and the night carries on.

## Play it

You need [Node.js](https://nodejs.org) 22.12 or newer (20.19 or newer on version 20).

```
git clone https://github.com/Shirivarshini/LARPHACK.git
cd LARPHACK
npm install
npm run dev
```

Then open http://localhost:5173 in a desktop browser.

**To turn on the AI**, create a file called `.env` in the project folder with your own Gemini API key, then restart the game:

```
GEMINI_API_KEY=your-key-here
```

The key stays on the local server and is never sent to the browser. Git ignores `.env`, so it won't be committed.

## How to win

1. **Write** at the desk until you reach 100%. Save often.
2. **Submit** it while the Wi-Fi is up.
3. **Print** it and collect the pages from the printer.
4. **Staple** the pages and **file** them in the desk drawer.

Submitting isn't enough: if it never reaches the drawer, you lose.

## Controls

| Key | Action |
|---|---|
| WASD or arrow keys | Move |
| Shift | Sprint, which uses stamina |
| E (press or hold) | Work, fix things, use objects, submit |
| Q | Save, at the desk |
| The gold letter on screen | Hit it for bonus progress |
| Space | Force your eyes open when you're tired |
| F | Slap whoever is at the door, while they're still a dark shape |
| P or Esc | Pause |
| M | Mute |
| Scroll, + and - | Zoom |

You can also click an object to walk to it.

## What else can go wrong

- **Hunger and sleep:** cook egg noodles, fried rice or a cheese toastie, and nap when your eyes start to close.
- **Coffee:** it makes you faster. The third cup makes you much faster, then very wobbly.
- **Chores:** every night has dinner plus three others, picked from dishes, laundry, the plant, the cat and the rubbish. They're optional, but they add points and help your grade.
- **Knocks at the door:** it could be food, or a flatmate borrowing your charger.
- **Twists:** every night brings either a storm with extra power cuts or a party that makes it hard to sleep.
- **Winning streaks:** each win in a row makes Murphy strike more often, for up to five nights.

Wins are graded from C to S. You can unlock posters, lamps and hoodies, collect excuse cards for the nights you lose, and see your ten best nights. It's all saved in your browser, with no account needed.

## Built with

- **Three.js** for the flat, characters and lighting
- **React** and **TypeScript** for the menus, on-screen info and close-ups
- **Vite** for the dev server and build
- **Google Gemini** (`gemini-3.5-flash-lite`) for Murphy

## Project layout

| Path | What's there |
|---|---|
| `src/engine` | Rules, movement, 3D scene and sound |
| `src/ui` | Title screen, on-screen info, close-ups and end screen |
| `src/types/game.ts` | The shared contract between the two |
| `server` | The small proxy that talks to Gemini |
| `docs` | Design notes and plans |

`npm run build` checks the types and builds the game. `npm run preview` then serves that build with the AI still connected. On a plain static host the game works, but Murphy uses the built-in rules.
