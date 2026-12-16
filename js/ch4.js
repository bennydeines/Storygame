/* WIR ZWEI – Kapitel 4: Solitude im Regen.
 * A) Spaziergang am Schloss Solitude im Regen – er fragt, ob sie seine Hand halten will. Danach: Hand in Hand gehen.
 * B) „Abenteuer!“ – ein anderer Weg zurück: durch den Wald, Regen, Schlamm, Baumstämme.
 * C) Aufwärmen im Café: Pasta Arrabbiata, Cappuccino, ein Gespräch über Rollenbilder – und er verliebt sich nochmal. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch4 = 7;
  const R = Z.rain, C = Z.chars, F = Z.fx, A = Z.audio, M = Z.music;
  const COL = { him: '#6fb6ff', her: '#ff7aa8', Kellnerin: '#e8b86a' };
  const Ch = Z.ch4 = {};
  (Z.chapters = Z.chapters || {})[4] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : r === 'her' ? sv().her.name : r;
  const now = () => performance.now() / 1000;
  const GY = 930, GAP = 118;

  Ch.start = function () {
    const him = C.create('him', sv().him, 'casual'), her = C.create('her', sv().her, 'casual');
    const waitress = C.create('her', { skin: 2, hair: 6, style: 'zopf', casual: 'zopf', eyes: 2, topHex: '#2a2a30', pants: '#2a2a30' }, 'casual');
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'walkA', him, her, waitress, letter: 1, fade: 1, fadeTo: 0,
      ready: [false, false], readyT: 0, dlg: null, banner: null, bannerT: 0, chatter: [], flash: 0, thunderIn: -1,
      rain: R.makeRain(460, 4), rainLvl: 0.55, wind: 0.18,
      stats: { holdT: 0, walkT: 0, slips: 0, splashes: 0, sync: 0, stuck: 0, pulls: 0, over: [0, 0], bites: [0, 0] },
      done: false, doneT: 0, paused: false
    };
    F.clear(); F.clearFloats(); A.stop();
    setupWalk('A');
    A.play(M.summit(), now() + 0.2, { loop: true });
    return S;
  };
  function go(p) { S.phase = p; S.pt = 0; S.ready = [false, false]; S.readyT = 0; }
  function banner(text, dur) { S.banner = text; S.bannerT = dur || 2.4; S.bannerMax = S.bannerT; }
  function readyCheck(events, dt, cb) {
    for (const e of events) if (e.act === 'act' && !S.ready[e.role]) { S.ready[e.role] = true; A.sfx.blip(e.role * 4); }
    if (S.ready[0] && S.ready[1]) { S.readyT += dt; if (S.readyT > 0.35) { S.ready = [false, false]; cb(); } }
  }
  function charOf(who) { return who === 'him' ? S.him : who === 'her' ? S.her : S.waitress; }
  function say(who, text, dur) { for (const c of S.chatter) c.t = Math.max(c.t, c.dur - 0.3); S.chatter.push({ who, text, t: 0, dur: dur || 3.2 }); }
  function dialog(dt, confirm, onEnd) {
    const d = S.dlg;
    d.t += dt;
    if (d.i < 0 || (confirm && d.chars >= d.lines[d.i].text.length && d.t > 0.25)) {
      d.i++; d.chars = 0; d.t = 0;
      if (d.i >= d.lines.length) { S.dlg = null; onEnd(); return; }
      const l = d.lines[d.i], ch = charOf(l.who);
      if (l.expr) C.express(ch, l.expr, 99);
      if (l.fx) l.fx();
      A.sfx.page();
    } else if (confirm && d.chars < d.lines[d.i].text.length && d.t > 0.12) d.chars = d.lines[d.i].text.length;
    const l = d.lines[d.i], before = Math.floor(d.chars);
    d.chars = Math.min(l.text.length, d.chars + dt * 40);
    if (Math.floor(d.chars) !== before && Math.floor(d.chars) % 3 === 0 && d.chars < l.text.length) { A.sfx.blip(l.who === 'him' ? 0 : 6); charOf(l.who).talk = 0.15; }
  }

  // ---------------------------------------------------------------------------
  // Arme: einfache IK, damit sich die Hände wirklich treffen
  // ---------------------------------------------------------------------------
  function reach(ch, side, wx, wy) {
    const u = 300 * ch.s;
    const lx = (wx - ch.x) / u, ly = (wy - ch.y) / u - ch.pose.bob - 0.45 * ch.pose.sit;
    const sx = side * 0.085, sy = -0.765;
    const dx = lx - sx, dy = ly - sy, d = Math.hypot(dx, dy);
    const a = Math.atan2(dx, dy);
    const bend = d >= 0.3 ? 0 : Math.acos(Z.clamp(d / 0.3, 0, 1)) * (side > 0 ? -1 : 1);
    return { a1: a + bend, a2: a - bend };
  }
  function handsPose(extraH, extraS) {
    const { him, her } = S;
    const mx = (him.x + her.x) / 2, my = him.y - 0.46 * 300 * him.s + him.pose.bob * 300 * him.s;
    const h = reach(him, 1, mx - 4, my), s = reach(her, -1, mx + 4, my);
    return [Object.assign({ aR1: h.a1, aR2: h.a2 }, extraH || {}), Object.assign({ aL1: s.a1, aL2: s.a2 }, extraS || {})];
  }
  function walkPose(ch, ph, moving, extra) {
    const k = moving ? 1 : 0, s1 = Math.sin(ph) * 0.38 * k;
    const p = {
      lL1: s1, lL2: s1 * 0.45 - (Math.cos(ph) > 0 ? 0.22 * k : 0), lR1: -s1, lR2: -s1 * 0.45 - (Math.cos(ph) < 0 ? 0.22 * k : 0),
      aL1: -0.14 - s1 * 0.45, aL2: -0.1 - s1 * 0.55, aR1: 0.14 + s1 * 0.45, aR2: 0.1 + s1 * 0.55, bob: -Math.abs(Math.cos(ph)) * 0.011 * k
    };
    C.setPose(ch, Object.assign(p, extra || {}));
  }

  // ---------------------------------------------------------------------------
  // Spaziergänge (A: Schlosspark, B: Wald mit Schlamm)
  // ---------------------------------------------------------------------------
  function setupWalk(kind) {
    const { him, her } = S;
    const W = S.walk = { kind, L: kind === 'A' ? 6000 : 6400, camX: 0, hold: kind === 'B', joinReq: [-9, -9], obs: [], muds: [], logs: [], lines: [], end: false, warnT: 0 };
    S.scene = 'walk' + kind;
    W.camX = 1000;
    W.p = [{ x: 200, v: 0, last: null, jy: 0, vy: 0, ph: 0, stuck: 0, stuckN: 0 }, { x: 200 + GAP, v: 0, last: null, jy: 0, vy: 0, ph: 1, stuck: 0, stuckN: 0 }];
    const r = Z.rng(kind === 'A' ? 31 : 47);
    if (kind === 'A') {
      for (let x = 900; x < W.L - 500; x += 650 + r() * 300) W.obs.push({ x, w: 110 + r() * 50, hit: [false, false], sync: false });
      W.lines = [[700, 'him', 'Typisch. Wieder Regen.'], [1500, 'her', 'Wir haben echt nur Schlechtwetter-Dates, oder?'], [2300, 'him', 'Hauptsache zusammen.'], [3200, 'her', 'Schau mal, das Schloss!'], [4300, 'him', 'Ich glaub, ich will gar nicht mehr loslassen.'], [5100, 'her', 'Musst du ja nicht.']];
    } else {
      let x = 700;
      while (x < W.L - 600) {
        const k = r();
        if (k < 0.35) { W.muds.push({ x0: x, x1: x + 260 + r() * 200, deep: x + 120 + r() * 100, hit: [false, false] }); x += 620; }
        else if (k < 0.65) { W.logs.push({ x, blockT: [0, 0] }); x += 520; }
        else { W.obs.push({ x, w: 120 + r() * 40, hit: [false, false], sync: false }); x += 480; }
        x += r() * 200;
      }
      W.lines = [[350, 'her', 'Abenteuer, hast du gesagt …'], [1100, 'him', 'Vertrau mir, ich kenn den Weg!'], [2200, 'her', 'Ich glaub, wir haben uns verlaufen.'], [2900, 'him', 'Wege werden überbewertet.'], [3700, 'her', 'Meine Schuhe sind komplett hinüber.'], [4400, 'him', 'Wir sind komplett hinüber.'], [5500, 'him', 'Da vorne! Lichter! Ein Café!']];
    }
    W.lines = W.lines.map(([x, who, text]) => ({ x, who, text, shown: false }));
    for (const ch of [him, her]) { ch.s = 0.9; ch.turn = 0.45; ch.back = false; C.express(ch, 'smile'); }
    placeWalkers();
  }
  function placeWalkers() {
    const W = S.walk;
    [S.him, S.her].forEach((ch, i) => { const p = W.p[i]; ch.x = p.x - W.camX + 960; ch.y = GY - p.jy - (W.kind === 'B' && inMud(p.x) ? 10 : 0); });
  }
  function inMud(x) { return S.walk.muds.some(m => x > m.x0 && x < m.x1); }

  function updateWalk(dt, events, playing) {
    const W = S.walk, chars = [S.him, S.her];
    if (playing) {
      S.stats.walkT += dt;
      if (W.hold) S.stats.holdT += dt;
      for (const e of events) {
        const r = e.role, p = W.p[r];
        if (e.act === 'left' || e.act === 'right') {
          if (p.stuck > 0) { // im Schlamm feststecken: abwechselnd drücken
            if (e.act !== p.last) { p.last = e.act; p.stuckN++; A.sfx.squelch(); F.burst(chars[r].x, GY, 3, { k: 0, s: 6, c: '#4a3424', sp: 120, up: 120, g: 900, life: 0.5 }); }
            continue;
          }
          if (e.act !== p.last) {
            p.last = e.act;
            const mud = W.kind === 'B' && inMud(p.x);
            p.v = Math.min(360, p.v + (mud ? 58 : 128)); p.ph += Math.PI;
            if (mud) A.sfx.squelch(); else A.sfx.step();
          } else { p.v *= 0.55; }
        } else if (e.act === 'up' && p.jy === 0 && p.stuck <= 0) {
          p.vy = 760; A.sfx.jump();
          if (Math.abs(now() - (W.lastJump || -9)) < 0.3 && W.lastJumpR !== r) { W.syncJump = 0.6; }
          W.lastJump = now(); W.lastJumpR = r;
        } else if (e.act === 'act') {
          W.joinReq[r] = now();
          const o = W.p[1 - r];
          if (o.stuck > 0 && W.hold) { o.stuckN += 1; S.stats.pulls++; C.overlay(chars[r], { lean: -0.12 }, 0.25); }
        }
      }
      // Hände wieder fassen
      if (!W.hold) {
        const err = Math.abs(W.p[1].x - W.p[0].x - GAP);
        if (err < 95 && Math.abs(W.joinReq[0] - W.joinReq[1]) < 0.5 && now() - Math.max(W.joinReq[0], W.joinReq[1]) < 0.4) {
          W.hold = true; W.joinReq = [-9, -9]; A.sfx.heart();
          F.burst((S.him.x + S.her.x) / 2, GY - 140, 10, { k: 1, s: 12, c: '#ff5d8f', sp: 140, up: 60, life: 1, drag: 1.2 });
          F.float((S.him.x + S.her.x) / 2, GY - 330, 'Wieder Hand in Hand ♥', '#ff9ac0', 34, 1);
        }
      }
    }
    // Bewegung
    W.p.forEach((p, r) => {
      const prev = p.x;
      if (p.stuck > 0) {
        p.v = 0;
        if (p.stuckN >= 7) { p.stuck = 0; p.stuckN = 0; A.sfx.pop(); F.float(chars[r].x, GY - 300, 'Frei!', '#d8ffb0', 34, 0.8); F.burst(chars[r].x, GY, 10, { k: 0, s: 7, c: '#4a3424', sp: 200, up: 200, g: 1000, life: 0.7 }); }
      }
      p.v *= Math.exp(-2.4 * dt);
      p.x += p.v * dt;
      if (p.jy > 0 || p.vy > 0) { p.vy -= 2100 * dt; p.jy = Math.max(0, p.jy + p.vy * dt); if (p.jy === 0) { p.vy = 0; } }
      // Pfützen
      for (const o of W.obs) {
        if (o.hit[r]) continue;
        if (prev < o.x && p.x >= o.x) {
          o.hit[r] = true;
          if (p.jy < 18) {
            S.stats.splashes++; A.sfx.puddle(); p.v *= 0.6;
            F.burst(chars[r].x, GY, 16, { k: 6, s: 6, c: '#9ab8d8', sp: 300, up: 260, g: 1400, life: 0.8, drag: 0.4 });
            F.float(chars[r].x, GY - 300, ['Platsch!', 'Pfütze!', 'Na super …'][S.stats.splashes % 3], '#bcd8ff', 36, 0.8);
            C.express(chars[r], 'ouch', 0.7);
          } else if (o.hit[1 - r] && W.syncJump > 0 && !o.sync) { o.sync = true; S.stats.sync++; A.sfx.sparkle(); F.float((S.him.x + S.her.x) / 2, GY - 360, 'Synchron-Sprung!', '#ffe28a', 40, 1); }
        }
      }
      // Baumstämme
      for (const lg of W.logs) {
        if (prev < lg.x - 40 && p.x >= lg.x - 40 && p.jy < 45) { p.x = lg.x - 41; p.v = 0; if (lg.blockT[r] <= 0) { lg.blockT[r] = 1.2; F.float(chars[r].x, GY - 300, 'Baumstamm – springen!', '#ffd9a0', 30, 0.9); A.sfx.stumble(); } }
        lg.blockT[r] = Math.max(0, lg.blockT[r] - dt);
      }
      // Tiefer Schlamm
      for (const m of W.muds) {
        if (m.hit[r]) continue;
        if (prev < m.deep && p.x >= m.deep && p.jy < 10) {
          m.hit[r] = true; p.stuck = 1; p.stuckN = 0; p.last = null; S.stats.stuck++;
          A.sfx.squelch(); C.express(chars[r], 'surprised', 1.2);
          F.float(chars[r].x, GY - 320, 'Steckt fest!', '#e0b880', 40, 1);
        }
      }
      p.x = Z.clamp(p.x, 60, W.L + 300);
      if (p.v > 8) p.ph += dt * p.v / 42;
    });
    // Händchen halten: weich zusammenziehen, sonst lösen
    if (W.hold) {
      const err = W.p[1].x - W.p[0].x - GAP;
      if (Math.abs(err) > 40) { const k = (Math.abs(err) - 40) * 0.6 * dt; W.p[0].x += Math.sign(err) * k * 0.5; W.p[1].x -= Math.sign(err) * k * 0.5; }
      if (Math.abs(err) > 160 && !W.p[0].stuck && !W.p[1].stuck) {
        W.hold = false; S.stats.slips++; A.sfx.miss();
        F.float((S.him.x + S.her.x) / 2, GY - 330, 'Hand losgelassen!', '#ffc0d0', 34, 1);
        C.express(S.her, 'worried', 1); C.express(S.him, 'worried', 1);
        W.warnT = 3;
      }
    }
    W.syncJump = Math.max(0, (W.syncJump || 0) - dt);
    W.warnT = Math.max(0, W.warnT - dt);
    // Posen
    const mid = (W.p[0].x + W.p[1].x) / 2;
    W.camX = Z.damp(W.camX, Z.clamp(mid + 140, 960, W.L + 200), 4, dt);
    placeWalkers();
    const hp = W.hold ? handsPose() : [null, null];
    chars.forEach((ch, r) => {
      const p = W.p[r];
      if (p.jy > 0) C.setPose(ch, Object.assign({ lL1: 0.35, lL2: -0.25, lR1: -0.2, lR2: -0.45, aL1: -1.0, aL2: -1.4, aR1: 1.0, aR2: 1.4 }, hp[r] || {}));
      else if (p.stuck > 0) C.setPose(ch, Object.assign({ bob: 0.06, lean: 0.12 * Math.sin(S.t * 14), lL1: -0.2, lL2: 0.25, lR1: 0.2, lR2: -0.25, aL1: -0.9, aL2: -1.6, aR1: 0.9, aR2: 1.6 }, hp[r] || {}));
      else walkPose(ch, p.ph, p.v > 25, hp[r]);
    });
    // Texte unterwegs
    for (const l of W.lines) if (!l.shown && mid > l.x) { l.shown = true; say(l.who, l.text, 3.4); }
    if (playing && W.p[0].x >= W.L && W.p[1].x >= W.L) W.end = true;
    // Regen-Tropfen von den Haaren
    if (Math.random() < dt * 4) { const ch = chars[Math.random() < 0.5 ? 0 : 1]; F.emit({ x: ch.x + (Math.random() - 0.5) * 50, y: ch.y - 280 * ch.s, vy: 200, g: 900, k: 6, s: 3, c: '#bcd4f0', life: 0.6 }); }
  }

  // ---------------------------------------------------------------------------
  // Dialoge
  // ---------------------------------------------------------------------------
  const NARR = () => ['Ein paar Tage später. Schloss Solitude.', 'Es regnet. Natürlich.'];
  const ASK = () => [
    { who: 'him', text: 'Beim letzten Mal … haben sich unsere Hände ja schon so berührt.', expr: 'shy' },
    { who: 'her', text: 'Ist mir gar nicht aufgefallen.', expr: 'grin' },
    { who: 'him', text: 'Willst du meine Hand halten?', expr: 'nervous' }
  ];
  const HER_ANSWERS = ['Ja.', 'Hab mich schon gefragt, wann du fragst.', 'Nur wenn du nicht mehr loslässt.'];
  const ADVENTURE = () => [
    { who: 'her', text: 'Wollen wir einen anderen Weg zurück? Ein bisschen Abenteuer?', expr: 'happy' },
    { who: 'him', text: 'Durch den Wald? Bei dem Regen?', expr: 'surprised' },
    { who: 'her', text: 'Genau deswegen.', expr: 'laugh' },
    { who: 'him', text: 'Okay. Abenteuer.', expr: 'grin' }
  ];
  const ARRIVE = () => [
    { who: 'Kellnerin', text: 'Oh je – ihr seid ja klatschnass! Setzt euch, ich bring euch was Warmes.', expr: 'surprised' },
    { who: 'her', text: 'Zweimal Pasta Arrabbiata und zwei Cappuccino, bitte!', expr: 'happy' }
  ];
  const TALK = () => [
    { who: 'her', text: 'Endlich wieder warm.', expr: 'happy' },
    { who: 'him', text: 'Wir hatten echt nur Regen. Und trotzdem war\'s richtig schön.', expr: 'smile' },
    { who: 'her', text: 'Sag mal … wie stellst du dir das später eigentlich vor? Familie, Arbeit, wer macht was?', expr: 'smile' },
    { who: 'him', text: 'Gute Frage. Was wünschst du dir denn?', expr: 'focus' },
    { who: 'her', text: 'Ehrlich? Ich würde später gern zu Hause bleiben. Für die Familie da sein und nicht arbeiten müssen.', expr: 'shy' },
    { who: 'him', text: 'Das passt total zu dem, wie ich mir das vorstelle.', expr: 'surprised' },
    { who: 'her', text: 'Echt? Ich hatte schon Angst, dass das altmodisch klingt.', expr: 'happy' },
    { who: 'him', text: 'Für mich klingt das nach Familie.', expr: 'love' }
  ];

  // ---------------------------------------------------------------------------
  // Café: Arrabbiata ist scharf!
  // ---------------------------------------------------------------------------
  function setupCafe() {
    const { him, her, waitress } = S;
    S.scene = 'cafe'; S.cafeBg = R.buildCafe();
    for (const ch of [him, her]) { ch.s = 1.2; ch.back = false; }
    Object.assign(him, { x: 650, y: 790, turn: 0.45 }); C.setPose(him, 'sit'); C.snap(him);
    Object.assign(her, { x: 1270, y: 790, turn: -0.45 }); C.setPose(her, 'sit'); C.snap(her);
    Object.assign(waitress, { x: 960, y: 1010, s: 1.12, turn: -0.2 }); C.setPose(waitress, 'idle'); C.snap(waitress);
    S.plates = [1, 1]; S.cups = [1, 1];
    // Hitzewellen: jede Gabel schickt eine Welle zum Thermometer. Schluck im richtigen Moment löscht sie.
    S.spice = { v: [0, 0], over: [0, 0], biteCd: [0, 0], sipCd: [0, 0], left: 40, need: 12, waves: [[], []], cups: [CUP, CUP], next: [nextFork(), nextFork()], hot: [0, 0], refill: 14, kick: 0 };
  }
  const CUP = 7, ZONE0 = 0.8, ZONE1 = 0.98, PERF0 = 0.86, PERF1 = 0.95;
  function nextFork() { return Math.random() < 0.28 ? 'chili' : 'pasta'; }
  const EATP = { him: { aR1: 0.55, aR2: 0.75 }, her: { aL1: -0.55, aL2: -0.75 } };
  const BITEP = { him: { aR1: 0.2, aR2: 2.95 }, her: { aL1: -0.2, aL2: -2.95 } };
  const SIPP = { him: { aL1: -0.3, aL2: -2.7 }, her: { aR1: 0.3, aR2: 2.7 } };
  const GIVEP = { him: { aL1: -1.4, aL2: -1.5 }, her: { aR1: 1.4, aR2: 1.5 } };
  function spiceX(r) { return r ? 1700 : 220; }
  function updateSpice(dt, events) {
    const sp = S.spice, chars = [S.him, S.her], keys = ['him', 'her'];
    sp.left -= dt; sp.kick = Math.max(0, sp.kick - dt * 3);
    sp.refill -= dt;
    if (sp.refill <= 0) { sp.refill = 14; for (let r = 0; r < 2; r++) sp.cups[r] = Math.min(CUP, sp.cups[r] + 3); F.float(960, 520, 'Nachschenken ☕', '#ffe9c6', 38, 1.2); A.sfx.pickup(); }
    for (const e of events) {
      const r = e.role, ch = chars[r], o = 1 - r;
      if (e.act === 'up' && sp.cups[r] >= 2 && sp.cups[o] < CUP) {
        // Cappuccino teilen – rettet einen japsenden Partner sofort
        const n = Math.min(2, CUP - sp.cups[o]);
        sp.cups[r] -= n; sp.cups[o] += n; S.stats.shared = (S.stats.shared || 0) + 1;
        C.setPose(ch, 'sit', GIVEP[keys[r]]); ch.biteT = 0.5; C.bounce(ch, 0.6);
        const [hx, hy] = C.headWorld(chars[o]);
        if (sp.over[o] > 0) { sp.over[o] = Math.min(sp.over[o], 0.25); sp.v[o] = Math.max(0, sp.v[o] - 0.35); F.float(hx, hy - 80, 'Gerettet! ♥', '#ff9ac0', 42, 1); A.sfx.heart(); }
        else { F.float(hx, hy - 80, '+' + n + ' Schluck ♥', '#ffd0e0', 32, 0.9); A.sfx.sparkle(); }
        F.burst((chars[0].x + chars[1].x) / 2, 600, 10, { k: 1, s: 10, c: '#ff7aa8', sp: 160, up: 60, life: 0.9 });
        continue;
      }
      if (sp.over[r] > 0) continue;
      if (e.act === 'act' && S.plates[r] > 0.001 && sp.biteCd[r] <= 0) {
        const kind = sp.next[r]; sp.next[r] = nextFork();
        sp.biteCd[r] = 0.38;
        S.stats.bites[r]++; S.plates[r] = Math.max(0, 1 - S.stats.bites[r] / sp.need);
        if (kind === 'chili') S.stats.chili = (S.stats.chili || 0) + 1;
        sp.waves[r].push({ p: 0, str: kind === 'chili' ? 0.42 : 0.2, chili: kind === 'chili' });
        A.sfx.slurp(); C.bounce(ch, 0.5);
        C.setPose(ch, 'sit', BITEP[keys[r]]); ch.biteT = 0.35;
      } else if (e.act === 'down' && sp.sipCd[r] <= 0) {
        sp.sipCd[r] = 0.3;
        if (sp.cups[r] <= 0) { const [hx, hy] = C.headWorld(ch); F.float(hx, hy - 70, 'Tasse leer!', '#c8b8c0', 30, 0.7); A.sfx.miss(); continue; }
        sp.cups[r]--; A.sfx.sip();
        C.setPose(ch, 'sit', SIPP[keys[r]]); ch.biteT = 0.45;
        // vorderste Welle in der Zone löschen
        let best = -1;
        sp.waves[r].forEach((w, i) => { if (w.p >= ZONE0 && w.p <= ZONE1 && (best < 0 || w.p > sp.waves[r][best].p)) best = i; });
        const lx = spiceX(r) - 75;
        const [fhx, fhy] = C.headWorld(ch);
        if (best >= 0) {
          const w = sp.waves[r][best], perf = w.p >= PERF0 && w.p <= PERF1;
          sp.waves[r].splice(best, 1);
          if (perf) sp.v[r] = Math.max(0, sp.v[r] - 0.06);
          S.stats.ext = (S.stats.ext || 0) + 1;
          F.float(fhx, fhy - 90, perf ? 'Perfekt gelöscht!' : 'Gelöscht!', perf ? '#ffe28a' : '#cfe8ff', perf ? 38 : 32, 0.7);
          F.burst(lx, waveY(ZONE1 - 0.08), 12, { k: 0, s: 8, s1: 22, c: 'rgba(240,230,220,0.8)', sp: 160, up: 60, life: 0.6, drag: 2 });
          C.express(ch, 'calm', 0.6);
        } else { sp.v[r] = Math.max(0, sp.v[r] - 0.05); F.float(fhx, fhy - 90, 'Schlürf … (zu früh)', '#c8b8c0', 28, 0.6); }
      }
    }
    chars.forEach((ch, r) => {
      sp.v[r] = Math.max(0, sp.v[r] - dt * 0.04);
      sp.biteCd[r] = Math.max(0, sp.biteCd[r] - dt); sp.sipCd[r] = Math.max(0, sp.sipCd[r] - dt);
      sp.hot[r] = Math.max(0, sp.hot[r] - dt * 3);
      for (let i = sp.waves[r].length - 1; i >= 0; i--) {
        const w = sp.waves[r][i];
        w.p += dt / 1.45;
        if (w.p >= 1) {
          sp.waves[r].splice(i, 1);
          sp.v[r] += w.str; sp.hot[r] = 1; A.sfx.sizzle();
          const [hx, hy] = C.headWorld(ch);
          F.burst(hx, hy - 30, w.chili ? 14 : 6, { k: 0, s: 6, s1: 14, c: w.chili ? '#ff5a3a' : '#ffa060', sp: 180, up: 80, life: 0.6, add: true });
          if (sp.v[r] >= 1 && sp.over[r] <= 0) {
            sp.over[r] = 1.8; sp.v[r] = 0.55; S.stats.over[r]++; sp.kick = 1;
            C.express(ch, 'ouch', 1.8); C.bounce(ch, 1);
            F.float(hx, hy - 60, 'SCHARF!!', '#ff5a3a', 56, 1.1);
            F.float(960, 420, (r ? sv().him.name : sv().her.name) + ': ' + Z.keyLabels(1 - r).up + ' = Cappuccino rüberschieben!', r ? COL.him : COL.her, 30, 1.6);
          }
        }
      }
      if (sp.over[r] > 0) {
        sp.over[r] -= dt;
        const [hx, hy] = C.headWorld(ch);
        if (Math.random() < 0.6) F.emit({ x: hx + (Math.random() - 0.5) * 60, y: hy - 60, vx: (Math.random() - 0.5) * 40, vy: -120, k: 0, s: 10, s1: 26, c: 'rgba(255,255,255,0.5)', life: 0.8, drag: 1 });
        C.setPose(ch, 'sit', r ? { aL1: -0.9, aL2: -2.2, aR1: 0.6, aR2: 1.9 } : { aR1: 0.9, aR2: 2.2, aL1: -0.6, aL2: -1.9 });
      } else if (ch.biteT > 0) { ch.biteT -= dt; if (ch.biteT <= 0) C.setPose(ch, 'sit', EATP[keys[r]]); }
      else C.setPose(ch, 'sit', EATP[keys[r]]);
      S.cups[r] = Math.max(0.15, sp.cups[r] / CUP);
      if (sp.over[r] <= 0 && ch.exprT <= 0) ch.expr = sp.v[r] > 0.7 ? 'worried' : 'happy';
    });
    if (sp.left <= 0 || (S.plates[0] <= 0.001 && S.plates[1] <= 0.001 && !sp.waves[0].length && !sp.waves[1].length)) {
      chars.forEach((ch, r) => C.setPose(ch, 'sit', EATP[keys[r]]));
      if (S.plates[0] <= 0.001 && S.plates[1] <= 0.001) { banner('Aufgegessen! 🍝', 1.6); A.sfx.sparkle(); }
      go('talk'); S.dlg = { lines: TALK(), i: -1, chars: 0, t: 0 }; S.letter = 0;
    }
  }
  function waveY(p) { return 480 - p * 280; }

  // ---------------------------------------------------------------------------
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    for (const ch of [S.him, S.her, S.waitress]) C.update(ch, dt);
    F.update(dt); F.updateFloats(dt);
    for (let i = S.chatter.length - 1; i >= 0; i--) { S.chatter[i].t += dt; if (S.chatter[i].t > S.chatter[i].dur) S.chatter.splice(i, 1); }
    S.fade = Math.max(0, S.fade - dt * 1.6);
    S.flash = Math.max(0, S.flash - dt * 2.5);
    if (S.scene !== 'cafe') {
      R.updateRain(S.rain, dt, S.rainLvl, S.wind, GY + 40);
      A.rain(S.rainLvl);
      if (S.scene === 'walkB') {
        S.thunderIn -= dt;
        if (S.thunderIn < 0 && S.phase === 'walkB') { S.thunderIn = 9 + Math.random() * 7; S.flash = 1; S.thunderAt = S.t + 0.5; C.express(S.her, 'surprised', 1); C.express(S.him, 'surprised', 1); }
        if (S.thunderAt && S.t >= S.thunderAt) { S.thunderAt = 0; A.sfx.thunder(); }
      }
    } else { A.rain(0.25); if (S.phase !== 'arrive' && S.waitress.x < 2300) { S.waitress.x += 420 * dt; S.waitress.turn = 0.45; S.waitress.ph = (S.waitress.ph || 0) + dt * 9; walkPose(S.waitress, S.waitress.ph, true); } }
    const W = S.walk;
    switch (S.phase) {
      case 'title': if (S.walk) updateWalk(dt, [], false); if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        updateWalk(dt, [], false);
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        if (S.narr.t > 3.8 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR().length) { go('ask'); S.dlg = { lines: ASK(), i: -1, chars: 0, t: 0 }; } }
        break;
      }
      case 'ask':
        // langsam nebeneinander gehen
        W.p[0].v = W.p[1].v = 70; updateWalk(dt, [], false);
        if (S.dlg) dialog(dt, confirm, () => { go('answer'); S.choice = { sel: 0 }; });
        break;
      case 'answer':
        updateWalk(dt, [], false);
        for (const e of events) {
          if (e.role !== 1) continue;
          if (e.act === 'up') { S.choice.sel = (S.choice.sel + 2) % 3; A.sfx.click(); }
          if (e.act === 'down') { S.choice.sel = (S.choice.sel + 1) % 3; A.sfx.click(); }
          if (e.act === 'act' && S.pt > 0.4) {
            S.answer = S.choice.sel; go('hands');
            S.dlg = { lines: [{ who: 'her', text: HER_ANSWERS[S.answer], expr: 'love' }], i: -1, chars: 0, t: 0 };
          }
        }
        break;
      case 'hands':
        updateWalk(dt, [], false);
        if (S.dlg) dialog(dt, confirm, () => {
          W.hold = true; A.sfx.heart(); A.sfx.sparkle();
          C.express(S.him, 'love', 2.5); C.express(S.her, 'love', 2.5);
          F.burst((S.him.x + S.her.x) / 2, GY - 140, 30, { k: 1, s: 14, c: '#ff5d8f', sp: 260, up: 120, g: -20, life: 2, drag: 1.2 });
        });
        if (!S.dlg && S.pt > 0.1) { S.handsT = (S.handsT || 0) + dt; if (S.handsT > 3.2) go('readyA'); }
        break;
      case 'readyA': S.letter = Math.max(0, S.letter - dt * 2); updateWalk(dt, [], false); readyCheck(events, dt, () => { go('walkA'); banner('Hand in Hand durch den Regen', 2.2); }); break;
      case 'walkA':
        updateWalk(dt, events, true);
        if (W.end) { go('adventure'); S.dlg = { lines: ADVENTURE(), i: -1, chars: 0, t: 0 }; }
        break;
      case 'adventure': updateWalk(dt, [], false); S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => go('toForest')); break;
      case 'toForest':
        updateWalk(dt, [], false);
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { const keep = S.walk.hold; setupWalk('B'); S.walk.hold = true; S.rainLvl = 1; S.wind = 0.28; S.thunderIn = 4; S.fade = 1; S.fadeTo = 0; A.play(M.acoustic('hike'), now() + 0.2, { loop: true }); go('readyB'); }
        break;
      case 'readyB': S.letter = Math.max(0, S.letter - dt * 2); updateWalk(dt, [], false); readyCheck(events, dt, () => { go('walkB'); banner('Abenteuer!', 1.8); }); break;
      case 'walkB':
        updateWalk(dt, events, true);
        if (W.end) go('toCafe');
        break;
      case 'toCafe':
        updateWalk(dt, [], false);
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupCafe(); S.fade = 1; S.fadeTo = 0; A.play(M.acoustic('home'), now() + 0.2, { loop: true }); go('arrive'); S.dlg = { lines: ARRIVE(), i: -1, chars: 0, t: 0 }; S.letter = 1; }
        break;
      case 'arrive': if (S.dlg) dialog(dt, confirm, () => go('readyC')); break;
      case 'readyC': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { go('spicy'); banner('Vorsicht, scharf!', 1.8); }); break;
      case 'spicy': updateSpice(dt, events); break;
      case 'talk':
        S.letter = Math.min(1, S.letter + dt * 1.5);
        if (S.dlg) dialog(dt, confirm, () => { go('fall'); A.sfx.heart(); });
        break;
      case 'fall':
        // Er verliebt sich nochmal: Zeitlupe, Herzschlag, Licht auf sie
        S.fallK = Math.min(1, (S.fallK || 0) + dt * 0.5);
        C.express(S.him, S.pt > 2.2 ? 'love' : 'surprised', 99); C.express(S.her, 'smile', 99);
        if (Math.floor(S.pt / 0.9) !== S._beat) { S._beat = Math.floor(S.pt / 0.9); A.sfx.thump(0.8); F.emit({ x: S.him.x, y: S.him.y - 250, k: 4, s: 160, c: 'rgba(255,120,170,0.6)', life: 0.6, add: true }); }
        if (Math.random() < dt * 5) F.emit({ x: S.her.x + (Math.random() - 0.5) * 300, y: S.her.y - 100 - Math.random() * 250, vy: -30, k: 3, s: 8 + Math.random() * 8, c: '#fff1c8', life: 1.6, add: true });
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
    if (S.scene === 'walkA') drawPark(c);
    else if (S.scene === 'walkB') drawForest(c);
    else drawCafe(c);
    F.draw(c, 0, false);
    c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
  };
  function drawWalkers(c) {
    const W = S.walk;
    C.draw(c, S.him, { time: S.t });
    C.draw(c, S.her, { time: S.t });
    if (W.hold) {
      const [hx, hy] = C.handWorld(S.him, 1);
      c.save(); c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(hx, hy, 2, hx, hy, 40); gl.addColorStop(0, 'rgba(255,170,200,0.45)'); gl.addColorStop(1, 'rgba(255,140,180,0)');
      c.fillStyle = gl; c.fillRect(hx - 40, hy - 40, 80, 80); c.restore();
    }
  }
  function puddleDraw(c, x, w, y) {
    c.fillStyle = 'rgba(70,90,120,0.7)'; c.beginPath(); c.ellipse(x, y + 10, w / 2, 14, 0, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(200,215,240,0.35)'; c.beginPath(); c.ellipse(x + w * 0.1, y + 6, w * 0.25, 3, 0, 0, 6.283); c.fill();
    c.strokeStyle = 'rgba(220,230,250,0.5)'; c.lineWidth = 1.5;
    for (let k = 0; k < 2; k++) { const ph = (S.t * 1.4 + k * 0.5 + x * 0.01) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(x + (k ? -w * 0.15 : w * 0.18), y + 10, 6 + ph * 22, 2 + ph * 6, 0, 0, 6.283); c.stroke(); }
    c.globalAlpha = 1;
  }
  function drawPark(c) {
    const W = S.walk, cx = W.camX;
    R.drawOvercast(c, S.t, 0.15, S.flash);
    // Schloss
    const sol = R.buildSolitude();
    if (sol) { const x = 1400 - cx * 0.18; c.save(); c.globalAlpha = 0.92; c.drawImage(sol, x - 800, 300, 1600, 520); c.restore(); }
    // Dunst
    c.fillStyle = 'rgba(170,180,200,0.25)'; c.fillRect(0, 0, 1920, 1080);
    const al = R.buildAlley();
    if (al) { const x0 = -((cx * 0.55) % al.w); for (let x = x0 - al.w; x < 1920; x += al.w) c.drawImage(al.cv, x, 360); }
    // Weg (nasser Kies)
    const gg = c.createLinearGradient(0, 860, 0, 1080); gg.addColorStop(0, '#8a8478'); gg.addColorStop(1, '#5a564e');
    c.fillStyle = gg; c.fillRect(0, 880, 1920, 200);
    c.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = -((cx) % 60); x < 1920; x += 60) c.fillRect(x, 930, 30, 3);
    // Spiegelung der Figuren im nassen Weg
    c.save(); c.globalAlpha = 0.18; c.translate(0, 2 * (GY + 4)); c.scale(1, -1);
    C.draw(c, S.him, { time: S.t, noShadow: true }); C.draw(c, S.her, { time: S.t, noShadow: true });
    c.restore();
    for (const o of W.obs) { const sx = o.x - cx + 960; if (sx > -200 && sx < 2100) puddleDraw(c, sx, o.w, GY); }
    drawWalkers(c);
    R.drawRain(c, S.rain, S.rainLvl, S.wind);
  }
  function drawForest(c) {
    const W = S.walk, cx = W.camX;
    R.drawOvercast(c, S.t, 0.75, S.flash);
    const far = R.buildForest(11, false), near = R.buildForest(23, true);
    if (far) { const x0 = -((cx * 0.3) % far.w); for (let x = x0 - far.w; x < 1920; x += far.w) { c.globalAlpha = 0.8; c.drawImage(far.cv, x, 0); c.globalAlpha = 1; } }
    c.fillStyle = 'rgba(40,52,48,0.35)'; c.fillRect(0, 0, 1920, 1080);
    if (near) { const x0 = -((cx * 0.6) % near.w); for (let x = x0 - near.w; x < 1920; x += near.w) c.drawImage(near.cv, x, -60); }
    // Waldboden
    const gg = c.createLinearGradient(0, 860, 0, 1080); gg.addColorStop(0, '#3a3024'); gg.addColorStop(1, '#221a12');
    c.fillStyle = gg; c.fillRect(0, 880, 1920, 200);
    const r = Z.rng(3);
    for (let i = 0; i < 40; i++) { const x = ((r() * 3000 - cx) % 3000 + 3000) % 3000 - 500; c.fillStyle = Z.rgba('#4f6a3a', 0.8); c.beginPath(); c.ellipse(x, 900 + r() * 20, 30 + r() * 30, 8, r(), 0, 6.283); c.fill(); }
    // Schlamm
    for (const m of W.muds) {
      const a = m.x0 - cx + 960, b = m.x1 - cx + 960; if (b < -100 || a > 2000) continue;
      c.fillStyle = '#3e2a1a'; c.beginPath(); c.ellipse((a + b) / 2, GY + 12, (b - a) / 2 + 20, 26, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(120,90,60,0.5)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(a + (b - a) * (k + 0.5) / 6, GY + 6 + Math.sin(S.t * 2 + k) * 2, 6, 0, 6.283); c.fill(); }
      const d = m.deep - cx + 960; c.fillStyle = '#2a1a0e'; c.beginPath(); c.ellipse(d, GY + 12, 46, 12, 0, 0, 6.283); c.fill();
    }
    for (const o of W.obs) { const sx = o.x - cx + 960; if (sx > -200 && sx < 2100) puddleDraw(c, sx, o.w, GY); }
    for (const lg of W.logs) {
      const sx = lg.x - cx + 960; if (sx < -200 || sx > 2100) continue;
      const gr = c.createLinearGradient(0, GY - 60, 0, GY + 10); gr.addColorStop(0, '#6a4a30'); gr.addColorStop(1, '#3a2616');
      c.fillStyle = gr; Z.fx.roundRect(c, sx - 110, GY - 52, 220, 58, 26); c.fill();
      c.fillStyle = '#8a6a48'; c.beginPath(); c.ellipse(sx + 106, GY - 23, 14, 28, 0, 0, 6.283); c.fill();
      c.strokeStyle = '#5a3a22'; c.lineWidth = 2; c.beginPath(); c.ellipse(sx + 106, GY - 23, 8, 18, 0, 0, 6.283); c.stroke();
      c.fillStyle = '#4f7a3c'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(sx - 80 + k * 50, GY - 52, 14, 5, 0.3, 0, 6.283); c.fill(); }
    }
    drawWalkers(c);
    // Ziel: warme Café-Lichter
    const ex = W.L + 300 - cx + 960;
    if (ex < 2400) { c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(ex, 760, 20, ex, 760, 420); gl.addColorStop(0, 'rgba(255,200,120,0.5)'); gl.addColorStop(1, 'rgba(255,160,80,0)'); c.fillStyle = gl; c.fillRect(ex - 420, 340, 840, 840); c.restore(); c.fillStyle = '#ffd890'; c.fillRect(ex - 60, 700, 120, 120); c.fillStyle = '#3a2618'; c.fillRect(ex - 64, 696, 128, 6); c.fillRect(ex - 4, 700, 8, 120); }
    R.drawRain(c, S.rain, S.rainLvl, S.wind, 'rgba(170,190,220,1)');
    // Vordergrund-Farne
    const fern = F.blurSprite('fern', 400, 260, 4, cc => { cc.fillStyle = '#121a12'; for (let j = 0; j < 6; j++) { cc.beginPath(); cc.ellipse(j * 24 - 60, 0, 18, 110, -0.6 + j * 0.24, 0, 6.283); cc.fill(); } });
    for (let k = -1; k < 6; k++) { const x = ((k * 520 - cx * 1.3) % 3120 + 3120) % 3120 - 300; F.drawSprite(c, fern, x + 60, 1070); }
  }
  function drawCafe(c) {
    const kk = S.spice && sv().shake ? S.spice.kick : 0;
    if (kk > 0) { c.save(); c.translate(Math.sin(S.t * 70) * 10 * kk, Math.cos(S.t * 55) * 6 * kk); }
    drawCafeInner(c);
    if (kk > 0) c.restore();
  }
  function drawCafeInner(c) {
    if (S.cafeBg) c.drawImage(S.cafeBg, 0, 0);
    R.windowDrops(c, S.t, 520, 120, 880, 460);
    const fk = S.fallK || 0;
    C.draw(c, S.him, { time: S.t, noShadow: true });
    C.draw(c, S.her, { time: S.t, noShadow: true });
    R.cafeTable(c, S.t, S.plates, S.cups);
    if (S.waitress.x < 2200) C.draw(c, S.waitress, { time: S.t });
    R.cafeLamps(c, S.t);
    if (fk > 0) {
      // weiches Licht auf sie, Rest leicht abdunkeln
      c.save();
      const vg = c.createRadialGradient(S.her.x, S.her.y - 260, 80, S.her.x, S.her.y - 260, 900);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,4,8,' + 0.55 * fk + ')');
      c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080);
      c.globalCompositeOperation = 'lighter';
      const lg = c.createRadialGradient(S.her.x, S.her.y - 280, 10, S.her.x, S.her.y - 280, 420);
      lg.addColorStop(0, 'rgba(255,210,170,' + 0.2 * fk + ')'); lg.addColorStop(1, 'rgba(255,180,140,0)');
      c.fillStyle = lg; c.fillRect(S.her.x - 420, S.her.y - 700, 840, 840);
      c.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  function panel(c, x, y, w, h) { c.fillStyle = 'rgba(20,6,14,0.68)'; F.roundRect(c, x, y, w, h, 22); c.fill(); }
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'walkA' || S.phase === 'walkB') drawWalkUI(c, kh, ks);
    if (S.phase === 'spicy') drawSpiceUI(c, kh, ks);
    if (S.phase === 'answer') drawAnswer(c, ks);
    for (const ch of S.chatter) {
      const who = charOf(ch.who); const [hx, hy] = C.headWorld(who);
      if (hx < 40 || hx > 1880) continue;
      const k = Math.min(1, ch.t * 5), a = ch.t > ch.dur - 0.3 ? (ch.dur - ch.t) / 0.3 : 1;
      F.bubble(c, hx, hy - 20, ch.text, { name: nm(ch.who), color: COL[ch.who], k, size: 26, maxW: 420, alpha: a });
    }
    if (S.dlg && S.dlg.i >= 0) {
      const l = S.dlg.lines[S.dlg.i], who = charOf(l.who); const [hx, hy] = C.headWorld(who);
      F.bubble(c, hx, hy - 10, l.text, { name: nm(l.who), color: COL[l.who], chars: Math.floor(S.dlg.chars), done: S.dlg.chars >= l.text.length, time: S.t, k: S.dlg.t * 5 });
    }
    F.drawFloats(c);
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, 200);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (3.8 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'hands' && !S.dlg) F.caption(c, 'Das erste Mal Händchen halten.', Math.min(1, (S.handsT || 0) * 2));
    if (S.phase === 'readyA') F.readyPanel(c, 'Hand in Hand', [
      [s.him.name, COL.him, 'Laufen: ' + kh.left + ' und ' + kh.right + ' abwechselnd drücken (wie Schritte). ' + kh.up + ' springt über Pfützen.', kh.left + ' ' + kh.right + '  ' + kh.up],
      [s.her.name, COL.her, 'Genauso mit ' + ks.left + ' ' + ks.right + ' und ' + ks.up + '. Bleibt im gleichen Tempo, sonst rutschen die Hände auseinander! Wieder fassen: beide ' + kh.act + ' / ' + ks.act + '.', ks.left + ' ' + ks.right + '  ' + ks.up]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyB') F.readyPanel(c, 'Abenteuer im Wald', [
      [s.him.name, COL.him, 'Im Schlamm geht\'s langsamer. Steckt einer fest: ' + kh.left + ' ' + kh.right + ' wild abwechseln – der andere zieht mit ' + kh.act + ' / ' + ks.act + '.', kh.left + ' ' + kh.right],
      [s.her.name, COL.her, 'Über Baumstämme müsst ihr springen (' + ks.up + '). Und der Regen? Wird stärker. Natürlich.', ks.up]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyC') F.readyPanel(c, 'Pasta Arrabbiata', [
      [s.him.name, COL.him, kh.act + ' = Gabel essen. Jede Gabel schickt eine Hitzewelle hoch – ' + kh.down + ' schlucken, wenn sie in der blauen Zone ist, löscht sie! Peperoncino brennt doppelt.', kh.act + '  ' + kh.down + '  ' + kh.up],
      [s.her.name, COL.her, 'Genauso. Tasse leer oder der andere japst? ' + ks.up + ' schiebt zwei Schluck Cappuccino rüber – das rettet sofort ♥', ks.act + '  ' + ks.down + '  ' + ks.up]
    ], S.ready, names, cols, keys);
    F.fade(c, Math.max(S.fade, S.fadeTo || 0));
    const cine = ['title', 'narr', 'ask', 'answer', 'hands', 'adventure', 'arrive', 'talk', 'fall'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'fall') {
      F.caption(c, 'Bei Pasta Arrabbiata und Cappuccino, während draußen der Regen gegen die Scheibe prasselte …', Math.min(1, S.pt * 1.2) * Math.min(1, (4 - S.pt) * 2));
      if (S.pt > 4) F.caption(c, '… hab ich mich nochmal in sie verliebt.', Math.min(1, (S.pt - 4) * 1.2), S.pt > 5 ? 'Weiter mit Leertaste / Enter' : '');
    }
    if (S.phase === 'title') F.titleCard(c, 4, 'Solitude im Regen', 'Hand in Hand. Und mitten durch den Schlamm.', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function drawAnswer(c, ks) {
    const x = 360, y = 760, w = 1200;
    c.save();
    c.fillStyle = 'rgba(24,8,18,0.9)'; F.roundRect(c, x, y, w, 296, 28); c.fill();
    c.strokeStyle = Z.rgba(COL.her, 0.7); c.lineWidth = 2; c.stroke();
    c.font = '800 24px "Segoe UI", sans-serif'; c.fillStyle = COL.her; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(sv().her.name + ' antwortet   (' + ks.up + ' ' + ks.down + ' wählen · ' + ks.act + ' bestätigen)', x + 40, y + 38);
    HER_ANSWERS.forEach((o, i) => {
      const oy = y + 70 + i * 72, on = i === S.choice.sel;
      c.fillStyle = on ? Z.rgba(COL.her, 0.25) : 'rgba(255,255,255,0.05)'; F.roundRect(c, x + 30, oy, w - 60, 62, 16); c.fill();
      if (on) { c.strokeStyle = COL.her; c.lineWidth = 3; c.stroke(); c.fillStyle = COL.her; C.heart(c, x + 54, oy + 34, 12); c.fill(); }
      c.font = (on ? '700 ' : '500 ') + '26px "Segoe UI", sans-serif'; c.fillStyle = on ? '#fff' : '#d9c8d2';
      c.fillText('„' + o + '“', x + 80, oy + 31);
    });
    c.restore();
  }
  function drawWalkUI(c, kh, ks) {
    const W = S.walk;
    c.save();
    panel(c, 40, 30, 420, 76);
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(W.kind === 'A' ? 'SCHLOSSPARK SOLITUDE' : 'DER „ANDERE WEG“ ZURÜCK', 64, 56);
    const prog = Z.clamp(((W.p[0].x + W.p[1].x) / 2) / W.L, 0, 1);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 64, 76, 370, 12, 6); c.fill();
    c.fillStyle = '#9ac8ff'; F.roundRect(c, 64, 76, Math.max(12, 370 * prog), 12, 6); c.fill();
    // Händchen-Anzeige
    panel(c, 760, 30, 400, 76);
    c.textAlign = 'center'; c.font = '800 26px "Segoe UI", sans-serif';
    c.fillStyle = W.hold ? '#ff9ac0' : '#9a8a98';
    c.fillText(W.hold ? '♥ Hand in Hand' : '♡ Hände loslassen …', 960, 60);
    const err = Math.abs(W.p[1].x - W.p[0].x - GAP) / 170;
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 800, 82, 320, 10, 5); c.fill();
    c.fillStyle = err > 0.7 ? '#ff6b6b' : err > 0.4 ? '#ffd27a' : '#7fe0a0'; F.roundRect(c, 800, 82, Math.max(10, 320 * Z.clamp(1 - err, 0, 1)), 10, 5); c.fill();
    if (!W.hold) { c.font = '700 20px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText('Nebeneinander gehen, dann beide ' + kh.act + ' + ' + ks.act, 960, 135); }
    panel(c, 1380, 30, 500, 76);
    c.font = '700 22px "Segoe UI", sans-serif'; c.fillStyle = '#fff';
    c.fillText('Pfützen ' + S.stats.splashes + '  ·  Sync-Sprünge ' + S.stats.sync + (W.kind === 'B' ? '  ·  Feststecker ' + S.stats.stuck : ''), 1630, 68);
    c.restore();
    // Schritt-Hinweise
    W.p.forEach((p, r) => {
      const ch = r ? S.her : S.him, kl = r ? ks : kh, col = r ? COL.her : COL.him;
      const [hx, hy] = C.headWorld(ch);
      c.save(); c.textAlign = 'center'; c.font = '800 22px "Segoe UI", sans-serif';
      if (p.stuck > 0) {
        c.fillStyle = '#e0b880'; c.fillText(kl.left + ' ' + kl.right + ' ' + kl.left + ' ' + kl.right + ' …', hx, hy - 120);
        c.fillStyle = 'rgba(255,255,255,0.2)'; F.roundRect(c, hx - 60, hy - 100, 120, 10, 5); c.fill();
        c.fillStyle = col; F.roundRect(c, hx - 60, hy - 100, 120 * Math.min(1, p.stuckN / 7), 10, 5); c.fill();
      } else if (p.v < 20 && S.pt < 6) {
        const want = p.last === kl.left ? kl.right : p.last === kl.right ? kl.left : null;
        const label = p.last === 'left' ? kl.right : p.last === 'right' ? kl.left : kl.left + ' / ' + kl.right;
        c.globalAlpha = 0.6 + 0.4 * Math.sin(S.t * 6); c.fillStyle = col; c.fillText(label, hx, hy - 110);
        void want;
      }
      c.restore();
    });
  }
  function flame(c, x, y, s, chili) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = chili ? '#e0241a' : '#ff8a3a';
    c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(14, -10, 16, 4, 12, 12); c.quadraticCurveTo(0, 22, -12, 12); c.bezierCurveTo(-16, 4, -10, -8, 0, -26); c.fill();
    c.fillStyle = chili ? '#ff9a5a' : '#ffd27a';
    c.beginPath(); c.moveTo(0, -8); c.bezierCurveTo(7, 0, 8, 6, 5, 11); c.quadraticCurveTo(0, 15, -5, 11); c.bezierCurveTo(-8, 6, -6, 0, 0, -8); c.fill();
    c.restore();
  }
  function forkIcon(c, x, y, chili) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#e9b860'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-10 + i * 7, 2, 4, 12, 0.2, 0, 6.283); c.fill(); }
    c.fillStyle = '#c8301e'; c.beginPath(); c.ellipse(0, -4, 14, 6, 0, 0, 6.283); c.fill();
    if (chili) { c.fillStyle = '#e0241a'; c.beginPath(); c.moveTo(-14, -14); c.quadraticCurveTo(6, -22, 16, -8); c.quadraticCurveTo(4, -12, -14, -10); c.fill(); c.fillStyle = '#3f8a2a'; c.fillRect(-18, -16, 6, 4); }
    c.restore();
  }
  function drawSpiceUI(c, kh, ks) {
    const sp = S.spice;
    c.save();
    panel(c, 760, 26, 400, 70);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText('PASTA ARRABBIATA · ' + Math.max(0, Math.ceil(sp.left)) + ' s', 960, 48);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 790, 66, 340, 12, 6); c.fill();
    c.fillStyle = '#ff7a4a'; F.roundRect(c, 790, 66, Math.max(12, 340 * Math.max(0, sp.left) / 40), 12, 6); c.fill();
    [[0, 220, COL.him, kh, sv().him.name], [1, 1700, COL.her, ks, sv().her.name]].forEach(([r, x, col, kl, name]) => {
      c.fillStyle = 'rgba(18,6,12,0.88)'; F.roundRect(c, x - 170, 110, 340, 560, 22); c.fill();
      c.strokeStyle = Z.rgba(col, 0.5); c.lineWidth = 2; c.stroke();
      c.font = '800 22px "Segoe UI", sans-serif'; c.fillStyle = col; c.fillText(name.toUpperCase(), x, 140);
      // Wellen-Bahn
      const lx = x - 75, z0 = waveY(ZONE0), z1 = waveY(ZONE1), p0 = waveY(PERF0), p1 = waveY(PERF1);
      c.fillStyle = 'rgba(255,140,80,0.12)'; F.roundRect(c, lx - 30, waveY(1) - 14, 60, waveY(0) - waveY(1) + 34, 30); c.fill();
      c.fillStyle = 'rgba(140,210,255,0.22)'; c.fillRect(lx - 30, z1, 60, z0 - z1);
      c.fillStyle = 'rgba(140,210,255,0.45)'; c.fillRect(lx - 30, p1, 60, p0 - p1);
      c.strokeStyle = 'rgba(200,235,255,0.9)'; c.lineWidth = 2; c.strokeRect(lx - 30, z1, 60, z0 - z1);
      c.font = '800 14px "Segoe UI", sans-serif'; c.fillStyle = '#cfe8ff'; c.fillText('SCHLUCK!', lx, z1 - 14);
      for (const w of sp.waves[r]) { const inZ = w.p >= ZONE0 && w.p <= ZONE1; flame(c, lx, waveY(w.p), (w.chili ? 1.45 : 1.1) * (inZ ? 1 + 0.12 * Math.sin(S.t * 30) : 1), w.chili); }
      // Thermometer
      const tx = x + 60, ty0 = 185, th = 270;
      c.fillStyle = 'rgba(255,255,255,0.12)'; F.roundRect(c, tx - 18, ty0, 36, th, 18); c.fill();
      const v = Z.clamp(sp.v[r], 0, 1);
      const gr = c.createLinearGradient(0, ty0 + th, 0, ty0); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(0.6, '#ff7a3a'); gr.addColorStop(1, '#e0241a');
      c.fillStyle = gr; F.roundRect(c, tx - 14, ty0 + th - th * v, 28, Math.max(10, th * v), 14); c.fill();
      if (sp.hot[r] > 0) { c.globalAlpha = sp.hot[r]; c.strokeStyle = '#fff'; c.lineWidth = 4; F.roundRect(c, tx - 20, ty0 - 2, 40, th + 4, 20); c.stroke(); c.globalAlpha = 1; }
      c.beginPath(); c.arc(tx, ty0 + th + 18, 28, 0, 6.283); c.fillStyle = v > 0.7 ? '#e0241a' : '#ff9a4a'; c.fill();
      c.font = '26px "Segoe UI Emoji", sans-serif'; c.fillText(sp.over[r] > 0 ? '🥵' : v > 0.7 ? '🌶️' : '😋', tx, ty0 + th + 18);
      // nächste Gabel + Tasse
      c.font = '700 15px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText('NÄCHSTE GABEL', x - 75, 540);
      forkIcon(c, x - 75, 574, sp.next[r] === 'chili');
      if (sp.next[r] === 'chili') { c.font = '800 14px "Segoe UI", sans-serif'; c.fillStyle = '#ff7a5a'; c.fillText('PEPERONCINO!', x - 75, 604); }
      c.fillStyle = '#ffe9c6'; c.font = '700 15px "Segoe UI", sans-serif'; c.fillText('CAPPUCCINO', x + 70, 540);
      for (let i = 0; i < CUP; i++) { c.fillStyle = i < sp.cups[r] ? '#c89a6a' : 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(x + 22 + i * 16, 572, 6.5, 0, 6.283); c.fill(); }
      c.font = '700 17px "Segoe UI", sans-serif'; c.fillStyle = '#fff';
      c.fillText(S.stats.bites[r] + ' / ' + sp.need + ' Gabeln', x + 70, 604);
      c.font = '600 16px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,255,255,0.85)';
      c.fillText(kl.act + ' essen · ' + kl.down + ' schlucken · ' + kl.up + ' teilen', x, 646);
    });
    c.restore();
  }

  // ---------------------------------------------------------------------------
  Ch.bloom = () => !S ? 0.4 : S.scene === 'cafe' ? 0.45 : 0.3;
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.state = () => S;
  Ch.debugState = () => S; // nur für automatisierte Tests
  Ch.results = function () {
    const st = S.stats;
    const hold = st.walkT ? st.holdT / st.walkT : 0;
    const score = (hold + Math.max(0, 1 - st.splashes / 8) + Math.max(0, 1 - (st.over[0] + st.over[1]) / 4)) / 3;
    return {
      stars: score > 0.8 ? 3 : score > 0.55 ? 2 : 1,
      kicker: 'Kapitel 4 · Solitude im Regen',
      caption: 'Das erste Mal Händchen halten, ein „anderer Weg“ durch Regen und Schlamm – und im Café hab ich mich nochmal in sie verliebt.',
      stats: [['Hand in Hand', Math.round(hold * 100) + ' %'], ['Pfützen erwischt', String(st.splashes)], ['Im Schlamm stecken geblieben', st.stuck + (st.pulls ? ' (' + st.pulls + '× gezogen)' : '')], ['Hitzewellen gelöscht', String(st.ext || 0) + (st.shared ? ' · ' + st.shared + '× Cappuccino geteilt' : '')]]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () { if (!S || !S.paused) return; S.paused = false; A.shift(now() - S.pauseAt); A.resume(); };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
