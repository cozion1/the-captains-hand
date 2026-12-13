# Task: a best-times screen for a second monitor

## Why
The game is for an event booth. The contest rules give a bonus for a live local leaderboard
that runs on a separate monitor and works without Wi-Fi. Today the best times show only on
the game's end screen, so people waiting in line cannot see them.

## What to build
A new page, `board.html` (with `board.js` and styles in `style.css` or a small `board.css`),
in this folder. The booth computer opens it in a second browser window and drags that window
to the second monitor.

- It reads the same best-time tables the game saves in `localStorage`. The game saves them in
  `game.js`: `table(level, n)` builds the key `hand_time_<team>_<grade>_<up>_<down>`, and
  `saveTime()` stores a JSON list of up to 5 entries `{ id, n }`, where `n` is seconds.
- The first number in the key is the team: `HandSim.TEAMS`, 3, 4, 5 or 6 teammates. The
  second is the grade: Beginner, Easy, Medium, Hard, Expert (the `grade` texts in `game.js`).
  Times of different teams or grades are not comparable, so never mix them in one list.
- It shows one list for each team and grade that has times, five best times each, in big
  type that can be read from a few meters away. Lists with the most recent time come first. Only tables with the default points (`up` and `down` equal to
  `HandSim.POINTS`) count; other tables are custom rules.
- It updates by itself when a player finishes a game in the other window: listen to the
  `storage` event, and also re-read every 5 seconds as a fallback.
- The newest time (the highest `id`) is highlighted for 10 seconds.
- Hebrew and English, the same way the game chooses: `?lang=en`, else the `hand_lang` value
  in `localStorage`, else Hebrew. Hebrew is right to left.
- No server, no internet, no build step, no new libraries. It must work when the page is
  opened from the booth computer.
- When there are no times yet, it says so and invites people to play.

## Also
- Add one line to `README.md` that explains how to open the board on a second monitor.
- Do not change the game rules in `sim.js`.
- Do not touch `art/` or `voice/`.

## Done means
Open `index.html`, finish a game on Beginner, and the new time appears on `board.html` in the
other window within 5 seconds, highlighted, with no errors in the browser console.
