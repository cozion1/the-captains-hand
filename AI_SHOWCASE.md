# How we built The Captain's Hand with AI

The Captain's Hand is a browser game. In it, the player moves a hand with the mouse toward teammates who get angry. Moving too little and moving too much both fail, and the right amount is different for each teammate.

This file tells how the game was made: which AI tools did which part, where a person decided, and where the AI got it wrong. "We" means the two sides behind the project: Cozio, who founded BEZEN (the company behind this project), and the AI tools listed below. Cozio decided and played every version. He does not write code.

## The short version

| Who or what | What they did |
|---|---|
| Cozio | Chose the idea, played every version, said what was wrong ("too easy", "not enough time"), and made every decision |
| Claude Code (Anthropic) | Wrote the code of the game itself, ran the tests, wrote the texts, and fixed what Cozio and the testers found |
| Junie (JetBrains' AI coding agent), run from the Air agent panel inside WebStorm (JetBrains' code editor) | Built the best-times board for a second monitor, with its tests, from a task file Claude Code wrote. It did not write the game itself |
| ChatGPT and Gemini | Gave a second opinion when the first two versions felt like a multiple-choice quiz |
| Gemini image model (Google) | Drew the teammates and the background, for about $1.75 |
| Gemini text-to-speech (Google) | Recorded the Hebrew voice that reads the answers on the game's "How to play" page |
| Claude, in a second session on another computer | Played the game as a tester, and reported bugs and unclear English |
| Computer players (`bots.mjs`, a script we wrote) | Played each difficulty grade many times, to check that it is fair and not too hard |
| Whisper (speech recognition) | Listened to each Hebrew recording, and flagged words that may have come out wrong |

## How the idea changed

**Version 1: read and choose.** In the first game, a teammate said something angry after a lost round, and the player read three answers and clicked one: a balanced answer, an answer that gives in, or an answer that attacks. It worked, but when Cozio played it, he said people are tired of clicking and reading. That game is still online, as a separate game.

**Version 2: carry the answer with the mouse.** The three answers floated on the screen as short notes, and the player carried one to the teammate's head. A tester, whose comment Cozio passed on to us, said it was a nice idea, but boring and predictable: the kind answer was always the right one. We rewrote the answers so that the balanced answer is sometimes firm ("No, Dex...", where Dex is one of the teammates), and the kind one is giving in. This version is also still online, as a separate game.

**Version 3: the hand.** Cozio asked ChatGPT and Gemini, separately, how to make the game less like a quiz. After a second question, both came to the same idea on their own: the movement of the hand is the answer. Claude Code built a first version the same day. Cozio played it, asked for changes over the next three days, and then chose it as the game for this hackathon.

## How AI tested the game

**Fairness.** The first worry was that a player could stand still in the middle of the screen and win. The computer players in `bots.mjs` checked it. In the first version of the hand game, in a 60-second round, a bot that stood in the middle scored 1,075 points, and a bot that followed the teammate's face scored 7,901. So the game rewards watching the teammates.

**Too easy, then too hard.** Cozio played and said "too easy" three times, and each time we made the game harder. Then the second Claude session (the tester) played it and said the difficulty jumped too fast. A computer player that acts like a first-timer (slow, late, a bit shaky) measured it: on the Medium grade, it saw the first blow-up, the moment a teammate's anger boils over, after 9 to 21 seconds, and never reached 1,000 points. We added a gentle start: anger rises slowly in the first 40 seconds, and a ⚠️ sign appears before a blow-up. On Medium, the first blow-up then moved to about 46 to 65 seconds, as measured with the computer players.

**The tester found what we missed.** The second Claude session played version after version and reported: the warning sign flashed for about a second and was easy to miss, a speech bubble covered a teammate's name, a button sat on top of another button, and some English sounded translated. Each report became a fix.

