/* WIR ZWEI – Kapitel 5: Taco-Abend.
 * A) In ihrer WG kochen: Er knetet den Teig und schneidet Gemüse, sie macht Salsa und Guacamole.
 * B) Die Mehl-Katastrophe: Sie sitzt auf dem Boden und sammelt das Mehl ein – und er lacht.
 * C) Nachts hoch auf die Uhlandshöhe. Unter dem Aussichtspunkt: das erste Mal Arm in Arm, ein Kuss auf ihren Kopf. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch5 = 7;
  const T = Z.taco, H = Z.hill, D = Z.date, C = Z.chars, F = Z.fx, A = Z.audio, M = Z.music;
  const COL = { him: '#6fb6ff', her: '#ff7aa8' };
  const Ch = Z.ch5 = {};
  (Z.chapters = Z.chapters || {})[5] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : sv().her.name;
  const now = () => performance.now() / 1000;
  const held = r => Z.input.held[r] || {};
  const SEQ = ['up', 'right', 'down', 'left'];

  Ch.start = function () {
    const him = C.create('him', sv().him, 'casual'), her = C.create('her', sv().her, 'casual');
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'kitchen', him, her, letter: 1, fade: 1, fadeTo: 0,
      ready: [false, false], readyT: 0, dlg: null, banner: null, bannerT: 0, chatter: [],
      counter: { dough: 0, cuts: 0, salsa: 0, guac: 0, flourBag: 'up', tacos: false },
      face: [0, 0], piles: [], throws: [],
      stats: { cookT: 0, chopErr: [], wrong: 0, hits: 0, dodges: 0, laughs: 0, gathered: 0, steps: 0, together: 0, alone: 0 },
      done: false, doneT: 0, paused: false
    };
    F.clear(); F.clearFloats(); A.stop();
    setupKitchen();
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
  // Arm-IK (wie Kapitel 4)
  function reach(ch, side, wx, wy) {
    const u = 300 * ch.s;
    const lx = (wx - ch.x) / u, ly = (wy - ch.y) / u - ch.pose.bob - 0.45 * ch.pose.sit;
    const sx = side * 0.085, sy = -0.765;
    const dx = lx - sx, dy = ly - sy, d = Math.hypot(dx, dy);
    const a = Math.atan2(dx, dy);
    const bend = d >= 0.3 ? 0 : Math.acos(Z.clamp(d / 0.3, 0, 1)) * (side > 0 ? -1 : 1);
    return { a1: a + bend, a2: a - bend };
  }
  function walkPose(ch, ph, moving, extra) {
    const k = moving ? 1 : 0, s1 = Math.sin(ph) * 0.36 * k;
    C.setPose(ch, Object.assign({
      lL1: s1, lL2: s1 * 0.45 - (Math.cos(ph) > 0 ? 0.2 * k : 0), lR1: -s1, lR2: -s1 * 0.45 - (Math.cos(ph) < 0 ? 0.2 * k : 0),
      aL1: -0.14 - s1 * 0.45, aL2: -0.1 - s1 * 0.55, aR1: 0.14 + s1 * 0.45, aR2: 0.1 + s1 * 0.55, bob: -Math.abs(Math.cos(ph)) * 0.01 * k
    }, extra || {}));
  }

  // ---------------------------------------------------------------------------
  // A) Küche
  // ---------------------------------------------------------------------------
  function setupKitchen() {
    const { him, her } = S;
    S.scene = 'kitchen'; S.bg = T.buildKitchen();
    Object.assign(him, { x: 600, y: 905, s: 1.1, turn: 0.15, back: false });
    Object.assign(her, { x: 1290, y: 905, s: 1.1, turn: -0.15, back: false });
    C.setPose(him, 'idle'); C.snap(him); C.setPose(her, 'idle'); C.snap(her);
  }
  const NARR = () => ['Das dritte Date.', 'Taco-Abend in ' + nm('her') + 's WG.'];
  function setupCook() {
    S.cook = {
      him: { task: 'knead', k: 0, needK: 14, kn: null, knife: 0, dir: 1, sp: 0.55, target: 1 / 13, cuts: 0, needC: 12 },
      her: { task: 'salsa', dir: 0, salsa: 0, needS: 32, guac: 0, mashCd: 0, cur: 2, chunks: null, splats: 0 },
      flourDone: false
    };
  }
  function cookPose(ch, r, dt) {
    const ck = S.cook, t = S.t;
    if (r === 0) {
      const st = ck.him;
      if (st.task === 'knead') { const k = Math.sin(t * 10) * 0.25 * (st.push > 0 ? 1 : 0.2); C.setPose(ch, { aL1: -0.55 + k, aL2: 0.35 + k, aR1: 0.55 - k, aR2: -0.35 - k, lean: 0.03 }); }
      else if (st.task === 'chop') { const k = st.chopT > 0 ? 0.6 : 0; C.setPose(ch, { aL1: -0.45, aL2: 0.45, aR1: 0.65 + k * 0.3, aR2: 0.9 + k }); }
      else C.setPose(ch, 'idle');
      st.push = Math.max(0, (st.push || 0) - dt); st.chopT = Math.max(0, (st.chopT || 0) - dt);
    } else {
      const st = ck.her;
      if (st.task === 'salsa') { const a = (st.dir / 4) * 6.283 + (st.stirT > 0 ? t * 6 : 0); C.setPose(ch, { aL1: -0.45, aL2: 0.45, aR1: 0.55 + Math.sin(a) * 0.15, aR2: -0.3 + Math.cos(a) * 0.3 }); }
      else if (st.task === 'guac') { const k = st.mashT > 0 ? 1 : 0; C.setPose(ch, { aL1: -0.45, aL2: 0.45, aR1: 0.4 + k * 0.4, aR2: -0.5 + k * 1.3 }); }
      else C.setPose(ch, 'idle');
      st.stirT = Math.max(0, (st.stirT || 0) - dt); st.mashT = Math.max(0, (st.mashT || 0) - dt);
    }
  }
  function updateCook(dt, events) {
    const ck = S.cook, cn = S.counter, H0 = ck.him, S0 = ck.her;
    S.stats.cookT += dt;
    // Er: Messer gleitet über das Gemüse
    if (H0.task === 'chop') { H0.knife += H0.dir * H0.sp * dt; if (H0.knife > 1) { H0.knife = 1; H0.dir = -1; } if (H0.knife < 0) { H0.knife = 0; H0.dir = 1; } }
    for (const e of events) {
      if (e.role === 0) {
        if (H0.task === 'knead' && (e.act === 'left' || e.act === 'right')) {
          if (kneadInput(H0, e.act)) return;
        } else if (H0.task === 'chop' && e.act === 'act') {
          const err = Math.abs(H0.knife - H0.target);
          S.stats.chopErr.push(err); H0.cuts++; H0.chopT = 0.18; A.sfx.knife();
          cn.cuts = Math.floor(H0.cuts * 0.75);
          F.float(S.him.x + 60, 470, err < 0.02 ? 'Perfekt!' : err < 0.06 ? 'Gut' : 'Grob …', err < 0.02 ? '#ffe28a' : err < 0.06 ? '#cfe8ff' : '#ffc0a0', 32, 0.6);
          F.burst(700 + (H0.cuts % 3) * 45, T.TOP - 50, 5, { k: 0, s: 4, c: ['#d6303a', '#efe6c8', '#3f9a3a'][Math.min(2, Math.floor((H0.cuts - 1) / 4))], sp: 140, up: 120, g: 900, life: 0.5 });
          H0.target = (H0.cuts + 1) / (H0.needC + 1); H0.sp *= 1.05;
          if (H0.cuts >= H0.needC) { H0.task = 'done'; F.float(S.him.x, 450, 'Gemüse fertig!', '#ffe28a', 38, 1); A.sfx.sparkle(); C.express(S.him, 'happy', 1.5); }
        }
      } else {
        if (S0.task === 'salsa' && SEQ.includes(e.act)) {
          if (e.act === SEQ[S0.dir]) { S0.dir = (S0.dir + 1) % 4; S0.salsa++; S0.stirT = 0.3; cn.salsa = Math.min(1, S0.salsa / S0.needS); A.sfx.blip(3 + S0.dir); }
          else { S.stats.wrong++; A.sfx.miss(); F.float(S.her.x - 80, 480, 'Kleckert!', '#ffb0a0', 28, 0.6); F.burst(1170, T.TOP - 64, 4, { k: 0, s: 4, c: '#c8301e', sp: 160, up: 160, g: 900, life: 0.5 }); }
          if (S0.salsa >= S0.needS) { S0.task = 'guac'; F.float(S.her.x, 450, 'Salsa fertig!', '#ffe28a', 38, 1); A.sfx.sparkle(); }
        } else if (S0.task === 'guac') guacInput(S0, e.act);
      }
    }
    S0.mashCd = Math.max(0, S0.mashCd - dt);
    cn.doughSquish = Math.max(0, (cn.doughSquish || 0) - dt * 4);
    kneadUpdate(H0, dt);
    if (S0.task === 'guac') guacUpdate(S0, dt);
    S.kick = Math.max(0, (S.kick || 0) - dt * 3);
    cookPose(S.him, 0, dt); cookPose(S.her, 1, dt);
    S.him.expr = H0.task === 'done' ? S.him.expr : 'focus';
    S.her.expr = S0.task === 'done' ? S.her.expr : 'focus';
    if ((H0.task === 'done' && S0.task === 'done') || S.stats.cookT > 90) {
      H0.task = S0.task = 'done';
      C.setPose(S.him, 'idle'); C.setPose(S.her, 'idle');
      cn.tacos = true; cn.dough = undefined; A.sfx.heart();
      F.burst(1000, T.TOP - 60, 20, { k: 3, s: 12, c: '#fff1c8', sp: 220, up: 80, life: 0.8, add: true });
      go('eat'); S.dlg = { lines: EAT(), i: -1, chars: 0, t: 0 };
    }
  }

  // Teig: ziehen (←) dehnt ihn wie eine Feder, falten (→) im Moment der größten Dehnung.
  const KN_W = 4.2, KN_Z = 1.2, KN_PEAK = Math.atan(KN_W / KN_Z) / KN_W;
  function kneadStretch(t) { return Math.sin(t * KN_W) * Math.exp(-KN_Z * t); }
  function kneadInput(H0, act) {
    const cn = S.counter, win = [0.11, 0.08, 0.06][sv().difficulty];
    if (act === 'left') { H0.kn = { t: 0 }; A.sfx.squelch(); H0.push = 0.3; return false; }
    if (!H0.kn) { F.float(S.him.x - 40, 470, 'Erst ziehen ' + Z.keyLabels(0).left, '#cfe8ff', 26, 0.7); return false; }
    const off = Math.abs(H0.kn.t - KN_PEAK);
    let gain = 0;
    if (off < win) { gain = 2; F.float(S.him.x - 40, 460, 'Perfekt gefaltet!', '#ffe28a', 34, 0.7); A.sfx.pop(); C.bounce(S.him, 1); F.burst(560, T.TOP - 50, 10, { k: 0, s: 5, s1: 12, c: 'rgba(255,255,255,0.8)', sp: 200, up: 120, g: 500, life: 0.6 }); S.stats.folds = (S.stats.folds || 0) + 1; }
    else if (off < win * 2.4) { gain = 1; F.float(S.him.x - 40, 460, 'Gut', '#cfe8ff', 30, 0.6); A.sfx.squelch(); C.bounce(S.him, 0.5); }
    else { F.float(S.him.x - 40, 460, H0.kn.t < KN_PEAK ? 'Zu früh – klebt!' : 'Zu spät – schnappt zurück!', '#ffc0a0', 28, 0.7); A.sfx.miss(); }
    H0.kn = null; cn.doughSquish = 1; H0.push = 0.3;
    H0.k += gain; cn.dough = Math.min(1, H0.k / H0.needK);
    if (!S.cook.flourDone && H0.k >= H0.needK * 0.5) { startFlour(); return true; }
    if (H0.k >= H0.needK) { H0.task = 'chop'; F.float(S.him.x, 450, 'Teig fertig!', '#ffe28a', 38, 1); A.sfx.sparkle(); }
    return false;
  }
  function kneadUpdate(H0, dt) {
    if (!H0.kn) { S.counter.stretch = Z.damp(S.counter.stretch || 0, 0, 10, dt); return; }
    H0.kn.t += dt;
    S.counter.stretch = Math.max(0, kneadStretch(H0.kn.t));
    if (H0.kn.t > 1.1) { H0.kn = null; F.float(S.him.x - 40, 470, 'Zurückgeschnappt', '#c8b8c0', 26, 0.6); }
  }
  // Guacamole: Stampfer mit ← → über 5 Spuren, ↓ stampft. Avocado-Stücke rollen herum.
  const GL = 5;
  function guacInit(S0) {
    S0.chunks = [];
    for (let i = 0; i < 6; i++) S0.chunks.push({ lane: i % GL, hp: 3, y: 0, wob: Math.random() * 6, roll: 0, from: i % GL });
    S0.rollT = 1.4; S0.cur = 2; S0.splats = 0;
  }
  function guacInput(S0, act) {
    if (!S0.chunks) guacInit(S0);
    if (act === 'left') { S0.cur = Math.max(0, S0.cur - 1); A.sfx.blip(2); }
    else if (act === 'right') { S0.cur = Math.min(GL - 1, S0.cur + 1); A.sfx.blip(4); }
    else if (act === 'down' && S0.mashCd <= 0) {
      S0.mashCd = 0.16; S0.mashT = 0.14;
      const hit = S0.chunks.find(c => c.hp > 0 && c.lane === S0.cur && c.roll <= 0);
      if (hit) {
        hit.hp--; hit.y = 1; S.kick = 0.4; A.sfx.squelch(); C.bounce(S.her, 0.5);
        F.burst(1390 + (S0.cur - 2) * 26, T.TOP - 66, 6, { k: 0, s: 5, c: '#a8c870', sp: 180, up: 160, g: 900, life: 0.5 });
        if (hit.hp <= 0) { F.float(S.her.x - 60, 470, 'Zermatscht!', '#c8f07a', 32, 0.6); A.sfx.pop(); }
      } else {
        S0.splats++; S.stats.splats = (S.stats.splats || 0) + 1; A.sfx.puddle();
        F.float(S.her.x - 60, 470, 'Platsch!', '#c8e090', 30, 0.6);
        // Spritzer – manchmal bis zu ihm rüber
        if (S0.splats % 3 === 0) { S.face[0]++; const [hx, hy] = C.headWorld(S.him); F.burst(hx, hy + 20, 14, { k: 0, s: 7, c: '#8ac83a', sp: 200, life: 0.7 }); F.float(hx, hy - 70, 'Guacamole im Gesicht 😄', '#c8f07a', 30, 1); C.express(S.him, 'surprised', 0.9); A.sfx.laugh(1); }
      }
      const total = S0.chunks.reduce((a, c) => a + Math.max(0, c.hp), 0);
      S.counter.guac = 1 - total / 18;
      if (total <= 0) { S0.task = 'done'; F.float(S.her.x, 450, 'Guacamole fertig!', '#ffe28a', 38, 1); A.sfx.sparkle(); C.express(S.her, 'happy', 1.5); }
    }
  }
  function guacUpdate(S0, dt) {
    if (!S0.chunks) guacInit(S0);
    S0.rollT -= dt;
    for (const c of S0.chunks) { c.y = Math.max(0, c.y - dt * 5); c.wob += dt * 4; if (c.roll > 0) c.roll = Math.max(0, c.roll - dt * 3.2); }
    if (S0.rollT <= 0) {
      S0.rollT = [1.6, 1.25, 0.95][sv().difficulty];
      const alive = S0.chunks.filter(c => c.hp > 0 && c.roll <= 0);
      if (alive.length) {
        const c = alive[Math.floor(Math.random() * alive.length)];
        const dir = c.lane === 0 ? 1 : c.lane === GL - 1 ? -1 : (Math.random() < 0.5 ? -1 : 1), nl = c.lane + dir;
        if (nl !== c.lane) { c.from = c.lane; c.lane = nl; c.roll = 1; }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // B) Mehl-Katastrophe
  // ---------------------------------------------------------------------------
  function startFlour() {
    S.cook.flourDone = true;
    go('flourFall');
    S.counter.flourBag = 'falling';
    S.bag = { x: 873, y: T.TOP - 60, vx: 140, vy: -260, rot: 0 };
    C.express(S.him, 'surprised', 99); C.express(S.her, 'surprised', 99);
    C.setPose(S.him, 'shock'); A.sfx.whoosh();
  }
  function updateFlourFall(dt) {
    const b = S.bag;
    if (S.counter.flourBag === 'falling') {
      b.vy += 1600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 7;
      if (b.y > 1010) {
        S.counter.flourBag = 'gone'; A.sfx.pop(); A.sfx.whoosh();
        for (let i = 0; i < 70; i++) F.emit({ x: b.x + (Math.random() - 0.5) * 60, y: 1000, vx: (Math.random() - 0.5) * 900, vy: -200 - Math.random() * 700, g: 500, k: 0, s: 14 + Math.random() * 20, s1: 40, c: 'rgba(255,255,255,0.85)', life: 1.6, drag: 1.6 });
        S.piles = [];
        const r = Z.rng(13);
        for (let i = 0; i < 8; i++) S.piles.push({ x: 700 + i * 70 + (r() - 0.5) * 40, y: 1000 + r() * 50, amt: 0.7 + r() * 0.3, s: 0.8 + r() * 0.5 });
        S.flash = 0.8;
        F.float(960, 640, 'PUFF!', '#ffffff', 80, 1.2);
      }
      return;
    }
    if (S.pt > 1.7 && !S.sat) {
      // Sie setzt sich mitten ins Mehl, er lacht hinter der Arbeitsplatte
      S.sat = true;
      Object.assign(S.her, { x: 1010, y: 1000, s: 1.05, turn: -0.3 });
      C.setPose(S.her, 'sit', { aL1: -0.7, aL2: 0.2, aR1: 0.7, aR2: -0.2 }); C.snap(S.her);
      S.face[1] = 3; C.express(S.her, 'laugh', 99);
      C.setPose(S.him, 'laugh'); C.express(S.him, 'laugh', 99); A.sfx.laugh(3);
      go('flourTalk'); S.dlg = { lines: FLOUR(), i: -1, chars: 0, t: 0 };
    }
  }
  const FLOUR = () => [
    { who: 'her', text: 'Okay. Das war jetzt nicht geplant.', expr: 'laugh' },
    { who: 'him', text: 'Du sitzt da wie ein Schneeengel!', expr: 'laugh' },
    { who: 'her', text: 'Hör auf zu lachen und hilf mir … oder lieber nicht, ich mach das.', expr: 'grin' }
  ];
  // Mehl-Duell: Sie rutscht über den Boden, kehrt Mehl zusammen (= Munition) und wirft.
  // Er wechselt hinter der Arbeitsplatte das Versteck, taucht zum Lachen auf und duckt sich.
  const SPOTS = [430, 620, 810], SWEEP_T = 26;
  function setupSweep() {
    S.sweep = { left: SWEEP_T, ammo: 1, gath: 0, spot: 1, up: 0, upCd: 0, hidden: 0, sweepT: 0 };
    S.him.x = SPOTS[1]; S.him.y = 1098; C.setPose(S.him, 'idle'); C.express(S.him, 'grin', 99);
  }
  function updateSweep(dt, events) {
    const sw = S.sweep, her = S.her, him = S.him, hh = held(1);
    sw.left -= dt; sw.upCd = Math.max(0, sw.upCd - dt); sw.sweepT = Math.max(0, sw.sweepT - dt);
    // Sie rutscht
    const mv = (hh.right ? 1 : 0) - (hh.left ? 1 : 0);
    if (mv) { her.x = Z.clamp(her.x + mv * 360 * dt, 640, 1330); her.turn = mv > 0 ? 0.3 : -0.3; if (Math.random() < dt * 12) F.emit({ x: her.x - mv * 60, y: 1030, vx: -mv * 80, vy: -30, k: 0, s: 6, s1: 14, c: 'rgba(255,255,255,0.5)', life: 0.5, drag: 1.5 }); }
    for (const e of events) {
      if (e.role === 1) {
        if (e.act === 'down') {
          let best = null, bd = 150;
          for (const p of S.piles) if (p.amt > 0.02) { const d = Math.abs(p.x - her.x); if (d < bd) { bd = d; best = p; } }
          sw.sweepT = 0.25;
          C.setPose(her, 'sit', { aL1: -1.3, aL2: -0.4, aR1: 1.3, aR2: 0.4, lean: 0.12 }); C.bounce(her, 0.4);
          if (best) {
            const g2 = Math.min(best.amt, 0.2); best.amt -= g2; S.stats.gathered += g2; sw.gath += g2; best.x += (her.x - best.x) * 0.3;
            A.sfx.step();
            F.burst(best.x, best.y - 6, 8, { k: 0, s: 8, s1: 18, c: 'rgba(255,255,255,0.7)', sp: 120, up: 40, life: 0.5, drag: 2 });
            if (sw.gath >= 0.35) { sw.gath -= 0.35; if (sw.ammo < 3) { sw.ammo++; F.float(her.x, 780, '+1 Prise', '#ffffff', 30, 0.7); A.sfx.pickup(); } }
          } else F.float(her.x, 820, 'Hier ist nix', '#c8b8c0', 24, 0.5);
        } else if (e.act === 'up') {
          if (sw.ammo <= 0) { F.float(her.x, 780, 'Keine Munition – erst kehren!', '#ffc0a0', 26, 0.8); A.sfx.miss(); continue; }
          sw.ammo--;
          const [hx, hy] = C.handWorld(her, 1);
          // gezielt wird auf sein Versteck – wo er gerade ist
          S.throws.push({ x: hx, y: hy, x0: hx, y0: hy, tx: him.x, ty: 905 - 330 * 1.0, t: 0 });
          C.setPose(her, 'sit', { aR1: 2.2, aR2: 2.6 }); A.sfx.whoosh(); C.bounce(her, 0.6);
        }
      } else {
        if (e.act === 'left' || e.act === 'right') {
          const ns = Z.clamp(sw.spot + (e.act === 'left' ? -1 : 1), 0, SPOTS.length - 1);
          if (ns !== sw.spot) { sw.spot = ns; A.sfx.step(); }
        } else if (e.act === 'act' && sw.upCd <= 0) {
          sw.up = 1.0; sw.upCd = 0.5; S.stats.laughs++; C.setPose(him, 'laugh'); C.express(him, 'laugh', 1); A.sfx.laugh(1); C.bounce(him, 0.8);
          F.float(him.x + 40, 430, ['Haha!', 'Hahaha!', '😂', 'Schneeengel!'][S.stats.laughs % 4], '#ffe28a', 34, 0.7);
        } else if (e.act === 'down') { sw.up = 0; }
      }
    }
    sw.up = Math.max(0, sw.up - dt);
    him.x = Z.damp(him.x, SPOTS[sw.spot], 12, dt);
    him.y = Z.damp(him.y, sw.up > 0 ? 905 : 1098, 16, dt);
    if (sw.up <= 0 && him.pose.aL1 < -0.2) C.setPose(him, 'idle');
    // Würfe
    for (let i = S.throws.length - 1; i >= 0; i--) {
      const th = S.throws[i];
      th.t += dt * 2.0;
      const k = Math.min(1, th.t);
      th.x = Z.lerp(th.x0, th.tx, k); th.y = Z.lerp(th.y0, th.ty, k) - Math.sin(k * Math.PI) * 240;
      if (Math.random() < 0.7) F.emit({ x: th.x, y: th.y, vx: (Math.random() - 0.5) * 30, vy: 20, k: 0, s: 6, s1: 2, c: 'rgba(255,255,255,0.8)', life: 0.4 });
      if (k >= 1) {
        S.throws.splice(i, 1);
        const exposed = him.y < 1000 && Math.abs(him.x - th.tx) < 90;
        if (!exposed) { S.stats.dodges++; F.float(th.tx, 640, 'Daneben!', '#cfe8ff', 32, 0.8); F.burst(th.tx, T.TOP - 10, 12, { k: 0, s: 8, s1: 20, c: 'rgba(255,255,255,0.75)', sp: 200, up: 60, life: 0.7, drag: 2 }); A.sfx.click(); }
        else {
          S.stats.hits++; S.face[0]++; A.sfx.pop(); C.express(him, 'shock', 0.9); C.bounce(him, 1); S.kick = 0.8; sw.up = 0.25;
          F.burst(th.tx, th.ty + 40, 26, { k: 0, s: 10, s1: 26, c: 'rgba(255,255,255,0.85)', sp: 280, up: 40, life: 0.9, drag: 2 });
          F.float(th.tx, th.ty - 50, 'Treffer! 😄', '#ffffff', 42, 0.9);
          C.express(her, 'laugh', 1); A.sfx.laugh(2);
        }
      }
    }
    if (sw.sweepT <= 0 && her.pose.aR1 > 1.5 && Math.random() < dt * 4) C.setPose(her, 'sit', { aL1: -0.7, aL2: 0.2, aR1: 0.7, aR2: -0.2 });
    else if (sw.sweepT <= 0 && her.pose.lean > 0.08) C.setPose(her, 'sit', { aL1: -0.7, aL2: 0.2, aR1: 0.7, aR2: -0.2 });
    if ((S.piles.every(p => p.amt <= 0.02) && !S.throws.length && sw.ammo <= 0) || sw.left <= 0) {
      go('flourAfter'); S.dlg = { lines: FLOUR_AFTER(), i: -1, chars: 0, t: 0 };
      S.throws = [];
      Object.assign(him, { x: 600, y: 905 }); C.setPose(him, 'idle');
    }
  }
  const FLOUR_AFTER = () => [
    { who: 'her', text: 'Fertig! Fast alles. Ich hab bestimmt Mehl im Gesicht, oder?', expr: 'happy' },
    { who: 'him', text: 'Ein bisschen. Steht dir.', expr: 'shy' },
    S.stats.hits ? { who: 'her', text: 'Dir übrigens auch.', expr: 'grin' } : { who: 'her', text: 'Wer zuletzt lacht …', expr: 'grin' },
    { who: 'him', text: 'Okay, weiterkochen. Diesmal mit weniger Mehl auf dem Boden.', expr: 'laugh' }
  ];
  const EAT = () => [
    { who: 'her', text: 'Tadaa! Die besten Tacos der Stadt.', expr: 'happy' },
    { who: 'him', text: 'Deine Guacamole ist der Wahnsinn.', expr: 'love' },
    { who: 'her', text: 'Und dein Teig! Trotz Mehl-Katastrophe.', expr: 'laugh' },
    { who: 'her', text: 'Wollen wir danach noch raus? Hoch auf die Uhlandshöhe?', expr: 'smile' },
    { who: 'him', text: 'Wie bei unserem ersten Mal da oben.', expr: 'shy' }
  ];

  // ---------------------------------------------------------------------------
  // C) Nachtspaziergang + Aussichtspunkt
  // ---------------------------------------------------------------------------
  const GY = 940;
  function setupWalk() {
    const { him, her } = S;
    S.scene = 'walk'; S.pan = H.buildPanorama(); S.park = D.buildPark();
    S.walk = { x: 0, L: 3400, ph: 0, moving: false, warnT: 0 };
    for (const ch of [him, her]) { ch.s = 0.92; ch.back = false; ch.turn = 0.45; C.express(ch, 'smile'); }
    S.face = [0, 0];
    S.walk.lines = [[300, 'her', 'Ganz schön dunkel schon.'], [1100, 'him', 'Dafür sieht man die Lichter der Stadt.'], [1900, 'her', 'Weißt du noch? Hier hast du mich nach dem Date gefragt.'], [2600, 'him', 'Als ob ich das vergessen könnte.']].map(([x, who, text]) => ({ x, who, text, shown: false }));
  }
  function updateWalk(dt, playing) {
    const W = S.walk, { him, her } = S;
    const a = playing && held(0).right, b = playing && held(1).right;
    W.moving = a && b;
    if (W.moving) { W.x = Math.min(W.L, W.x + 230 * dt); W.ph += dt * 6.5; S.stats.together += dt; }
    else if (a || b) { S.stats.alone += dt; W.warnT = 1.2; }
    W.warnT = Math.max(0, W.warnT - dt);
    him.x = 880; her.x = 1000; him.y = her.y = GY;
    const mx = (him.x + her.x) / 2, my = him.y - 0.46 * 300 * him.s;
    const h = reach(him, 1, mx - 4, my), s = reach(her, -1, mx + 4, my);
    walkPose(him, W.ph, W.moving, { aR1: h.a1, aR2: h.a2 });
    walkPose(her, W.ph + 0.4, W.moving, { aL1: s.a1, aL2: s.a2 });
    for (const l of W.lines) if (!l.shown && W.x > l.x) { l.shown = true; say(l.who, l.text, 3.4); }
    if (W.moving && Math.floor(W.ph / Math.PI) !== W._st) { W._st = Math.floor(W.ph / Math.PI); A.sfx.step(); }
    return W.x >= W.L;
  }
  function setupView() {
    const { him, her } = S;
    S.scene = 'view';
    for (const ch of [him, her]) { ch.back = true; ch.s = 1.05; ch.y = 990; C.setPose(ch, 'idle'); C.snap(ch); }
    him.x = 760; her.x = 1160;
    S.view = { gap: 400, steps: 0, need: 5, req: [-9, -9], arm: false, lean: false, kiss: false, kissReq: [-9, -9] };
  }
  function viewPoses() {
    const { him, her } = S, V = S.view, u = 300 * him.s;
    const hx = {}, sx = {};
    if (V.arm) { const r = reach(him, 1, her.x - 0.02 * u, her.y - 0.74 * u); Object.assign(hx, { aR1: r.a1, aR2: r.a2 }); }
    if (V.lean) { const r = reach(her, -1, him.x + 0.06 * u, him.y - 0.5 * u); Object.assign(sx, { aL1: r.a1, aL2: r.a2, head: -0.22, lean: -0.05 }); }
    if (V.kiss) Object.assign(hx, { head: 0.34, lean: 0.1 });
    C.setPose(him, 'idle', hx); C.setPose(her, 'idle', sx);
  }
  function updateApproach(dt, events) {
    const V = S.view, { him, her } = S;
    for (const e of events) {
      if (e.role === 0 && e.act === 'right') V.req[0] = e.t;
      if (e.role === 1 && e.act === 'left') V.req[1] = e.t;
    }
    if (Math.abs(V.req[0] - V.req[1]) < 0.45 && Math.min(V.req[0], V.req[1]) > -1) {
      V.req = [-9, -9]; V.steps++; S.stats.steps++;
      V.gap = Z.lerp(400, 150, V.steps / V.need);
      A.sfx.blip(4 + V.steps); A.sfx.thump(0.5 + V.steps * 0.1);
      F.emit({ x: (him.x + her.x) / 2, y: 640, k: 1, s: 10 + V.steps * 3, c: '#ff7aa8', vy: -60, life: 1.2, drag: 0.5 });
      if (V.steps >= V.need) { go('arm'); banner('Arm in Arm …', 2); }
    } else {
      // nur einer traut sich
      const one = (now() - V.req[0] < 0.5) !== (now() - V.req[1] < 0.5);
      if (one && !V._shyT) { V._shyT = 1; F.float(960, 520, 'Zusammen! (beide gleichzeitig)', '#ffd0e0', 28, 0.9); }
    }
    if (V._shyT) V._shyT = Math.max(0, V._shyT - dt) || 0;
    const mid = 960;
    him.x = Z.damp(him.x, mid - V.gap / 2, 6, dt); her.x = Z.damp(her.x, mid + V.gap / 2, 6, dt);
  }
  function updateArm(dt, events) {
    const V = S.view;
    for (const e of events) {
      if (e.role === 0 && e.act === 'up' && !V.arm) { V.arm = true; A.sfx.heart(); F.float(S.him.x, 560, 'Arm um sie gelegt', '#cfe8ff', 30, 1.2); }
      if (e.role === 1 && e.act === 'act' && !V.lean) { V.lean = true; A.sfx.heart(); F.float(S.her.x, 560, 'Kopf angelehnt', '#ffd0e0', 30, 1.2); }
    }
    if (V.arm && V.lean && !V._dT) V._dT = 0.01;
    if (V._dT) { V._dT += dt; if (V._dT > 1.6) { go('words'); S.dlg = { lines: WORDS(), i: -1, chars: 0, t: 0 }; } }
  }
  const WORDS = () => [
    { who: 'him', text: 'Weißt du … du bist mir echt wichtig geworden. Sehr wichtig.', expr: 'shy' },
    { who: 'her', text: 'Ich hab dich auch schon ins Herz geschlossen.', expr: 'love' }
  ];
  function updateKissReady(dt, events) {
    const V = S.view;
    for (const e of events) if (e.act === 'act') V.kissReq[e.role] = e.t;
    if (Math.abs(V.kissReq[0] - V.kissReq[1]) < 0.5 && Math.min(V.kissReq[0], V.kissReq[1]) > -1) {
      V.kiss = true; go('kiss'); A.sfx.heart(); A.sfx.sparkle();
      F.burst((S.him.x + S.her.x) / 2, 620, 40, { k: 1, s: 16, c: '#ff5d8f', sp: 260, up: 120, g: -30, life: 2.6, drag: 1.1 });
    }
    if (S.pt > 14 && !V.kiss) { V.kiss = true; go('kiss'); A.sfx.heart(); }
  }

  // ---------------------------------------------------------------------------
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    S.flash = Math.max(0, (S.flash || 0) - dt * 1.5);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    C.update(S.him, dt); C.update(S.her, dt);
    F.update(dt); F.updateFloats(dt);
    for (let i = S.chatter.length - 1; i >= 0; i--) { S.chatter[i].t += dt; if (S.chatter[i].t > S.chatter[i].dur) S.chatter.splice(i, 1); }
    S.fade = Math.max(0, S.fade - dt * 1.6);
    switch (S.phase) {
      case 'title': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        if (S.narr.t > 3.8 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR().length) go('readyCook'); }
        break;
      }
      case 'readyCook': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { setupCook(); go('cook'); banner('Los geht\'s!', 1.4); }); break;
      case 'cook': updateCook(dt, events); break;
      case 'flourFall': updateFlourFall(dt); break;
      case 'flourTalk': S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => { go('readySweep'); }); break;
      case 'readySweep': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { setupSweep(); go('sweep'); banner('Mehl-Duell!', 1.4); }); break;
      case 'sweep': updateSweep(dt, events); break;
      case 'flourAfter':
        S.letter = Math.min(1, S.letter + dt * 1.5);
        if (S.dlg) dialog(dt, confirm, () => {
          Object.assign(S.her, { x: 1290, y: 905, s: 1.1, turn: -0.15 }); C.setPose(S.her, 'idle'); C.snap(S.her);
          F.burst(1290, 700, 14, { k: 0, s: 14, s1: 30, c: 'rgba(255,255,255,0.7)', sp: 200, life: 0.8, drag: 2 });
          S.piles = []; S.letter = 0; go('cook'); banner('Weiterkochen!', 1.4);
        });
        break;
      case 'eat': S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => go('toWalk')); break;
      case 'toWalk':
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupWalk(); S.fade = 1; S.fadeTo = 0; A.play(M.summit(), now() + 0.2, { loop: true }); go('narrWalk'); }
        break;
      case 'narrWalk': updateWalk(dt, false); if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('walk'); break;
      case 'walk': S.letter = Math.max(0, S.letter - dt * 2); if (updateWalk(dt, true)) go('toView'); break;
      case 'toView':
        updateWalk(dt, false);
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupView(); S.fade = 1; S.fadeTo = 0; go('readyView'); }
        break;
      case 'readyView': viewPoses(); readyCheck(events, dt, () => { go('approach'); banner('Ein bisschen näher …', 2); }); break;
      case 'approach': viewPoses(); updateApproach(dt, events); break;
      case 'arm': viewPoses(); updateArm(dt, events); break;
      case 'words': viewPoses(); S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => go('kissReady')); break;
      case 'kissReady': viewPoses(); updateKissReady(dt, events); break;
      case 'kiss':
        viewPoses();
        S.letter = Math.min(1, S.letter + dt * 1.2);
        if (Math.random() < dt * 3) F.emit({ x: 900 + Math.random() * 180, y: 620, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 30, k: 1, s: 8 + Math.random() * 8, c: '#ff7aa8', life: 3, drag: 0.2, a: 0.85 });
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
    if (S.scene === 'kitchen') drawKitchen(c);
    else if (S.scene === 'walk') drawWalk(c);
    else drawView(c);
    F.draw(c, 0, false);
    c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    if (S.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + S.flash * 0.5 + ')'; c.fillRect(0, 0, 1920, 1080); }
  };
  function drawKitchen(c) {
    const kk = sv().shake ? (S.kick || 0) : 0;
    if (kk > 0) { c.save(); c.translate(Math.sin(S.t * 70) * 8 * kk, Math.cos(S.t * 60) * 5 * kk); }
    drawKitchenInner(c);
    if (kk > 0) c.restore();
  }
  function drawKitchenInner(c) {
    if (S.bg) c.drawImage(S.bg, 0, 0);
    T.fairyLights(c, S.t);
    const herOnFloor = S.her.y > 960;
    c.save(); c.beginPath(); c.rect(0, 0, 1920, T.TOP); c.clip();
    C.draw(c, S.him, { time: S.t, noShadow: true }); T.flourFace(c, S.him, S.face[0]);
    c.restore();
    if (!herOnFloor) { C.draw(c, S.her, { time: S.t, noShadow: true }); T.flourFace(c, S.her, S.face[1]); }
    T.drawCounter(c, S.counter, S.t);
    T.drawFlour(c, S.piles);
    if (herOnFloor) { C.draw(c, S.her, { time: S.t, noShadow: true }); T.flourFace(c, S.her, S.face[1]); }
    if (S.counter.flourBag === 'falling') {
      const b = S.bag; c.save(); c.translate(b.x, b.y); c.rotate(b.rot);
      c.fillStyle = '#f4efe4'; c.fillRect(-33, -48, 66, 96); c.fillStyle = '#c94a3a'; c.fillRect(-33, -18, 66, 26);
      c.restore();
      if (Math.random() < 0.8) F.emit({ x: b.x, y: b.y - 40, vx: (Math.random() - 0.5) * 60, vy: -40, k: 0, s: 6, s1: 16, c: 'rgba(255,255,255,0.8)', life: 0.6 });
    }
    for (const th of S.throws) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(th.x, th.y, 12, 0, 6.283); c.fill(); }
    T.kitchenLight(c);
    F.drawMotes(c, S.t, 0.35, '#ffe9c6');
  }
  function drawNightBase(c, scroll) {
    H.drawSky(c, 1.42, 1500, 1500, S.t);
    c.fillStyle = 'rgba(8,10,40,0.45)'; c.fillRect(0, 0, 1920, 1080);
    D.moon(c, 1540, 160, 36);
    if (S.pan) {
      const pw = S.pan.w, x0 = -((scroll * 0.06) % pw);
      for (let x = x0 - pw; x < 1920; x += pw) c.drawImage(S.pan.night, x, 300);
    }
  }
  function drawWalk(c) {
    const W = S.walk;
    drawNightBase(c, W.x);
    if (S.park) { const pw = S.park.w, x0 = -((W.x * 0.45) % pw); for (let x = x0 - pw; x < 1920; x += pw) c.drawImage(S.park.cv, x, 420); }
    const gg = c.createLinearGradient(0, 900, 0, 1080); gg.addColorStop(0, '#1a2430'); gg.addColorStop(1, '#0a1018');
    c.fillStyle = gg; c.fillRect(0, 900, 1920, 180);
    c.fillStyle = '#3a342e'; c.fillRect(0, 930, 1920, 60);
    for (let k = -1; k < 5; k++) { const lx = ((k * 640 - W.x) % 3200 + 3200) % 3200 - 300; D.lamp(c, lx, 940, 1, S.t); }
    C.draw(c, S.him, { time: S.t }); C.draw(c, S.her, { time: S.t });
    // Glühwürmchen
    if (Math.random() < 0.2) F.emit({ x: Math.random() * 1920, y: 600 + Math.random() * 300, vx: (Math.random() - 0.5) * 20, vy: -10, k: 0, s: 3, s1: 1, c: '#d8ff8a', life: 3, drag: 0.2, add: true });
  }
  function drawView(c) {
    drawNightBase(c, 0);
    // Stadt groß, wie in Kapitel 2
    if (S.pan) { c.save(); c.translate(0, 330); c.scale(0.83, 0.83); c.drawImage(S.pan.day, -1500, 0); c.globalAlpha = 0.95; c.drawImage(S.pan.night, -1500, 0); c.restore(); c.fillStyle = 'rgba(20,16,56,0.5)'; c.fillRect(0, 300, 1920, 700); }
    C.draw(c, S.him, { time: S.t, noShadow: true });
    C.draw(c, S.her, { time: S.t, noShadow: true });
    T.drawRailing(c, 830);
    T.drawLookoutFrame(c, S.t);
    if (S.view && S.view.kiss) {
      const [hx, hy] = C.headWorld(S.her);
      c.save(); c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(hx - 20, hy - 40, 5, hx - 20, hy - 40, 160); gl.addColorStop(0, 'rgba(255,150,190,0.35)'); gl.addColorStop(1, 'rgba(255,120,170,0)');
      c.fillStyle = gl; c.fillRect(hx - 180, hy - 200, 320, 320); c.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  function panel(c, x, y, w, h) { c.fillStyle = 'rgba(20,6,14,0.72)'; F.roundRect(c, x, y, w, h, 22); c.fill(); }
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'cook') drawCookUI(c, kh, ks);
    if (S.phase === 'sweep') drawSweepUI(c, kh, ks);
    if (S.phase === 'walk') drawWalkUI(c, kh, ks);
    if (S.phase === 'approach' || S.phase === 'arm' || S.phase === 'kissReady') drawViewUI(c, kh, ks);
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
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, S.scene === 'view' ? 200 : 520);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (3.8 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'narrWalk') F.caption(c, 'Danach ging es noch einmal hoch auf die Uhlandshöhe. Diesmal im Dunkeln.', Math.min(1, S.pt * 2) * Math.min(1, (3.6 - S.pt) * 3));
    if (S.phase === 'readyCook') F.readyPanel(c, 'Taco-Abend in der WG', [
      [s.him.name, COL.him, 'Teig kneten: ' + kh.left + ' zieht ihn lang wie eine Feder – ' + kh.right + ' faltet ihn, genau wenn er am längsten ist. Dann Gemüse schneiden mit ' + kh.act + '.', kh.left + ' ' + kh.right + '  ' + kh.act],
      [s.her.name, COL.her, 'Salsa rühren: ' + ks.up + ' ' + ks.right + ' ' + ks.down + ' ' + ks.left + ' im Kreis. Guacamole: mit ' + ks.left + ' ' + ks.right + ' zielen, ' + ks.down + ' stampft. Die Avocado-Stücke rollen weg!', ks.up + ks.right + ks.down + ks.left + '  ' + ks.down]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readySweep') F.readyPanel(c, 'Die Mehl-Katastrophe', [
      [s.her.name, COL.her, 'Mit ' + ks.left + ' ' + ks.right + ' über den Boden rutschen, ' + ks.down + ' kehrt Mehl zusammen – das gibt Prisen. ' + ks.up + ' wirft auf sein Versteck. Lacht er dich aus? Treffer!', ks.left + ks.right + ' ' + ks.down + ' ' + ks.up],
      [s.him.name, COL.him, 'Hinter der Arbeitsplatte: ' + kh.left + ' ' + kh.right + ' wechselt das Versteck, ' + kh.act + ' taucht auf und lacht (Punkte!), ' + kh.down + ' duckt sich. Lass dich nicht erwischen!', kh.left + kh.right + ' ' + kh.act + ' ' + kh.down]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyView') F.readyPanel(c, 'Unter dem Aussichtspunkt', [
      [s.him.name, COL.him, 'Rück ein Stück näher: ' + kh.right + ' – aber nur zusammen mit ' + s.her.name + '! Danach legst du mit ' + kh.up + ' den Arm um sie.', kh.right + '  ' + kh.up],
      [s.her.name, COL.her, 'Rück näher: ' + ks.left + ' – gleichzeitig mit ' + s.him.name + '. Danach lehnst du dich mit ' + ks.act + ' an ihn.', ks.left + '  ' + ks.act]
    ], S.ready, names, cols, keys);
    F.fade(c, Math.max(S.fade, S.fadeTo || 0));
    const cine = ['title', 'narr', 'flourTalk', 'flourAfter', 'eat', 'narrWalk', 'words', 'kiss'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'kiss') {
      F.caption(c, 'Das erste Mal Arm in Arm.', Math.min(1, S.pt * 1.2) * Math.min(1, (3.6 - S.pt) * 2));
      if (S.pt > 3.6) F.caption(c, 'Und ein Kuss auf ihren Kopf.', Math.min(1, (S.pt - 3.6) * 1.2), S.pt > 5 ? 'Weiter mit Leertaste / Enter' : '');
    }
    if (S.phase === 'title') F.titleCard(c, 5, 'Taco-Abend', 'Mehl, Guacamole & der Aussichtspunkt', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function drawCookUI(c, kh, ks) {
    const ck = S.cook; if (!ck) return;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    // Er
    const H0 = ck.him;
    panel(c, 40, 30, 420, 270);
    c.font = '800 20px "Segoe UI", sans-serif'; c.fillStyle = COL.him; c.fillText(sv().him.name.toUpperCase() + ' · ' + (H0.task === 'knead' ? 'TEIG KNETEN' : H0.task === 'chop' ? 'GEMÜSE SCHNEIDEN' : 'FERTIG ✓'), 250, 60);
    if (H0.task === 'knead') {
      const win = [0.11, 0.08, 0.06][sv().difficulty];
      const t = H0.kn ? H0.kn.t : -1, st = H0.kn ? Math.max(0, kneadStretch(t)) / 0.665 : 0, near = H0.kn && Math.abs(t - KN_PEAK) < win;
      // Teig-Feder: Länge = Dehnung, goldene Kontur = jetzt falten
      const dw = 70 + st * 250, dh = 50 - st * 22;
      c.fillStyle = 'rgba(255,255,255,0.06)'; F.roundRect(c, 70, 92, 360, 80, 16); c.fill();
      c.strokeStyle = 'rgba(255,226,138,0.6)'; c.setLineDash([6, 6]); c.lineWidth = 2; c.beginPath(); c.moveTo(250 + 160, 96); c.lineTo(250 + 160, 168); c.moveTo(250 - 160, 96); c.lineTo(250 - 160, 168); c.stroke(); c.setLineDash([]);
      const dg = c.createLinearGradient(0, 132 - dh / 2, 0, 132 + dh / 2); dg.addColorStop(0, '#fff3da'); dg.addColorStop(1, '#e2c898');
      c.fillStyle = dg; c.beginPath(); c.ellipse(250, 132, dw / 2, dh / 2, 0, 0, 6.283); c.fill();
      if (near) { c.strokeStyle = '#ffe28a'; c.lineWidth = 5; c.stroke(); c.font = '900 24px "Segoe UI", sans-serif'; c.lineWidth = 5; c.strokeStyle = '#3a1a08'; c.lineJoin = 'round'; c.strokeText('JETZT ' + kh.right + '!', 250, 132); c.fillStyle = '#ffe28a'; c.fillText('JETZT ' + kh.right + '!', 250, 132); }
      else { c.fillStyle = 'rgba(160,120,70,0.5)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(250 - dw * 0.3 + i * dw * 0.15, 128 + (i % 2) * 6, 3, 0, 6.283); c.fill(); } }
      c.font = '700 17px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(kh.left + ' ziehen · ' + kh.right + ' falten, wenn er am längsten ist', 250, 214);
      bar(c, 70, 244, 360, H0.k / H0.needK, COL.him);
    } else if (H0.task === 'chop') {
      const x0 = 70, w = 360, y = 110;
      c.fillStyle = '#c9965e'; F.roundRect(c, x0, y, w, 60, 10); c.fill();
      for (let i = 1; i <= H0.needC; i++) { const x = x0 + i / (H0.needC + 1) * w; c.strokeStyle = i === H0.cuts + 1 ? '#fff' : i <= H0.cuts ? 'rgba(90,50,20,0.8)' : 'rgba(255,255,255,0.3)'; c.lineWidth = i === H0.cuts + 1 ? 4 : 2; c.setLineDash(i <= H0.cuts ? [] : [6, 6]); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60); c.stroke(); }
      c.setLineDash([]);
      const kx = x0 + H0.knife * w;
      c.fillStyle = '#e8ecf2'; c.beginPath(); c.moveTo(kx - 7, y - 26); c.lineTo(kx + 7, y - 26); c.lineTo(kx + 3, y + 34); c.lineTo(kx, y + 44); c.lineTo(kx - 3, y + 34); c.closePath(); c.fill();
      c.fillStyle = '#2a1a10'; c.fillRect(kx - 8, y - 56, 16, 32);
      c.font = '700 18px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(kh.act + ' = schneiden', 250, 196);
      bar(c, 70, 220, 360, H0.cuts / H0.needC, COL.him);
    } else { c.font = '700 26px "Segoe UI", sans-serif'; c.fillStyle = '#d8ffb0'; c.fillText('Warte auf ' + sv().her.name + ' …', 250, 150); }
    // Sie
    const S0 = ck.her;
    panel(c, 1460, 30, 420, 270);
    c.font = '800 20px "Segoe UI", sans-serif'; c.fillStyle = COL.her; c.fillText(sv().her.name.toUpperCase() + ' · ' + (S0.task === 'salsa' ? 'SALSA RÜHREN' : S0.task === 'guac' ? 'GUACAMOLE' : 'FERTIG ✓'), 1670, 60);
    if (S0.task === 'salsa') {
      SEQ.forEach((a, i) => { const ang = -Math.PI / 2 + i * Math.PI / 2, on = i === S0.dir; Z.rhythm.arrow(c, 1670 + Math.cos(ang) * 52, 135 + Math.sin(ang) * 40, on ? 48 : 34, a, on ? COL.her : 'rgba(255,255,255,0.12)', '#fff', on ? COL.her : null); });
      bar(c, 1490, 210, 360, S0.salsa / S0.needS, COL.her);
    } else if (S0.task === 'guac') {
      drawGuacBowl(c, S0, 1670, 160);
      c.font = '700 17px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(ks.left + ' ' + ks.right + ' zielen · ' + ks.down + ' stampfen', 1670, 232);
      bar(c, 1490, 254, 360, S.counter.guac || 0, '#8ac83a');
    } else { c.font = '700 26px "Segoe UI", sans-serif'; c.fillStyle = '#d8ffb0'; c.fillText('Warte auf ' + sv().him.name + ' …', 1670, 150); }
    c.restore();
  }
  function drawGuacBowl(c, S0, cx, cy) {
    // Draufsicht auf die Schüssel
    c.save();
    c.fillStyle = '#efe9df'; c.beginPath(); c.ellipse(cx, cy, 176, 52, 0, 0, 6.283); c.fill();
    const gg = c.createRadialGradient(cx, cy - 10, 10, cx, cy, 170); gg.addColorStop(0, Z.mix('#4a7a2a', '#b8d878', S.counter.guac || 0)); gg.addColorStop(1, Z.mix('#3a6a22', '#8ab858', S.counter.guac || 0));
    c.fillStyle = gg; c.beginPath(); c.ellipse(cx, cy, 160, 42, 0, 0, 6.283); c.fill();
    const lx = i => cx + (i - 2) * 62;
    if (S0.chunks) for (const ch of S0.chunks) {
      if (ch.hp <= 0) continue;
      const ease = 1 - ch.roll, x = Z.lerp(lx(ch.from), lx(ch.lane), ch.roll > 0 ? Z.ease.inOut(ease) : 1);
      const r = 10 + ch.hp * 6, y = cy + Math.sin(ch.wob) * 3 - (ch.roll > 0 ? Math.sin(ease * Math.PI) * 14 : 0);
      c.save(); c.translate(x, y); c.rotate(ch.roll > 0 ? ease * 6.283 * (ch.lane > ch.from ? 1 : -1) : Math.sin(ch.wob) * 0.2); c.scale(1 + ch.y * 0.35, 1 - ch.y * 0.3);
      c.fillStyle = '#2f5a1e'; c.beginPath(); c.ellipse(0, 0, r, r * 0.8, 0, 0, 6.283); c.fill();
      c.fillStyle = '#c8e690'; c.beginPath(); c.ellipse(0, -1, r * 0.72, r * 0.56, 0, 0, 6.283); c.fill();
      if (ch.hp >= 3) { c.fillStyle = '#7a4a26'; c.beginPath(); c.arc(r * 0.1, 0, r * 0.3, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(0, -r * 0.1, r * 0.1, 0, 6.283); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-r * 0.25, -r * 0.25, r * 0.2, r * 0.1, -0.4, 0, 6.283); c.fill();
      c.restore();
    }
    // Stampfer
    const mx = lx(S0.cur), down = S0.mashT > 0 ? 1 : 0, my = cy - 40 + down * 36;
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(mx, cy + 2, 30, 9, 0, 0, 6.283); c.fill();
    c.fillStyle = '#8a5a34'; F.roundRect(c, mx - 7, my - 40, 14, 36, 6); c.fill();
    c.fillStyle = '#c9ccd6'; F.roundRect(c, mx - 28, my - 6, 56, 14, 6); c.fill();
    c.strokeStyle = '#8a8e9a'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(mx + i * 10, my - 4); c.lineTo(mx + i * 10, my + 6); c.stroke(); }
    c.restore();
  }
  function bar(c, x, y, w, v, col) {
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, x, y, w, 12, 6); c.fill();
    c.fillStyle = col; F.roundRect(c, x, y, Math.max(12, w * Z.clamp(v, 0, 1)), 12, 6); c.fill();
  }
  function drawSweepUI(c, kh, ks) {
    const sw = S.sweep; if (!sw) return;
    const total = S.piles.reduce((a, p) => a + Math.max(0, p.amt), 0), start = S.piles.length * 0.85;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    panel(c, 640, 26, 640, 140);
    c.font = '900 26px "Segoe UI", sans-serif'; c.fillStyle = '#ffffff'; c.fillText('MEHL-DUELL · ' + Math.max(0, Math.ceil(sw.left)) + ' s', 960, 56);
    c.font = '800 22px "Segoe UI", sans-serif';
    c.fillStyle = COL.her; c.fillText(sv().her.name + ': ' + S.stats.hits + ' Treffer', 800, 96);
    c.fillStyle = COL.him; c.fillText(sv().him.name + ': ' + S.stats.laughs + ' Lacher', 1120, 96);
    c.font = '700 16px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText('Mehl eingesammelt', 960, 124);
    bar(c, 700, 140, 520, 1 - total / start, '#f4efe4');
    // Munition über ihr
    const [hx, hy] = C.headWorld(S.her);
    for (let i = 0; i < 3; i++) { c.globalAlpha = i < sw.ammo ? 1 : 0.25; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(hx - 36 + i * 36, hy - 110, 13, 0, 6.283); c.fill(); c.fillStyle = 'rgba(200,190,170,0.8)'; c.beginPath(); c.arc(hx - 40 + i * 36, hy - 114, 4, 0, 6.283); c.fill(); }
    c.globalAlpha = 1;
    // Verstecke markieren
    SPOTS.forEach((x, i) => { c.fillStyle = i === sw.spot ? Z.rgba(COL.him, 0.8) : 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(x - 14, T.TOP + 34); c.lineTo(x + 14, T.TOP + 34); c.lineTo(x, T.TOP + 50); c.fill(); });
    c.font = '700 22px "Segoe UI", sans-serif';
    c.fillStyle = COL.her; c.fillText(ks.left + ' ' + ks.right + ' rutschen · ' + ks.down + ' kehren · ' + ks.up + ' werfen', 1340, 1046);
    c.fillStyle = COL.him; c.fillText(kh.left + ' ' + kh.right + ' Versteck · ' + kh.act + ' auftauchen & lachen · ' + kh.down + ' ducken', 560, 1046);
    c.restore();
  }
  function drawWalkUI(c, kh, ks) {
    const W = S.walk;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    panel(c, 40, 30, 420, 76);
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'left'; c.fillText('ZUR UHLANDSHÖHE', 64, 56);
    bar(c, 64, 76, 370, W.x / W.L, '#9ac8ff');
    c.textAlign = 'center';
    if (!W.moving) {
      c.globalAlpha = 0.7 + 0.3 * Math.sin(S.t * 5);
      c.font = '700 26px "Segoe UI", sans-serif'; c.fillStyle = '#fff';
      c.fillText(W.warnT > 0 ? 'Nur zusammen! Beide halten: ' + kh.right + ' + ' + ks.right : 'Beide halten ' + kh.right + ' + ' + ks.right + ' – Hand in Hand gehen', 960, 300);
    }
    c.restore();
  }
  function drawViewUI(c, kh, ks) {
    const V = S.view;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    panel(c, 660, 140, 600, 90);
    if (S.phase === 'approach') {
      c.font = '700 24px "Segoe UI", sans-serif'; c.fillStyle = '#fff';
      c.fillText('Gleichzeitig: ' + kh.right + ' (' + sv().him.name + ') + ' + ks.left + ' (' + sv().her.name + ')', 960, 168);
      for (let i = 0; i < V.need; i++) { c.fillStyle = i < V.steps ? '#ff5d8f' : 'rgba(255,255,255,0.2)'; C.heart(c, 900 + i * 30 - (V.need - 3) * 15 + 30, 205, 11); c.fill(); }
    } else if (S.phase === 'arm') {
      c.font = '700 24px "Segoe UI", sans-serif';
      c.fillStyle = V.arm ? '#7fe0a0' : COL.him; c.fillText((V.arm ? '✓ ' : '') + sv().him.name + ': ' + kh.up + ' – Arm um sie legen', 960, 168);
      c.fillStyle = V.lean ? '#7fe0a0' : COL.her; c.fillText((V.lean ? '✓ ' : '') + sv().her.name + ': ' + ks.act + ' – an ihn lehnen', 960, 204);
    } else {
      c.font = '700 26px "Segoe UI", sans-serif'; c.fillStyle = '#ffd0e0';
      c.fillText('♥ Beide gleichzeitig: ' + kh.act + ' + ' + ks.act, 960, 185);
    }
    c.restore();
  }

  // ---------------------------------------------------------------------------
  Ch.bloom = () => !S ? 0.4 : S.scene === 'kitchen' ? 0.12 : 0.45;
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.state = () => S;
  Ch.debugState = () => S; // nur für automatisierte Tests
  Ch.results = function () {
    const st = S.stats;
    const chop = st.chopErr.length ? 1 - Math.min(1, st.chopErr.reduce((a, b) => a + b, 0) / st.chopErr.length / 0.1) : 0;
    const speed = Z.clamp(1 - (st.cookT - 30) / 45, 0, 1);
    const tog = st.together / Math.max(1, st.together + st.alone);
    const score = (chop + speed + tog) / 3;
    return {
      stars: score > 0.82 ? 3 : score > 0.6 ? 2 : 1,
      kicker: 'Kapitel 5 · Taco-Abend',
      caption: 'Tacos in der WG, Mehl auf dem Küchenboden – und unter dem Aussichtspunkt das erste Mal Arm in Arm. „Ich hab dich auch schon ins Herz geschlossen.“',
      stats: [['Kochzeit', Math.round(st.cookT) + ' s'], ['Gemüse sauber geschnitten', Math.round(chop * 100) + ' %'], ['Mehl-Duell', st.hits + ' Treffer : ' + st.laughs + ' Lacher'], ['Zusammen gelaufen', Math.round(tog * 100) + ' %']]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () { if (!S || !S.paused) return; S.paused = false; A.shift(now() - S.pauseAt); A.resume(); };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
