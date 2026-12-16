/* WIR ZWEI – Kapitel 2: Die Uhlandshöhe.
 * A) Kaffee & Kuchen bei ihr: Sie balanciert das Tablett, er schneidet den Blechkuchen – und dann das Wasserglas …
 * B) Hose trocknen   C) Aufstieg mit Lenny, Maria, Josia & Joel (Koop-Lauf)   D) Oben: Herzschlag-Sync, die Frage, ihr Ja. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch2 = 7;
  const H = Z.hill, C = Z.chars, F = Z.fx, A = Z.audio, M = Z.music;
  const COL = { him: '#6fb6ff', her: '#ff7aa8', Lenny: '#ff9a5a', Maria: '#5fd39a', Josia: '#ffd05a', Joel: '#9ab8ff' };
  const Ch = Z.ch2 = {};
  (Z.chapters = Z.chapters || {})[2] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : r === 'her' ? sv().her.name : r;
  const held = r => Z.input.held[r] || {};

  const FRIENDS = [
    { name: 'Lenny', role: 'him', look: { skin: 0, hair: 5, style: 'kurz', eyes: 1, topHex: '#c0392b', pants: '#3a3a44' } },
    { name: 'Maria', role: 'her', look: { skin: 1, hair: 0, style: 'lang', casual: 'lang', eyes: 0, topHex: '#2e8b57', pants: '#2d3550' } },
    { name: 'Josia', role: 'him', look: { skin: 2, hair: 1, style: 'locken', eyes: 0, topHex: '#d9962c', pants: '#4a4036' } },
    { name: 'Joel', role: 'him', look: { skin: 1, hair: 3, style: 'wuschel', eyes: 2, topHex: '#4a6fa5', pants: '#2b2b33' } }
  ];

  // ---------------------------------------------------------------------------
  Ch.start = function () {
    const him = C.create('him', sv().him, 'casual'), her = C.create('her', sv().her, 'casual');
    const fr = FRIENDS.map(f => Object.assign(C.create(f.role, f.look, 'casual'), { name: f.name }));
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'room', him, her, fr, byName: { Lenny: fr[0], Maria: fr[1], Josia: fr[2], Joel: fr[3] },
      ready: [false, false], readyT: 0, letter: 1, fade: 1, fadeT: 0, dlg: null, banner: null, bannerT: 0, shake: 0,
      stats: { water: 1, cut: [], bumped: false, dry: 0, stumbles: 0, items: 0, courage: 0, ask: -1, answer: -1 },
      chatter: [], done: false, doneT: 0, paused: false
    };
    F.clear(); F.clearFloats(); A.stop();
    setupRoom();
    playMusic(M.acoustic('home'));
    return S;
  };
  function playMusic(song) { A.play(song, performance.now() / 1000 + 0.15, { loop: true }); }
  function go(p) { S.phase = p; S.pt = 0; S.ready = [false, false]; S.readyT = 0; }
  function banner(text, dur) { S.banner = text; S.bannerT = dur || 2.4; S.bannerMax = S.bannerT; }
  function readyCheck(events, dt, cb) {
    for (const e of events) if (e.act === 'act' && !S.ready[e.role]) { S.ready[e.role] = true; A.sfx.blip(e.role * 4); }
    if (S.ready[0] && S.ready[1]) { S.readyT += dt; if (S.readyT > 0.35) { S.ready = [false, false]; cb(); } }
  }
  function sayLater(who, text, dur, delay) { S.chatter.push({ who, text, t: -(delay || 0), dur: dur || 3.2 }); }

  // ---------------------------------------------------------------------------
  // A) Wohnung
  // ---------------------------------------------------------------------------
  function setupRoom() {
    const { him, her, byName } = S;
    S.scene = 'room';
    S.bg = H.buildRoom();
    S.cake = { cuts: [], target: 1 / 6, k: 0, dir: 1, speed: 0.55, done: false, flash: 0 };
    S.tray = { theta: 0, omega: 0, level: 1, walk: 0, arrived: false, noiseP: Math.random() * 10, stepT: 0 };
    Object.assign(him, { x: 1480, y: 930, s: 0.95, turn: -0.1, inFront: false, wet: 0 }); C.setPose(him, 'idle'); C.snap(him);
    Object.assign(her, { x: 300, y: 960, s: 1.0, turn: 0.4 }); C.setPose(her, 'tray'); C.snap(her);
    Object.assign(byName.Lenny, { x: 1300, y: 930, s: 0.95, turn: 0.2, seated: true });
    Object.assign(byName.Maria, { x: 1660, y: 930, s: 0.95, turn: -0.25, seated: true });
    Object.assign(byName.Josia, { x: 930, y: 905, s: 0.9, turn: 0.3 });
    Object.assign(byName.Joel, { x: 2100, y: 1005, s: 1.02, turn: -0.4, walking: false });
    for (const f of S.fr) { C.setPose(f, 'idle'); C.snap(f); }
    C.setPose(byName.Josia, 'shy');
  }
  const NARR_A = () => [
    'Ein paar Tage nach dem Ball.',
    'Kaffee und Kuchen bei ' + nm('her') + ' – mit Lenny, Maria, Josia und Joel.',
    'Danach wollen alle zusammen hoch auf die Uhlandshöhe.'
  ];

  function walkPose(ch, ph, moving, extra) {
    const k = moving ? 1 : 0, s1 = Math.sin(ph) * 0.42 * k;
    C.setPose(ch, Object.assign({
      lL1: s1, lL2: s1 * 0.45 - (Math.cos(ph) > 0 ? 0.22 * k : 0), lR1: -s1, lR2: -s1 * 0.45 - (Math.cos(ph) < 0 ? 0.22 * k : 0),
      aL1: -0.14 - s1 * 0.55, aL2: -0.1 - s1 * 0.7, aR1: 0.14 + s1 * 0.55, aR2: 0.1 + s1 * 0.7, bob: -Math.abs(Math.cos(ph)) * 0.012 * k
    }, extra || {}));
  }

  function updateTray(dt, events) {
    const { her, him, tray, cake, byName } = S;
    const h = held(1);
    // Sie: ↑ halten = gehen, ←/→ = ausbalancieren
    const moving = !tray.arrived && !!h.up && !S.joelHold;
    const u = (h.right ? 1 : 0) - (h.left ? 1 : 0);
    if (moving) { her.x = Math.min(1120, her.x + 230 * dt); tray.walk += dt * 9; tray.stepT -= dt; if (tray.stepT <= 0) { tray.stepT = 0.38; A.sfx.step(); tray.omega += (Math.random() - 0.5) * 0.9; } }
    tray.noiseP += dt * (moving ? 2.3 : 0.7);
    const noise = (Math.sin(tray.noiseP * 1.7) + Math.sin(tray.noiseP * 2.9 + 1)) * (moving ? 1.6 : 0.25);
    const dk = [0.65, 1, 1.25][sv().difficulty] || 1;
    const acc = 4.5 * tray.theta + noise * dk + u * 5 - 2.6 * tray.omega;
    tray.omega += acc * dt;
    tray.theta = Z.clamp(tray.theta + tray.omega * dt, -0.6, 0.6);
    if (Math.abs(tray.theta) >= 0.6) tray.omega *= -0.3;
    const [hx, hy] = trayPos();
    if (Math.abs(tray.theta) > 0.27 && tray.level > 0.05) {
      tray.level = Math.max(0.05, tray.level - dt * 0.35 * (Math.abs(tray.theta) - 0.2) * 4);
      if (Math.random() < dt * 30) F.emit({ x: hx + Math.sign(tray.theta) * 40, y: hy - 70, vx: Math.sign(tray.theta) * (60 + Math.random() * 80), vy: -40, g: 900, k: 6, s: 5, c: '#7fc4ff', life: 0.8, drag: 0.2 });
      if (!S._wobT || S._wobT < 0) { S._wobT = 1.2; F.float(her.x, her.y - 380, 'Wackel!', '#7fc4ff', 34, 0.7); A.sfx.glug(); }
    }
    S._wobT = (S._wobT || 0) - dt;
    walkPose(her, tray.walk, moving, { aL1: -0.35, aL2: -0.5, aR1: 0.35, aR2: 0.5 });
    her.expr = Math.abs(tray.theta) > 0.27 ? 'worried' : 'focus';
    // Joel läuft quer durchs Bild
    const J = byName.Joel;
    if (!S.joel && her.x > 520) { S.joel = { t: 0, bumped: false }; J.walking = true; J.x = 1950; banner('Achtung, Joel läuft durch! Kurz stehen bleiben …', 2.4); }
    if (S.joel && J.walking) {
      S.joel.t += dt;
      J.x -= 300 * dt; J.walkPh = (J.walkPh || 0) + dt * 9; walkPose(J, J.walkPh, true); J.turn = -0.45;
      if (!S.joel.bumped && Math.abs(J.x - her.x) < 70 && moving) {
        S.joel.bumped = true; S.stats.bumped = true; tray.omega += 2.6 * (Math.random() < 0.5 ? -1 : 1); A.sfx.stumble(); S.shake = 0.3;
        C.express(her, 'surprised', 0.8); sayLater('Joel', 'Ups – sorry!', 1.6);
      }
      if (J.x < 150) { J.walking = false; J.x = 150; J.turn = 0.4; C.setPose(J, 'idle'); }
    }
    // Er: Kuchen schneiden
    if (!cake.done) {
      cake.k += cake.dir * cake.speed * dt;
      if (cake.k > 1) { cake.k = 1; cake.dir = -1; } if (cake.k < 0) { cake.k = 0; cake.dir = 1; }
      for (const e of events) if (e.role === 0 && e.act === 'act') {
        const err = Math.abs(cake.k - cake.target);
        S.stats.cut.push(err);
        cake.cuts.push(cake.k); A.sfx.knife(); cake.flash = 1;
        const tx = 1560, ty = 220;
        F.float(tx, ty + 120, err < 0.015 ? 'Perfekt!' : err < 0.045 ? 'Gut' : 'Schief …', err < 0.015 ? '#ffe28a' : err < 0.045 ? '#cfe8ff' : '#ffb0b0', 36, 0.7);
        cake.target += 1 / 6; cake.speed *= 1.12;
        if (cake.cuts.length >= 5) { cake.done = true; C.express(him, 'happy', 1.5); }
        break;
      }
      him.expr = cake.done ? him.expr : 'focus';
    }
    cake.flash = Math.max(0, cake.flash - dt * 3);
    if (her.x >= 1120 && !tray.arrived) { tray.arrived = true; tray.omega *= 0.2; }
    if (tray.arrived) { tray.theta *= Math.exp(-4 * dt); tray.omega *= Math.exp(-4 * dt); her.expr = 'smile'; }
    if (tray.arrived && cake.done && S.pt > 1) startSpill();
  }
  function trayPos() {
    const her = S.her;
    const l = C.handWorld(her, -1), r = C.handWorld(her, 1);
    return [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2];
  }

  function startSpill() {
    S.stats.water = S.tray.level;
    go('spill');
    S.spill = { step: 0, t: 0 };
    S.tray.gone = false;
  }
  const SPILL = () => [
    { who: 'him', text: 'Das … war kalt.', expr: 'shock' },
    { who: 'her', text: 'Oh nein! Sorry!! Das war … so nicht geplant.', expr: 'laugh' },
    { who: 'Lenny', text: 'Legendär. Das erzähl ich irgendwann auf eurer Hochzeit.', expr: 'laugh' },
    { who: 'Joel', text: 'Sieht aus, als hättest du dich vor Aufregung ein–', expr: 'grin' },
    { who: 'Joel', text: '… okay. Da muss ich zurückrudern.', expr: 'shy' },
    { who: 'Maria', text: 'Hier, Küchenrolle! Schnell!', expr: 'happy' },
    { who: 'her', text: 'Komm, ich helf dir. Sonst denken auf dem Berg noch alle …', expr: 'shy' }
  ];
  function updateSpill(dt, confirm) {
    const sp = S.spill, { him, her } = S;
    sp.t += dt;
    S.letter = Math.min(1, S.letter + dt * 1.5);
    if (sp.step === 0) { // Sie reicht das Glas
      C.setPose(her, 'point'); her.turn = 0.45;
      if (sp.t > 0.6) { sp.step = 1; sp.t = 0; const [x, y] = trayPos(); sp.gx = x + 30; sp.gy = y - 60; S.tray.gone = true; A.sfx.whoosh(); C.express(her, 'surprised', 99); }
    } else if (sp.step === 1) { // Glas kippt in hohem Bogen
      const k = Math.min(1, sp.t / 0.55);
      sp.x = Z.lerp(sp.gx, him.x, k); sp.y = Z.lerp(sp.gy, 760, k) - Math.sin(k * Math.PI) * 180; sp.rot = k * 9;
      if (Math.random() < 0.6) F.emit({ x: sp.x, y: sp.y, vx: (Math.random() - 0.5) * 80, vy: 40, g: 900, k: 6, s: 5, c: '#7fc4ff', life: 0.6, drag: 0.3 });
      if (k >= 1) {
        sp.step = 2; sp.t = 0; A.sfx.splash(); S.shake = 0.6;
        F.burst(him.x, 750, 40, { k: 6, s: 7, c: '#8fd0ff', sp: 520, up: 260, g: 1300, life: 0.9, drag: 0.4 });
        him.wet = 1; C.express(him, 'shock', 99); C.setPose(him, 'shock');
        for (const f of S.fr) { C.express(f, 'laugh', 99); C.setPose(f, 'laugh'); }
        A.sfx.laugh(5);
        F.float(1300, 520, 'HAHAHA', '#ffe28a', 52, 1.4); F.float(1700, 560, 'Neeein!', '#ffd0e0', 44, 1.3);
      }
    } else if (sp.step === 2) { // er springt auf und kommt nach vorne
      const k = Z.ease.inOut(Math.min(1, sp.t / 0.8));
      if (sp.t > 0.25) { him.inFront = true; him.x = Z.lerp(1480, 1030, k); him.y = Z.lerp(930, 985, k) - Math.sin(k * Math.PI) * 40; him.s = Z.lerp(0.95, 1.04, k); him.turn = 0.3; }
      if (sp.t > 1.4) { sp.step = 3; S.dlg = { lines: SPILL(), i: -1, chars: 0, t: 0 }; C.setPose(her, 'shy'); }
    } else {
      dialog(dt, confirm, () => { go('readyDry'); for (const f of S.fr) { C.express(f, 'smile'); C.setPose(f, f === S.byName.Josia ? 'shy' : 'idle'); } });
    }
  }

  // B) Hose trocknen
  // Koop-Timing statt Tastenhämmern: Er tupft im Takt des Rings, sie fächelt mit Gefühl.
  const DRY_PERIOD = 1.0, DRY_MAX = 14;
  function updateDry(dt, events) {
    const { him, her } = S;
    S.dryT = (S.dryT || 0) + dt;
    const D = S.dryG || (S.dryG = { ring: 0, fan: 0, last: null, hitT: 9, team: 0, perfects: 0, wild: 0 });
    const diff = sv().difficulty, win = [0.13, 0.09, 0.06][diff];
    D.ring += dt / DRY_PERIOD; if (D.ring > 1.3) D.ring = 0;
    D.hitT += dt;
    const fanOk = D.fan > 0.38 && D.fan < 1.0;
    const team = D.hitT < 1.1 && fanOk;
    const mult = team ? 1.7 : 1;
    D.teamCd = Math.max(0, (D.teamCd || 0) - dt);
    if (team && !D.teamOn && D.teamCd <= 0) { D.teamOn = true; D.teamCd = 3; A.sfx.sparkle(); F.float(960, 300, 'Teamwork! ×1,7', '#ffd36b', 46, 1.1); }
    if (!team && D.hitT > 1.1) D.teamOn = false;
    for (const e of events) {
      if (e.role === 0 && e.act === 'act') {
        const off = Math.abs(D.ring - 1);
        const [px, py] = pantsPos();
        if (off < win) { him.wet -= 0.085 * mult; D.perfects++; D.hitT = 0; F.float(px, py - 140, 'Perfekt!', '#ffe28a', 42, 0.6); A.sfx.pop(); C.bounce(him, 1); for (let i = 0; i < 6; i++) dryFx(him); F.burst(px, py, 8, { k: 3, s: 10, c: '#ffffff', sp: 220, life: 0.5, add: true }); }
        else if (off < win * 2.2) { him.wet -= 0.045 * mult; D.hitT = 0; F.float(px, py - 140, 'Gut', '#cfe8ff', 34, 0.5); A.sfx.blip(6); C.bounce(him, 0.6); dryFx(him); dryFx(him); }
        else { him.wet -= 0.004; F.float(px, py - 140, D.ring < 1 ? 'Zu früh' : 'Zu spät', '#9a8a98', 30, 0.5); A.sfx.miss(); }
        C.overlay(him, 'rub', 0.14);
        D.ring = 0;
      }
      if (e.role === 1 && (e.act === 'left' || e.act === 'right') && e.act !== D.last) {
        D.last = e.act; D.fan = Math.min(1.5, D.fan + 0.17);
        C.overlay(her, e.act === 'left' ? 'fan' : 'wave', 0.15); A.sfx.whoosh();
      }
    }
    D.fan = Math.max(0, D.fan - dt * 0.75);
    if (fanOk) { him.wet -= dt * 0.035 * mult; if (Math.random() < dt * 10) dryFx(him); }
    if (D.fan >= 1.0) { D.wild += dt; if (D.wild > 0.25 && !D.wildMsg) { D.wildMsg = true; const [hx, hy] = C.headWorld(her); F.float(hx, hy - 60, 'Zu wild! 🌪️', '#ff9ab8', 34, 0.8); } }
    else { D.wild = 0; D.wildMsg = false; }
    him.wet = Math.max(0, him.wet);
    him.expr = him.wet > 0.5 ? 'worried' : him.wet > 0.15 ? 'smile' : 'happy';
    her.expr = D.fan >= 1.0 ? 'surprised' : fanOk ? 'happy' : 'smile';
    if (him.wet <= 0.03 || S.dryT > DRY_MAX) {
      S.stats.dry = 1 - him.wet;
      if (him.wet <= 0.03) { A.sfx.heart(); F.burst(960, 600, 30, { k: 1, s: 14, c: '#ff7aa8', sp: 300, up: 80, g: 200, life: 1.4 }); }
      banner(him.wet <= 0.03 ? 'Trocken! Teamwork ♥' : him.wet <= 0.2 ? 'Fast trocken!' : 'Muss reichen …', 2);
      go('toHike');
    }
  }
  Ch.debugState = () => S; // nur für automatisierte Tests
  function pantsPos() { const u = 300 * S.him.s; return [S.him.x, S.him.y - 0.37 * u]; }
  function drawDryGame(c) {
    const D = S.dryG; if (!D) return;
    const [px, py] = pantsPos(), win = [0.13, 0.09, 0.06][sv().difficulty];
    c.save();
    // Zielkreis (pulsiert leicht) + schrumpfender Ring
    const pulse = 1 + Math.sin(S.t * 8) * 0.03;
    c.lineWidth = 5; c.strokeStyle = 'rgba(255,226,138,0.9)'; c.setLineDash([10, 8]);
    c.beginPath(); c.arc(px, py, 52 * pulse, 0, 6.283); c.stroke(); c.setLineDash([]);
    if (D.ring <= 1.3) {
      const r = 52 + (1 - D.ring) * 190, near = Math.abs(D.ring - 1) < win;
      c.globalAlpha = D.ring > 1 ? Math.max(0, 1 - (D.ring - 1) / 0.3) : Math.min(1, D.ring * 4);
      c.lineWidth = near ? 9 : 6; c.strokeStyle = near ? '#ffffff' : COL.him;
      c.beginPath(); c.arc(px, py, Math.max(10, r), 0, 6.283); c.stroke();
      c.globalAlpha = 1;
    }
    // Fächer-Meter über ihr
    const [hx, hy] = C.headWorld(S.her), mw = 300, mh = 22, mx = Z.clamp(hx - mw / 2, 30, 1890 - mw), my = hy - 150;
    c.fillStyle = 'rgba(20,6,14,0.7)'; F.roundRect(c, mx - 10, my - 34, mw + 20, mh + 46, 16); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.12)'; F.roundRect(c, mx, my, mw, mh, 11); c.fill();
    const zx0 = mx + mw * 0.38 / 1.5, zx1 = mx + mw * 1.0 / 1.5;
    c.fillStyle = 'rgba(120,230,160,0.35)'; c.fillRect(zx0, my, zx1 - zx0, mh);
    c.fillStyle = 'rgba(255,90,110,0.3)'; c.fillRect(zx1, my, mx + mw - zx1, mh);
    const fx = mx + mw * Z.clamp(D.fan / 1.5, 0, 1);
    c.fillStyle = D.fan >= 1 ? '#ff6b8a' : D.fan > 0.38 ? '#7ff0a8' : COL.her;
    F.roundRect(c, mx, my, Math.max(mh, fx - mx), mh, 11); c.fill();
    c.font = '800 16px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
    c.fillText('FÄCHELN · im grünen Bereich halten', mx + mw / 2, my - 14);
    c.restore();
  }
  function dryFx(him) { F.emit({ x: him.x + (Math.random() - 0.5) * 60, y: him.y - 120, vx: (Math.random() - 0.5) * 40, vy: -120, k: 0, s: 8, s1: 18, c: Z.rgba('#ffffff', 0.5), life: 0.8, drag: 1 }); }

  // ---------------------------------------------------------------------------
  // C) Aufstieg
  // ---------------------------------------------------------------------------
  const HL = 7200;
  const gY = x => 900 - x * 0.085 + 34 * Math.sin(x / 520) + 10 * Math.sin(x / 170);
  Ch.groundY = gY;
  function setupHike() {
    const { him, her } = S;
    S.scene = 'hike';
    S.pan = H.buildPanorama(); S.mid = H.buildMid();
    const r = Z.rng(2024);
    const obs = [], items = [], trees = [], bushes = [];
    let x = 900;
    const kinds = ['root', 'rock', 'branch', 'puddle'];
    while (x < HL - 700) { const k = kinds[Math.floor(r() * 4)]; obs.push({ x, kind: k, hit: [false, false] }); x += 430 + r() * 260 - Math.min(160, x / 60); }
    for (let k = 0; k < 26; k++) { const ix = 600 + r() * (HL - 1200); if (obs.some(o => Math.abs(o.x - ix) < 120)) continue; items.push({ x: ix, h: r() < 0.5 ? 20 : 140, got: false, kind: r() < 0.5 ? 'flower' : 'heart' }); }
    for (let tx = -300; tx < HL + 600; tx += 220 + r() * 220) trees.push({ x: tx, s: 0.9 + r() * 0.5, seed: Math.floor(r() * 999), off: -18 - r() * 40 });
    for (let bx = -200; bx < HL + 600; bx += 320 + r() * 400) bushes.push({ x: bx, s: 0.8 + r() * 0.6, seed: Math.floor(r() * 99) });
    const tufts = []; for (let tx = -400; tx < HL + 800; tx += 23) tufts.push({ x: tx + r() * 12, h: 8 + r() * 16, c: r() < 0.5 ? '#5f8f3a' : '#76a646' });
    S.hike = { obs, items, trees, bushes, tufts, camX: 400, camY: gY(400) - 250, courage: 0.15, t: 0 };
    const P = (ch, wx) => Object.assign(ch, { wx, jy: 0, vy: 0, ph: Math.random() * 6, stun: 0, duck: false, s: 0.82, turn: 0.45 });
    P(him, 240); P(her, 330);
    S.fr.forEach((f, i) => P(f, 700 + i * 110));
    for (const ch of [him, her, ...S.fr]) { ch.wet = 0; C.express(ch, 'smile'); }
    S.him.wet = Math.max(0, 1 - S.stats.dry) * 0.6;
    S.lines = [
      [900, 'Lenny', 'Wer zuerst oben ist, muss nicht spülen!'],
      [1500, 'Maria', 'Ihr zwei seid heute aber auffällig still …'],
      [1550, 'her', 'Wir genießen nur die Aussicht.'],
      [2300, 'Joel', 'Ist deine Hose eigentlich schon trocken?'],
      [2350, 'him', 'Frag nicht.'],
      [3100, 'Josia', 'Wer schummelt, trägt Lennys Rucksack!'],
      [3900, 'Lenny', 'Da vorne wird\'s steil. Haltet durch!'],
      [4700, 'her', 'Schau mal, die Sonne geht schon unter.'],
      [5500, 'Maria', 'Gleich sind wir oben!'],
      [6200, 'Joel', 'Ich seh die Sternwarte!']
    ].map(([x, who, text]) => ({ x, who, text, shown: false }));
  }
  function hikeUpdate(dt, events) {
    const hk = S.hike, { him, her } = S;
    hk.t += dt;
    const chars = [him, her];
    for (const e of events) {
      const ch = chars[e.role];
      if (e.act === 'up' && ch.jy === 0 && ch.stun <= 0) { ch.vy = -980; A.sfx.jump(); }
    }
    let moved = 0;
    chars.forEach((ch, r) => {
      const h = held(r), other = chars[1 - r];
      ch.duck = !!h.down && ch.jy === 0;
      let dir = (h.right ? 1 : 0) - (h.left ? 1 : 0);
      if (ch.stun > 0) { ch.stun -= dt; dir = 0; }
      let sp = 300 * (ch.duck ? 0.45 : 1);
      if (dir > 0 && ch.wx - other.wx > 600) sp = 0;
      if (dir < 0 && other.wx - ch.wx > 600) sp = 0;
      const prev = ch.wx;
      ch.wx = Z.clamp(ch.wx + dir * sp * dt, 60, HL - 60);
      ch.moving = Math.abs(ch.wx - prev) > 0.01;
      if (ch.moving) { ch.ph += dt * 10; moved++; ch.stepT = (ch.stepT || 0) - dt; if (ch.stepT <= 0 && ch.jy === 0) { ch.stepT = 0.33; if (r === 0) A.sfx.step(); } }
      ch.turn = dir < 0 ? -0.45 : 0.45;
      if (ch.vy !== 0 || ch.jy > 0) { ch.vy += 2600 * dt; ch.jy -= ch.vy * dt; if (ch.jy <= 0) { ch.jy = 0; ch.vy = 0; } }
      // Hindernisse
      for (const o of hk.obs) {
        if (o.hit[r]) continue;
        const crossed = (prev < o.x && ch.wx >= o.x) || (prev > o.x && ch.wx <= o.x);
        if (!crossed) continue;
        let ok;
        if (o.kind === 'branch') ok = ch.duck;
        else ok = ch.jy > (o.kind === 'rock' ? 45 : 28);
        o.hit[r] = true;
        if (ok) { if (o.kind !== 'branch' && Math.random() < 0.3) F.float(screenX(ch.wx), screenY(ch.wx, 0) - 330, 'Hopp!', '#fff3d0', 30, 0.6); continue; }
        ch.stun = 0.7; S.stats.stumbles++; hk.courage = Math.max(0, hk.courage - 0.05);
        C.express(ch, 'ouch', 0.8); C.overlay(ch, 'stumble', 0.5); A.sfx.stumble();
        const txt = { root: 'Wurzel!', rock: 'Autsch!', branch: 'Bonk!', puddle: 'Platsch!' }[o.kind];
        F.float(screenX(ch.wx), screenY(ch.wx, 0) - 340, txt, '#ffb0c0', 38, 0.8);
        if (o.kind === 'puddle') { A.sfx.puddle(); S.pud = { x: o.x, t: 0.6 }; }
        ch.wx = prev;
      }
      // Sammeln
      for (const it of hk.items) {
        if (it.got) continue;
        const dy = Math.abs((ch.jy + 80) - (it.h + 30));
        if (Math.abs(ch.wx - it.x) < 50 && dy < 90) { it.got = true; S.stats.items++; hk.courage = Math.min(1, hk.courage + 0.04); A.sfx.pickup(); it.pop = 1; }
      }
      // Pose
      if (ch.jy > 0) C.setPose(ch, { lL1: 0.35, lL2: -0.25, lR1: -0.2, lR2: -0.45, aL1: -1.2, aL2: -1.6, aR1: 1.2, aR2: 1.6 });
      else if (ch.duck) C.setPose(ch, { bob: 0.13, head: 0.18, lean: 0.1 * Math.sign(ch.turn), lL1: -0.45, lL2: 0.35, lR1: 0.45, lR2: -0.35, aL1: -0.5, aL2: 0.3, aR1: 0.5, aR2: -0.3 });
      else walkPose(ch, ch.ph, ch.moving);
    });
    // Mut: nebeneinander laufen
    const gap = Math.abs(him.wx - her.wx);
    if (him.moving && her.moving && gap < 170) hk.courage = Math.min(1, hk.courage + dt * 0.045);
    else if (gap > 380) hk.courage = Math.max(0, hk.courage - dt * 0.03);
    // Freunde laufen voraus
    const mid = (him.wx + her.wx) / 2;
    S.fr.forEach((f, i) => {
      const target = Math.min(HL - 120 - i * 70, mid + 420 + i * 95);
      const prev = f.wx;
      if (f.wx < target - 5) f.wx = Math.min(target, f.wx + 270 * dt);
      f.moving = f.wx - prev > 0.01; if (f.moving) f.ph += dt * 9.5;
      walkPose(f, f.ph, f.moving); f.turn = 0.45;
    });
    for (const l of S.lines) if (!l.shown && mid > l.x) { l.shown = true; sayLater(l.who, l.text, 3.4); }
    // Kamera
    const k = 1 - Math.exp(-4 * dt);
    hk.camX += (Z.clamp(mid + 120, 960, HL - 700) - hk.camX) * k;
    hk.camY += (gY(hk.camX) - 260 - hk.camY) * k;
    if (S.pud) S.pud.t -= dt;
    for (const it of hk.items) if (it.pop) it.pop = Math.max(0, it.pop - dt * 3);
    if (him.wx > HL - 280 && her.wx > HL - 280 && S.phase === 'hike') { S.stats.courage = hk.courage; go('toSummit'); }
  }
  const screenX = wx => wx - S.hike.camX + 960;
  const screenY = (wx, jy) => gY(wx) - (jy || 0) - S.hike.camY + 540;

  // ---------------------------------------------------------------------------
  // D) Oben
  // ---------------------------------------------------------------------------
  function setupSummit() {
    const { him, her } = S;
    S.scene = 'summit';
    S.sumBack = H.buildSummitBack();
    Object.assign(him, { x: 870, y: 800, s: 1.15, turn: 0.25, jy: 0, wet: 0 }); C.setPose(him, 'sit'); C.snap(him);
    Object.assign(her, { x: 1060, y: 800, s: 1.15, turn: -0.25 }); C.setPose(her, 'sit'); C.snap(her);
    S.fr.forEach((f, i) => { Object.assign(f, { x: 520 + i * 70, y: 660, s: 0.5, turn: i % 2 ? -0.4 : 0.4 }); C.setPose(f, 'idle'); C.snap(f); });
    C.express(him, 'nervous', 99); C.express(her, 'smile');
    playMusic(M.summit());
  }
  const SUMMIT_INTRO = () => [
    { who: 'Lenny', text: 'Wir gehen mal zur Sternwarte rüber!' },
    { who: 'her', text: 'Wollen wir uns da vorne hinsetzen?', expr: 'smile' },
    { who: 'him', text: 'G-gerne.', expr: 'nervous' }
  ];
  function setupSync() {
    S.sync = { P: [0.48, 0.66], next: [performance.now() / 1000 + 0.6, performance.now() / 1000 + 0.9], hits: [0, 0], pulse: [0, 0], locked: false, t: 0 };
  }
  function updateSync(dt, events) {
    const sy = S.sync, now = performance.now() / 1000;
    sy.t += dt;
    for (let r = 0; r < 2; r++) {
      while (now >= sy.next[r]) { sy.last = sy.last || [0, 0]; sy.last[r] = sy.next[r]; sy.next[r] += sy.P[r]; sy.pulse[r] = 1; if (r === 0 || !sy.locked) A.sfx.thump(r === 0 ? 1 : 0.6); }
      sy.pulse[r] = Math.max(0, sy.pulse[r] - dt * 3);
    }
    const TGT = 0.9;
    for (const e of events) {
      if (e.act !== 'act') continue;
      const r = e.role, last = (sy.last && sy.last[r]) || -9, next = sy.next[r];
      const d = Math.min(Math.abs(e.t - last), Math.abs(next - e.t));
      if (d < 0.14) {
        sy.hits[r]++; sy.P[r] += (TGT - sy.P[r]) * 0.22;
        F.burst(r === 0 ? S.him.x : S.her.x, 420, 6, { k: 1, s: 10, c: r ? COL.her : COL.him, sp: 120, up: 60, life: 0.8 });
      } else { if (r === 0) sy.P[0] = Math.max(0.42, sy.P[0] - 0.02); F.float(r === 0 ? S.him.x : S.her.x, 380, 'Aus dem Takt', '#cfb8c8', 28, 0.6); }
    }
    if (!sy.locked && Math.abs(sy.P[0] - TGT) < 0.045 && Math.abs(sy.P[1] - TGT) < 0.045) {
      sy.locked = true; sy.P = [TGT, TGT]; sy.next[1] = sy.next[0];
      A.sfx.heart(); banner('Zwei Herzen – ein Takt.', 2.6);
      C.express(S.him, 'smile', 99);
      sy.lockT = 0;
    }
    S.him.expr = sy.locked ? 'smile' : (sy.P[0] < 0.6 ? 'nervous' : 'shy');
    if (sy.locked) { sy.lockT += dt; if (sy.lockT > 2.8) { go('ask'); S.choice = { role: 0, sel: 0, opts: ASK } ; } }
    else if (sy.t > 45) { sy.locked = true; sy.lockT = 0; sy.P = [TGT, TGT]; sy.next[1] = sy.next[0]; }
  }
  const ASK = [
    'Würdest du mal mit mir auf ein Date gehen?',
    'Ich hab da so eine Idee … Du, ich, ein Date?',
    'Rein hypothetisch … würdest du mich heir– Moment. Da muss ich zurückrudern. Ich meinte: ein Date?'
  ];
  const ANSWER = ['Ja.', 'Ja. Sehr gerne sogar.', 'Ja … aber diesmal trage ich kein Wasser.'];
  function updateChoice(events, onPick) {
    const ch = S.choice;
    for (const e of events) {
      if (e.role !== ch.role) continue;
      if (e.act === 'up') { ch.sel = (ch.sel + ch.opts.length - 1) % ch.opts.length; A.sfx.click(); }
      if (e.act === 'down') { ch.sel = (ch.sel + 1) % ch.opts.length; A.sfx.click(); }
      if (e.act === 'act' && S.pt > 0.4) { A.sfx.page(); onPick(ch.sel); return; }
    }
  }
  const REACT = () => [
    { who: 'him', text: 'Echt jetzt?', expr: 'surprised' },
    { who: 'her', text: 'Echt jetzt.', expr: 'love' },
    { who: 'Maria', text: 'Was grinst ihr zwei denn so?!', far: true },
    { who: 'Lenny', text: 'Haben wir was verpasst?', far: true },
    { who: 'Joel', text: 'Ich sag nix. Sonst muss ich wieder zurückrudern.', far: true }
  ];

  // ---------------------------------------------------------------------------
  // Dialog (gemeinsam für alle Teile)
  // ---------------------------------------------------------------------------
  function charOf(who) { return who === 'him' ? S.him : who === 'her' ? S.her : S.byName[who]; }
  function dialog(dt, confirm, onEnd) {
    const d = S.dlg;
    d.t += dt;
    if (d.i < 0 || (confirm && d.chars >= d.lines[d.i].text.length && d.t > 0.25)) {
      d.i++; d.chars = 0; d.t = 0;
      if (d.i >= d.lines.length) { S.dlg = null; onEnd(); return; }
      const l = d.lines[d.i], ch = charOf(l.who);
      if (ch && l.expr) C.express(ch, l.expr, 99);
      A.sfx.page();
    } else if (confirm && d.chars < d.lines[d.i].text.length && d.t > 0.12) d.chars = d.lines[d.i].text.length;
    const l = d.lines[d.i], before = Math.floor(d.chars);
    d.chars = Math.min(l.text.length, d.chars + dt * 42);
    if (Math.floor(d.chars) !== before && Math.floor(d.chars) % 3 === 0 && d.chars < l.text.length) { A.sfx.blip(l.who === 'him' ? 0 : 6); const ch = charOf(l.who); if (ch) ch.talk = 0.15; }
  }

  // ---------------------------------------------------------------------------
  // Hauptupdate
  // ---------------------------------------------------------------------------
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    for (const ch of [S.him, S.her, ...S.fr]) C.update(ch, dt);
    F.update(dt); F.updateFloats(dt);
    for (let i = S.chatter.length - 1; i >= 0; i--) { S.chatter[i].t += dt; if (S.chatter[i].t > S.chatter[i].dur) S.chatter.splice(i, 1); }
    S.fade = Math.max(0, S.fade - dt * 1.6);
    S.shake = Math.max(0, S.shake - dt * 1.8);
    switch (S.phase) {
      case 'title': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        if (S.narr.t > 4 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR_A().length) go('readyTray'); }
        break;
      }
      case 'readyTray': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { go('tray'); banner('Los!', 1.2); }); break;
      case 'tray': updateTray(dt, events); break;
      case 'spill': updateSpill(dt, confirm); break;
      case 'readyDry': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { go('dry'); S.dryT = 0; C.setPose(S.her, 'fan'); C.setPose(S.him, 'rub'); }); break;
      case 'dry': updateDry(dt, events); break;
      case 'toHike': S.fadeTo = Math.min(1, S.pt * 1.2); if (S.pt > 1.2) { setupHike(); S.fade = 1; S.fadeTo = 0; playMusic(M.acoustic('hike')); go('narrB'); } break;
      case 'narrB': if (S.pt > 3.4 || (S.pt > 0.8 && confirm)) go('readyHike'); hikeIdle(dt); break;
      case 'readyHike': hikeIdle(dt); readyCheck(events, dt, () => { go('hike'); banner('Auf zur Uhlandshöhe!', 2); }); break;
      case 'hike': hikeUpdate(dt, events); break;
      case 'toSummit': hikeIdle(dt); S.fadeTo = Math.min(1, S.pt * 1.2); if (S.pt > 1.2) { setupSummit(); S.fade = 1; S.fadeTo = 0; go('summitIntro'); S.dlg = { lines: SUMMIT_INTRO(), i: -1, chars: 0, t: 0 }; S.letter = 1; } break;
      case 'summitIntro':
        if (S.dlg) dialog(dt, confirm, () => { go('readySync'); });
        S.fr.forEach((f, i) => { if (S.dlg && S.dlg.i >= 1) f.x = Math.max(300 + i * 60, f.x - 40 * dt); });
        break;
      case 'readySync': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { setupSync(); go('sync'); banner('Beruhigt eure Herzen …', 2.2); }); break;
      case 'sync': updateSync(dt, events); break;
      case 'ask':
        S.letter = Math.min(1, S.letter + dt * 1.5);
        updateChoice(events, i => { S.stats.ask = i; go('asking'); S.dlg = { lines: [{ who: 'him', text: ASK[i], expr: i === 2 ? 'nervous' : 'shy' }], i: -1, chars: 0, t: 0 }; C.express(S.her, 'surprised', 99); });
        break;
      case 'asking': dialog(dt, confirm, () => { go('answer'); S.choice = { role: 1, sel: 0, opts: ANSWER }; if (S.stats.ask === 2) { C.express(S.her, 'laugh', 99); A.sfx.laugh(1); } }); break;
      case 'answer':
        updateChoice(events, i => {
          S.stats.answer = i; go('yes');
          S.dlg = { lines: [{ who: 'her', text: ANSWER[i], expr: 'love' }], i: -1, chars: 0, t: 0 };
        });
        break;
      case 'yes':
        dialog(dt, confirm, () => {
          C.express(S.him, 'love', 99); C.express(S.her, 'love', 99); A.sfx.heart(); A.sfx.sparkle();
          F.burst(965, 520, 50, { k: 1, s: 18, c: '#ff5d8f', sp: 380, up: 160, g: -30, life: 2.6, drag: 1.2 });
          go('react'); S.dlg = { lines: REACT(), i: -1, chars: 0, t: 0 };
        });
        break;
      case 'react': dialog(dt, confirm, () => { go('toView'); }); break;
      case 'toView': S.fadeTo = Math.min(1, S.pt * 1.4); if (S.pt > 1) { setupView(); S.fade = 1; S.fadeTo = 0; go('view'); } break;
      case 'view':
        S.her.target.lean = Z.lerp(S.her.target.lean, -0.22, dt);
        if (Math.random() < dt * 2.5) F.emit({ x: 900 + Math.random() * 180, y: 640, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 30, k: 1, s: 8 + Math.random() * 8, c: '#ff7aa8', life: 3, drag: 0.2, a: 0.85 });
        if (S.pt > 9 || (S.pt > 4 && confirm)) { if (!S.done) { S.done = true; A.stop(); } }
        break;
    }
    if (S.done) S.doneT += dt;
  };
  function hikeIdle(dt) {
    if (!S.hike) return;
    for (const ch of [S.him, S.her, ...S.fr]) { ch.moving = false; walkPose(ch, ch.ph || 0, false); }
  }
  function setupView() {
    S.scene = 'view';
    S.pan = H.buildPanorama();
    for (const ch of [S.him, S.her]) { ch.back = true; C.setPose(ch, 'sit'); C.snap(ch); }
    Object.assign(S.him, { x: 900, y: 905, s: 1.05 }); Object.assign(S.her, { x: 1030, y: 905, s: 1.05 });
    S.letter = 1;
  }

  // ---------------------------------------------------------------------------
  // Zeichnen
  // ---------------------------------------------------------------------------
  Ch.draw = function (c) {
    if (!S) return;
    c.save();
    if (S.shake > 0 && sv().shake !== false) c.translate((Math.random() - 0.5) * S.shake * 20, (Math.random() - 0.5) * S.shake * 20);
    if (S.scene === 'room') drawRoom(c);
    else if (S.scene === 'hike') drawHike(c);
    else if (S.scene === 'summit') drawSummit(c);
    else drawView(c);
    F.draw(c, 0, false);
    c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    c.restore();
  };
  function drawRoom(c) {
    if (S.bg) c.drawImage(S.bg, 0, 0);
    H.roomRays(c, S.t);
    F.drawMotes(c, S.t, 0.6);
    const { him, her, byName } = S;
    C.draw(c, byName.Josia, { time: S.t });
    for (const f of [byName.Lenny, byName.Maria]) C.draw(c, f, { time: S.t, noShadow: true });
    if (!him.inFront) C.draw(c, him, { time: S.t, noShadow: true });
    H.drawTable(c, S.cake, S.t);
    const list = [her, byName.Joel];
    if (him.inFront) list.push(him);
    list.sort((a, b) => a.y - b.y).forEach(ch => C.draw(c, ch, { time: S.t }));
    if (S.phase === 'tray' || S.phase === 'readyTray' || (S.phase === 'spill' && !S.tray.gone)) drawTray(c);
    if (S.spill && S.spill.step === 1) drawGlass(c, S.spill.x, S.spill.y, S.spill.rot, 0.6);
    if (S.phase === 'dry') { // Küchenrolle + Fächer
      const [hx, hy] = C.handWorld(him, 1); c.fillStyle = '#fbfaf5'; c.fillRect(hx - 18, hy - 10, 36, 26);
      const [fx, fy] = C.handWorld(her, 1); c.save(); c.translate(fx, fy); c.rotate(Math.sin(S.t * 18) * 0.4); c.fillStyle = '#ffd36b'; c.fillRect(-6, -60, 46, 60); c.fillStyle = '#e06a8a'; c.fillRect(-6, -60, 46, 10); c.restore();
      drawDryGame(c);
    }
  }
  function drawTray(c) {
    const [x, y] = trayPos(), tr = S.tray;
    c.save(); c.translate(x, y); c.rotate(tr.theta);
    c.fillStyle = '#7a5532'; F.roundRect(c, -95, -8, 190, 16, 6); c.fill();
    c.fillStyle = '#9a7048'; c.fillRect(-95, -10, 190, 5);
    for (const dx of [-60, -18]) { c.fillStyle = '#f4f0ea'; c.fillRect(dx - 14, -34, 28, 26); c.strokeStyle = '#f4f0ea'; c.lineWidth = 4; c.beginPath(); c.arc(dx + 18, -22, 6, -1.4, 1.4); c.stroke(); c.fillStyle = '#6a3a1e'; c.fillRect(dx - 12, -32, 24, 4); }
    c.restore();
    drawGlass(c, x + Math.cos(tr.theta) * 48 + Math.sin(tr.theta) * 40, y + Math.sin(tr.theta) * 48 - Math.cos(tr.theta) * 40, tr.theta, tr.level);
  }
  function drawGlass(c, x, y, rot, level) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const w = 30, h = 62;
    c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2 - 3, h / 2); c.lineTo(-w / 2 + 3, h / 2); c.closePath();
    c.fillStyle = 'rgba(220,240,255,0.25)'; c.fill();
    c.save(); c.clip();
    c.rotate(-rot);
    const wl = h / 2 - level * h * 0.85;
    c.fillStyle = 'rgba(110,180,240,0.75)'; c.fillRect(-60, wl, 120, 120);
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-60, wl, 120, 3);
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-w / 2 + 5, -h / 2 + 6, 4, h - 14);
    c.restore();
  }

  function drawHike(c) {
    const hk = S.hike, cx = hk.camX, cy = hk.camY;
    const prog = Z.clamp(cx / HL, 0, 1);
    const p = 0.2 + prog * 0.8;
    const sunY = 260 + prog * 380;
    H.drawSky(c, p, 1500, sunY, S.t);
    const drift = (gY(400) - 260 - cy) * 0.12;
    if (S.pan) {
      const pw = S.pan.w, x0 = -((cx * 0.08) % pw);
      for (let x = x0 - pw; x < 1920; x += pw) {
        c.drawImage(S.pan.day, x, 300 + drift);
        if (p > 0.75) { c.globalAlpha = Z.clamp((p - 0.75) / 0.25, 0, 1) * 0.8; c.drawImage(S.pan.night, x, 300 + drift); c.globalAlpha = 1; }
      }
    }
    if (S.mid) { const mw = S.mid.w, x0 = -((cx * 0.3) % mw); for (let x = x0 - mw; x < 1920; x += mw) c.drawImage(S.mid.cv, x, 380 + drift * 2); }
    // Abendlicht-Dunst
    const hz = c.createLinearGradient(0, 300, 0, 900); hz.addColorStop(0, Z.rgba('#ffb070', 0.08 + prog * 0.15)); hz.addColorStop(1, 'rgba(255,170,110,0)');
    c.fillStyle = hz; c.fillRect(0, 0, 1920, 1080);
    // Bäume hinter dem Weg
    for (const tr of hk.trees) { const sx = tr.x - cx + 960; if (sx < -300 || sx > 2200) continue; H.tree(c, sx, gY(tr.x) - cy + 540 + tr.off, tr.s * 0.95, tr.seed, prog > 0.5); }
    // Boden + Weg
    c.beginPath(); c.moveTo(-20, 1100);
    for (let sx = -20; sx <= 1940; sx += 16) c.lineTo(sx, gY(sx + cx - 960) - cy + 540);
    c.lineTo(1940, 1100); c.closePath();
    const gg = c.createLinearGradient(0, 600, 0, 1080); gg.addColorStop(0, '#6d9a3e'); gg.addColorStop(1, '#3c5e2c');
    c.fillStyle = gg; c.fill();
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = '#a77f4e'; c.lineWidth = 46; pathLine(c, cx, cy, 14); c.stroke();
    c.strokeStyle = '#c9a26b'; c.lineWidth = 32; pathLine(c, cx, cy, 10); c.stroke();
    for (const tf of hk.tufts) { const sx = tf.x - cx + 960; if (sx < -20 || sx > 1940) continue; const y = gY(tf.x) - cy + 540 - 10; c.strokeStyle = tf.c; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, y); c.lineTo(sx - 4, y - tf.h); c.moveTo(sx + 3, y); c.lineTo(sx + 6, y - tf.h * 0.8); c.stroke(); }
    // Hindernisse
    for (const o of hk.obs) {
      const sx = o.x - cx + 960; if (sx < -150 || sx > 2100) continue;
      const y = gY(o.x) - cy + 540;
      drawObstacle(c, o, sx, y);
    }
    // Sammelsachen
    for (const it of hk.items) {
      if (it.got && !it.pop) continue;
      const sx = it.x - cx + 960; if (sx < -50 || sx > 1970) continue;
      const y = gY(it.x) - cy + 540 - it.h - 30 + Math.sin(S.t * 3 + it.x) * 6;
      c.save(); c.globalAlpha = it.got ? it.pop : 1; c.translate(sx, y - (it.got ? (1 - it.pop) * 60 : 0)); const sc = it.got ? 1 + (1 - it.pop) : 1; c.scale(sc, sc);
      if (it.kind === 'heart') { c.fillStyle = '#ff5d8f'; C.heart(c, 0, 4, 16); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(-5, -3, 3, 0, 6.283); c.fill(); }
      else { c.strokeStyle = '#4f8a3c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 20); c.stroke(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; c.fillStyle = '#ffe36b'; c.beginPath(); c.arc(Math.cos(a) * 8, Math.sin(a) * 8, 6, 0, 6.283); c.fill(); } c.fillStyle = '#ff8a3c'; c.beginPath(); c.arc(0, 0, 5, 0, 6.283); c.fill(); }
      c.restore();
    }
    // Figuren
    const people = [S.him, S.her, ...S.fr].map(ch => ({ ch, sx: ch.wx - cx + 960 }));
    for (const { ch, sx } of people) { ch.x = sx; ch.y = gY(ch.wx) - ch.jy - cy + 540 - 4; }
    people.sort((a, b) => (a.ch === S.her ? 1 : 0) - (b.ch === S.her ? 1 : 0));
    for (const { ch } of people) if (ch.x > -200 && ch.x < 2120) C.draw(c, ch, { time: S.t, noShadow: ch.jy > 0 });
    // Vordergrund-Büsche (unscharf)
    for (const b of hk.bushes) {
      const sx = b.x - cx * 1.25 + 960; if (sx < -300 || sx > 2200) continue;
      const bs = Math.round(b.s * 20) / 20;
      const spr = F.blurSprite('bush' + bs, 400 * bs, 300 * bs, 5, cc => { cc.fillStyle = '#2b4426'; for (let k = 0; k < 4; k++) { cc.beginPath(); cc.arc((k - 1.5) * 60 * bs, -(k % 2) * 30, 80 * bs, 0, 6.283); cc.fill(); } });
      F.drawSprite(c, spr, sx, 1080 + 30 - 60 * bs);
    }
    // warmes Licht über alles
    c.save(); c.globalCompositeOperation = 'lighter';
    const lg = c.createRadialGradient(1500, sunY, 50, 1500, sunY, 1300); lg.addColorStop(0, Z.rgba('#ff9a50', 0.18 + prog * 0.12)); lg.addColorStop(1, 'rgba(255,120,60,0)');
    c.fillStyle = lg; c.fillRect(0, 0, 1920, 1080); c.restore();
    if (prog > 0.5) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = Z.mix('#ffffff', '#c8a0c0', (prog - 0.5) * 0.6); c.fillRect(0, 0, 1920, 1080); c.restore(); }
  }
  function pathLine(c, cx, cy, off) {
    c.beginPath();
    for (let sx = -40; sx <= 1960; sx += 16) { const y = gY(sx + cx - 960) - cy + 540 + off; sx === -40 ? c.moveTo(sx, y) : c.lineTo(sx, y); }
  }
  function drawObstacle(c, o, x, y) {
    c.save();
    if (o.kind === 'root') {
      c.strokeStyle = '#5a3a22'; c.lineWidth = 14; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - 60, y + 6); c.quadraticCurveTo(x - 10, y - 40, x + 50, y + 4); c.stroke();
      c.strokeStyle = 'rgba(255,190,120,0.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 40, y - 8); c.quadraticCurveTo(x - 8, y - 34, x + 26, y - 14); c.stroke();
    } else if (o.kind === 'rock') {
      const gr = c.createLinearGradient(x - 50, y - 70, x + 50, y); gr.addColorStop(0, '#b8b0a6'); gr.addColorStop(1, '#6a645c');
      c.fillStyle = gr; c.beginPath(); c.moveTo(x - 55, y + 8); c.lineTo(x - 42, y - 40); c.lineTo(x - 5, y - 62); c.lineTo(x + 38, y - 44); c.lineTo(x + 55, y + 8); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,200,140,0.35)'; c.beginPath(); c.moveTo(x - 5, y - 62); c.lineTo(x + 38, y - 44); c.lineTo(x + 20, y - 30); c.fill();
      c.fillStyle = '#6a8a3e'; c.beginPath(); c.ellipse(x - 30, y - 36, 16, 6, -0.4, 0, 6.283); c.fill();
    } else if (o.kind === 'branch') {
      const by = y - 250;
      c.fillStyle = '#4a3222'; c.fillRect(x + 70, by - 200, 26, 460);
      c.strokeStyle = '#4a3222'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 80, by - 10); c.quadraticCurveTo(x, by + 20, x - 120, by + 30); c.stroke();
      for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#4f7a35' : '#6a9a45'; c.beginPath(); c.ellipse(x - 110 + k * 30, by + 30 + (k % 2) * 10, 26, 14, 0.3, 0, 6.283); c.fill(); }
      c.fillStyle = 'rgba(255,240,200,0.9)'; c.font = '800 22px "Segoe UI", sans-serif'; c.textAlign = 'center';
      if (x > 200 && x < 1720) { c.globalAlpha = 0.7; c.fillText('ducken!', x - 40, by - 30); }
    } else {
      c.fillStyle = 'rgba(90,140,200,0.75)'; c.beginPath(); c.ellipse(x, y + 10, 70, 14, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,220,180,0.6)'; c.beginPath(); c.ellipse(x + 15, y + 7, 30, 4, 0, 0, 6.283); c.fill();
      if (S.pud && Math.abs(S.pud.x - o.x) < 2 && S.pud.t > 0) { c.strokeStyle = 'rgba(255,255,255,' + S.pud.t + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 10, 70 * (1.6 - S.pud.t), 14 * (1.6 - S.pud.t), 0, 0, 6.283); c.stroke(); }
    }
    c.restore();
  }

  function drawSummit(c) {
    const p = 0.95 + (S.phase === 'react' || S.phase === 'yes' ? 0.08 : 0);
    H.drawSky(c, p, 1480, 520, S.t);
    if (S.sumBack) c.drawImage(S.sumBack, 0, 0);
    for (const f of S.fr) C.draw(c, f, { time: S.t });
    H.wall(c, 800, -10, 1930, 1);
    C.draw(c, S.him, { time: S.t, noShadow: true });
    C.draw(c, S.her, { time: S.t, noShadow: true });
    c.save(); c.globalCompositeOperation = 'lighter';
    const lg = c.createRadialGradient(1480, 520, 40, 1480, 520, 1100); lg.addColorStop(0, 'rgba(255,150,80,0.35)'); lg.addColorStop(1, 'rgba(255,120,60,0)');
    c.fillStyle = lg; c.fillRect(0, 0, 1920, 1080); c.restore();
    F.drawMotes(c, S.t, 0.5, '#ffd9a0');
  }
  function drawView(c) {
    const k = Z.clamp(S.pt / 6, 0, 1);
    H.drawSky(c, 1.12 + k * 0.2, 1650, 700 + k * 60, S.t);
    if (S.pan) {
      const sc = 1920 / 2300;
      c.save(); c.translate(0, 330); c.scale(sc, sc);
      c.drawImage(S.pan.day, -1500, 0);
      c.globalAlpha = 0.5 + k * 0.5; c.drawImage(S.pan.night, -1500, 0);
      if (Math.sin(S.t * 3) > 0) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(3180 - 1500, 72, 7, 0, 6.283); c.fill(); }
      c.restore();
      c.fillStyle = Z.rgba('#1a1438', 0.25 + k * 0.25); c.fillRect(0, 0, 1920, 1080);
    }
    C.draw(c, S.him, { time: S.t, noShadow: true });
    C.draw(c, S.her, { time: S.t, noShadow: true });
    H.wall(c, 905, -10, 1930, 0.5);
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'tray') drawTrayUI(c);
    if (S.phase === 'dry') {
      bar(c, 'NASSE HOSE', 1 - S.him.wet, '#7fc4ff', '#ffffff');
      c.save(); c.textAlign = 'center'; c.font = '600 26px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(s.him.name + ': ' + kh.act + ', wenn der Ring den Kreis trifft   ·   ' + s.her.name + ': ' + ks.left + ' ' + ks.right + ' abwechselnd – im grünen Bereich   ·   noch ' + Math.max(0, Math.ceil(DRY_MAX - (S.dryT || 0))) + ' s', 960, 1040); c.restore();
    }
    if (S.phase === 'hike' || S.phase === 'readyHike' || S.phase === 'narrB') drawHikeUI(c, kh, ks);
    if (S.phase === 'sync') drawSyncUI(c, kh, ks);
    if ((S.phase === 'ask' || S.phase === 'answer') && S.choice) drawChoice(c);
    // Sprechblasen (Dialog + Nebenbei)
    for (const ch of S.chatter) {
      const who = charOf(ch.who); if (!who) continue;
      const [hx, hy] = C.headWorld(who);
      if (hx < 40 || hx > 1880) continue;
      const k = Math.min(1, ch.t * 5), a = ch.t > ch.dur - 0.3 ? (ch.dur - ch.t) / 0.3 : 1;
      F.bubble(c, hx, hy - 20, ch.text, { name: nm(ch.who), color: COL[ch.who] || '#888', k, size: 26, maxW: 420, alpha: a });
    }
    if (S.dlg && S.dlg.i >= 0) {
      const l = S.dlg.lines[S.dlg.i], who = charOf(l.who);
      let [hx, hy] = C.headWorld(who);
      if (l.far) { hx = Z.clamp(hx, 200, 1700); }
      F.bubble(c, hx, hy - 10, l.text, { name: nm(l.who), color: COL[l.who] || '#888', chars: Math.floor(S.dlg.chars), done: S.dlg.chars >= l.text.length, time: S.t, k: S.dlg.t * 5, size: l.far ? 28 : 34 });
    }
    F.drawFloats(c);
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, 190);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR_A()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (4 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'narrB') F.caption(c, 'Danach ging es los – den Weg hinauf zur Uhlandshöhe.', Math.min(1, S.pt * 2) * Math.min(1, (3.4 - S.pt) * 3));
    if (S.phase === 'readyTray') F.readyPanel(c, 'Kaffee & Kuchen', [
      [s.her.name, COL.her, 'trägt das Tablett zum Tisch: ' + ks.up + ' halten = gehen, ' + ks.left + ' / ' + ks.right + ' = ausbalancieren. Nichts verschütten!', ks.up + '  ' + ks.left + ' ' + ks.right],
      [s.him.name, COL.him, 'schneidet den Blechkuchen in 6 gleiche Stücke: ' + kh.act + ' drücken, wenn das Messer genau auf der Markierung ist.', kh.act]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyDry') F.readyPanel(c, 'Hose trocknen', [
      [s.him.name, COL.him, 'tupft mit Küchenrolle: ' + kh.act + ' genau dann, wenn der schrumpfende Ring den gelben Kreis trifft. Hämmern bringt nix!', kh.act],
      [s.her.name, COL.her, 'fächelt: ' + ks.left + ' / ' + ks.right + ' abwechselnd – im grünen Bereich bleiben. Zu wild, und die Serviette fliegt weg. Trefft ihr beide gleichzeitig: Teamwork-Bonus!', ks.left + ' ' + ks.right]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyHike') F.readyPanel(c, 'Der Aufstieg', [
      [s.him.name, COL.him, kh.right + ' laufen, ' + kh.up + ' springen (Wurzeln, Steine, Pfützen), ' + kh.down + ' ducken (Äste).', kh.left + kh.right + ' ' + kh.up + ' ' + kh.down],
      [s.her.name, COL.her, 'Gleiche Steuerung. Lauft nebeneinander – das gibt ' + s.him.name + ' Mut für später. ♥ einsammeln hilft auch!', ks.left + ks.right + ' ' + ks.up + ' ' + ks.down]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readySync') F.readyPanel(c, 'Oben angekommen', [
      [s.him.name, COL.him, 'Dein Herz rast. Drück ' + kh.act + ' genau im Takt deines Herzschlags – so wird er ruhiger.', kh.act],
      [s.her.name, COL.her, 'Drück ' + ks.act + ' im Takt deines Herzens. Wenn beide ruhig sind, schlagen sie im Gleichtakt …', ks.act]
    ], S.ready, names, cols, keys);
    const fadeK = Math.max(S.fade, S.fadeTo || 0);
    F.fade(c, fadeK);
    const cine = ['title', 'narr', 'spill', 'summitIntro', 'asking', 'yes', 'react', 'view'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'view') { const k = Z.clamp((S.pt - 1.5) / 1.5, 0, 1); F.caption(c, 'Und sie sagte Ja.', k, S.pt > 4 ? 'Weiter mit Leertaste / Enter' : ''); }
    if (S.phase === 'title') F.titleCard(c, 2, 'Die Uhlandshöhe', 'Die Frage auf dem Berg', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function bar(c, label, v, col, col2) {
    c.save();
    const x = 720, y = 40, w = 480, h = 22;
    c.fillStyle = 'rgba(20,6,14,0.65)'; F.roundRect(c, x - 14, y - 14, w + 28, h + 52, 22); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.12)'; F.roundRect(c, x, y + 20, w, h, 11); c.fill();
    const gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, col); gr.addColorStop(1, col2);
    c.fillStyle = gr; F.roundRect(c, x, y + 20, Math.max(h, w * Z.clamp(v, 0, 1)), h, 11); c.fill();
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,240,230,0.9)'; c.textAlign = 'center'; c.fillText(label, x + w / 2, y + 6);
    c.restore();
  }
  function drawTrayUI(c) {
    const tr = S.tray, ck = S.cake;
    // Wasserstand
    c.save();
    c.fillStyle = 'rgba(20,6,14,0.6)'; F.roundRect(c, 40, 40, 330, 170, 24); c.fill();
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = COL.her; c.textAlign = 'left'; c.fillText(sv().her.name.toUpperCase() + ' · TABLETT', 64, 72);
    c.save(); c.translate(140, 150); c.rotate(tr.theta);
    c.fillStyle = Math.abs(tr.theta) > 0.27 ? '#ff6b6b' : '#c99a5e'; c.fillRect(-70, -6, 140, 12); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.3)'; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(60, 150); c.lineTo(220, 150); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(110,180,240,0.85)'; c.fillRect(270, 170 - tr.level * 90, 60, tr.level * 90); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(270, 80, 60, 90);
    c.font = '700 16px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(Math.round(tr.level * 100) + ' %', 300, 196);
    c.restore();
    // Kuchen (Draufsicht)
    const x0 = 1290, y0 = 80, w = 540, hh = 220;
    c.save();
    c.fillStyle = 'rgba(20,6,14,0.6)'; F.roundRect(c, x0 - 20, y0 - 50, w + 40, hh + 110, 24); c.fill();
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = COL.him; c.textAlign = 'left'; c.fillText(sv().him.name.toUpperCase() + ' · KUCHEN SCHNEIDEN', x0, y0 - 18);
    c.fillStyle = '#9aa0a8'; F.roundRect(c, x0 - 6, y0 - 6, w + 12, hh + 12, 10); c.fill();
    const cg = c.createLinearGradient(0, y0, 0, y0 + hh); cg.addColorStop(0, '#f0c86a'); cg.addColorStop(1, '#d4943e');
    c.fillStyle = cg; c.fillRect(x0, y0, w, hh);
    const r = Z.rng(4);
    for (let k = 0; k < 40; k++) { const sx = x0 + 12 + r() * (w - 24), sy = y0 + 12 + r() * (hh - 24); c.fillStyle = '#d6303a'; c.beginPath(); c.ellipse(sx, sy, 12, 10, r() * 3, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(sx - 3, sy - 3, 3, 0, 6.283); c.fill(); }
    for (let k = 1; k <= 5; k++) { if (ck.cuts.length >= k) continue; const x = x0 + k / 6 * w; c.strokeStyle = k === ck.cuts.length + 1 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.3)'; c.setLineDash([8, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + hh); c.stroke(); c.setLineDash([]); }
    for (const cut of ck.cuts) { const x = x0 + cut * w; c.strokeStyle = '#5a3412'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y0 - 4); c.lineTo(x, y0 + hh + 4); c.stroke(); }
    if (!ck.done) {
      const kx = x0 + ck.k * w;
      c.fillStyle = '#e8ecf2'; c.beginPath(); c.moveTo(kx - 8, y0 - 40); c.lineTo(kx + 8, y0 - 40); c.lineTo(kx + 4, y0 + 40); c.lineTo(kx, y0 + 52); c.lineTo(kx - 4, y0 + 40); c.closePath(); c.fill();
      c.fillStyle = '#3a2a1a'; c.fillRect(kx - 9, y0 - 80, 18, 42);
    } else { c.font = '800 30px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('Fertig geschnitten!', x0 + w / 2, y0 + hh + 40); }
    c.restore();
    c.save(); c.textAlign = 'center'; c.font = '600 24px "Segoe UI", sans-serif'; c.fillStyle = '#fff';
    c.fillText(sv().her.name + ': ' + Z.keyLabels(1).up + ' halten = gehen · ' + Z.keyLabels(1).left + ' ' + Z.keyLabels(1).right + ' = balancieren     ' + sv().him.name + ': ' + Z.keyLabels(0).act + ' = schneiden', 960, 1046);
    c.restore();
  }
  function drawHikeUI(c, kh, ks) {
    const hk = S.hike; if (!hk) return;
    bar(c, 'MUT FÜR DIE FRAGE', hk.courage, '#ff5d8f', '#ffe28a');
    c.save();
    c.fillStyle = '#ff5d8f'; C.heart(c, 720 + Math.max(22, 480 * hk.courage), 71, 16); c.fill();
    const prog = Z.clamp(((S.him.wx + S.her.wx) / 2) / HL, 0, 1);
    c.fillStyle = 'rgba(20,6,14,0.6)'; F.roundRect(c, 40, 40, 380, 70, 20); c.fill();
    c.font = '800 16px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'left'; c.fillText('UHLANDSHÖHE', 60, 66);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 60, 78, 340, 12, 6); c.fill();
    c.fillStyle = '#ffd27a'; F.roundRect(c, 60, 78, Math.max(12, 340 * prog), 12, 6); c.fill();
    c.fillStyle = 'rgba(20,6,14,0.6)'; F.roundRect(c, 1580, 40, 300, 70, 20); c.fill();
    c.font = '800 28px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('♥ ' + S.stats.items + '   ·   Stolperer ' + S.stats.stumbles, 1730, 85);
    c.restore();
  }
  function drawSyncUI(c, kh, ks) {
    const sy = S.sync; if (!sy) return;
    const roles = [[S.him, COL.him, kh.act], [S.her, COL.her, ks.act]];
    roles.forEach(([ch, col, key], r) => {
      const [hx, hy] = C.headWorld(ch);
      const s = 34 + sy.pulse[r] * 22;
      c.save();
      c.shadowColor = col; c.shadowBlur = 30 * sy.pulse[r];
      c.fillStyle = col; C.heart(c, hx, hy - 150, s); c.fill(); c.shadowBlur = 0;
      c.font = '800 24px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
      c.fillText(Math.round(60 / sy.P[r]) + ' bpm', hx, hy - 200);
      c.font = '600 20px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillText(key + ' im Takt', hx, hy - 98);
      c.restore();
    });
    const k = 1 - Math.min(1, (Math.abs(sy.P[0] - 0.9) + Math.abs(sy.P[1] - 0.9)) / 0.7);
    bar(c, 'IM GLEICHTAKT', sy.locked ? 1 : k, '#ff5d8f', '#ffd0e0');
  }
  function drawChoice(c) {
    const ch = S.choice, role = ch.role, kl = Z.keyLabels(role);
    const col = role ? COL.her : COL.him, who = role ? sv().her.name : sv().him.name;
    c.save();
    const x = 260, y = 770, w = 1400;
    c.fillStyle = 'rgba(24,8,18,0.9)'; F.roundRect(c, x, y, w, 76 + ch.opts.length * 74, 28); c.fill();
    c.strokeStyle = Z.rgba(col, 0.7); c.lineWidth = 2; c.stroke();
    c.font = '800 24px "Segoe UI", sans-serif'; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText((role ? who + ' antwortet' : 'Wie fragt ' + who + '?') + '   (' + kl.up + ' ' + kl.down + ' wählen · ' + kl.act + ' bestätigen)', x + 40, y + 38);
    ch.opts.forEach((o, i) => {
      const oy = y + 70 + i * 74, on = i === ch.sel;
      c.fillStyle = on ? Z.rgba(col, 0.25) : 'rgba(255,255,255,0.05)'; F.roundRect(c, x + 30, oy, w - 60, 66, 18); c.fill();
      if (on) { c.strokeStyle = col; c.lineWidth = 3; c.stroke(); }
      c.font = (on ? '700 ' : '500 ') + '25px "Segoe UI", sans-serif'; c.fillStyle = on ? '#fff' : '#d9c8d2';
      const lines = F.wrap(c, '„' + o + '“', w - 160);
      lines.forEach((l, j) => c.fillText(l, x + 70, oy + 33 + (j - (lines.length - 1) / 2) * 27));
      if (on) { c.fillStyle = col; C.heart(c, x + 50, oy + 36, 12); c.fill(); }
    });
    c.restore();
  }

  // ---------------------------------------------------------------------------
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.state = () => S;
  Ch.results = function () {
    const st = S.stats;
    const cutAcc = st.cut.length ? 1 - Math.min(1, st.cut.reduce((a, b) => a + b, 0) / st.cut.length / 0.08) : 0;
    const score = (st.water + cutAcc + st.courage + Math.max(0, 1 - st.stumbles / 12)) / 4;
    const pct = v => Math.round(v * 100) + ' %';
    return {
      stars: score > 0.8 ? 3 : score > 0.55 ? 2 : 1,
      kicker: 'Kapitel 2 · Die Uhlandshöhe',
      caption: 'Oben auf der Uhlandshöhe hat ' + sv().him.name + ' gefragt – und ' + sv().her.name + ' sagte: „' + (ANSWER[st.answer] || 'Ja.') + '“',
      stats: [['Wasser auf dem Tablett', pct(st.water) + (st.water > 0.9 ? ' (bis zum Schluss 😉)' : '')], ['Kuchen gerecht geteilt', pct(cutAcc)], ['Mut für die Frage', pct(st.courage)], ['Stolperer / ♥ gesammelt', st.stumbles + ' / ' + st.items]]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = performance.now() / 1000; A.suspend(); };
  Ch.resume = function () {
    if (!S || !S.paused) return; S.paused = false; const d = performance.now() / 1000 - S.pauseAt;
    if (S.sync) { S.sync.next[0] += d; S.sync.next[1] += d; }
    A.shift(d); A.resume();
  };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
