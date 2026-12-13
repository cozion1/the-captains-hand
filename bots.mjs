// Bots play every team many times. The game is fair only if standing still in the middle loses to following the teammate.
import "./sim.js";
export const XS = n => n === 6 ? [175, 425, 675, 925, 1175, 1425] : n === 5 ? [200, 500, 800, 1100, 1400] : n === 4 ? [260, 620, 980, 1340] : [360, 800, 1240];
const first = g => g.asks().sort((a, b) => (b.anger || 0.5) - (a.anger || 0.5))[0];
const reader = (delay, v) => () => { const q = []; return (g, h) => {
  const t = g.target && (g.target.calm > 0.2 || g.target.pair && g.target.a.calm > 0.2) ? g.target : first(g);
  q.push(t ? { x: t.x, zone: t.zone } : null); const s = q.length > delay * 60 ? q.shift() : null; if (!s) return h;
  const dx = s.x - h.x; return { x: h.x + Math.sign(dx) * Math.min(Math.abs(dx), 12), y: h.y + (s.zone === "far" ? v / 60 : s.zone === "close" ? -v / 60 : 0) };
}; };
// a person who sees the game for the first time: looks around before moving, reacts after a second, moves slowly, and wobbles
const beginner = () => { const q = []; let who = null, look = 0, n = 0; return (g, h) => {
  const t = g.target && g.target.calm > 0.05 ? g.target : first(g), id = t && (t.id || "pair"); if (id !== who) { who = id; look = 1.5; } look -= 1 / 60; n++;
  q.push(t ? { x: t.x, zone: t.zone } : null); const s = q.length > 55 ? q.shift() : null; if (!s || look > 0) return h;
  const dx = s.x - h.x; return { x: h.x + Math.sign(dx) * Math.min(Math.abs(dx), 6) + Math.sin(n / 17) * 1.5, y: h.y + (s.zone === "far" || s.zone === "none" && Math.abs(dx) < 90 ? 90 : s.zone === "close" ? -110 : 0) / 60 + Math.sin(n / 23) * 1.2 };
}; };
const fixed = d => () => (g, h) => { const t = first(g); return t ? { x: t.x, y: 640 - (d || t.base) } : h; };
const bots = { "does nothing": () => () => ({ x: 800, y: 60 }), "always the middle distance": fixed(300), "too close": fixed(80), "knows each person, ignores changes": fixed(0),
  "beginner (1s late, 90 px/s)": beginner, "slow person (0.6s, 150 px/s)": reader(0.6, 150), "person (0.4s, 230 px/s)": reader(0.4, 230), "good person (0.25s, 300 px/s)": reader(0.25, 300) };
// node bots.mjs [how hard, 0 to 4]
const grade = +(process.argv[2] || 1);
for (let l = 0; l < HandSim.TEAMS.length; l++) {
  console.log("team of", HandSim.TEAMS[l].cast.length, "grade", grade);
  for (const [name, make] of Object.entries(bots)) {
    const N = 200, times = []; let red = 0, tilted = 0, stars = 0, end = 0;
    for (let k = 0; k < N; k++) { const g = HandSim.create(l, XS(HandSim.TEAMS[l].cast.length), { grade }), f = make(); let h = { x: 800, y: 300 }; while (!g.over && g.t < 600) { h = f(g, h); g.step(1 / 60, h); if (g.breathDue()) g.breathe(); } if (g.reached) times.push(g.t); red += g.red / N; tilted += g.tilted / N; stars += g.stars / N; end += g.score / N; }
    times.sort((a, b) => a - b); const at = q => times.length ? times[Math.floor(q * (times.length - 1))].toFixed(0) + "s" : "-";
    console.log("  " + name.padEnd(36), `reached ${Math.round(times.length / N * 100)}%`.padEnd(13), `time ${at(0.1)} / ${at(0.5)} / ${at(0.9)}`.padEnd(24), "points", end.toFixed(0).padEnd(5), "red", red.toFixed(0) + "s", "blew up", tilted.toFixed(1), "stars", stars.toFixed(1));
  }
}