**Every text is read twice.** Every text a player sees went through two AI reviewers, one after the other. The first one reads it as a stranger and fixes it. The second one checks the first one's fixes. Example: the end screen, which the player sees after a round, gives one to three stars and has a line that says what the third star needs. For that line, the first reviewer wrote "teammate" in Hebrew as "חבר צוות", and the second one changed it back to "חבר קבוצה", the word the rest of the game uses. Both mean "teammate".

## Where AI got it wrong

- **A bad test.** Claude Code tested the end screen with a bot that played too well. The bot got three stars, so the new line about what the third star needs never appeared. Claude Code had to run the test a second time, with a worse player on purpose.
- **A voice we could not keep.** The first Hebrew recordings used Microsoft's Edge voice through a free tool. Before submitting, we checked the rights: Microsoft's answers on its own help site say the rights to that audio come with its paid speech service, which we did not use. We re-recorded all 83 Hebrew help answers (in this game and in the two earlier versions) with Google's paid Gemini text-to-speech.
- **The recording model read its own instructions.** One text-to-speech model read our English instruction aloud, before the Hebrew text. We used another model.
- **A card that disappeared.** When Claude Code added this game to BEZEN's products page, it put the new card in the middle of the list, the numbers moved, and another product's card was hidden for a day.

## JetBrains

**Who is who.** Three JetBrains names appear below, and each does a different job:
- **WebStorm** (version 2026.3.1) is JetBrains' code editor for web projects. Cozio opened the game's folder in it. Our license for it comes from the contest's All Products Pack, until 8 February 2027.
- **Air** is the agent panel inside WebStorm: the place where you give a task to an AI agent and watch it work. Its default agent was Claude.
- **Junie** is JetBrains' own AI coding agent. In Air, it did the work described here. It ran on JetBrains AI (workspace "JetBrains AI Ultimate", from the contest code), and the panel showed the model GPT-6.1 Terra.

The whole game was written before 13 December 2026, with Claude Code, outside JetBrains tools. Junie did not write the game. The first and only feature built in JetBrains tools so far is the best-times board for a second monitor (`board.html`).

**Why this feature.** At an event booth, the people waiting in line should see the best times. Until then the game showed them only on its end screen, after a round.

**How the work went.**
1. Claude Code wrote the task as a file, `tasks/board.md`, in the repository: what the board shows, where the game saves the times, and how to know the work is done.
2. Cozio opened the project in WebStorm, clicked "Log In to JetBrains Account", and signed in in his browser. Claude Code switched the agent in Air from Claude to Junie, and Cozio clicked "Accept and Install" for Junie, which means agreeing to JetBrains' AI terms. Then Cozio typed `do tasks/board.md` into the panel (the panel showed it as "do board.md").
3. Junie read the task and the game files, made a plan, and changed five files: it wrote `board.html`, `board.css`, `board.js`, seven tests in `tests/board.test.mjs`, and added two lines to the README. It ran the tests, saw that the English choice (`?lang=en`) changed only the time cards and not the header, fixed the header in `board.html` and `board.js`, and ran the tests again: all seven passed. The work took Junie about four minutes.
4. Junie said it had no local browser, so it had not checked how the board looks or behaves on screen. Claude Code then opened the board in a browser and added a time from a second tab. The time showed on the board right away, the newest one was highlighted, the highlight went away after ten seconds, English worked with `?lang=en`, and there were no errors in the browser console. The board is also live at bezenai.com/cloud9-try/board.html. Claude Code changed one README line: the board must be opened in the same browser as the game and from the same folder or address, because it reads the times that browser saved.

**Where a person or Claude Code had to step in.** Cozio signed in to JetBrains, accepted the JetBrains terms and typed the request in Air; only he can do those. Once, Junie asked to run `Stop-Process -Id 2552`, which stops a program on the computer. Claude Code checked: no process with that number existed, so Claude Code clicked "Skip" instead of approving it.

The WebStorm project files (`.idea/`) are in the repository, except `workspace.xml`, which holds personal editor state and is left out.
