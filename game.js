// The Captain's Hand: the screen. Rules are in sim.js; this file only draws them and listens to the mouse.
(function () {
  const $ = id => document.getElementById(id), stage = $("stage"), params = new URLSearchParams(location.search);
  const ART = /cloud9_hand/.test(location.pathname) ? "../cloud9_game/art/" : /cloud9-try/.test(location.pathname) ? "../cloud9/art/" : "art/";   // the public repo keeps the art next to the game
  stage.style.backgroundImage = `url(${ART}bg_wide.jpg)`;
  const T = {
    he: { dir: "rtl", other: "English", title: "היד של הקפטן", intro: "אתם הקפטן של הקבוצה. כשחבר קבוצה מתעצבן, הזיזו אליו בעכבר את היד שלכם, ומצאו את המרחק שמרגיע אותו. לכל חבר קבוצה מרחק משלו: יש מי שרוצה את היד שלכם קרובה, ויש מי שצריך מקום.",
      far: ["רחוק מדי", "רינה מרגישה לבד"], good: ["במידה", "רינה נרגעת"], close: ["קרוב מדי", "רינה מרגישה לחץ"],
      coach: { none: n => n === "תיאו" ? "תיאו כועס: הביאו את היד מעליו, אבל רחוק ממנו" : `הביאו את היד אל ${n}`, far: n => "קרבו את היד לאט", close: n => "הרחיקו את היד קצת", good: n => `יפה. הישארו כאן עם ${n}` },
      points: n => `הנקודות שלכם: <b>${n}</b> מתוך 1,000`,
      solo: ["משחק אישי", "בוחנים את עצמכם"], group: ["משחק קבוצתי", "משחקים בתור, והכי מהיר מנצח"], rules: { solo: "הגיעו ל-1,000 נקודות, ונסו לשפר את הזמן שלכם.", group: "כל שחקן משחק בתורו, וכולם באותה דרגת קושי. מי שמגיע ל-1,000 נקודות בזמן הכי קצר מנצח." },
      more: "שינוי הנקודות במשחק (לא חובה)", pts: "כמה נקודות בכל שנייה?", up: "יד צהובה מעלה", down: "יד אדומה מורידה", big: (u, d) => `אתם מקבלים <bdi dir="ltr">+${u}</bdi> נקודות כשחבר קבוצה נרגע, ומאבדים ${d} כשאחד מתפוצץ מכעס.`,
      many: "כמה שחקנים אתם?", choose: "דרגת קושי:", chooseAll: "החליטו ביחד על דרגת קושי לכולם:", pick: "עם כמה דמויות לשחק? לחצו, והמשחק מתחיל:", mates: n => `${n} דמויות`, next: n => `${n} דמויות`,
      animals: ["השועל", "הפנדה", "האריה", "הצפרדע", "הפינגווין", "הקואלה"], turn: n => `התור של ${n}`, seat: (i, all) => `שחקן ${i} מתוך ${all}`, pass: n => `התור הבא: ${n}`, anew: "משחק חדש", sure: "להתחיל את התחרות מחדש? לחצו שוב", give: "לסיים את התור", soFar: "התוצאות עד עכשיו", wins: n => `${n} במקום הראשון!`, tie: "תיקו במקום הראשון!", place: n => `מקום ${n}`, short: n => `${n} נקודות, בלי להגיע ל-1,000`, round: "עוד תחרות", easier: "קל יותר", harder: "קשה יותר", now_on: n => `דרגת הקושי: ${n}`, again: "עוד פעם", home: "דף הבית", leave: "לצאת מהתחרות? לחצו שוב", record: "שיא חדש!", top: n => `הזמנים הכי קצרים במחשב הזה, בדרגה "${n}"`, now: "עכשיו", row: "ברצף", skip: "לחצו כדי להתחיל",
      aim: "הרגיעו את הקבוצה, והגיעו ל-1,000 נקודות. אין הגבלת זמן.", keys: ["יד צהובה: המרחק נכון, והנקודות עולות", "יד אדומה: קרובה מדי לחבר הקבוצה, והנקודות יורדות", "יד כחולה: רחוקה מדי מחבר הקבוצה", "עיגול מנוקד: כשהיד על הקו של העיגול, המרחק נכון"], none: "אף שחקן לא הגיע ל-1,000 נקודות", hit: "הגעתם ל-1,000!", three: "לשלושה כוכבים: אף חבר קבוצה לא מתפוצץ מכעס, והיד שלכם אדומה פחות מ-10 שניות בסך הכול.", red: n => n === 1 ? "היד שלכם הייתה אדומה, כלומר קרובה מדי לחבר הקבוצה, שנייה אחת." : `היד שלכם הייתה אדומה, כלומר קרובה מדי לחבר הקבוצה, ${n} שניות.`,
      behind: n => `רק ${n} שניות מהזמן הכי טוב במחשב הזה`, finish: "הגעתם ל-1,000 עם כל ארבע הקבוצות!", fresh: "שחקן חדש: מתחילים מאפס", thanks: "תודה, קפטן!",
      breath: "נושמים ביחד", inhale: "שואפים אוויר דרך האף", exhale: "נושפים לאט לאט דרך הפה", waits: "המשחק מחכה לכם",
      style: { good: "רוב הזמן מצאתם את המרחק הנכון, גם כשהוא השתנה.", close: "בדרך כלל התקרבתם יותר מדי. כשאדם כועס, תנו לו קודם קצת מקום.", far: "בדרך כלל נשארתם רחוק מדי מחבר הקבוצה. כשאדם כועס, הראו לו שאתם איתו.", side: "כששניים רבו, בדרך כלל החזקתם את היד ליד אחד מהם. השני הרגיש שאתם נגדו." },
      names: { mika: "מיקה", rina: "רינה", theo: "תיאו", jay: "ג'יי", dex: "דקס", zoe: "זואי" },
      lines: { mika: "למה אף אחד לא בא איתי?!", rina: "חכו לי!", theo: "שני יריבים עליי! מי בא לעזור?!", jay: "שוב טעיתי!", dex: "כשאני הייתי הקפטן, ניצחנו!", zoe: "אף אחד לא מקשיב לי!" },
      blame: "הפסדנו בגללך!", reply: "בגללי?!", and: " ו", quarrel: (a, b) => `${a} ו${b} רבים ביניהם. החזיקו את היד באמצע, בין שניהם.`,
      meet: { jay: ["ג'יי מצטרף לקבוצה", "כשהיד מתקרבת אליו מהר, הוא נבהל. קרבו אותה לאט."], dex: ["דקס מצטרף לקבוצה", "כשהוא כועס, הוא מתפרץ שוב ושוב. בכל התפרצות הרחיקו את היד, ואז חזרו אליו."], zoe: ["זואי מצטרפת לקבוצה", "פעם היא רוצה אתכם קרוב, ופעם רחוק. הסתכלו על הפנים שלה."] },
      grade: ["מתחילים", "קל", "בינוני", "קשה", "מומחה"], how: "? איך משחקים", back: "חזרה למשחק", faqHint: "לחצו על שאלה. התשובה תיפתח, והקול יקריא אותה.", who: "מי בקבוצה, ומה מרגיע כל אחד",
      faq: [
        ["מה עושים במשחק?", "אתם הקפטן, והעכבר מזיז את היד שלכם. כשחבר קבוצה מתעצבן, אור נדלק סביב הראש שלו. קרבו אליו לאט את היד, והחזיקו אותה במרחק שמרגיע אותו. לא צריך ללחוץ."],
        ["איך יודעים שהמרחק נכון?", "צבע היד שלכם אומר לכם. כחול: היד רחוקה מדי מחבר הקבוצה, והוא מרגיש לבד. אדום: היד קרובה מדי אליו, והוא מרגיש לחץ. צהוב: המרחק נכון, והוא נרגע. אצל חברי הקבוצה הראשונים שמתעצבנים בכל משחק יש גם עיגול מנוקד סביבם: כשהיד שלכם על הקו של העיגול, המרחק נכון."],
        ["מתי חבר הקבוצה נרגע?", "כל עוד היד במרחק הנכון, הוא שואף אוויר, נושף לאט, וקו צהוב מתמלא סביב הראש שלו. כשהקו סוגר עיגול שלם, הפנים שלו זוהרות והוא שמח."],
        ["למה המרחק הנכון משתנה?", "כל אדם צריך מרחק אחר, וגם אצל אותו אדם זה משתנה מרגע לרגע. לכן הסתכלו על הפנים שלו, והזיזו את היד איתו."],
        ["מה קורה אם לא הרגעתי אותו?", "האור סביב הראש שלו נהיה אדום, ואז הוא מתפוצץ מכעס. אתם מפסידים נקודות, ומי שכבר כועס בקבוצה מתעצבן עוד יותר."],
        ["מה עושים כששניים רבים ביניהם?", "קו זיגזג אדום מחבר בין השניים. החזיקו את היד באמצע, בין שניהם, במרחק שמרגיע אותם. אם היד קרובה לאחד מהם, השני מתעצבן יותר. מריבות יש רק כשמשחקים עם ארבע דמויות ומעלה."],
        ["איך מנצחים?", "מנצחים כשמגיעים ל-1,000 נקודות. אין הגבלת זמן, ואי אפשר להפסיד. המשחק מתחיל לאט, ונעשה מהיר יותר רק כשאתם מצליחים. רק בסוף רואים כמה זמן לקח לכם, וחמשת הזמנים הכי קצרים נכנסים לטבלה."],
        ["מה מעלה נקודות, ומה מוריד?", "כשהיד שלכם צהובה, הנקודות עולות. כשהיא אדומה, הן יורדות. חבר קבוצה שנרגע מוסיף נקודות, ויותר אם הרגעתם כמה ברצף. חבר קבוצה שמתפוצץ מכעס מוריד נקודות. בהתחלה העלייה והירידה שוות: 10 נקודות בכל שנייה. לפני המשחק אתם יכולים לקבוע מספרים אחרים. הנקודות יכולות לרדת גם מתחת לאפס."],
        ["מה ההבדל בין משחק אישי למשחק קבוצתי?", "במשחק אישי אתם מנסים לשפר את הזמן שלכם. במשחק קבוצתי משחקים בין שניים לשישה שחקנים, אחד אחרי השני, וכולם באותה דרגת קושי. מי שמגיע ל-1,000 נקודות בזמן הכי קצר מנצח. אחריו מקום שני, מקום שלישי, וכן הלאה."],
        ["איך משנים את דרגת הקושי?", "לפני המשחק לוחצים על דרגת קושי. במשחק אישי אפשר לשנות אותה גם באמצע: למעלה, מתחת לכפתור \"איך משחקים\", יש שני כפתורים: \"קל יותר\" ו\"קשה יותר\". המשחק ממשיך, והנקודות שלכם נשמרות. במשחק קבוצתי הדרגה לא משתנה באמצע, כדי שיהיה הוגן לכולם."],
        ["למה עוצרים לנשום?", "נשימה עמוקה עם נשיפה ארוכה יכולה לעזור לגוף להירגע. אחרי ששני חברי קבוצה התפוצצו מכעס, וגם לפני חלק מהמשחקים, המשחק עוצר ואתם נושמים ביחד עם הקבוצה. אחר כך היא כועסת פחות. אפשר לדלג בלחיצה על המסך."],
        ["מי משחק, ומה קורה כשהולכים?", "שחקן אחד משחק בכל פעם. אם השחקן הולך, המשחק חוזר אחרי 40 שניות למסך הפתיחה, ואחרי דקה וחצי הוא מתחיל מאפס בשביל השחקן הבא. הזמנים הכי טובים נשמרים במחשב."]
      ],
      people: { mika: "אוהבת שהיד שלכם קרובה אליה.", rina: "אוהבת שהיד שלכם במרחק בינוני.", theo: "צריך הרבה מקום. החזיקו את היד רחוק ממנו.", jay: "נבהל כשהיד מתקרבת אליו מהר.", dex: "מתפרץ שוב ושוב. הרחיקו את היד, ואז חזרו אליו.", zoe: "פעם היא רוצה את היד שלכם קרוב, ופעם רחוק." } },
    en: { dir: "ltr", other: "עברית", title: "The Captain's Hand", intro: "You are the team captain. When a teammate gets upset, use the mouse to move your hand toward them, and find the distance that calms them. Each teammate needs a different distance: some want your hand close, some need room.",
      far: ["Too far", "Rina feels alone"], good: ["Just right", "Rina calms down"], close: ["Too close", "Rina feels pushed"],
      coach: { none: n => n === "Theo" ? "Theo is upset: bring your hand above him, but far from him" : `Bring your hand to ${n}`, far: n => "Move closer, slowly", close: n => "Move back a little", good: n => `Good. Stay here with ${n}` },
      points: n => `Your points: <b>${n}</b> out of 1,000`,
      solo: ["Solo game", "Test yourself"], group: ["Group game", "Take turns. The fastest wins"], rules: { solo: "Reach 1,000 points, and try to improve your time.", group: "Players take turns, all at the same difficulty. Whoever reaches 1,000 points in the shortest time wins." },
      more: "Change the game's points (optional)", pts: "Points for every second:", up: "Yellow hand adds", down: "Red hand takes", big: (u, d) => `You get +${u} points when a teammate calms down, and lose ${d} when one blows up in anger.`,
      many: "How many players are you?", choose: "How hard:", chooseAll: "Decide together how hard it is:", pick: "How many teammates? Clicking a number starts the game:", mates: n => `${n} teammates`, next: n => `${n} teammates`,
      animals: ["the Fox", "the Panda", "the Lion", "the Frog", "the Penguin", "the Koala"], turn: n => `It is ${n}'s turn`, seat: (i, all) => `Player ${i} of ${all}`, pass: n => `Next: ${n}`, anew: "New game", sure: "Restart the contest? Click again", give: "End my turn", soFar: "Results so far", wins: n => `First place: ${n}!`, tie: "A tie for first place!", place: n => `Place ${n}`, short: n => `${n} points, did not reach 1,000`, round: "Another contest", easier: "Easier", harder: "Harder", now_on: n => `Difficulty: ${n}`, again: "Play again", home: "Home", leave: "Leave the contest? Click again", record: "New best!", top: n => `Best times on this computer, on ${n}`, now: "now", row: "in a row", skip: "Click to start",
      aim: "Calm your team and reach 1,000 points. There is no time limit.", keys: ["Yellow hand: the right distance, points go up", "Red hand: too close to the teammate, points go down", "Blue hand: too far from the teammate", "Dotted circle: when your hand is on the circle's line, the distance is right"], none: "No player reached 1,000 points", hit: "You reached 1,000!", three: "For three stars: no teammate blows up, and your hand is red for under 10 seconds in total.", red: n => `Your hand was red, too close to the teammate, for ${n} second${n === 1 ? "" : "s"}.`,
      behind: n => `Only ${n} seconds behind the best time on this computer`, finish: "You reached 1,000 with all four teams!", fresh: "New player: start from zero", thanks: "Thanks, captain!",
      breath: "Breathe together", inhale: "Breathe in through your nose", exhale: "Breathe out slowly through your mouth", waits: "The game is waiting for you",
      style: { good: "Most of the time you found the right distance, even when it changed.", close: "You mostly came too close. When someone is angry, give them some room first.", far: "You mostly stayed too far. When someone is angry, show them you are with them.", side: "When two teammates fought, you mostly held your hand near one of them. The other felt you were against them." },
      names: { mika: "Mika", rina: "Rina", theo: "Theo", jay: "Jay", dex: "Dex", zoe: "Zoe" },
      lines: { mika: "Why is nobody coming with me?!", rina: "Wait for me!", theo: "Two opponents are on me! Who's coming to help?!", jay: "I messed up again!", dex: "When I was captain, we won!", zoe: "Nobody listens to me!" },
      blame: "We lost because of you!", reply: "Because of me?!", quarrel: (a, b) => `${a} and ${b} are fighting. Hold your hand in the middle, between them.`,
      meet: { jay: ["Jay joins the team", "When your hand comes at him fast, he gets scared. Move it slowly."], dex: ["Dex joins the team", "When he is angry, he bursts out again and again. Each time, pull your hand back, then return to him."], zoe: ["Zoe joins the team", "Sometimes she wants you near, sometimes far. Watch her face."] },
      grade: ["Beginner", "Easy", "Medium", "Hard", "Expert"], how: "How to play?", back: "Back to the game", faqHint: "Click a question. The answer opens, and a voice reads it to you.", who: "The team, and what calms each one",
      faq: [
        ["What do I do in this game?", "You are the captain, and the mouse moves your hand. When a teammate gets upset, a light glows around their head. Move your hand toward them slowly, and hold it at the distance that calms them. No clicking needed."],
        ["How do I know the distance is right?", "The color of your hand tells you. Blue: your hand is too far from the teammate, and they feel alone. Red: your hand is too close to them, and they feel pushed. Yellow: the distance is right, and they calm down. The first teammates who get upset in each game have a dotted circle around them, which helps too: when your hand is on the circle's line, the distance is right."],
        ["When does the teammate calm down?", "While your hand is at the right distance, they breathe in, breathe out slowly, and a yellow line fills up around their head. When the line closes a full circle, their face glows and they are happy."],
        ["Why does the right distance change?", "Every person needs a different distance, and it also changes from moment to moment. So watch their face, and move your hand with them."],
        ["What if I don't calm them?", "The light around their head turns red, and then they blow up. You lose points, and teammates who are already upset get angrier."],
        ["What do I do when two teammates fight?", "A red zigzag line connects the two. Hold your hand in the middle, between them, at the distance that calms them. If your hand is near one of them, the other gets angrier. Fights happen only when you play with four or more characters."],
        ["How do I win?", "You win when you reach 1,000 points. There is no time limit, and you cannot lose. The game starts slowly, and gets faster only when you do well. Only at the end you see how long it took, and the five shortest times enter the table."],
        ["What adds points, and what takes them away?", "When your hand is yellow, your points go up. When it is red, they go down. Every teammate you calm adds points, and more if you calm several in a row. A teammate who blows up takes points away. At first, up and down are equal: 10 points every second. Before the game you can choose other numbers. Your points can also go below zero."],
        ["What is the difference between a solo game and a group game?", "In a solo game you try to improve your own time. In a group game, two to six players play one after the other, all at the same difficulty. Whoever reaches 1,000 points in the shortest time wins. Then come second place, third place, and so on."],
        ["How do I change how hard it is?", "Before the game, click the difficulty you want. In a solo game you can also change it during the game: at the top, below \"How to play?\", there are two buttons: \"Easier\" and \"Harder\". The game goes on, and you keep your points. In a group game the difficulty cannot be changed during the game, so it is fair for everyone."],
        ["Why do we stop to breathe?", "A deep breath with a long breath out can help the body calm down. After two teammates blow up, and before some of the games, the game stops and you breathe together with the team. Then they are less angry. Click the screen to skip it."],
        ["Who plays, and what if I leave?", "One player plays at a time. If the player walks away, the game returns to the start screen after 40 seconds, and after a minute and a half it starts from zero for the next player. The best times stay on the computer."]
      ],
      people: { mika: "Likes your hand near her.", rina: "Likes your hand at a medium distance.", theo: "Needs a lot of room. Keep your hand far from him.", jay: "Gets scared when your hand comes at him fast.", dex: "Bursts out again and again. Pull your hand back, then return to him.", zoe: "Sometimes she wants your hand near, sometimes far." } }
  };
  const NEW = [null, "jay", "dex", "zoe"], NAMES = Object.keys(HandSim.PEOPLE);
  const FRONT = [880, 1165, 1450], COLOR = { far: "#6fb6ff", good: "#ffd84a", close: "#ff4b3a", side: "#ff4b3a", none: "#8fb3c4" };
  const PLAY = [[360, 800, 1240], [260, 620, 980, 1340], [200, 500, 800, 1100, 1400], [175, 425, 675, 925, 1175, 1425]], SIZE = [1, 0.96, 0.88, 0.78];
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  const read = (k, d) => { try { return JSON.parse(store.get(k)) || d; } catch (e) { return d; } };
  const LAST = HandSim.TEAMS.length - 1;
  // A run is one player's way through the teams: which teams reached 1,000 points, and the best stars.
  let run = { id: Date.now(), best: [], stars: [] }, games = 0, grade = 1, contest = null, up = HandSim.POINTS, down = HandSim.POINTS;   // up, down: points for a second of a yellow and a red hand. grade: how hard, the player chooses it. contest: a group game, players take turns
  const num = n => n.toLocaleString("en-US");
  const clock = t => { const d = Math.floor(t * 10 + 1e-6); return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, "0")}.${d % 10}`; };
  const ANIMALS = ["🦊", "🐼", "🦁", "🐸", "🐧", "🐨"];
  // every player in a group game gets the same order of upsets, so the game is as fair as it can be
  const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const who = i => `${ANIMALS[i]} ${L.animals[i]}`;
  function newRun() { run = { id: Date.now(), best: [], stars: [], met: [] }; games = 0; grade = 1; contest = null; up = down = HandSim.POINTS; }
  const table = (l, n) => `hand_time_${l}_${n}_${up}_${down}`;   // only games with the same rules share a table
  function saveTime(k, t) { const list = read(k, []), me = Date.now(); list.push({ id: me, n: t }); list.sort((a, b) => a.n - b.n); list.length = Math.min(5, list.length); store.set(k, JSON.stringify(list)); return [list, me]; }
  const starRow = n => `<span class="stars">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}">★</i>`).join("")}</span>`;
  let lang = params.get("lang") || store.get("hand_lang") || "he"; if (!T[lang]) lang = "he";
  let L = T[lang], mode = "start", level = 0, g, hand = { x: 800, y: 260 }, mouse = { x: 800, y: 260 }, idle = 0, scale = 1, prev = 0, sparkAt = 0, hintLeft = 0, size = 1, help = false, breathT = 0, breathThen = null, breathPart = "", partyLeft = 0, drawn = 0, pairHint = false;
  const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const els = {}, burst = {};

  NAMES.forEach(id => {
    const d = document.createElement("div"); d.className = "mate"; d.hidden = true;
    d.innerHTML = `<div class="glow"></div><div class="aura"></div><div class="meter"></div><div class="body">${["n", "y", "r", "h", "i", "o"].map(f => `<img alt="" data-f="${f}" src="${ART}${id}_${f}.png" hidden>`).join("")}</div><div class="line"><span></span></div><div class="name"></div><div class="warn">⚠️</div>`;
    $("team").appendChild(d);
    els[id] = { root: d, imgs: [...d.querySelectorAll("img")], aura: d.querySelector(".aura"), body: d.querySelector(".body"), meter: d.querySelector(".meter"), line: d.querySelector(".line"), name: d.querySelector(".name"), warn: d.querySelector(".warn") };
  });
  function fit() { scale = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.transform = `scale(${scale})`; }
  addEventListener("resize", fit); fit();
  addEventListener("pointermove", e => { const r = stage.getBoundingClientRect(); mouse = { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; idle = 0; });
  const HE = window.HELP_HE || { nikud: {}, voice: {} }, N = t => lang === "he" && HE.nikud[t] || t;
  function visit(page) { if (/bezenai\.com$/.test(location.hostname)) fetch("/api/visits", { method: "POST", body: JSON.stringify({ page }), keepalive: true }).catch(() => {}); }

  function texts() {
    document.documentElement.lang = lang; document.documentElement.dir = L.dir; document.title = L.title; $("lang").textContent = L.other; $("how").textContent = L.how; $("easier").textContent = L.easier; $("harder").textContent = L.harder; $("give").textContent = L.give; $("anew").textContent = L.anew; $("home").textContent = "🏠 " + L.home;
    NAMES.forEach(id => { els[id].name.innerHTML = `${N(L.names[id])}<small>${N(L.people[id])}</small>`; els[id].name.dir = L.dir; els[id].line.dir = L.dir; });
  }
  const speak = (m, text) => { els[m.id].line.firstChild.textContent = text; };
  function use(sim, s) { g = sim; size = s; NAMES.forEach(id => { els[id].root.hidden = !g.mates.some(m => m.id === id); burst[id] = false; }); const w = Math.min(400, (g.mates[1].x - g.mates[0].x) / size - 14); NAMES.forEach(id => { els[id].name.style.width = w + "px"; els[id].name.style.left = -w / 2 + "px"; }); $("fx").innerHTML = ""; }
  function front(html) {
    stage.classList.remove("play", "home"); stage.classList.add("front"); HandSound.zone("none"); idle = 0; hintLeft = 0;
    use(HandSim.create(0, FRONT, { endless: true }), 1); $("card").className = ""; $("card").innerHTML = html;
    $("card").querySelectorAll("[data-level]").forEach(b => { b.onclick = () => { contest = null; if (b.dataset.to) grade = +b.dataset.to; play(+b.dataset.level); }; });
    $("card").querySelectorAll("[data-grade]").forEach(b => { b.onclick = () => { grade = +b.dataset.grade; idle = 0; $("card").querySelectorAll("[data-grade]").forEach(o => o.classList.toggle("on", o === b)); }; });
    const fresh = $("card").querySelector("[data-fresh]"); if (fresh) fresh.onclick = () => { newRun(); showStart(); };
  }
  function showStart() {
    mode = "start"; const box = (k, cls, face) => `<div class="${cls}" style="--c:${COLOR[k]}"><img alt="" src="${ART}rina_${face}.png"><b>${L[k][0]}</b>${L[k][1]}</div>`;
    front(`<h1>${L.title}</h1><p>${L.intro}</p><div class="three">${box("far", "f", "y")}${box("good", "", "h")}${box("close", "", "r")}</div><div class="kinds">${["solo", "group"].map(k => `<button data-kind="${k}">${L[k][0]}<small>${L[k][1]}</small></button>`).join("")}</div>${games ? `<button data-fresh class="link">${L.fresh}</button>` : ""}`);
    stage.classList.add("home");
    $("card").querySelectorAll("[data-kind]").forEach(b => { b.onclick = () => showSetup(b.dataset.kind); });
  }
  // the choices before a game. Group: how many players, and one difficulty for all of them
  function showSetup(kind) {
    const group = kind === "group", seats = [2, 3, 4, 5, 6]; mode = "start"; let players = 2;
    const row = (name, items, on) => `<div class="grades">${items.map(([v, n]) => `<button data-${name}="${v}" class="${v === on ? "on" : ""}">${n}</button>`).join("")}</div>`;
    front(`<h1>${L[kind][0]}</h1><p>${L.rules[kind]}</p>${group ? `<p class="pick">${L.many}</p>${row("seats", seats.map(n => [n, n]), players)}` : ""}
      <p class="pick">${group ? L.chooseAll : L.choose}</p>${row("grade", L.grade.map((n, i) => [i, n]), grade)}<details class="more"><summary>${L.more}</summary><p class="pick">${L.pts}</p><div class="pts">${["up", "down"].map(k => `<div class="${k}"><span>${L[k]}</span><button data-pts="${k}" data-by="-5">−</button><b></b><button data-pts="${k}" data-by="5">+</button></div>`).join("")}</div><p class="blow"></p></details><p class="pick">${L.pick}</p>
      <div class="levels">${HandSim.TEAMS.map((v, i) => `<button data-level="${i}">${L.mates(v.cast.length)}${group ? "" : starRow(run.stars[i] || 0)}</button>`).join("")}</div>`);
    // how many points go up and down: 5 at a time. Up is never 0, so everybody can get to 1,000
    const show = () => { $("card").querySelector(".up b").textContent = up; $("card").querySelector(".down b").textContent = down; $("card").querySelector(".blow").innerHTML = L.big(up * 6, down * 6); };
    $("card").querySelectorAll("[data-pts]").forEach(b => { b.onclick = () => { const by = +b.dataset.by; idle = 0; if (b.dataset.pts === "up") up = Math.max(5, Math.min(30, up + by)); else down = Math.max(0, Math.min(30, down + by)); show(); }; }); show();
    $("card").querySelectorAll("[data-seats]").forEach(b => { b.onclick = () => { players = +b.dataset.seats; idle = 0; $("card").querySelectorAll("[data-seats]").forEach(o => o.classList.toggle("on", o === b)); }; });
    if (group) $("card").querySelectorAll("[data-level]").forEach(b => { b.onclick = () => startContest(players, +b.dataset.level); });
  }
  function startContest(players, l) { contest = { players, level: l, now: 0, results: [], seed: Math.floor(Math.random() * 1e9) }; play(l); }
  // places: the shortest time first. Equal times share a place. Players who stopped before 1,000 come after, by their points.
  function places() {
    const key = r => r.t ? Math.floor(r.t * 10 + 1e-6) : 1e7 - Math.round(r.score), list = contest.results.slice().sort((a, b) => key(a) - key(b));
    list.forEach((r, i) => { r.place = i && key(r) === key(list[i - 1]) ? list[i - 1].place : i + 1; }); return list;
  }
  function endTurn(t) {
    const c = contest; c.results.push({ who: c.now, t, score: g.score }); c.now++; HandSound.hush(); mode = "end";
    const over = c.now === c.players, list = places(), first = list.filter(r => r.place === 1);
    const rows = list.map(r => `<li class="${r.place === 1 ? "first" : ""}"><b>${r.t ? ["🥇", "🥈", "🥉"][r.place - 1] || "" : ""}</b><span>${L.place(r.place)}</span><strong>${who(r.who)}</strong><em dir="${r.t ? "ltr" : L.dir}" class="${r.t ? "" : "short"}">${r.t ? clock(r.t) : L.short(`<bdi dir="ltr">${num(Math.round(r.score))}</bdi>`)}</em></li>`).join("");
    front(`<h1 class="won">${over ? (!first[0].t ? L.none : "🏆 " + (first.length > 1 ? L.tie : L.wins(L.animals[first[0].who]))) : L.soFar}</h1><ol class="places">${rows}</ol>
      <div class="two"><button data-go>${over ? L.round : L.pass(who(c.now))}</button></div>`);
    $("card").querySelector("[data-go]").onclick = () => { if (over) startContest(c.players, c.level); else play(c.level); };
    if (over) { confetti(); HandSound.end(); }
  }
  function play(l) {
    HandSound.start(); HandSound.hush(); level = l; idle = 0; hand = { ...mouse }; use(HandSim.create(l, PLAY[l], { grade, up, down, random: contest ? seeded(contest.seed) : undefined }), SIZE[l]);
    stage.classList.add("play"); stage.classList.remove("front", "home"); visit("cloud9-try-play"); $("card").className = "";
    if (games++ % 2 === 1 && !contest) breathe(meet); else meet();      // a breath before the second game, the fourth, and so on
  }
  // before every game: the goal, and from the second team on, one new teammate (a face, a name, one thing to know)
  function meet() {
    const fresh = NEW.slice(1, level + 1).filter(x => contest || !(run.met ||= []).includes(x)), id = fresh.includes(NEW[level]) ? NEW[level] : fresh[0], [name, what] = id ? L.meet[id] : ["", ""]; mode = "meet"; idle = 0;
    const also = fresh.filter(x => x !== id); if (!contest) (run.met ||= []).push(...fresh);
    const keys = `<ul class="keys">${L.keys.map((k, i) => `<li style="--c:${[COLOR.good, COLOR.close, COLOR.far, "#ffd84a"][i]}">${k}</li>`).join("")}</ul>`;
    $("card").className = "meet"; $("card").innerHTML = `${!id && contest ? `<div class="animal">${ANIMALS[contest.now]}</div>` : `<img alt="" src="${ART}${id || "captain"}_n.png">`}<div>${contest ? `<h1>${ANIMALS[contest.now]} ${L.turn(L.animals[contest.now])}</h1><p>${L.seat(contest.now + 1, contest.players)}</p>` : ""}${id ? `<${contest ? "p" : "h1"}>${name}</${contest ? "p" : "h1"}><p>${what}</p>` : ""}${also.map(x => `<p class="also"><b>${L.names[x]}:</b> ${L.meet[x][1]}</p>`).join("")}<p class="aim">🎯 ${L.aim}</p>${keys}<p class="best">${L.skip}</p></div>`;
    HandSound.say((contest ? L.turn(L.animals[contest.now]) + ". " : "") + (id ? name + ". " + what + " " : "") + also.map(x => L.names[x] + ": " + L.meet[x][1] + " ").join("") + L.aim, "", "f", lang);
  }
  // One deep breath together: 4 seconds in, 6 seconds out. The clock waits, and the whole team breathes with the player.
  const IN = 4, OUT = 6;
  function breathe(then) { mode = "breath"; breathT = 0; breathThen = then; breathPart = ""; idle = 0; HandSound.zone("none"); HandSound.hush(); $("breath").classList.add("on"); }
  function endBreath() { $("breath").classList.remove("on"); HandSound.hush(); idle = 0; breathThen(); }
  function drawBreath() {
    const inn = breathT < IN, part = inn ? "in" : "out", b = inn ? ease(breathT / IN) : 1 - ease((breathT - IN) / OUT);
    if (part !== breathPart) { breathPart = part; $("breath").querySelector("b").textContent = inn ? L.inhale : L.exhale; $("breath").querySelector("span").textContent = L.breath; $("breath").querySelector("small").textContent = L.waits; HandSound.say(inn ? L.inhale : L.exhale, "", "f", lang); HandSound.breath(inn ? IN : OUT, inn); }
    $("breath").querySelector("i").style.transform = `scale(${0.35 + 0.65 * b})`; return b;
  }
  // "How to play?": any time, from the button at the top. The game waits. A click on a question opens its answer and reads it aloud.
  // in Hebrew the help page shows vowel marks, and a recorded voice reads it (help_he.js, voice/)
  function readAnswer(t) { const f = lang === "he" && HE.voice[t]; if (f) HandSound.file("voice/" + f); else HandSound.say(t, "", "f", lang); }
  function showHelp() {
    help = true; idle = 0; HandSound.start(); HandSound.hush(); HandSound.zone("none"); stage.classList.add("helping"); $("help").hidden = false;
    $("help").innerHTML = `<div class="faq"><h2>${N(L.how.slice(2))}</h2><p>${N(L.faqHint)}</p>${L.faq.map(([q, a]) => `<details><summary>${N(q)}</summary><p>${N(a)}</p></details>`).join("")}</div>
      <div class="who"><h2>${N(L.who)}</h2>${NAMES.map(id => `<div><img alt="" src="${ART}${id}_n.png"><p><b>${N(L.names[id])}</b> ${N(L.people[id])}</p></div>`).join("")}<button>${N(L.back)}</button></div>`;
    $("help").querySelector("button").onclick = hideHelp; const all = [...$("help").querySelectorAll("details")];
    all.forEach((d, i) => d.addEventListener("toggle", () => { if (d.open) { all.forEach(o => { if (o !== d) o.open = false; }); readAnswer(L.faq[i][1]); } else if (!all.some(o => o.open)) HandSound.hush(); }));
  }
  function hideHelp() { help = false; idle = 0; HandSound.hush(); $("help").hidden = true; stage.classList.remove("helping"); }
  $("how").onclick = () => { if (help) hideHelp(); else showHelp(); };
  function endMeet() { if (mode === "meet") { mode = "play"; $("card").className = ""; HandSound.hush(); idle = 0; } }
  stage.addEventListener("pointerdown", e => { if (help || e.target.closest("button")) return; if (mode === "breath") endBreath(); else endMeet(); });
  function confetti() {
    for (let i = 0; i < 90; i++) { const d = add("confetti", Math.random() * 1600, -30, 3200); d.style.background = ["#ffd84a", "#43e6d8", "#ff6a55", "#6fb6ff", "#fff"][i % 5]; d.style.animationDelay = Math.random() * 0.8 + "s"; d.style.setProperty("--dx", (Math.random() - 0.5) * 300 + "px"); }
  }
  // 1,000 points: everybody is happy, and only then the score card
  function party() {
    mode = "party"; partyLeft = 3; HandSound.zone("none"); HandSound.hush(); HandSound.end(); hintLeft = 0; $("fx").innerHTML = "";
    add("banner", 800, 190, 3000, `🎉 ${L.hit}`).dir = L.dir; add("banner time", 800, 290, 3000, clock(g.t)).dir = "ltr";
    confetti();
    g.mates.forEach(m => { m.state = "happy"; m.pair = null; m.zone = "none"; m.since = 0; }); g.pair = null; g.target = null; HandSound.say(L.thanks, g.mates[0].id, g.mates[0].g, lang);
  }
  function showEnd() {
    const e = g; HandSound.hush(); mode = "end";
    const key = table(level, e.low), before = read(key, []), first = before[0] && before[0].n;
    const [list, me] = saveTime(key, e.t); if (contest) return endTurn(e.t); run.best[level] = Math.min(run.best[level] || 999, e.t); run.stars[level] = Math.max(run.stars[level] || 0, e.stars);
    const all = HandSim.TEAMS.every((v, i) => run.best[i]), record = first && e.t < first, gap = first && e.t > first ? (e.t - first).toFixed(1) : 0, redFor = Math.round(e.red);
    window.__last = { level, grade: e.grade, low: e.low, t: e.t, score: e.score, stars: e.stars, reached: e.reached, red: e.red, calmed: e.calmed, tilted: e.tilted, breaths: e.breaths, quarrels: e.quarrels, style: e.style() };
    // what to offer first: a calm game (3 stars) gets a harder one, a stormy game (1 star) an easier one
    const step = e.stars === 3 && grade < 4 ? 1 : e.stars === 1 && grade > 0 ? -1 : 0, team = level < LAST ? `<button data-level="${level + 1}" class="quiet">${L.next(HandSim.TEAMS[level + 1].cast.length)}</button>` : "";
    const lead = step ? `<button data-level="${level}" data-to="${grade + step}">${L.again}, ${(step > 0 ? L.harder : L.easier).toLowerCase()}</button>` : `<button data-level="${level}">${L.again}</button>`, same = step ? `<button data-level="${level}" class="quiet">${L.again}</button>` : "";
    // a step easier or harder is always one click away, not only after a very good or a very stormy game
    const move = (to, name) => to >= 0 && to <= 4 && to !== grade + step ? `<button data-level="${level}" data-to="${to}" class="quiet">${L.again}, ${name.toLowerCase()}</button>` : "", sides = move(grade - 1, L.easier) + move(grade + 1, L.harder);
    front(`<h1 class="won">${all ? L.finish : L.hit}</h1><div class="big">${starRow(e.stars)}${clock(e.t)}</div>${record ? `<p class="new">${L.record}</p>` : gap ? `<p class="new">${L.behind(gap)}</p>` : ""}
      <p>${redFor ? L.red(redFor) + " " : ""}${L.style[e.style()]}</p>${e.stars < 3 ? `<p class="three">${L.three}</p>` : ""}
      <div class="two">${lead}</div><div class="two small">${same}${sides}${team}</div>
      ${list.length ? `<p class="best">${L.top(L.grade[e.low])}</p><ol class="top">${list.map((x, i) => `<li class="${x.id === me ? "me" : ""}"><span>${i + 1}</span>${clock(x.n)}</li>`).join("")}</ol>` : ""}`);
    for (let i = 0; i < e.stars; i++) setTimeout(() => HandSound.star(i), 400 + i * 300);
  }
  const add = (cls, x, y, life, text = "") => { const d = document.createElement("div"); d.className = cls; d.textContent = text; d.style.left = x + "px"; d.style.top = y + "px"; $("fx").appendChild(d); setTimeout(() => d.remove(), life); return d; };
  const pop = (m, text, bad) => { const d = add("pop" + (bad ? " bad" : ""), m.x, 400, 1200, text); d.dir = "ltr"; return d; };   // ltr: "-12" and never "12-"
  function spark(m) { const d = add("spark", hand.x - 7, hand.y - 7, 700), to = m.pair === true ? (Math.random() < 0.5 ? m.a.x : m.b.x) : m.x; d.style.setProperty("--dx", (to - hand.x) + (Math.random() - 0.5) * 90 + "px"); d.style.setProperty("--dy", (m.y - 60 - hand.y) + "px"); }
  // On the start screen the hand plays by itself, so people who walk by see the whole idea: too far, too close, just right.
  function demo() {
    const m = g.mates.find(m => m.state === "upset"); if (!m) return { x: hand.x, y: Math.max(100, hand.y - 2) };
    const want = m.since < 1.8 ? 480 : m.since < 3.4 ? 130 : g.sweet(m); return { x: m.x + 10, y: m.y - want };
  }

  // air: small dots flow to the nose while breathing in, soft clouds leave the mouth while breathing out
  function puff(m, out, now) {
    const a = air[m.id] || 0; if (now - a < (out ? 130 : 170)) return; air[m.id] = now;
    const side = Math.random() < 0.5 ? -1 : 1, d = add(out ? "puff" : "sniff", m.x, m.y + (out ? 24 : 6) * size, out ? 1300 : 700);
    d.style.setProperty("--dx", side * (out ? 40 + Math.random() * 90 : 70 + Math.random() * 60) * size + "px"); d.style.setProperty("--dy", (out ? 60 + Math.random() * 60 : 20 + Math.random() * 60) * size + "px");
  }
  const air = {};
  function draw(now) {
    const dtDraw = Math.min(0.1, (now - drawn) / 1000 || 0), team = mode === "breath" ? drawBreath() : 0; drawn = now;
    for (const m of g.mates) {
      const e = els[m.id], up = m.state === "upset", active = up && m.zone !== "none", blow = g.bursting(m);
      // breathing: a teammate who calms down breathes in, then breathes out long; an upset one pants; the others breathe quietly
      const good = up && m.zone === "good"; m.air = good ? (m.air || 0) + dtDraw : 0; const cyc = m.air % 2.8, inhale = cyc < 1;
      const lift = mode === "breath" ? team : good ? (inhale ? ease(cyc) : 1 - ease((cyc - 1) / 1.8)) : up ? 0.25 + 0.25 * Math.sin(now / 70) : 0.12 + 0.12 * Math.sin(now / 900 + m.i);
      const blowing = mode === "breath" ? breathPart === "out" && breathT - IN < OUT - 0.8 : good && !inhale;
      if (mode === "breath" || good) puff(m, blowing, now);
      const face = mode === "breath" ? (breathPart === "out" ? "o" : "i") : good ? (inhale ? "i" : "o") : m.state === "happy" ? "h" : m.state === "tilt" ? "r" : !up ? "n" : blow || m.zone === "close" || m.zone === "side" ? (m.scare > 0 ? "y" : "r") : m.anger > 0.7 && m.zone === "none" ? "r" : "y";
      if (e.face !== face) { e.face = face; e.imgs.forEach(i => { i.hidden = i.dataset.f !== face; }); }
      const cls = "mate " + (mode === "breath" ? "calmly" : m.state) + (mode === "breath" ? "" : m.scare > 0 && up ? " scared" : active ? " " + m.zone : "") + (m.pair ? (m === m.pair.a ? " fight-r" : " fight-l") : ""); if (e.cls !== cls) { e.cls = cls; e.root.className = cls; }
      e.root.style.transform = `translate(${m.x}px, 0) scale(${size})`;
      e.body.style.setProperty("--b", lift.toFixed(3));
      const heat = m.state === "tilt" ? 1 : up ? m.anger : 0;
      e.aura.style.setProperty("--c", m.zone === "good" ? "rgba(255,216,74,.85)" : heat > 0.6 ? "rgba(255,60,40,.95)" : "rgba(255,160,60,.8)");
      e.aura.style.opacity = mode === "breath" ? 0 : up || m.state === "tilt" ? 0.3 + heat * 0.7 : 0; e.aura.style.scale = up ? 0.85 + heat * 0.35 + Math.sin(now / 160) * 0.03 : 1;
      e.warn.classList.toggle("on", mode === "play" && m.state === "upset" && !m.pair && m.anger >= 0.75);   // stays until the blow-up or the calm, so nobody misses it
      e.meter.style.opacity = up && mode !== "breath" ? 1 : 0; e.meter.style.setProperty("--p", m.calm);
      e.line.classList.toggle("on", mode === "play" && up && m.since < 2.6);
      if (blow && !burst[m.id] && mode === "play") { add("wave", m.x, m.y, 800); HandSound.burst(); } burst[m.id] = blow;
    }
    const t = g.target, z = t ? (t.pair !== true && t.scare > 0 ? "close" : t.zone) : "none", p = g.pair;
    const el = $("hand"); el.style.transform = `translate(${hand.x}px, ${hand.y}px)`; el.style.setProperty("--h", COLOR[z]); el.style.visibility = mode === "party" ? "hidden" : "";
    const ang = t ? Math.atan2(t.y - hand.y, t.x - hand.x) * 180 / Math.PI + 90 : 180; el.firstElementChild.style.transform = `rotate(${ang}deg)`;
    // the dotted circle shows the right distance only for the first upset teammates; after that the face tells it
    const ring = $("ring"), show = t && t.easy; ring.style.opacity = show ? 0.9 : 0; if (show) { ring.setAttribute("cx", t.x); ring.setAttribute("cy", t.y); ring.setAttribute("r", g.sweet(t)); }
    const bolt = $("bolt"); bolt.style.opacity = p ? 1 : 0; $("between").style.opacity = p ? 1 : 0;
    if (p) {
      const x1 = p.a.x + 60 * size, w = p.b.x - p.a.x - 120 * size, k = Math.floor(now / 90) % 2 ? 1 : -1; let d = `M${x1} 700`;
      for (let i = 1; i <= 6; i++) d += ` L${x1 + w * i / 6} ${700 + (i % 2 ? 24 : -24) * k * (i < 6)}`; bolt.setAttribute("d", d);
      $("between").setAttribute("d", `M${p.x} 90 V560`); bolt.style.stroke = p.zone === "good" ? COLOR.good : COLOR.close;
    }
    if (z === "good" && now - sparkAt > 90) { sparkAt = now; spark(t); }
    const away = help || !["play", "meet", "breath"].includes(mode); $("lvl").hidden = $("steps").hidden = away; if (!away) { $("easier").hidden = $("harder").hidden = !!contest; $("give").hidden = !contest || mode !== "play"; $("easier").disabled = !grade; $("harder").disabled = grade === 4; const n = (contest ? who(contest.now) + " · " : "") + L.now_on(L.grade[grade]); if ($("lvl").textContent !== n) { $("lvl").textContent = n; $("lvl").dir = L.dir; } }
    if (stage.classList.contains("play")) {
      const bad = mode === "play" && (z === "close" || z === "side"); const pts = L.points(`<bdi dir="ltr">${num(Math.round(g.score) || 0)}</bdi>`); if ($("score").innerHTML !== pts) { $("score").innerHTML = pts; $("score").dir = L.dir; } $("score").classList.toggle("bad", bad || g.score < 0); $("clock").classList.toggle("bad", bad);
      $("combo").textContent = g.combo > 1 ? `×${g.combo} ${L.row}` : ""; $("clock").firstElementChild.style.transform = `scaleX(${Math.max(0, g.score) / HandSim.GOAL})`; if (mode === "play") HandSound.zone(z);
    }
    // the easy team: one short instruction at a time, and the teammates who are calm step back, so there is only one face to watch
    const one = level === 0 && grade < 2 && mode === "play" && g.mates.find(m => m.state === "upset"); stage.classList.toggle("one", !!one);
    if (one) { const text = L.coach[one.zone === "good" || one.zone === "close" || one.zone === "far" ? one.zone : "none"](L.names[one.id]); if ($("hint").textContent !== text) $("hint").textContent = text; }
    $("hint").classList.toggle("on", hintLeft > 0 || !!one);
  }
  const EVENTS = {
    calm(m, n) { pop(m, "+" + n); (m.pair === true ? [m.a, m.b] : [m]).forEach(x => add("rays", x.x, x.y, 1500)); HandSound.calm(g.combo); if (m.pair === true) hintLeft = 0; },
    tilt(m, n) { pop(m, "💢 " + (n ? "-" + Math.round(n) : ""), true); HandSound.tilt(); hintLeft = 0; },
    upset(m) { speak(m, L.lines[m.id]); HandSound.upset(); HandSound.say(L.lines[m.id], m.id, m.g, lang); },
    scare(m) { pop(m, "!", true); HandSound.scare(); },
    quarrel(a, b) { speak(a, L.blame); speak(b, L.reply); HandSound.quarrel(); HandSound.say(L.blame, a.id, a.g, lang); if (g.quarrels === 1) { $("hint").textContent = L.quarrel(L.names[a.id], L.names[b.id]); hintLeft = 5; pairHint = true; } }
  };
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(0.1, (now - prev) / 1000 || 0); prev = now; idle += dt;
    if (help) { if (idle > 120) { hideHelp(); newRun(); showStart(); } return; }
    hintLeft -= dt; if (pairHint && g && !g.pair) { hintLeft = 0; pairHint = false; }
    const own = mode !== "start" && mode !== "end", to = own ? mouse : demo(), k = 1 - Math.exp(-dt * (own ? 22 : 3.2)); hand.x += (to.x - hand.x) * k; hand.y += (to.y - hand.y) * k;
    if (mode === "meet") return draw(now);   // the card waits for a click
    if (mode === "breath") { breathT += dt; if (breathT >= IN + OUT) return endBreath(); return draw(now); }
    if (mode === "party") { partyLeft -= dt; if (partyLeft <= 0) return showEnd(); return draw(now); }
    while (dt > 0 && !g.over) {
      g.step(Math.min(dt, 1 / 60), hand); dt -= 1 / 60;
      if (mode === "play") for (const [what, a, b] of g.events) if (EVENTS[what]) EVENTS[what](a, b);
    }
    if (g.over) return party();
    draw(now);
    if (mode === "play" && g.breathDue()) breathe(() => { g.breathe(); mode = "play"; });
    if (idle > (contest ? 180 : 40) && mode !== "start") { HandSound.hush(); contest = null; showStart(); }   // the player walked away: back to the start screen
    if (idle > 50 && mode === "start" && games) { newRun(); showStart(); }   // still nobody: the next person starts from zero
  }
  // any time during a game: one step easier or harder. The game goes on from the same place, with the same points.
  function change(by) { const n = grade + by; if (n < 0 || n > 4 || contest || !stage.classList.contains("play")) return; grade = n; g.setGrade(n); idle = 0; $("lvl").classList.remove("new"); void $("lvl").offsetWidth; $("lvl").classList.add("new"); }
  // a new game from zero points. In a group game it starts the whole contest again, so it asks for a second click
  let sure = 0;
  $("anew").onclick = () => {
    if (contest && !sure) { $("anew").textContent = L.sure; sure = setTimeout(() => { sure = 0; $("anew").textContent = L.anew; }, 4000); return; }
    clearTimeout(sure); sure = 0; $("anew").textContent = L.anew; $("breath").classList.remove("on");
    if (contest) startContest(contest.players, contest.level); else { games = 0; play(level); }
  };
  // the home button is on every screen except the home page itself. In the middle of a contest it asks for a second click
  let leaving = 0;
  $("home").onclick = () => {
    if (contest && contest.now < contest.players && !leaving) { $("home").textContent = "🏠 " + L.leave; leaving = setTimeout(() => { leaving = 0; $("home").textContent = "🏠 " + L.home; }, 4000); return; }
    clearTimeout(leaving); leaving = 0; $("home").textContent = "🏠 " + L.home; if (help) hideHelp(); HandSound.hush(); $("breath").classList.remove("on"); contest = null; showStart();
  };
  $("give").onclick = () => { if (help) hideHelp(); if (contest && mode === "play") endTurn(0); };
  $("easier").onclick = () => change(-1); $("harder").onclick = () => change(1);
  $("sound").onclick = e => { HandSound.start(); e.target.textContent = HandSound.toggle() ? "🔊" : "🔇"; };
  $("lang").onclick = () => { if (help) hideHelp(); lang = lang === "he" ? "en" : "he"; L = T[lang]; store.set("hand_lang", lang); texts(); showStart(); };
  window.__hand = () => ({ mode, help, level, contest: contest && { now: contest.now, players: contest.players, results: contest.results.length }, grade: g.grade, t: g.t, score: g.score, calmed: g.calmed, games, target: g.target && { x: g.target.x, y: g.target.y, zone: g.target.zone, pair: g.target.pair === true }, ups: g.asks().map(m => ({ x: m.x, y: m.y, anger: m.pair === true ? m.a.anger : m.anger, pair: m.pair === true, id: m.id, burst: m.id ? g.bursting(m) : false })) });
  visit("cloud9-try"); texts(); showStart(); requestAnimationFrame(frame);
})();
