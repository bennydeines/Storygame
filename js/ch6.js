/* WIR ZWEI – Kapitel 6: Burg Teck.
 * A) Erst in der Gemeinde, dann Ausflug zur Burg Teck.   B) „Wie hätte man die Burg damals eingenommen?“ – Schlachtplan
 * C) Über die Mauer klettern (Koop, Räuberleiter)        D) Im Regen den Berg runterrennen
 * E) Im Auto: „Wollen wir zusammen sein?“ – und der erste Kuss. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch6 = 6;
  const K = Z.teck, R = Z.rain, H = Z.hill, D = Z.date, C = Z.chars, F = Z.fx, A = Z.audio, M = Z.music;
  const COL = { him: '#6fb6ff', her: '#ff7aa8' };
  const Ch = Z.ch6 = {};
  (Z.chapters = Z.chapters || {})[6] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : sv().her.name;
  const now = () => performance.now() / 1000;
  const held = r => Z.input.held[r] || {};
  const ROWS = 10;

  Ch.start = function () {
    const him = C.create('him', sv().him, 'casual'), her = C.create('her', sv().her, 'casual');
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'church', him, her, letter: 1, fade: 1, fadeTo: 0,
      ready: [false, false], readyT: 0, dlg: null, banner: null, bannerT: 0, chatter: [], choice: null,
      rain: R.makeRain(420, 6), rainLvl: 0, flash: 0,
      stats: { plan: [-1, -1], slips: 0, waits: 0, boostTries: 0, splashes: 0, together: 0, alone: 0, ask: -1, answer: -1, kissT: 0 },
      done: false, doneT: 0, paused: false
    };
    F.clear(); F.clearFloats(); A.stop();
    setupChurch();
    A.play(M.acoustic('home'), now() + 0.2, { loop: true });
    return S;
  };
  function go(p) { S.phase = p; S.pt = 0; S.ready = [false, false]; S.readyT = 0; }
  function banner(text, dur) { S.banner = text; S.bannerT = dur || 2.4; S.bannerMax = S.bannerT; }
  function readyCheck(events, dt, cb) {
    for (const e of events) if (e.act === 'act' && !S.ready[e.role]) { S.ready[e.role] = true; A.sfx.blip(e.role * 4); }
    if (S.ready[0] && S.ready[1]) { S.readyT += dt; if (S.readyT > 0.35) { S.ready = [false, false]; cb(); } }
  }
  function charOf(who) { return who === 'him' ? S.him : S.her; }
  function say(who, text, dur) { for (const c of S.chatter) c.t = Math.max(c.t, c.dur - 0.3); S.chatter.push({ who, text, t: 0, dur: dur || 3.2 }); }
  function dialog(dt, confirm, onEnd) {
    const d = S.dlg;
    d.t += dt;
    if (d.i < 0 || (confirm && d.chars >= d.lines[d.i].text.length && d.t > 0.25)) {
      d.i++; d.chars = 0; d.t = 0;
      if (d.i >= d.lines.length) { S.dlg = null; onEnd(); return; }
      const l = d.lines[d.i];
      if (l.expr) C.express(charOf(l.who), l.expr, 99);
      if (l.fx) l.fx();
      A.sfx.page();
    } else if (confirm && d.chars < d.lines[d.i].text.length && d.t > 0.12) d.chars = d.lines[d.i].text.length;
    const l = d.lines[d.i], before = Math.floor(d.chars);
    d.chars = Math.min(l.text.length, d.chars + dt * 40);
    if (Math.floor(d.chars) !== before && Math.floor(d.chars) % 3 === 0 && d.chars < l.text.length) { A.sfx.blip(l.who === 'him' ? 0 : 6); charOf(l.who).talk = 0.15; }
  }
  function walkPose(ch, ph, moving, extra, run) {
    const k = moving ? (run ? 1.5 : 1) : 0, s1 = Math.sin(ph) * 0.36 * k;
    C.setPose(ch, Object.assign({
      lL1: s1, lL2: s1 * 0.45 - (Math.cos(ph) > 0 ? 0.22 * k : 0), lR1: -s1, lR2: -s1 * 0.45 - (Math.cos(ph) < 0 ? 0.22 * k : 0),
      aL1: -0.14 - s1 * (run ? 0.9 : 0.45), aL2: -0.1 - s1 * (run ? 1.4 : 0.55), aR1: 0.14 + s1 * (run ? 0.9 : 0.45), aR2: 0.1 + s1 * (run ? 1.4 : 0.55),
      bob: -Math.abs(Math.cos(ph)) * 0.012 * k, lean: run && moving ? 0.1 : 0
    }, extra || {}));
  }

  // ---------------------------------------------------------------------------
  // A) Gemeinde
  // ---------------------------------------------------------------------------
  function setupChurch() {
    const { him, her } = S;
    S.scene = 'church'; S.bg = K.buildChurch();
    Object.assign(him, { x: 860, y: 960, s: 1.05, turn: 0.35, back: false }); Object.assign(her, { x: 1060, y: 960, s: 1.05, turn: -0.35, back: false });
    C.setPose(him, 'idle'); C.setPose(her, 'idle'); C.snap(him); C.snap(her);
  }
  const NARR = () => ['Ein Sonntag. Erst in der Gemeinde …', '… dann ein spontaner Ausflug: hoch zur Burg Teck.'];
  const CHURCH = () => [
    { who: 'her', text: 'Was machen wir mit dem restlichen Tag?', expr: 'smile' },
    { who: 'him', text: 'Burg Teck? Ich war ewig nicht mehr da oben.', expr: 'happy' },
    { who: 'her', text: 'Klingt nach Abenteuer. Bin dabei!', expr: 'happy' }
  ];

  // ---------------------------------------------------------------------------
  // B) Schlachtplan vor der Burg
  // ---------------------------------------------------------------------------
  const PLANS = [['left', 'Belagern', 'Wir warten, bis denen das Essen ausgeht.'], ['up', 'Katapult', 'Wir schießen uns einfach rein!'], ['right', 'Rammbock', 'Mit Anlauf durchs Tor!'], ['down', 'Tunnel graben', 'Wir buddeln uns unten durch.']];
  function setupCastle() {
    const { him, her } = S;
    S.scene = 'castle';
    Object.assign(him, { x: 820, y: 980, s: 0.95, turn: 0.3, back: false }); Object.assign(her, { x: 1000, y: 980, s: 0.95, turn: -0.3, back: false });
    C.setPose(him, 'idle'); C.setPose(her, 'idle'); C.snap(him); C.snap(her);
  }
  const PLAN_INTRO = () => [
    { who: 'her', text: 'Stell dir vor, du bist ein Ritter. Wie hättest du die Burg damals eingenommen?', expr: 'grin' },
    { who: 'him', text: 'Gute Frage. Lass uns einen Schlachtplan machen.', expr: 'focus' }
  ];
  function planReact() {
    const [a, b] = S.stats.plan;
    const lines = [];
    if (a === b) lines.push({ who: 'her', text: 'Gleicher Plan! Wir wären ein gefährliches Team.', expr: 'laugh' });
    else lines.push({ who: 'him', text: PLANS[a][2], expr: 'grin' }, { who: 'her', text: PLANS[b][2], expr: 'laugh' });
    lines.push({ who: 'him', text: 'Oder … wir klettern einfach über die Mauer.', expr: 'grin' });
    lines.push({ who: 'her', text: 'Never let them know your next move!', expr: 'laugh', fx: () => A.sfx.laugh(2) });
    return lines;
  }

  // ---------------------------------------------------------------------------
  // C) Klettern
  // ---------------------------------------------------------------------------
  const HOLDS = ['left', 'up', 'right'];
  function setupClimb() {
    const { him, her } = S;
    S.scene = 'climb'; S.wall = K.buildWall(ROWS);
    const r = Z.rng(77);
    S.climb = { p: [{ h: 0, vis: 0, next: HOLDS[Math.floor(r() * 3)], slipT: 0, waitT: 0 }, { h: 0, vis: 0, next: HOLDS[Math.floor(r() * 3)], slipT: 0, waitT: 0 }], r, camY: 0, boost: { stage: 0, req: [-9, -9] } };
    for (const ch of [him, her]) { ch.back = true; ch.s = 0.95; }
  }
  const WX = 360;     // Mauer-Canvas x-Offset im Bild
  const CX = [760, 1160];
  const TOPH = () => (S.wall.h - 40 - 182) / S.wall.rh;
  function climbY(h) { return S.wall.h - 40 - h * S.wall.rh; }      // Fußposition im Mauer-Canvas
  function updateClimb(dt, events) {
    const cl = S.climb, chars = [S.him, S.her];
    if (cl.boost.stage === 0) {
      for (const e of events) {
        const p = cl.p[e.role], o = cl.p[1 - e.role];
        if (!HOLDS.includes(e.act) || p.h >= ROWS) continue;
        if (p.h - o.h >= 2) { p.waitT = 0.9; S.stats.waits++; A.sfx.miss(); continue; }
        if (e.act === p.next) {
          p.h++; p.next = HOLDS[Math.floor(cl.r() * 3)]; A.sfx.step();
          C.overlay(chars[e.role], p.h % 2 ? { aL1: -2.6, aL2: -2.9, aR1: 1.0, aR2: 1.6, lL1: -0.5, lL2: 0.3 } : { aR1: 2.6, aR2: 2.9, aL1: -1.0, aL2: -1.6, lR1: 0.5, lR2: -0.3 }, 0.35);
        } else {
          p.h = Math.max(0, p.h - 0.5); p.slipT = 0.6; S.stats.slips++; A.sfx.stumble();
          const [hx, hy] = C.headWorld(chars[e.role]); F.float(hx, hy - 60, ['Rutscht!', 'Hoppla!', 'Uff!'][S.stats.slips % 3], '#ffc0a0', 34, 0.7);
          C.express(chars[e.role], 'surprised', 0.6);
          for (let k = 0; k < 6; k++) F.emit({ x: CX[e.role] + (Math.random() - 0.5) * 40, y: hy + 300, vx: (Math.random() - 0.5) * 80, vy: 100, g: 900, k: 0, s: 4, c: '#9a8a6e', life: 0.8 });
        }
      }
      if (cl.p[0].h >= ROWS && cl.p[1].h >= ROWS) { cl.boost.stage = 1; banner('Die letzte Kante ist zu hoch … Räuberleiter!', 2.6); }
    } else if (cl.boost.stage === 1) {
      // Er macht die Räuberleiter (act), sie steigt hoch (up)
      for (const e of events) { if (e.role === 0 && e.act === 'act') cl.boost.req[0] = e.t; if (e.role === 1 && e.act === 'up') cl.boost.req[1] = e.t; }
      C.setPose(S.him, { aL1: -0.5, aL2: 0.6, aR1: 0.5, aR2: -0.6, bob: 0.03 });
      if (Math.abs(cl.boost.req[0] - cl.boost.req[1]) < 0.7 && Math.min(...cl.boost.req) > 0) {
        cl.boost.stage = 2; cl.boost.req = [-9, -9]; cl.p[1].h = TOPH(); A.sfx.jump(); A.sfx.sparkle();
        F.float(CX[1], 300, 'Hoch mit dir!', '#ffe28a', 40, 1);
      } else if (Math.min(...cl.boost.req) > 0 && Math.abs(cl.boost.req[0] - cl.boost.req[1]) >= 0.7) { S.stats.boostTries++; cl.boost.req = [-9, -9]; F.float(960, 420, 'Zusammen! Fast …', '#ffd0e0', 32, 0.9); }
    } else if (cl.boost.stage === 2) {
      // Sie zieht ihn hoch (act), er klettert (up)
      for (const e of events) { if (e.role === 1 && e.act === 'act') cl.boost.req[1] = e.t; if (e.role === 0 && e.act === 'up') cl.boost.req[0] = e.t; }
      C.setPose(S.her, { aL1: -0.4, aL2: 0.2, aR1: 0.4, aR2: -0.2, bob: 0.05, lean: -0.15 });
      if (Math.abs(cl.boost.req[0] - cl.boost.req[1]) < 0.7 && Math.min(...cl.boost.req) > 0) {
        cl.boost.stage = 3; cl.p[0].h = TOPH(); A.sfx.jump(); A.sfx.heart();
        go('top');
      } else if (Math.min(...cl.boost.req) > 0 && Math.abs(cl.boost.req[0] - cl.boost.req[1]) >= 0.7) { S.stats.boostTries++; cl.boost.req = [-9, -9]; F.float(960, 420, 'Gleichzeitig ziehen!', '#ffd0e0', 32, 0.9); }
    }
    for (let i = 0; i < 2; i++) { const p = cl.p[i]; p.vis = Z.damp(p.vis, p.h, 9, dt); p.slipT = Math.max(0, p.slipT - dt); p.waitT = Math.max(0, p.waitT - dt); }
    placeClimbers(dt);
  }
  function placeClimbers(dt) {
    const cl = S.climb, chars = [S.him, S.her];
    const avg = (cl.p[0].vis + cl.p[1].vis) / 2;
    const target = Z.clamp(climbY(avg) - 700, -620, S.wall.h - 1080);
    cl.camY = dt ? Z.damp(cl.camY, target, 4, dt) : target;
    chars.forEach((ch, i) => {
      const p = cl.p[i];
      ch.x = CX[i]; ch.y = climbY(p.vis) - cl.camY;
      if (!ch.overT && cl.boost.stage === 0) C.setPose(ch, { aL1: -2.4, aL2: -2.8, aR1: 2.4, aR2: 2.8, lL1: -0.25, lL2: 0.15, lR1: 0.25, lR2: -0.15 });
    });
  }

  // ---------------------------------------------------------------------------
  // D) Regen-Abstieg
  // ---------------------------------------------------------------------------
  const GY = 950;
  function setupRun() {
    const { him, her } = S;
    S.scene = 'run'; S.alb = K.buildAlb();
    const r = Z.rng(12), puddles = [], trees = [];
    for (let x = 700; x < 4600; x += 380 + r() * 260) puddles.push({ x, hit: [false, false], w: 110 + r() * 40 });
    for (let x = -200; x < 5200; x += 260 + r() * 200) trees.push({ x, s: 0.9 + r() * 0.4, seed: Math.floor(r() * 999) });
    S.run = { x: 0, L: 4800, ph: 0, p: [{ jy: 0, vy: 0 }, { jy: 0, vy: 0 }], puddles, trees, warnT: 0 };
    for (const ch of [him, her]) { ch.back = false; ch.s = 0.9; ch.turn = 0.45; C.express(ch, 'laugh', 99); }
    S.rainLvl = 0.2;
    S.run.lines = [[500, 'her', 'Ist das … Regen?!'], [1300, 'him', 'Natürlich. Wir haben ja nur Schlechtwetter-Dates!'], [2200, 'her', 'Schneller! Zum Auto!'], [3200, 'him', 'Ich bin komplett nass!'], [4100, 'her', 'Bestes Date ever!']].map(([x, who, text]) => ({ x, who, text, shown: false }));
  }
  function updateRun(dt, events, playing) {
    const W = S.run, { him, her } = S, chars = [him, her];
    S.rainLvl = Z.damp(S.rainLvl, playing ? 1.2 : S.rainLvl, 0.4, dt);
    const a = playing && held(0).right, b = playing && held(1).right;
    const moving = a && b;
    if (moving) { W.x = Math.min(W.L, W.x + 420 * dt); W.ph += dt * 11; S.stats.together += dt; }
    else if (a || b) { S.stats.alone += dt; W.warnT = 1.2; }
    W.warnT = Math.max(0, W.warnT - dt);
    if (playing) for (const e of events) if (e.act === 'up' && W.p[e.role].jy === 0) { W.p[e.role].vy = 820; A.sfx.jump(); }
    chars.forEach((ch, i) => {
      const p = W.p[i];
      if (p.jy > 0 || p.vy > 0) { p.vy -= 2300 * dt; p.jy = Math.max(0, p.jy + p.vy * dt); if (p.jy === 0) p.vy = 0; }
      const wx = W.x + (i ? 120 : 0);
      for (const pd of W.puddles) {
        if (pd.hit[i]) continue;
        if (wx >= pd.x) {
          pd.hit[i] = true;
          if (p.jy < 20) { S.stats.splashes++; A.sfx.puddle(); F.burst(ch.x, GY, 14, { k: 6, s: 6, c: '#9ab8d8', sp: 320, up: 280, g: 1400, life: 0.8, drag: 0.4 }); if (S.stats.splashes % 2) F.float(ch.x, GY - 300, ['Platsch!', 'Egal!', 'Haha!'][S.stats.splashes % 3], '#bcd8ff', 34, 0.8); }
        }
      }
      ch.x = 860 + (i ? 130 : 0); ch.y = GY - p.jy;
      if (p.jy > 0) C.setPose(ch, { lL1: 0.4, lL2: -0.3, lR1: -0.25, lR2: -0.5, aL1: -1.6, aL2: -2.2, aR1: 1.6, aR2: 2.2 });
      else walkPose(ch, W.ph + i * 0.6, moving, null, true);
    });
    for (const l of W.lines) if (!l.shown && W.x > l.x) { l.shown = true; say(l.who, l.text, 3); }
    if (moving && Math.floor(W.ph / Math.PI) !== W._st) { W._st = Math.floor(W.ph / Math.PI); A.sfx.step(); }
    return W.x >= W.L;
  }

  // ---------------------------------------------------------------------------
  // E) Im Auto
  // ---------------------------------------------------------------------------
  const CW = 1150, CBY = 1050;
  function setupCar() {
    const { him, her } = S;
    S.scene = 'car'; S.pan = H.buildPanorama();
    for (const ch of [him, her]) { ch.back = false; ch.s = 0.9; }
    Object.assign(him, { x: 960 + 0.15 * CW, y: CBY - 0.355 * CW, turn: -0.3 }); C.setPose(him, 'sit'); C.snap(him);
    Object.assign(her, { x: 960 - 0.15 * CW, y: CBY - 0.355 * CW, turn: 0.3 }); C.setPose(her, 'sit'); C.snap(her);
    C.express(him, 'laugh', 99); C.express(her, 'laugh', 99);
    S.rainLvl = 0.9; S.kiss = { req: [-9, -9], k: 0, on: false };
  }
  const CAR = () => [
    { who: 'her', text: 'Wir sind sowas von nass.', expr: 'laugh' },
    { who: 'him', text: 'Burg eingenommen, Regen überlebt. Kein schlechter Tag.', expr: 'grin' },
    { who: 'her', text: 'Einer der schönsten.', expr: 'smile' },
    { who: 'him', text: '…', expr: 'nervous' },
    { who: 'him', text: 'Du … ich wollte dich was fragen.', expr: 'nervous' }
  ];
  const ASK = ['Willst du mit mir zusammen sein?', 'Never let them know your next move … aber: willst du meine Freundin sein?', 'Die Burg haben wir heute eingenommen. Und … uns zwei auch?'];
  const ANSWER = ['Ja.', 'Ja! Go with the flow.', 'Ich dachte schon, du fragst nie.'];
  function updateChoice(events, onPick) {
    const ch = S.choice;
    for (const e of events) {
      if (e.role !== ch.role) continue;
      if (e.act === 'up') { ch.sel = (ch.sel + ch.opts.length - 1) % ch.opts.length; A.sfx.click(); }
      if (e.act === 'down') { ch.sel = (ch.sel + 1) % ch.opts.length; A.sfx.click(); }
      if (e.act === 'act' && S.pt > 0.4) { A.sfx.page(); onPick(ch.sel); return; }
    }
  }
  function updateKiss(dt, events) {
    const K2 = S.kiss;
    for (const e of events) if (e.act === 'act') K2.req[e.role] = e.t;
    if (!K2.on && ((Math.abs(K2.req[0] - K2.req[1]) < 0.6 && Math.min(...K2.req) > 0) || S.pt > 16)) {
      K2.on = true; A.sfx.heart(); A.sfx.sparkle();
      C.express(S.him, 'calm', 99); C.express(S.her, 'calm', 99);
    }
    if (K2.on) {
      K2.k = Math.min(1, K2.k + dt * 0.8);
      const e = Z.ease.inOut(K2.k);
      C.setPose(S.him, 'sit', { lean: -0.38 * e, head: -0.22 * e, aL1: -0.3 - 0.5 * e, aL2: -0.1 - 0.9 * e });
      C.setPose(S.her, 'sit', { lean: 0.38 * e, head: 0.22 * e, aR1: 0.3 + 0.5 * e, aR2: 0.1 + 0.9 * e });
      S.him.x = 960 + 0.15 * CW - 55 * e; S.her.x = 960 - 0.15 * CW + 55 * e;
      if (K2.k >= 1) {
        S.stats.kissT += dt;
        if (Math.random() < dt * 6) F.emit({ x: 960 + (Math.random() - 0.5) * 120, y: CBY - 0.5 * CW, vx: (Math.random() - 0.5) * 40, vy: -60 - Math.random() * 40, k: 1, s: 8 + Math.random() * 10, c: '#ff7aa8', life: 2.4, drag: 0.3 });
        if (!K2.burst) { K2.burst = true; F.burst(960, CBY - 0.5 * CW, 40, { k: 1, s: 16, c: '#ff5d8f', sp: 260, up: 100, g: -20, life: 2.6, drag: 1.1 }); }
        if (S.stats.kissT > 2.5) go('end');
      }
    }
  }

  // ---------------------------------------------------------------------------
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    S.flash = Math.max(0, S.flash - dt * 2.5);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    C.update(S.him, dt); C.update(S.her, dt);
    F.update(dt); F.updateFloats(dt);
    for (let i = S.chatter.length - 1; i >= 0; i--) { S.chatter[i].t += dt; if (S.chatter[i].t > S.chatter[i].dur) S.chatter.splice(i, 1); }
    S.fade = Math.max(0, S.fade - dt * 1.6);
    if (S.scene === 'run' || S.scene === 'car') { R.updateRain(S.rain, dt, S.rainLvl, 0.16, S.scene === 'run' ? GY + 40 : 1200); A.rain(S.scene === 'car' ? 0.6 : S.rainLvl); }
    switch (S.phase) {
      case 'title': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        if (S.narr.t > 3.6 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR().length) { go('church'); S.dlg = { lines: CHURCH(), i: -1, chars: 0, t: 0 }; } }
        break;
      }
      case 'church': if (S.dlg) dialog(dt, confirm, () => go('toCastle')); break;
      case 'toCastle':
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupCastle(); S.fade = 1; S.fadeTo = 0; A.play(M.acoustic('hike'), now() + 0.2, { loop: true }); go('planIntro'); S.dlg = { lines: PLAN_INTRO(), i: -1, chars: 0, t: 0 }; }
        break;
      case 'planIntro': if (S.dlg) dialog(dt, confirm, () => go('plan')); break;
      case 'plan': {
        S.letter = Math.max(0, S.letter - dt * 2);
        for (const e of events) { const i = PLANS.findIndex(p => p[0] === e.act); if (i >= 0 && S.stats.plan[e.role] < 0) { S.stats.plan[e.role] = i; A.sfx.click(); } }
        if (S.stats.plan[0] >= 0 && S.stats.plan[1] >= 0) { S.planT = (S.planT || 0) + dt; if (S.planT > 1.2) { go('planReact'); S.dlg = { lines: planReact(), i: -1, chars: 0, t: 0 }; } }
        break;
      }
      case 'planReact': S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => go('toClimb')); break;
      case 'toClimb':
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupClimb(); placeClimbers(0); S.fade = 1; S.fadeTo = 0; go('readyClimb'); }
        break;
      case 'readyClimb': S.letter = Math.max(0, S.letter - dt * 2); placeClimbers(dt); readyCheck(events, dt, () => { go('climb'); banner('Rauf auf die Mauer!', 1.8); }); break;
      case 'climb': updateClimb(dt, events); break;
      case 'top':
        placeClimbers(dt);
        if (S.pt < 0.1) { S.climb.p.forEach(p => { p.h = p.vis = TOPH(); }); for (const ch of [S.him, S.her]) { ch.back = false; C.setPose(ch, 'cheer'); C.express(ch, 'laugh', 99); } A.sfx.cheer(0.6); F.burst(960, 300, 50, { k: 2, s: 10, c: F.confetti(), sp: 500, up: 200, g: 400, life: 2.4, drag: 1 }); }
        if (S.pt > 3.2) { go('topTalk'); S.dlg = { lines: [{ who: 'her', text: 'Burg Teck: eingenommen!', expr: 'laugh' }, { who: 'him', text: 'Und keiner hat\'s gemerkt.', expr: 'grin' }, { who: 'her', text: 'Äh … ich glaub, es fängt an zu regnen.', expr: 'surprised' }], i: -1, chars: 0, t: 0 }; }
        break;
      case 'topTalk': placeClimbers(dt); S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => go('toRun')); break;
      case 'toRun':
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupRun(); S.fade = 1; S.fadeTo = 0; go('readyRun'); }
        break;
      case 'readyRun': S.letter = Math.max(0, S.letter - dt * 2); updateRun(dt, [], false); readyCheck(events, dt, () => { go('run'); banner('Lauft!', 1.4); S.flash = 0.8; A.sfx.thunder(); }); break;
      case 'run': if (updateRun(dt, events, true)) go('toCar'); break;
      case 'toCar':
        updateRun(dt, [], false);
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupCar(); S.fade = 1; S.fadeTo = 0; A.play(M.summit(), now() + 0.2, { loop: true }); go('car'); S.dlg = { lines: CAR(), i: -1, chars: 0, t: 0 }; S.letter = 1; }
        break;
      case 'car': if (S.dlg) dialog(dt, confirm, () => { go('ask'); S.choice = { role: 0, sel: 0, opts: ASK }; }); break;
      case 'ask': updateChoice(events, i => { S.stats.ask = i; go('asking'); S.dlg = { lines: [{ who: 'him', text: ASK[i], expr: 'nervous' }], i: -1, chars: 0, t: 0 }; C.express(S.her, 'surprised', 99); }); break;
      case 'asking': if (S.dlg) dialog(dt, confirm, () => { go('answer'); S.choice = { role: 1, sel: 0, opts: ANSWER }; }); break;
      case 'answer': updateChoice(events, i => { S.stats.answer = i; go('yes'); S.dlg = { lines: [{ who: 'her', text: ANSWER[i], expr: 'love' }], i: -1, chars: 0, t: 0 }; }); break;
      case 'yes': if (S.dlg) dialog(dt, confirm, () => { C.express(S.him, 'love', 99); A.sfx.heart(); go('kiss'); S.letter = 0; }); break;
      case 'kiss': updateKiss(dt, events); break;
      case 'end':
        S.letter = Math.min(1, S.letter + dt * 1.2);
        if (Math.random() < dt * 3) F.emit({ x: 900 + Math.random() * 120, y: CBY - 0.5 * CW, vx: (Math.random() - 0.5) * 30, vy: -50, k: 1, s: 8 + Math.random() * 8, c: '#ff7aa8', life: 3, drag: 0.2, a: 0.85 });
        if ((S.pt > 9 || (S.pt > 5 && confirm)) && !S.done) { S.done = true; A.stop(); }
        break;
    }
    if (S.done) S.doneT += dt;
  };

  // ---------------------------------------------------------------------------
  // Zeichnen
  // ---------------------------------------------------------------------------
  Ch.draw = function (c) {
    if (!S) return;
    if (S.scene === 'church') { if (S.bg) c.drawImage(S.bg, 0, 0); C.draw(c, S.him, { time: S.t }); C.draw(c, S.her, { time: S.t }); F.drawMotes(c, S.t, 0.5, '#fff0c8'); }
    else if (S.scene === 'castle') drawCastle(c);
    else if (S.scene === 'climb') drawClimb(c);
    else if (S.scene === 'run') drawRun(c);
    else drawCar(c);
    F.draw(c, 0, false);
    c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    if (S.flash > 0) { c.fillStyle = 'rgba(235,242,255,' + S.flash * 0.6 + ')'; c.fillRect(0, 0, 1920, 1080); }
  };
  function drawCastle(c) {
    H.drawSky(c, 0.25, 1500, 260, S.t);
    const alb = K.buildAlb(); if (alb) c.drawImage(alb.cv, -600, 420);
    K.drawCastle(c, 1060, 720, 1.05, S.t);
    // Wiese vorne
    const gg = c.createLinearGradient(0, 880, 0, 1080); gg.addColorStop(0, '#6f9a3e'); gg.addColorStop(1, '#4a6a2e');
    c.fillStyle = gg; c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 900); c.quadraticCurveTo(960, 860, 1920, 900); c.lineTo(1920, 1080); c.fill();
    H.tree(c, 160, 960, 1.3, 3, false); H.tree(c, 1800, 980, 1.4, 8, false);
    C.draw(c, S.him, { time: S.t }); C.draw(c, S.her, { time: S.t });
  }
  function drawClimb(c) {
    const cl = S.climb;
    const k = Z.clamp(cl.camY / Math.max(1, S.wall.h - 1080), 0, 1);
    H.drawSky(c, 0.3 + (S.phase === 'topTalk' ? 0.3 : 0), 1500, 300, S.t);
    if (S.phase === 'topTalk' || S.phase === 'top') { c.fillStyle = 'rgba(90,100,120,' + Math.min(0.5, S.pt * 0.1) + ')'; c.fillRect(0, 0, 1920, 1080); }
    const alb = K.buildAlb(); if (alb) c.drawImage(alb.cv, -400, 520 - (1 - k) * 200);
    if (S.wall) c.drawImage(S.wall.cv, WX, -cl.camY);
    // Griffe
    if (cl.boost.stage === 0) cl.p.forEach((p, i) => { if (p.h < ROWS) { const y = climbY(p.h + 1.9) - cl.camY; K.hold(c, CX[i] + (p.next === 'left' ? -60 : p.next === 'right' ? 60 : 0), y, p.next, i ? COL.her : COL.him, true); } });
    C.draw(c, S.him, { time: S.t, noShadow: true }); C.draw(c, S.her, { time: S.t, noShadow: true });
  }
  function drawRun(c) {
    const W = S.run, cx = W.x;
    R.drawOvercast(c, S.t, 0.45, S.flash);
    if (S.alb) { const x0 = -((cx * 0.15) % S.alb.w); for (let x = x0 - S.alb.w; x < 1920; x += S.alb.w) c.drawImage(S.alb.cv, x, 380); }
    c.fillStyle = 'rgba(110,120,140,0.3)'; c.fillRect(0, 0, 1920, 1080);
    for (const tr of W.trees) { const sx = tr.x - cx * 0.7 + 960; if (sx < -300 || sx > 2200) continue; H.tree(c, sx, 900, tr.s, tr.seed, false); }
    const gg = c.createLinearGradient(0, 900, 0, 1080); gg.addColorStop(0, '#5a6a3e'); gg.addColorStop(1, '#3a4a2a');
    c.fillStyle = gg; c.fillRect(0, 900, 1920, 180);
    c.fillStyle = '#7a6a54'; c.fillRect(0, 935, 1920, 50);
    for (const pd of W.puddles) { const sx = pd.x - cx + 860; if (sx < -200 || sx > 2100) continue; c.fillStyle = 'rgba(80,100,130,0.75)'; c.beginPath(); c.ellipse(sx, GY + 10, pd.w / 2, 13, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(210,225,245,0.35)'; c.beginPath(); c.ellipse(sx + 10, GY + 6, pd.w / 5, 3, 0, 0, 6.283); c.fill(); }
    // Auto am Ende
    const ex = W.L + 200 - cx + 860;
    if (ex < 2400) { c.fillStyle = '#b9c0c9'; Z.fx.roundRect(c, ex - 150, 860, 300, 90, 30); c.fill(); c.fillStyle = '#9aa3ad'; Z.fx.roundRect(c, ex - 100, 815, 200, 60, 24); c.fill(); c.fillStyle = '#20242c'; c.beginPath(); c.arc(ex - 90, 950, 26, 0, 6.283); c.arc(ex + 90, 950, 26, 0, 6.283); c.fill(); }
    C.draw(c, S.him, { time: S.t }); C.draw(c, S.her, { time: S.t });
    R.drawRain(c, S.rain, S.rainLvl, 0.16);
  }
  function drawCar(c) {
    R.drawOvercast(c, S.t, 0.65, 0);
    if (S.pan) { c.save(); c.globalAlpha = 0.6; c.translate(0, 360); c.scale(0.83, 0.83); c.drawImage(S.pan.day, -1500, 0); c.restore(); }
    c.fillStyle = 'rgba(40,46,60,0.45)'; c.fillRect(0, 0, 1920, 1080);
    c.fillStyle = '#2a2e30'; c.fillRect(0, 860, 1920, 220);
    R.drawRain(c, S.rain, S.rainLvl * 0.8, 0.1);
    D.drawW212(c, 960, CBY, CW, S.t, cc => { C.draw(cc, S.her, { time: S.t, noShadow: true }); C.draw(cc, S.him, { time: S.t, noShadow: true }); }, { night: 0.5, sky: 'rgba(150,160,190,0.16)' });
    // Tropfen auf der Frontscheibe
    R.windowDrops(c, S.t, 960 - 0.34 * CW, CBY - 0.52 * CW, 0.68 * CW, 0.17 * CW);
    if (S.kiss && S.kiss.k >= 1) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(960, CBY - 0.47 * CW, 5, 960, CBY - 0.47 * CW, 220); gl.addColorStop(0, 'rgba(255,150,190,0.35)'); gl.addColorStop(1, 'rgba(255,120,170,0)');
      c.fillStyle = gl; c.fillRect(740, CBY - 0.47 * CW - 220, 440, 440); c.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  function panel(c, x, y, w, h) { c.fillStyle = 'rgba(20,6,14,0.74)'; F.roundRect(c, x, y, w, h, 22); c.fill(); }
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'plan') drawPlanUI(c, kh, ks);
    if (S.phase === 'climb') drawClimbUI(c, kh, ks);
    if (S.phase === 'run') drawRunUI(c, kh, ks);
    if ((S.phase === 'ask' || S.phase === 'answer') && S.choice) drawChoice(c);
    if (S.phase === 'kiss' && !S.kiss.on) { c.save(); panel(c, 610, 150, 700, 80); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 28px "Segoe UI", sans-serif'; c.fillStyle = '#ffd0e0'; c.fillText('♥ Beide gleichzeitig: ' + kh.act + ' + ' + ks.act, 960, 190); c.restore(); }
    for (const ch of S.chatter) {
      const who = charOf(ch.who); const [hx, hy] = C.headWorld(who);
      const k = Math.min(1, ch.t * 5), a = ch.t > ch.dur - 0.3 ? (ch.dur - ch.t) / 0.3 : 1;
      F.bubble(c, hx, hy - 20, ch.text, { name: nm(ch.who), color: COL[ch.who], k, size: 26, maxW: 420, alpha: a });
    }
    if (S.dlg && S.dlg.i >= 0) {
      const l = S.dlg.lines[S.dlg.i], who = charOf(l.who); const [hx, hy] = C.headWorld(who);
      F.bubble(c, hx, hy - 10, l.text, { name: nm(l.who), color: COL[l.who], chars: Math.floor(S.dlg.chars), done: S.dlg.chars >= l.text.length, time: S.t, k: S.dlg.t * 5 });
    }
    F.drawFloats(c);
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, 200);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (3.6 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'readyClimb') F.readyPanel(c, 'Über die Mauer!', [
      [s.him.name, COL.him, 'Klettern: Drück den Pfeil, der auf deinem nächsten Griff leuchtet (' + kh.left + ' ' + kh.up + ' ' + kh.right + '). Falscher Griff = abrutschen. Wartet aufeinander!', kh.left + ' ' + kh.up + ' ' + kh.right],
      [s.her.name, COL.her, 'Genauso mit ' + ks.left + ' ' + ks.up + ' ' + ks.right + '. Oben wartet eine Kante, die ihr nur zusammen schafft …', ks.left + ' ' + ks.up + ' ' + ks.right]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyRun') F.readyPanel(c, 'Rennen im Regen', [
      [s.him.name, COL.him, 'Beide halten ' + kh.right + ' und ' + ks.right + ' – ihr rennt nur zusammen. ' + kh.up + ' springt über Pfützen (oder mitten rein, ist eh egal).', kh.right + '  ' + kh.up],
      [s.her.name, COL.her, 'Halten: ' + ks.right + ', springen: ' + ks.up + '. Ab zum Auto!', ks.right + '  ' + ks.up]
    ], S.ready, names, cols, keys);
    F.fade(c, Math.max(S.fade, S.fadeTo || 0));
    const cine = ['title', 'narr', 'church', 'planIntro', 'planReact', 'topTalk', 'car', 'asking', 'yes', 'end'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'end') {
      F.caption(c, 'Burg Teck. Eingenommen.', Math.min(1, S.pt * 1.2) * Math.min(1, (3.4 - S.pt) * 2));
      if (S.pt > 3.4) F.caption(c, 'Zusammengekommen. Und unser erster Kuss.', Math.min(1, (S.pt - 3.4) * 1.2), S.pt > 5 ? 'Weiter mit Leertaste / Enter' : '');
    }
    if (S.phase === 'title') F.titleCard(c, 6, 'Burg Teck', 'Eingenommen. Zusammengekommen.', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function drawPlanUI(c, kh, ks) {
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    const x = 360, y = 60, w = 1200;
    c.fillStyle = 'rgba(22,10,30,0.86)'; F.roundRect(c, x, y, w, 330, 30); c.fill();
    c.strokeStyle = 'rgba(232,184,106,0.5)'; c.lineWidth = 2; c.stroke();
    c.font = 'italic 700 42px Georgia, serif'; c.fillStyle = '#fff3e4'; c.fillText('Wie nehmen wir die Burg ein?', 960, y + 50);
    PLANS.forEach(([act, name], i) => {
      const ox = x + 30 + i * 290, oy = y + 100;
      const p0 = S.stats.plan[0] === i, p1 = S.stats.plan[1] === i;
      c.fillStyle = p0 && p1 ? 'rgba(255,93,143,0.35)' : (p0 || p1) ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)';
      F.roundRect(c, ox, oy, 270, 150, 20); c.fill();
      Z.rhythm.arrow(c, ox + 135, oy + 48, 44, act, 'rgba(255,255,255,0.15)', '#fff');
      c.font = '700 26px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(name, ox + 135, oy + 110);
      c.font = '700 16px "Segoe UI", sans-serif'; c.fillStyle = COL.him; c.textAlign = 'left'; c.fillText(kh[act], ox + 14, oy + 136);
      c.fillStyle = COL.her; c.textAlign = 'right'; c.fillText(ks[act], ox + 256, oy + 136); c.textAlign = 'center';
      if (p0) { c.fillStyle = COL.him; c.beginPath(); c.arc(ox + 24, oy + 22, 11, 0, 6.283); c.fill(); }
      if (p1) { c.fillStyle = COL.her; c.beginPath(); c.arc(ox + 246, oy + 22, 11, 0, 6.283); c.fill(); }
    });
    c.font = '700 22px "Segoe UI", sans-serif';
    c.fillStyle = S.stats.plan[0] >= 0 ? COL.him : 'rgba(255,255,255,0.5)'; c.fillText(sv().him.name + (S.stats.plan[0] >= 0 ? ' ✓' : ' wählt …'), 760, y + 295);
    c.fillStyle = S.stats.plan[1] >= 0 ? COL.her : 'rgba(255,255,255,0.5)'; c.fillText(sv().her.name + (S.stats.plan[1] >= 0 ? ' ✓' : ' wählt …'), 1160, y + 295);
    c.restore();
  }
  function drawClimbUI(c, kh, ks) {
    const cl = S.climb;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    panel(c, 40, 40, 140, 520);
    c.fillStyle = 'rgba(255,255,255,0.12)'; F.roundRect(c, 98, 80, 24, 440, 12); c.fill();
    cl.p.forEach((p, i) => { const y = 520 - Z.clamp(p.vis / ROWS, 0, 1) * 440; c.fillStyle = i ? COL.her : COL.him; c.beginPath(); c.arc(i ? 128 : 92, y, 13, 0, 6.283); c.fill(); });
    c.font = '800 16px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText('OBEN', 110, 62); c.fillText('Rutscher ' + S.stats.slips, 110, 540);
    cl.p.forEach((p, i) => {
      if (p.waitT > 0) { const ch = i ? S.her : S.him, [hx, hy] = C.headWorld(ch); c.font = '800 24px "Segoe UI", sans-serif'; c.fillStyle = '#ffd0e0'; c.fillText('Warte auf ' + (i ? sv().him.name : sv().her.name) + '!', hx, hy - 120); }
    });
    if (cl.boost.stage === 1 || cl.boost.stage === 2) {
      panel(c, 560, 150, 800, 110);
      c.font = '700 26px "Segoe UI", sans-serif';
      if (cl.boost.stage === 1) { c.fillStyle = COL.him; c.fillText(sv().him.name + ': ' + kh.act + ' = Räuberleiter', 960, 185); c.fillStyle = COL.her; c.fillText(sv().her.name + ': gleichzeitig ' + ks.up + ' = hochsteigen', 960, 225); }
      else { c.fillStyle = COL.her; c.fillText(sv().her.name + ': ' + ks.act + ' = Hand reichen', 960, 185); c.fillStyle = COL.him; c.fillText(sv().him.name + ': gleichzeitig ' + kh.up + ' = hochziehen lassen', 960, 225); }
    }
    c.restore();
  }
  function drawRunUI(c, kh, ks) {
    const W = S.run;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    panel(c, 40, 30, 420, 76);
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'left'; c.fillText('ZUM AUTO!', 64, 56);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 64, 76, 370, 12, 6); c.fill();
    c.fillStyle = '#9ac8ff'; F.roundRect(c, 64, 76, Math.max(12, 370 * W.x / W.L), 12, 6); c.fill();
    c.textAlign = 'center';
    panel(c, 1560, 30, 320, 76); c.font = '700 24px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText('Pfützen erwischt: ' + S.stats.splashes, 1720, 68);
    if (!(held(0).right && held(1).right)) { c.globalAlpha = 0.7 + 0.3 * Math.sin(S.t * 5); c.font = '700 26px "Segoe UI", sans-serif'; c.fillText(W.warnT > 0 ? 'Nur zusammen! Beide halten ' + kh.right + ' + ' + ks.right : 'Beide halten ' + kh.right + ' + ' + ks.right, 960, 300); }
    c.restore();
  }
  function drawChoice(c) {
    const ch = S.choice, role = ch.role, kl = Z.keyLabels(role);
    const col = role ? COL.her : COL.him, who = role ? sv().her.name : sv().him.name;
    c.save();
    const x = 260, y = 770, w = 1400;
    c.fillStyle = 'rgba(24,8,18,0.92)'; F.roundRect(c, x, y, w, 76 + ch.opts.length * 74, 28); c.fill();
    c.strokeStyle = Z.rgba(col, 0.7); c.lineWidth = 2; c.stroke();
    c.font = '800 24px "Segoe UI", sans-serif'; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText((role ? who + ' antwortet' : 'Wie fragt ' + who + '?') + '   (' + kl.up + ' ' + kl.down + ' wählen · ' + kl.act + ' bestätigen)', x + 40, y + 38);
    ch.opts.forEach((o, i) => {
      const oy = y + 70 + i * 74, on = i === ch.sel;
      c.fillStyle = on ? Z.rgba(col, 0.25) : 'rgba(255,255,255,0.05)'; F.roundRect(c, x + 30, oy, w - 60, 66, 18); c.fill();
      if (on) { c.strokeStyle = col; c.lineWidth = 3; c.stroke(); c.fillStyle = col; C.heart(c, x + 54, oy + 36, 12); c.fill(); }
      c.font = (on ? '700 ' : '500 ') + '25px "Segoe UI", sans-serif'; c.fillStyle = on ? '#fff' : '#d9c8d2';
      c.fillText('„' + o + '“', x + 80, oy + 33);
    });
    c.restore();
  }

  // ---------------------------------------------------------------------------
  Ch.bloom = () => !S ? 0.4 : S.scene === 'church' ? 0.15 : S.scene === 'car' ? 0.35 : 0.3;
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.state = () => S;
  Ch.results = function () {
    const st = S.stats;
    const tog = st.together / Math.max(1, st.together + st.alone);
    const score = (Math.max(0, 1 - st.slips / 10) + Math.max(0, 1 - st.boostTries / 4) + tog) / 3;
    const plans = st.plan.map(i => i >= 0 ? PLANS[i][1] : '–');
    return {
      stars: score > 0.8 ? 3 : score > 0.55 ? 2 : 1,
      kicker: 'Kapitel 6 · Burg Teck',
      caption: 'Über die Mauer geklettert, im Regen zum Auto gerannt – und dort: „' + (ANSWER[st.answer] || 'Ja.') + '“ Unser erster Kuss.',
      stats: [['Schlachtplan', plans[0] + ' / ' + plans[1]], ['Beim Klettern abgerutscht', String(st.slips)], ['Pfützen erwischt', String(st.splashes)], ['Zusammen gerannt', Math.round(tog * 100) + ' %']]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () { if (!S || !S.paused) return; S.paused = false; A.shift(now() - S.pauseAt); A.resume(); };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
