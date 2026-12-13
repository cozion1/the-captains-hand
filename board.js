(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root && root.document && root.HandSim) api.start(root);
})(typeof window === "undefined" ? null : window, function () {
  const REFRESH_MS = 5000, HIGHLIGHT_MS = 10000;
  const TEXT = {
    he: {
      brand: "היד של הקפטן", title: "הזמנים הטובים ביותר", subtitle: "כל קבוצה ודרגת קושי בטבלה משלה",
      empty: "אין עדיין זמנים. שחקו במשחק, והזמן הטוב ביותר יופיע כאן.",
      teams: n => `${n} דמויות`, grades: ["מתחילים", "קל", "בינוני", "קשה", "מומחה"],
      rank: n => `מקום ${n}`, label: "הזמנים הטובים ביותר"
    },
    en: {
      brand: "The Captain's Hand", title: "Best times", subtitle: "Each team size and difficulty has its own table",
      empty: "No times yet. Play a game, and the best time will appear here.",
      teams: n => `${n} teammates`, grades: ["Beginner", "Easy", "Medium", "Hard", "Expert"],
      rank: n => `Place ${n}`, label: "Best times"
    }
  };

  function getValue(env, key) {
    try { return env.localStorage.getItem(key); } catch (e) { return null; }
  }

  function language(env) {
    const query = new URLSearchParams(env.location && env.location.search || "").get("lang");
    const selected = query || getValue(env, "hand_lang") || "he";
    return selected === "en" ? "en" : "he";
  }

  function readTables(env) {
    const sim = env.HandSim, tables = [];
    if (!sim || !Array.isArray(sim.TEAMS) || !Array.isArray(sim.GRADES)) return tables;
    sim.TEAMS.forEach((team, teamIndex) => sim.GRADES.forEach((grade, gradeIndex) => {
      const key = `hand_time_${teamIndex}_${gradeIndex}_${sim.POINTS}_${sim.POINTS}`;
      let saved;
      try { saved = JSON.parse(getValue(env, key) || "null"); } catch (e) { saved = null; }
      if (!Array.isArray(saved)) return;
      const entries = saved.filter(entry => entry && Number.isFinite(entry.id) && entry.id >= 0 && Number.isFinite(entry.n) && entry.n >= 0);
      entries.sort((a, b) => a.n - b.n || a.id - b.id);
      const best = entries.slice(0, 5);
      if (!best.length) return;
      tables.push({ team: teamIndex, grade: gradeIndex, entries: best, latestId: Math.max(...best.map(entry => entry.id)) });
    }));
    return tables.sort((a, b) => b.latestId - a.latestId || a.team - b.team || a.grade - b.grade);
  }

  function clock(time) {
    const tenths = Math.floor(time * 10 + 1e-6);
    return `${Math.floor(tenths / 600)}:${String(Math.floor(tenths / 10) % 60).padStart(2, "0")}.${tenths % 10}`;
  }

  function start(env) {
    if (!env || !env.document || !env.HandSim) return null;
    const doc = env.document, container = doc.getElementById("boards");
    if (!container) return null;
    const lang = language(env), text = TEXT[lang];
    doc.documentElement.lang = lang;
    doc.documentElement.dir = lang === "he" ? "rtl" : "ltr";
    doc.title = `${text.title} | ${text.brand}`;
    const brand = doc.getElementById("board-brand"), title = doc.getElementById("board-title"), subtitle = doc.getElementById("board-subtitle");
    if (brand) brand.textContent = text.brand;
    if (title) title.textContent = text.title;
    if (subtitle) subtitle.textContent = text.subtitle;
    if (container.setAttribute) container.setAttribute("aria-label", text.label);
    const now = () => env.Date && typeof env.Date.now === "function" ? env.Date.now() : Date.now();
    let expiryTimer = null;

    function refresh() {
      if (expiryTimer !== null && env.clearTimeout) env.clearTimeout(expiryTimer);
      expiryTimer = null;
      const tables = readTables(env);
      const latestId = tables.length ? Math.max(...tables.map(table => table.latestId)) : null;
      const current = now();
      const markup = tables.length ? tables.map(table => `
        <section class="board-card" data-team="${table.team}" data-grade="${table.grade}">
          <h2><span>${text.teams(env.HandSim.TEAMS[table.team].cast.length)}</span><span aria-hidden="true">·</span><span>${text.grades[table.grade]}</span></h2>
          <ol>${table.entries.map((entry, index) => `<li class="best-time${latestId === entry.id && current >= entry.id && current < entry.id + HIGHLIGHT_MS ? " new" : ""}" data-id="${entry.id}"><span class="rank">${text.rank(index + 1)}</span><bdi class="time" dir="ltr">${clock(entry.n)}</bdi></li>`).join("")}</ol>
        </section>`).join("") : `<p class="empty-state" role="status">${text.empty}</p>`;
      if (container.innerHTML !== markup) container.innerHTML = markup;
      if (latestId !== null) {
        const nextChange = current < latestId ? latestId : latestId + HIGHLIGHT_MS;
        if (nextChange > current && env.setTimeout) expiryTimer = env.setTimeout(refresh, nextChange - current);
      }
    }

    const onStorage = () => refresh();
    refresh();
    const interval = env.setInterval ? env.setInterval(refresh, REFRESH_MS) : null;
    if (env.addEventListener) env.addEventListener("storage", onStorage);
    return {
      refresh,
      readTables: () => readTables(env),
      destroy: () => {
        if (interval !== null && env.clearInterval) env.clearInterval(interval);
        if (expiryTimer !== null && env.clearTimeout) env.clearTimeout(expiryTimer);
        if (env.removeEventListener) env.removeEventListener("storage", onStorage);
      }
    };
  }

  return { start, readTables, REFRESH_MS, HIGHLIGHT_MS };
});