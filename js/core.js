/* WIR ZWEI – Kern: Hilfen, Speicher, Eingabe (2 Spieler auf einer Tastatur + Controller) */
(function (g) {
  'use strict';
  const Z = g.WZ = g.WZ || {};
  (Z.FILES = Z.FILES || {}).core = 7;
  Z.VW = 1920; Z.VH = 1080;

  Z.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  Z.lerp = (a, b, t) => a + (b - a) * t;
  Z.damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
  Z.ease = {
    out3: t => 1 - Math.pow(1 - t, 3),
    in3: t => t * t * t,
    inOut: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  };
  Z.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  Z.hexRgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  Z.shade = (h, k) => { const c = Z.hexRgb(h).map(v => k < 0 ? v * (1 + k) : v + (255 - v) * k); return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; };
  Z.rgba = (h, a) => { const c = Z.hexRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  Z.mix = (h1, h2, t) => { const a = Z.hexRgb(h1), b = Z.hexRgb(h2); const c = a.map((v, i) => Math.round(v + (b[i] - v) * t)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  Z.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------------------------------------------------------------------------
  // Speicher (v2: echte Looks als Standard)
  // ---------------------------------------------------------------------------
  const KEY = 'wirzwei_v2';
  const DEF = {
    setupDone: false,
    him: { name: 'Benny', skin: 1, hair: 2, style: 'kurz', eyes: 0, suit: 0, top: 0 },
    her: { name: 'Sanni', skin: 1, hair: 2, style: 'lockendutt', casual: 'locken', eyes: 1, dress: 1, top: 0 },
    instrument: 'bass', difficulty: 1, offset: 0, swap: false, shake: true,
    music: 0.8, sfx: 0.9, quality: 2, chapters: {}
  };
  function merge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) a[k] = merge(Object.assign({}, a[k] || {}), b[k]); else a[k] = b[k]; } return a; }
  let data = null;
  Z.save = {
    get() {
      if (data) return data;
      data = merge({}, JSON.parse(JSON.stringify(DEF)));
      try { const s = g.localStorage && g.localStorage.getItem(KEY); if (s) data = merge(data, JSON.parse(s)); } catch (e) { /* */ }
      if (data.her && (data.her.name === 'Sie' || !data.her.name)) data.her.name = 'Sanni';
      if (data.him && (data.him.name === 'Er' || !data.him.name)) data.him.name = 'Benny';
      return data;
    },
    write() { try { g.localStorage && g.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* */ } },
    reset() { data = null; try { g.localStorage && g.localStorage.removeItem(KEY); } catch (e) { /* */ } return Z.save.get(); }
  };

  // ---------------------------------------------------------------------------
  // Eingabe. Rolle 0 = Er, Rolle 1 = Sie. Ereignisse mit genauer Zeit (performance.now)
  // ---------------------------------------------------------------------------
  const SETS = [
    { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], act: ['Space', 'KeyE', 'KeyF'] },
    { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], act: ['Enter', 'NumpadEnter', 'ShiftRight', 'Numpad0', 'ControlRight'] }
  ];
  const ACTS = ['up', 'down', 'left', 'right', 'act'];
  const codeMap = {};
  function rebuild() {
    for (const k in codeMap) delete codeMap[k];
    const swap = Z.save.get().swap;
    SETS.forEach((set, i) => {
      const role = swap ? 1 - i : i;
      ACTS.forEach(a => set[a].forEach(c => { codeMap[c] = { role, act: a }; }));
    });
  }
  Z.keyLabels = function (role) {
    const swap = Z.save.get().swap;
    const set = (swap ? 1 - role : role) === 0 ? 0 : 1;
    return set === 0 ? { up: 'W', down: 'S', left: 'A', right: 'D', act: 'Leertaste' } : { up: '↑', down: '↓', left: '←', right: '→', act: 'Enter' };
  };
  const held = [{}, {}];
  const codesPressed = new Set();
  const I = Z.input = { events: [], held, capture: false };
  const BLOCK = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Tab']);
  if (g.addEventListener) {
    g.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (I.capture && BLOCK.has(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (!Object.keys(codeMap).length) rebuild();
      codesPressed.add(e.code);
      const m = codeMap[e.code];
      if (m) { held[m.role][m.act] = true; I.events.push({ role: m.role, act: m.act, t: (e.timeStamp && e.timeStamp > 1 ? e.timeStamp : performance.now()) / 1000 }); }
    }, { passive: false });
    g.addEventListener('keyup', e => {
      const m = codeMap[e.code];
      if (m) held[m.role][m.act] = false;
    });
    g.addEventListener('blur', () => { for (const h of held) for (const k in h) h[k] = false; });
  }
  I.rebuild = rebuild;
  I.inject = (role, act, t) => I.events.push({ role, act, t });
  I.drain = () => { const e = I.events; I.events = []; return e; };
  I.code = c => codesPressed.has(c);
  I.endFrame = () => codesPressed.clear();

  // Controller: Steuerkreuz/Stick = Richtungen, A/B/X = Schluss-Taste, Start = Pause
  const padPrev = [{}, {}], padHeld = [{}, {}];
  I.padStart = false;
  I.poll = function () {
    I.padStart = false;
    const nav = g.navigator;
    if (!nav || !nav.getGamepads) return;
    let list;
    try { list = Array.prototype.filter.call(nav.getGamepads() || [], q => q && q.connected); } catch (e) { return; }
    const now = performance.now() / 1000;
    list.slice(0, 2).forEach((gp, i) => {
      const role = list.length === 1 ? 1 : i;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      const b = k => !!(gp.buttons[k] && gp.buttons[k].pressed);
      const st = { up: b(12) || ay < -0.6, down: b(13) || ay > 0.6, left: b(14) || ax < -0.6, right: b(15) || ax > 0.6, act: b(0) || b(1) || b(2), start: b(9) };
      ACTS.forEach(a => {
        if (st[a] && !padPrev[i][a]) I.events.push({ role, act: a, t: now });
        if (st[a]) held[role][a] = true; else if (padHeld[i][a]) held[role][a] = false;
        padHeld[i][a] = st[a];
      });
      if (st.start && !padPrev[i].start) I.padStart = true;
      padPrev[i] = st;
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
