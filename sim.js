// The rules of The Captain's Hand, with no screen code, so bots can play it in tests.
// The answer is the hand: how far the captain's hand stays from an upset teammate.
// Too far = ignored. Too close = pressured. The right distance differs per teammate and keeps moving.
(function (root) {
  const GOAL = 1000, LOWEST = -300, POINTS = 10, HEAD_Y = 640, MAX_COMBO = 5;
  // base: the distance this teammate likes. amp and w: how far and how fast it drifts.
  const PEOPLE = {
    mika: { g: "f", base: 235, amp: 45, w: 0.9 },                  // likes the captain near
    rina: { g: "f", base: 315, amp: 60, w: 0.75 },
    theo: { g: "m", base: 400, amp: 45, w: 0.65 },                 // needs space
    jay:  { g: "m", base: 280, amp: 35, w: 0.6, shy: true },       // a fast hand scares him
    dex:  { g: "m", base: 270, amp: 30, w: 0.6, bursts: true },    // bursts out: move back, then return
    zoe:  { g: "f", base: 320, amp: 95, w: 0.8 }                   // keeps changing: follow her all the time
  };
  // Reach GOAL points. There is no time limit. The player chooses two things: a team, and how hard it is.
  // A team. two / three / four: the second from which that many teammates may be upset together.
  // pairs: when quarrels start, then one every 24 seconds. fury: a big team gets angry a little slower, because the captain has one hand.
  const TEAMS = [
    { cast: ["mika", "rina", "theo"], two: 9999, three: 9999, four: 9999, fury: 1 },
    { cast: ["mika", "jay", "rina", "theo"], two: 40, three: 9999, four: 9999, pairs: [24, 44], fury: 0.88 },
    { cast: ["mika", "jay", "rina", "dex", "theo"], two: 35, three: 70, four: 9999, pairs: [22, 42, 60], fury: 0.8 },
    { cast: ["mika", "jay", "zoe", "rina", "dex", "theo"], two: 30, three: 55, four: 110, pairs: [20, 38, 56], fury: 0.7 }
  ];
  // How hard it is. The player can change it in the middle of a game.
  // guide: for how many teammates the right distance is drawn. band: how wide the right distance is. move: how far and how fast it drifts.
  // fury: how fast anger grows. hold: seconds at the right distance until a teammate is calm. rest: after that many seconds the game quietly gets easier.
  // skill: the pace inside one game, 0 to 1. It starts at the first number, rises a little with every teammate the player calms, and drops after a blow-up.
  const GRADES = [
    { gentle: true, guide: 8, band: 48, skill: [0, 0.3], move: 1, fury: 1, hold: 2.8, rest: 100 },
    { guide: 2, band: 34, skill: [0.3, 0.85], move: 1.4, fury: 1.25, hold: 3.8, rest: 200 },
    { guide: 1, band: 30, skill: [0.45, 1], move: 1.6, fury: 1.45, hold: 3.8, rest: 300 },
    { guide: 1, band: 28, skill: [0.6, 1], move: 1.85, fury: 1.7, hold: 3.8, rest: 400 },
    { guide: 1, band: 26, skill: [0.7, 1], move: 2.05, fury: 1.95, hold: 3.8, rest: 500 }
  ];
  const mix = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function create(team, xs, opts = {}) {
    const L = TEAMS[team], rnd = opts.random || Math.random, gap = xs[1] - xs[0], reach = gap * 0.55;
    let G = GRADES[opts.grade || 0];
    // The players choose how many points go up and down. up: for every second of a yellow hand. down: for every second of a red one.
    // A teammate who calms down is worth 6 such seconds, and one who blows up costs 6. Two who fight: 13.
    const up = opts.up === undefined ? POINTS : opts.up, down = opts.down === undefined ? POINTS : opts.down;
    const mates = L.cast.map((id, i) => ({ id, i, ...PEOPLE[id], x: xs[i], y: HEAD_Y, state: "ok", anger: 0, calm: 0, zone: "none", since: 0, held: 0, scare: 0, pair: null }));
    const pairs = (L.pairs || []).slice();
    const g = { team, grade: opts.grade || 0, low: opts.grade || 0, t: 0, score: 0, red: 0, skill: opts.endless ? 0.3 : G.skill[0], combo: 1, calmed: 0, breaths: 0, quarrels: 0, tilted: 0, upsets: 0, wait: 1.2, mates, pair: null, over: false, reached: false, events: [], time: { good: 0, close: 0, far: 0, side: 0 }, last: null, target: null, endless: !!opts.endless };
    let old = null, seen = 0, breathAt = -20;

    const start = (m, anger) => Object.assign(m, { state: "upset", anger, calm: 0, since: 0, held: 0, scare: 0, zone: "none", shift: (rnd() - 0.5) * 50, phase: rnd() * 6.28, burst: 2.2 + rnd() * 1.5 });
    function upset(m) { start(m, 0.3); m.easy = !g.endless && g.upsets < G.guide || g.endless; g.upsets++; g.last = m.id; g.events.push(["upset", m]); }
    function quarrel(a, b) {
      start(a, 0.3); start(b, 0.3); a.easy = b.easy = false;
      g.pair = { pair: true, a, b, x: (a.x + b.x) / 2, y: HEAD_Y, base: 290, shift: 0, amp: 45, w: 0.7, phase: rnd() * 6.28, since: 0, zone: "none", easy: g.quarrels === 0 && team === 1 && g.grade < 2 };
      a.pair = b.pair = g.pair; g.quarrels++; g.events.push(["quarrel", a, b]);
    }
    // the distance this teammate needs right now. An outburst pushes it out: first give space, then come back.
    g.sweet = (m) => {
      const every = 3.4, s = m.since - (m.burst || 0), b = s > 0 ? (m.bursts ? s % every : s) : -1;
      const out = !m.pair && !m.easy && g.skill >= 0.3 && b > 0 && b < 1.8 ? Math.sin(b / 1.8 * Math.PI) * (m.bursts ? 130 : 60) : 0;
      return clamp(m.base + m.shift + Math.sin(m.since * m.w * mix(0.5, 1, g.skill) * G.move + m.phase) * m.amp * mix(0.3, 1, g.skill) * G.move + out, 190, 500);
    };
    g.bursting = (m) => !!m.bursts && g.skill >= 0.3 && m.state === "upset" && !m.easy && !m.pair && m.since > m.burst && (m.since - m.burst) % 3.4 < 1;
    const band = (m) => m.easy ? mix(58, 42, g.skill) * (g.grade > 1 ? 0.85 : 1) + (G.gentle ? 24 : 0) : G.band + 20 * (1 - g.skill) + clamp((g.t - G.rest) / 4, 0, 24);
    const zoneOf = (m, hand) => { const z = (Math.hypot(hand.x - m.x, hand.y - m.y) - g.sweet(m)) / band(m); return z > 1 ? "far" : z < -1 ? "close" : "good"; };
    // everything that asks for the captain now: single teammates, and a quarrel as one thing
    g.asks = () => mates.filter(m => m.state === "upset" && !m.pair).concat(g.pair ? [g.pair] : []);

    // how fast anger grows: a beginner gets about a minute for each teammate, an expert about 15 seconds
    const warm = () => mix(0.45, 1, clamp(g.t / 40, 0, 1));
    const rate = (z) => z === "good" ? -1 / 5 : z === "close" || z === "side" ? warm() * G.fury * L.fury * mix(1 / 22, 1 / 6, g.skill) : warm() * G.fury * L.fury * mix(1 / 80, 1 / 20, g.skill);
    const C = { none: -0.02, far: -0.04, close: -0.1, side: -0.15, good: 1 };
    const win = (m) => { m.state = "happy"; m.since = 0; m.zone = "none"; m.pair = null; };
    function lose(m, cost) { m.state = "tilt"; m.since = 0; m.zone = "none"; m.pair = null; g.events.push(["tilt", m, cost]); }

    // low: the easiest grade played in this game. The time goes into the table of that grade.
    g.setGrade = (n) => { G = GRADES[n]; g.grade = n; g.low = Math.min(g.low, n); g.skill = G.skill[0]; };

    g.step = (dt, hand) => {
      if (g.over) return;
      g.t += dt; g.events.length = 0;
      const speed = old ? Math.hypot(hand.x - old.x, hand.y - old.y) / dt : 0; old = { x: hand.x, y: hand.y };
      const angry = mates.filter(m => m.state === "upset");
      const rest = g.t > G.rest, most = g.endless || g.t > G.rest * 1.6 ? 1 : rest ? Math.min(2, g.t >= L.two ? 2 : 1) : g.t >= L.four ? 4 : g.t >= L.three ? 3 : g.t >= L.two ? 2 : 1;
      g.wait -= dt;
      const ok = mates.filter(m => m.state === "ok");
      const due = !g.endless && !rest && pairs.length && g.t >= pairs[0] && !g.pair;
      if (due) {
        const two = ok.map(m => [m, mates[m.i + 1]]).filter(([, b]) => b && b.state === "ok");
        if (two.length && angry.length < most) { if (pairs.length > 1) pairs.shift(); else pairs[0] = g.t + 24; const [a, b] = two[Math.floor(rnd() * two.length)]; quarrel(a, b); g.wait = 3.5; }
      } else if (angry.length < most && g.wait <= 0) {
        const free = ok.length > 1 ? ok.filter(m => m.id !== g.last) : ok;
        if (free.length) { upset(free[Math.floor(rnd() * free.length)]); g.wait = 3.2; }
      }

      // the hand speaks to one teammate only: the nearest upset one, sideways. In a quarrel, only from the middle between the two.
      const near = mates.filter(m => m.state === "upset" && Math.abs(hand.x - m.x) < (m.pair ? gap * 0.75 : reach) && hand.y < HEAD_Y + 120).sort((a, b) => Math.abs(hand.x - a.x) - Math.abs(hand.x - b.x))[0];
      g.target = near ? near.pair || near : null;
      mates.forEach(m => { m.since += dt; if (m.state === "upset") m.zone = "none"; });
      if (g.pair) { g.pair.since += dt; g.pair.zone = "none"; }
      if (near && near.pair) {
        const p = near.pair, other = near === p.a ? p.b : p.a;
        if (Math.abs(hand.x - p.x) <= gap * 0.28) { p.zone = p.a.zone = p.b.zone = zoneOf(p, hand); }
        else { p.zone = "side"; near.zone = "none"; other.zone = "side"; }     // taking sides makes the other one angrier
      } else if (near) {
        near.held += dt; near.zone = zoneOf(near, hand);
        if (near.shy && near.held > 0.7 && speed > mix(1800, 900, g.skill)) { if (near.scare <= 0) g.events.push(["scare", near]); near.scare = 0.8; }
        if (near.scare > 0) { near.scare -= dt; near.zone = "close"; }
      }
      mates.forEach(m => { if (m !== near && m.state === "upset") m.held = 0; });
      const z = g.target && g.target.zone, age = g.target && g.target.since;
      if (z && age > 1.2 && z !== "none") g.time[z] += dt;
      if (z === "good") g.score += up * dt; else if (z === "close" || z === "side") { g.score -= down * dt; g.red += dt; }

      mates.forEach(m => {
        if (m.state === "upset") {
          const both = m.pair && m.zone === "good" ? 0.85 : 1;
          const was = m.anger; m.anger = clamp(m.anger + rate(m.zone) * dt, 0, 1); if (was < 0.75 && m.anger >= 0.75) g.events.push(["warn", m]); m.calm = clamp(m.calm + C[m.zone] * (m.zone === "good" ? both / G.hold : 1) * dt, 0, 1);
        } else if (m.state !== "ok" && m.since > (m.state === "tilt" ? 2.6 : 1.8)) { m.state = "ok"; m.since = 0; }
      });
      mates.forEach(m => {
        if (m.state !== "upset") return;
        const p = m.pair;
        if (p ? p.a.calm >= 1 && p.b.calm >= 1 : m.calm >= 1) {
          const gain = up * ((p ? 13 : 6) + g.combo - 1); g.score += gain; g.calmed += p ? 2 : 1; g.combo = Math.min(MAX_COMBO, g.combo + 1);
          if (p) { g.pair = null; win(p.a); win(p.b); g.events.push(["calm", p, gain]); } else { win(m); g.events.push(["calm", m, gain]); }
          g.skill = Math.min(G.skill[1], g.skill + 0.06 * (p ? 2 : 1)); g.wait = p || angry.length < 2 ? mix(2.2, 0.7, g.skill) : Math.min(g.wait, mix(2.2, 0.7, g.skill));
        } else if (m.anger >= 1) {
          g.skill = Math.max(G.gentle ? 0 : G.skill[0] - 0.15, g.skill - (G.gentle ? 0.15 : 0.1)); g.combo = 1; g.tilted += p ? 2 : 1; g.score -= down * (p ? 13 : 6);
          if (p) { g.pair = null; lose(p.a, down * 6.5); lose(p.b, down * 6.5); } else lose(m, down * 6);
          mates.forEach(o => { if (o.state === "upset") o.anger = Math.min(0.9, o.anger + 0.12); });   // anger spreads
          g.wait = Math.max(g.wait, 1.5);
        }
      });
      g.score = Math.max(LOWEST, g.score);   // mistakes can take the points below zero, but never so far that there is no way back
      if (g.endless) g.score = 0;
      else if (g.score >= GOAL) {
        g.over = true; g.reached = true; g.score = GOAL;
        g.stars = !g.tilted && g.red < 10 ? 3 : g.tilted < 3 && g.red < 25 ? 2 : 1;   // for a calm team, not for speed
        g.events.push(["goal"]);
      }
    };
    // One deep breath, offered after two teammates blew up. The clock waits, and the upset teammates calm down a little with the player.
    g.breathDue = () => !g.over && !g.endless && g.tilted - seen >= 2 && g.t - breathAt > 20;
    g.breathe = () => { seen = g.tilted; breathAt = g.t; g.breaths++; mates.forEach(m => { if (m.state === "upset") m.anger = Math.min(m.anger, 0.25); }); };
    // what the player's hand tends to do: the sentence on the end screen
    g.style = () => {
      const { good, close, far, side } = g.time, all = good + close + far + side;
      if (all < 3) return "far";
      return good / all >= 0.6 ? "good" : side > close && side > far ? "side" : close >= far ? "close" : "far";
    };
    return g;
  }
  root.HandSim = { create, GOAL, POINTS, PEOPLE, TEAMS, GRADES };
})(typeof window === "undefined" ? globalThis : window);
