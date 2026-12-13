// Sound: one soft chord when the distance is right, a rough low tone when the hand is too close, a thin fading tone when it is too far.
window.HandSound = (function () {
  let ac = null, on = true, pads = null, u = null, rec = null;
  function start() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      const pad = (type, freqs) => { const g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination);
        freqs.forEach(f => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(); }); return g; };
      pads = { good: pad("sine", [262, 330, 392]), close: pad("sawtooth", [104, 110]), far: pad("sine", [196, 199]) };
    }
    if (ac.state === "suspended") ac.resume();
  }
  function tone(f, at, len, type = "triangle", vol = 0.08, to) {
    if (!ac || !on) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len);
  }
  const LEVEL = { good: 0.03, close: 0.028, far: 0.02 };
  return {
    start,
    zone(z) { if (z === "side") z = "close"; if (pads) for (const k in pads) pads[k].gain.setTargetAtTime(on && k === z ? LEVEL[k] : 0, ac.currentTime, 0.08); },
    calm(n) { [523, 659, 784, 1047].forEach((f, i) => tone(f * (1 + (n - 1) * 0.06), i * 0.08, 0.3)); },
    tilt() { tone(420, 0, 0.6, "sawtooth", 0.05, 80); }, breath(len, inn) { tone(inn ? 196 : 294, 0, len, "sine", 0.05, inn ? 294 : 147); tone(inn ? 294 : 440, 0, len, "sine", 0.025, inn ? 440 : 220); }, star(i) { tone(660 + i * 180, 0, 0.35, "triangle", 0.1); }, scare() { tone(900, 0, 0.12, "square", 0.04, 500); }, burst() { tone(150, 0, 0.5, "sawtooth", 0.06, 60); },
    quarrel() { [300, 240, 300, 240].forEach((f, i) => tone(f, i * 0.1, 0.12, "square", 0.035)); },
    upset() { tone(330, 0, 0.12, "square", 0.03); tone(392, 0.12, 0.16, "square", 0.03); },
    end() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.12, 0.35)); },
    toggle() { on = !on; if (!on) { this.zone("none"); this.hush(); } return on; },
    hush() { if (rec) { rec.pause(); rec = null; } u = null; if (window.speechSynthesis) speechSynthesis.cancel(); },
    file(url) { if (!on) return; this.hush(); rec = new Audio(url); rec.play().catch(() => {}); },
    say(text, id, g, lang) {
      const s = window.speechSynthesis; if (!s || !on) return;
      const all = s.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang)), fem = /zira|aria|jenny|hila|female|samantha|hazel|michelle/i;
      const v = all.find(v => fem.test(v.name) === (g === "f")) || all[0];
      u = new SpeechSynthesisUtterance(text); if (v) u.voice = v; u.lang = v ? v.lang : lang === "he" ? "he-IL" : "en-US";
      u.pitch = { mika: 1.25, theo: 0.85, rina: 1.1, jay: 1.2, dex: 0.7, zoe: 1.0 }[id] || 1; u.rate = 1.08; u.volume = 0.9;
      const mine = u; s.cancel(); setTimeout(() => { if (u === mine) { s.resume(); s.speak(mine); } }, 120);   // Chrome drops a line spoken right after cancel()
    }
  };
})();
if (window.speechSynthesis) speechSynthesis.getVoices();
