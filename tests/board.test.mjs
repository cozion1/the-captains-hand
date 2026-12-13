import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const board = require("../board.js");
require("../sim.js");
const HandSim = globalThis.HandSim;

function makeEnv({ search = "", values = {}, now = 50000, failReads = false } = {}) {
  const storage = new Map(Object.entries(values));
  const reads = [], intervals = new Map(), timeouts = new Map(), listeners = new Map();
  let time = now, nextId = 0;
  const container = { innerHTML: "", attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } };
  const elements = {
    boards: container,
    "board-brand": { textContent: "" },
    "board-title": { textContent: "" },
    "board-subtitle": { textContent: "" }
  };
  const env = {
    HandSim,
    Date: { now: () => time },
    location: { search },
    document: {
      documentElement: {}, title: "",
      getElementById: id => elements[id] || null
    },
    localStorage: {
      getItem(key) {
        reads.push(key);
        if (failReads) throw new Error("storage unavailable");
        return storage.has(key) ? storage.get(key) : null;
      },
      setItem(key, value) { storage.set(key, value); }
    },
    setInterval(fn, delay) { const id = ++nextId; intervals.set(id, { fn, delay }); return id; },
    clearInterval(id) { intervals.delete(id); },
    setTimeout(fn, delay) { const id = ++nextId; timeouts.set(id, { fn, at: time + delay }); return id; },
    clearTimeout(id) { timeouts.delete(id); },
    addEventListener(name, fn) { listeners.set(name, fn); },
    removeEventListener(name) { listeners.delete(name); }
  };
  return {
    env, storage, reads, intervals, timeouts, listeners, container, elements,
    setTime(value) { time = value; },
    advanceTo(value) {
      while (true) {
        const due = [...timeouts.entries()].filter(([, timer]) => timer.at <= value).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        time = due[1].at;
        timeouts.delete(due[0]);
        due[1].fn();
      }
      time = value;
    }
  };
}

function key(team, grade) {
  return `hand_time_${team}_${grade}_${HandSim.POINTS}_${HandSim.POINTS}`;
}

function rowsFor(html, team, grade) {
  const card = html.match(new RegExp(`<section class="board-card" data-team="${team}" data-grade="${grade}">([\\s\\S]*?)<\\/section>`));
  return card ? [...card[1].matchAll(/data-id="(\d+)"/g)].map(match => Number(match[1])) : [];
}

test("reads only indexed team/grade keys using the default points", () => {
  const app = makeEnv();
  board.start(app.env);
  const timeKeys = app.reads.filter(value => value.startsWith("hand_time_"));
  const expected = HandSim.TEAMS.flatMap((team, teamIndex) => HandSim.GRADES.map((grade, gradeIndex) => key(teamIndex, gradeIndex))).sort();
  assert.deepEqual(timeKeys.sort(), expected);
  assert.equal(new Set(timeKeys).size, HandSim.TEAMS.length * HandSim.GRADES.length);
});

test("sorts each list by time, limits it to five, and orders cards by newest retained id", () => {
  const values = {
    [key(0, 0)]: JSON.stringify([
      { id: 11, n: 4.2 }, { id: 12, n: 1.2 }, { id: 13, n: 3.2 },
      { id: 14, n: 2.2 }, { id: 15, n: 5.2 }, { id: 16, n: 6.2 }
    ]),
    [key(1, 3)]: JSON.stringify([{ id: 101, n: 9 }, { id: 202, n: 10 }]),
    "hand_time_0_0_5_5": JSON.stringify([{ id: 999, n: 0 }])
  };
  const app = makeEnv({ values });
  board.start(app.env);
  assert.deepEqual(rowsFor(app.container.innerHTML, 0, 0), [12, 14, 13, 11, 15]);
  assert.ok(app.container.innerHTML.indexOf('data-team="1" data-grade="3"') < app.container.innerHTML.indexOf('data-team="0" data-grade="0"'));
  assert.equal(app.container.innerHTML.includes("0:00.0"), false);
});

test("ignores malformed JSON and entries and survives unavailable localStorage", () => {
  const invalid = makeEnv({ values: {
    [key(0, 0)]: "not json",
    [key(0, 1)]: JSON.stringify([{ id: "1", n: 2 }, { id: 3, n: -1 }, null, { id: 4, n: 2 }])
  } });
  board.start(invalid.env);
  assert.deepEqual(rowsFor(invalid.container.innerHTML, 0, 1), [4]);
  assert.match(invalid.container.innerHTML, /data-team="0" data-grade="1"/);
  const blocked = makeEnv({ failReads: true });
  assert.doesNotThrow(() => board.start(blocked.env));
  assert.match(blocked.container.innerHTML, /No times yet|אין עדיין זמנים/);
});

test("resolves English from the query or stored preference and defaults invalid values to Hebrew", () => {
  const query = makeEnv({ search: "?lang=en", values: { hand_lang: "he" } });
  board.start(query.env);
  assert.equal(query.env.document.documentElement.lang, "en");
  assert.equal(query.env.document.documentElement.dir, "ltr");
  assert.equal(query.elements["board-title"].textContent, "Best times");
  assert.equal(query.elements["board-subtitle"].textContent, "Each team size and difficulty has its own table");
  assert.equal(query.container.attributes["aria-label"], "Best times");
  assert.match(query.container.innerHTML, /No times yet/);
  const saved = makeEnv({ values: { hand_lang: "en" } });
  board.start(saved.env);
  assert.equal(saved.env.document.documentElement.lang, "en");
  const invalid = makeEnv({ search: "?lang=fr", values: { hand_lang: "en" } });
  board.start(invalid.env);
  assert.equal(invalid.env.document.documentElement.lang, "he");
  assert.equal(invalid.env.document.documentElement.dir, "rtl");
});

test("updates from storage events and on the five-second polling fallback", () => {
  const app = makeEnv();
  board.start(app.env);
  assert.equal([...app.intervals.values()][0].delay, 5000);
  app.storage.set(key(0, 0), JSON.stringify([{ id: 40000, n: 12.3 }]));
  app.listeners.get("storage")({ key: key(0, 0) });
  assert.deepEqual(rowsFor(app.container.innerHTML, 0, 0), [40000]);
  app.storage.delete(key(0, 0));
  [...app.intervals.values()][0].fn();
  assert.match(app.container.innerHTML, /אין עדיין זמנים/);
});

test("highlights the newest saved time until exactly ten seconds after its timestamp", () => {
  const app = makeEnv({ now: 5000, values: { [key(2, 4)]: JSON.stringify([{ id: 1000, n: 45.6 }]) } });
  board.start(app.env);
  assert.match(app.container.innerHTML, /class="best-time new" data-id="1000"/);
  app.advanceTo(10999);
  assert.match(app.container.innerHTML, /class="best-time new" data-id="1000"/);
  app.advanceTo(11000);
  assert.doesNotMatch(app.container.innerHTML, /class="best-time new" data-id="1000"/);
});

test("shows an invitation to play when there are no saved times", () => {
  const app = makeEnv();
  board.start(app.env);
  assert.match(app.container.innerHTML, /אין עדיין זמנים\. שחקו במשחק/);
});