# The Captain's Hand

A browser game made for the Cloud9 x JetBrains hackathon, category 3 (Event Mini Game). It is a booth game: visitors at an event stand play it one after another. One round takes about one to three minutes, and the only control is the mouse.

**Play it in a browser:** https://bezenai.com/cloud9-try/

## What the player does

The player is the captain of an esports team: a team that competes in computer games. The teammates are drawn characters at the bottom of the screen. During the game, a teammate gets upset. The player moves the mouse to hold the captain's hand (a hand drawn on the screen) above that teammate's head, and looks for the distance that calms the teammate down.

Each teammate needs a different distance. For example, the teammate Mika wants the hand close, Rina wants it at a medium distance, and Theo needs a lot of room. The hand changes color to show the player how they are doing:

- Yellow hand: the right distance, and the points go up.
- Red hand: too close to the teammate, and the points go down.
- Blue hand: too far from the teammate.
- A dotted circle around the teammate: when the hand is on the circle's line, the distance is right.

The goal is to reach 1,000 points. There is no time limit: the time the player takes to reach 1,000 is the score. If a teammate stays upset too long, that teammate blows up in anger and the player loses points. At the end, the game gives the player one to three stars for how calm the team stayed, not for speed. Three stars need no blow-up and under 10 seconds of red hand in total.

## What the game has

- One player, or a contest of 2 to 6 players who take turns at the same computer.
- Five grades, from Beginner to Expert, and teams of 3 to 6 teammates.
- A table of best times that is saved on the computer, so it works without internet.
- Hebrew and English. The Hebrew help page shows vowel marks, and a recorded voice reads the help aloud.
- When nobody touches the game for 40 seconds, it goes back to the start screen for the next player at the booth.

## How to run it

There is nothing to install and no server. Download the repository and open `index.html` in Chrome or Edge.

For a live best-times board on a second monitor, open `board.html` in another window of the same browser, from the same folder or address as the game, and drag that window to the second monitor. The board reads the times the game saves in that browser.

To check how hard each grade is, `bots.mjs` lets computer players play the game many times. It needs Node.js:

```
node bots.mjs 1
```

The number is the grade, from 0 (Beginner) to 4 (Expert). For each kind of player, from a beginner who reacts late to a fast player, it prints how often they reached 1,000 points, how long it took, how many seconds their hand was red, how many teammates blew up, and how many stars they got.

## Files

| File | What it does |
|---|---|
| `index.html` | The page |
| `sim.js` | The rules: how anger rises and falls, points, grades, stars |
| `game.js` | The screen: drawing, texts in Hebrew and English, the start and end screens |
| `style.css` | The look |
| `voices.js` | Sound effects, and the teammates' lines read by the browser's own voice |
| `help_he.js`, `voice/` | The Hebrew help page with vowel marks, and its recorded voice |
| `help/` | The help texts, before and after the vowel marks were added |
| `tools/help_voice.py` | Records the Hebrew help voice and checks it with speech recognition |
| `bots.mjs` | Computer players that test how hard each grade is |
| `art/` | The drawings of the teammates and the background |

## How it was made

The code was written with Claude Code (Anthropic). The drawings were made with Google's Gemini image model. The Hebrew help answers are MP3 files that the project generated in advance with Google's Gemini text-to-speech (voice Kore), through the paid Gemini API. The teammates, their names and the team are made up for this game.

## License

The code is under the MIT License (see `LICENSE`). The MIT License does not cover the drawings in `art/` and the recordings in `voice/`.

## How we used AI

The file [AI_SHOWCASE.md](AI_SHOWCASE.md) tells how the game was made with AI tools, and where they got it wrong.
