/* WIR ZWEI – Kapitel 1: Der Ball. Teil A: Band (er: Bass + ein Lied gesungen) & Tanzfläche, Teil B: Walzer */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch1 = 7;
  const B = Z.ball, C = Z.chars, F = Z.fx, R = Z.rhythm, A = Z.audio, M = Z.music;
  const COL = { him: '#6fb6ff', her: '#ff7aa8' };
  const Ch = Z.ch1 = {};
  (Z.chapters = Z.chapters || {})[1] = Ch;
  let S = null;
  const now = () => performance.now() / 1000;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : sv().her.name;
  const instName = id => { const f = C.INSTRUMENTS.find(x => x[0] === id); return f ? f[1] : id; };

  // ---------------------------------------------------------------------------
  Ch.makeScene = function () {
    return {
      bg: B.build(), dancers: B.makeDancers(12, 9), t: 0, mood: 0, beatK: 0,
      him: C.create('him', sv().him), her: C.create('her', sv().her),
      cam: { x: 960, y: 540, z: 1 }, camT: { x: 960, y: 540, z: 1 }, spot: 0, bandPlaying: false, showBand: true, clear: null, mic: false, shake: 0
    };
  };
  Ch.drawScene = function (c, sc, opt) {
    opt = opt || {};
    const t = sc.t, cam = sc.cam;
    c.save();
    c.translate(960, 540); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
    if (sc.bg) c.drawImage(sc.bg, 0, 0);
    B.drawStageLights(c, t);
    if (sc.showBand) B.drawBand(c, t, sc.beatK, sc.bandPlaying);
    if (sc.mic) B.drawMicStand(c, sc.him.x + 34, sc.him.y, sc.him.s);
    const items = sc.dancers.map(d => ({ z: B.dancerPos(d).y, d }));
    for (const ch of [sc.him, sc.her]) if (ch.visible !== false) items.push({ z: ch.y + (ch.zBias || 0), ch });
    items.sort((a, b) => a.z - b.z);
    c.save();
    c.beginPath(); c.rect(0, 612, 1920, 600); c.clip();
    for (const it of items) {
      if (it.d) { const p = B.dancerPos(it.d); c.save(); c.translate(0, 2 * p.y); c.globalAlpha = 0.16; B.drawDancer(c, it.d, t, sc.beatK, true); c.restore(); }
      else if (it.ch.y > 600) { const ch = it.ch; c.save(); c.translate(0, 2 * ch.y); c.scale(1, -1); C.draw(c, ch, { noShadow: true, time: t, alpha: 0.22 }); c.restore(); }
    }
    c.restore();
    for (const it of items) {
      if (it.d) B.drawDancer(c, it.d, t, sc.beatK, false);
      else if (it.ch === sc.him && sc.him.inst === 'keyboard') { C.draw(c, it.ch, { time: t }); C.drawKeyboard(c, it.ch.x, it.ch.y, 300 * it.ch.s); }
      else C.draw(c, it.ch, { time: t, bowColor: it.ch === sc.him ? C.DRESSES[sc.her.look.dress].c : null });
    }
    if (sc.spot > 0) B.drawSpot(c, sc.him.x, sc.him.y, sc.spot);
    B.drawRays(c, t, sc.mood);
    B.drawChandeliers(c, t, 0.85 + sc.mood * 0.3);
    F.drawMotes(c, t, 0.8);
    F.draw(c, 0, false);
    c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    if (!opt.noForeground) B.drawForeground(c, t);
    c.restore();
  };
  Ch.updateScene = function (sc, dt) {
    sc.t += dt;
    const k = 1 - Math.exp(-3 * dt);
    sc.cam.x += (sc.camT.x - sc.cam.x) * k; sc.cam.y += (sc.camT.y - sc.cam.y) * k; sc.cam.z += (sc.camT.z - sc.cam.z) * k;
    B.updateDancers(sc.dancers, dt, 0.7 + sc.mood * 0.9);
    B.clearDancers(sc.dancers, sc.clear, dt);
    C.update(sc.him, dt); C.update(sc.her, dt);
    sc.beatK = Math.max(0, sc.beatK - dt * 4);
  };

  const NARR = () => [
    'Ein Tanzball. Kronleuchter, Abendkleider, Live-Musik.',
    nm('him') + ' steht mit der Band auf der Bühne – am ' + instName(sv().instrument) + '.',
    nm('her') + ' ist zum Tanzen gekommen.',
    'Noch ahnen die beiden nicht, dass dieser Abend alles verändert.'
  ];
  const CUT1 = () => [
    { who: 'her', text: 'Hey! Ihr klingt richtig gut. Und du singst ja auch!', expr: 'happy' },
    { who: 'him', text: 'Oh – danke! Und du tanzt auch nicht schlecht.', expr: 'shy' },
    { who: 'her', text: 'Sag mal … kannst du eigentlich Walzer?', expr: 'smile' },
    { who: 'him', text: 'Äh. Ich kann ihn spielen. Zählt das?', expr: 'worried' },
    { who: 'her', text: 'Nein. Aber ich kann ihn dir beibringen.', expr: 'grin' },
    { who: 'him', text: '… Jetzt? Das kam unerwartet.', expr: 'surprised' },
    { who: 'her', text: 'Never let them know your next move.', expr: 'laugh' }
  ];
  const OUTRO = () => [
    { who: 'her', text: 'Gar nicht schlecht … für einen Bassisten.', expr: 'laugh' },
    S.stats.stomps > 5 ? { who: 'him', text: 'Sorry wegen deiner Füße. Ehrlich.', expr: 'shy' } : { who: 'him', text: 'Ich hatte eine gute Lehrerin.', expr: 'shy' },
    { who: 'her', text: 'Dann nächstes Mal wieder. Versprochen?', expr: 'smile' },
    { who: 'him', text: 'Versprochen.', expr: 'love' }
  ];

  Ch.start = function () {
    const sc = Ch.makeScene();
    S = { sc, phase: 'title', pt: 0, dlg: null, ready: [false, false], banner: null, bannerT: 0, letter: 1, stats: { band: null, waltz: null, stomps: 0, stumbles: 0 }, done: false, paused: false };
    setupBandStage();
    sc.cam.z = sc.camT.z = 1.18; sc.cam.x = sc.camT.x = 960; sc.cam.y = sc.camT.y = 470;
    F.clear(); F.clearFloats(); A.stop();
    return S;
  };
  function setupBandStage() {
    const sc = S.sc;
    sc.him.x = 960; sc.him.y = 532; sc.him.s = 0.5; sc.him.turn = 0.05; sc.him.inst = sv().instrument;
    C.setPose(sc.him, sv().instrument === 'bass' ? 'bass' : sv().instrument); C.snap(sc.him); sc.him.zBias = -200;
    sc.her.x = 960; sc.her.y = 985; sc.her.s = 1.08; sc.her.turn = 0.1; C.setPose(sc.her, 'idle'); sc.her.zBias = 0;
    sc.spot = 1; sc.showBand = true; sc.clear = { x: 960, y: 700, w: 230 };
  }

  Ch.update = function (dt, events) {
    if (!S) return;
    const sc = S.sc;
    Ch.updateScene(sc, dt);
    F.update(dt); F.updateFloats(dt);
    S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    switch (S.phase) {
      case 'title': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        sc.camT.y = 520 - S.narr.i * 10; sc.camT.z = 1.12 + S.narr.i * 0.03;
        if (S.narr.t > 4.2 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR().length) go('readyA'); }
        if (Math.random() < dt * 0.8) C.overlay(sc.her, ['dLeft', 'dRight', 'dUp'][Math.floor(Math.random() * 3)], 0.6);
        break;
      }
      case 'readyA': S.letter = Math.max(0, S.letter - dt * 2); sc.camT.x = 960; sc.camT.y = 560; sc.camT.z = 1; readyCheck(events, startBand); break;
      case 'band': updateBand(dt, events); break;
      case 'applause':
        if (S.pt > 3.2) startCut1();
        if (Math.random() < dt * 8) F.burst(300 + Math.random() * 1320, 300 + Math.random() * 300, 4, { k: 2, s: 9, c: F.confetti(), sp: 160, g: 260, life: 2.4, drag: 0.8 });
        break;
      case 'cut1': updateCut1(dt, confirm); break;
      case 'readyB': readyCheck(events, startWaltz); break;
      case 'waltz': updateWaltz(dt, events); break;
      case 'outro': updateOutro(dt, confirm); break;
    }
  };
  function go(p) { S.phase = p; S.pt = 0; S.ready = [false, false]; S.readyT = 0; }
  function readyCheck(events, cb) {
    for (const e of events) if (e.act === 'act' && !S.ready[e.role]) { S.ready[e.role] = true; A.sfx.blip(e.role * 4); }
    if (S.ready[0] && S.ready[1]) { S.readyT = (S.readyT || 0) + (Z.app.dt || 1 / 60); if (S.readyT > 0.35 && !S.readyFired) { S.readyFired = true; cb(); S.readyFired = false; } }
  }
  function banner(text, dur) { S.banner = text; S.bannerT = dur || 2.4; S.bannerMax = S.bannerT; }

  // ---------------------------------------------------------------------------
  // Teil A: Band
  // ---------------------------------------------------------------------------
  function songTime() { return now() - S.song.start - A.outLatency() - (sv().offset || 0) / 1000; }
  function startBand() {
    const diff = sv().difficulty;
    const song = M.band(diff, sv().instrument);
    const notes = [song.p1.map(n => Object.assign({ act: R.LANES[n.lane] }, n)), song.p2.map(n => Object.assign({ act: R.LANES[n.lane] }, n))];
    const start = now() + 0.6;
    S.song = { data: song, start, notes, flash: [[0, 0, 0, 0], [0, 0, 0, 0]], lastBeat: -1, singing: false };
    S.judge = R.judge(notes, diff, onBandJudge);
    A.play(song, start, { mute: e => e.p1 });
    go('band');
    S.sc.bandPlaying = true;
    banner('Los geht\'s!', 1.6);
  }
  function onBandJudge(role, n, res) {
    const sc = S.sc, fl = S.song.flash[role];
    const x = role === 0 ? 320 : 1600;
    if (res === 'miss') {
      F.float(x, 760, 'Daneben', '#9a8a98', 34, 0.7);
      sc.mood = Math.max(0, sc.mood - 0.035);
      if (role === 1) C.overlay(sc.her, 'stumble', 0.35);
      return;
    }
    fl[n.lane] = 1;
    sc.mood = Math.min(1, sc.mood + (res === 'perfect' ? 0.022 : 0.012));
    F.float(x, 760, res === 'perfect' ? 'Perfekt!' : 'Gut', res === 'perfect' ? '#ffe28a' : '#cfe8ff', res === 'perfect' ? 44 : 36, 0.6);
    if (role === 0) {
      A.note(n.inst, n.m, n.d, 1);
      sc.him.strum = 1; sc.him.glow = 1;
      if (n.sing) sc.him.talk = 0.2;
      F.emit({ x: sc.him.x + (Math.random() - 0.5) * 40, y: sc.him.y - 150, vx: (Math.random() - 0.5) * 60, vy: -90, k: 5, s: 13, c: n.sing ? '#ffd36b' : '#ffe28a', life: 1.2, drag: 0.3, add: true });
    } else {
      C.overlay(sc.her, ['dLeft', 'dDown', 'dUp', 'dRight'][n.lane], 0.42);
      sc.her.glow = 0.8;
      if (n.lane === 2) sc.her.spinV = 1.6;
      F.burst(sc.her.x, sc.her.y - 10, 5, { k: 3, s: 10, c: '#fff1c8', sp: 140, life: 0.5, add: true });
    }
    if (res === 'perfect' && S.judge.stats[role].combo % 10 === 0) { A.sfx.sparkle(); F.float(x, 680, S.judge.stats[role].combo + 'er Kombo!', role ? COL.her : COL.him, 40, 1); }
  }
  function updateBand(dt, events) {
    const sc = S.sc, song = S.song, data = song.data;
    const t = songTime();
    for (const e of events) {
      const lane = R.LANES.indexOf(e.act);
      if (lane < 0) continue;
      song.flash[e.role][lane] = Math.max(song.flash[e.role][lane], 0.35);
      S.judge.input(e.role, e.act, e.t - song.start - A.outLatency() - (sv().offset || 0) / 1000);
    }
    S.judge.update(t);
    for (const f of song.flash) for (let i = 0; i < 4; i++) f[i] = Math.max(0, f[i] - dt * 4);
    const b = Math.floor(t / data.beat);
    if (b !== song.lastBeat && t >= 0) { song.lastBeat = b; sc.beatK = 1; if (b < 16 && b >= 8 && b % 4 === 0) A.sfx.count(b === 12); }
    sc.mood = Math.max(0, sc.mood - dt * 0.006);
    sc.him.pose.bob = -sc.beatK * 0.012;
    if (sc.mood > 0.8 && Math.random() < dt * 2) F.burst(400 + Math.random() * 1120, 200, 6, { k: 2, s: 8, c: F.confetti(), sp: 140, g: 240, life: 2.2, drag: 0.8 });
    const bar = Math.floor(t / (data.beat * 4));
    if (bar === 2 && !S._b2) { S._b2 = true; banner('Gleich geht\'s los …', 1.8); }
    if (bar === 12 && !S._b12) { S._b12 = true; banner('Refrain!', 1.4); }
    // Er singt ein Lied selbst
    const singing = t >= data.singT[0] - data.beat * 2 && t < data.singT[1] - data.beat;
    if (singing !== song.singing) {
      song.singing = singing;
      if (singing) { sc.him.inst = 'gesang'; C.setPose(sc.him, 'gesang'); sc.mic = true; banner(nm('him') + ' singt selbst!', 2.2); A.sfx.sparkle(); }
      else { sc.him.inst = sv().instrument; C.setPose(sc.him, sv().instrument === 'bass' ? 'bass' : sv().instrument); sc.mic = false; }
    }
    if (t > data.length + 0.4) {
      S.stats.band = { him: Object.assign({}, S.judge.stats[0], { acc: S.judge.acc(0) }), her: Object.assign({}, S.judge.stats[1], { acc: S.judge.acc(1) }), mood: sc.mood };
      sc.bandPlaying = false; sc.mic = false;
      A.sfx.cheer(1.3);
      C.setPose(sc.him, 'idle'); sc.him.inst = null;
      C.setPose(sc.her, 'clap');
      banner(sc.mood > 0.7 ? 'Der Saal tobt!' : sc.mood > 0.4 ? 'Großer Applaus!' : 'Applaus!', 2.6);
      F.burst(960, 300, 60, { k: 2, s: 10, c: F.confetti(), sp: 600, up: 200, g: 300, life: 2.6, drag: 1 });
      go('applause');
    }
  }

  // ---------------------------------------------------------------------------
  function startCut1() {
    go('cut1');
    S.walk = 0;
    S.dlg = { lines: CUT1(), i: -1, chars: 0, t: 0 };
    C.setPose(S.sc.her, 'idle');
    S.sc.spot = 0.6;
  }
  function updateCut1(dt, confirm) {
    const sc = S.sc;
    S.letter = Math.min(1, S.letter + dt * 1.5);
    if (S.walk < 1) {
      S.walk = Math.min(1, S.walk + dt / 2.6);
      const k = Z.ease.inOut(S.walk);
      const p1 = B.floor(0.16, 0.13);
      sc.her.x = Z.lerp(960, p1.x, k); sc.her.y = Z.lerp(985, p1.y, k); sc.her.s = Z.lerp(1.08, p1.s, k);
      sc.her.pose.bob = Math.abs(Math.sin(S.walk * 18)) * -0.02;
      sc.camT.x = Z.lerp(960, 1010, k); sc.camT.y = Z.lerp(560, 470, k); sc.camT.z = Z.lerp(1, 2.0, k);
      sc.her.turn = Z.lerp(0.1, -0.5, k);
      sc.clear = { x: Z.lerp(960, 1000, k), y: Z.lerp(700, 600, k), w: 380 };
      if (S.walk >= 1) {
        const p2 = B.floor(-0.1, 0.13);
        S.jump = { t: 0, x0: sc.him.x, y0: sc.him.y, s0: sc.him.s, x1: p2.x, y1: p2.y, s1: p2.s };
        A.sfx.whoosh(); sc.him.zBias = 0;
      }
      return;
    }
    if (S.jump && S.jump.t < 1) {
      const j = S.jump; j.t = Math.min(1, j.t + dt / 0.7);
      sc.him.x = Z.lerp(j.x0, j.x1, j.t); sc.him.y = Z.lerp(j.y0, j.y1, j.t) - Math.sin(j.t * Math.PI) * 70; sc.him.s = Z.lerp(j.s0, j.s1, j.t);
      sc.him.turn = 0.5;
      if (j.t >= 1) { C.overlay(sc.him, 'stepClose', 0.2); F.burst(sc.him.x, sc.him.y, 8, { k: 0, s: 5, c: 'rgba(255,230,200,0.6)', sp: 80, life: 0.5 }); sc.spot = 0; }
      return;
    }
    sc.clear = { x: (sc.him.x + sc.her.x) / 2, y: sc.him.y - 60, w: 470 };
    dialog(dt, confirm, () => { go('readyB'); setupWaltz(); });
  }
  function dialog(dt, confirm, onEnd) {
    const sc = S.sc, d = S.dlg;
    d.t += dt;
    if (d.i < 0 || (confirm && d.chars >= d.lines[d.i].text.length && d.t > 0.25)) {
      d.i++; d.chars = 0; d.t = 0;
      if (d.i >= d.lines.length) { S.dlg = null; onEnd(); return; }
      const l = d.lines[d.i], ch = l.who === 'him' ? sc.him : sc.her;
      C.express(ch, l.expr || 'smile', 99);
      const other = ch === sc.him ? sc.her : sc.him;
      if (other.exprT > 50) other.exprT = 0.01;
      A.sfx.page();
    } else if (confirm && d.chars < d.lines[d.i].text.length && d.t > 0.12) d.chars = d.lines[d.i].text.length;
    const l = d.lines[d.i];
    const before = Math.floor(d.chars);
    d.chars = Math.min(l.text.length, d.chars + dt * 42);
    if (Math.floor(d.chars) !== before && Math.floor(d.chars) % 3 === 0 && d.chars < l.text.length) { A.sfx.blip(l.who === 'him' ? 0 : 6); (l.who === 'him' ? sc.him : sc.her).talk = 0.15; }
  }

  // ---------------------------------------------------------------------------
  // Teil B: Walzer
  // ---------------------------------------------------------------------------
  function setupWaltz() {
    const sc = S.sc;
    S.couple = { fx: 0, fz: 0.6, ox: 0, oz: 0, tx: 0, tz: 0 };
    placeCouple();
    C.setPose(sc.him, 'holdHim'); C.setPose(sc.her, 'holdHer');
    sc.him.turn = 0.45; sc.her.turn = -0.45;
    C.express(sc.him, 'smile'); C.express(sc.her, 'smile');
    sc.camT.x = 960; sc.camT.y = 640; sc.camT.z = 1.3;
    sc.mood = 0.25;
    S.letter = 0;
  }
  function placeCouple() {
    const sc = S.sc, c = S.couple;
    const p = B.floor(c.fx + c.ox, c.fz + c.oz), u = 300 * p.s;
    sc.him.s = sc.her.s = p.s;
    sc.him.x = p.x - 0.21 * u; sc.her.x = p.x + 0.21 * u;
    sc.him.y = sc.her.y = p.y;
    sc.her.zBias = 0.5;
    S.couplePos = p;
    sc.clear = { x: p.x, y: p.y - 140, w: 330 };
  }
  function startWaltz() {
    const diff = sv().difficulty;
    const song = M.waltz(diff, false);
    const start = now() + 0.7;
    S.song = { data: song, start, notes: [song.him, song.her], lastBeat: -1, flash: [0, 0], lastBar: -1 };
    S.judge = R.judge(S.song.notes, diff, onWaltzJudge);
    A.play(song, start);
    go('waltz');
    S.sc.bandPlaying = true;
  }
  const STEP_MOVE = { up: [1, 0], down: [-1, 0], right: [0, 1], left: [0, -1], act: [0, 0] };
  const mirror = a => ({ up: 'down', down: 'up', left: 'right', right: 'left', act: 'act' }[a]);
  function onWaltzJudge(role, n, res) {
    const sc = S.sc, song = S.song;
    const ch = role === 0 ? sc.him : sc.her;
    const hy = role === 0 ? 1006 : 914;
    if (res === 'miss') {
      F.float(700, hy - 40, 'Daneben', '#9a8a98', 30, 0.6);
      if (role === 0 && n.phase !== 'show') {
        S.stats.stomps++;
        C.overlay(sc.him, 'stumble', 0.45); C.express(sc.her, 'ouch', 0.7); C.express(sc.him, 'worried', 0.7);
        A.sfx.ouch(); sc.shake = 0.35;
        F.float(sc.her.x, sc.her.y - 360 * sc.her.s, ['Autsch!', 'Au!', 'Mein Fuß!', 'Aua!'][S.stats.stomps % 4], '#ff9ab8', 46, 0.9);
        F.burst(sc.her.x, sc.her.y - 10, 6, { k: 3, s: 12, c: '#ffe28a', sp: 160, life: 0.5, add: true });
      } else if (role === 1) {
        S.stats.stumbles++;
        C.express(sc.her, 'worried', 0.5);
        if (n.kind === 'step') F.float(sc.her.x, sc.her.y - 360 * sc.her.s, 'Hoppla!', '#ffd0e0', 34, 0.7);
      }
      return;
    }
    song.flash[role] = 1;
    sc.mood = Math.min(1, sc.mood + 0.012);
    F.float(700, hy - 40, res === 'perfect' ? 'Perfekt!' : 'Gut', res === 'perfect' ? '#ffe28a' : '#cfe8ff', res === 'perfect' ? 38 : 32, 0.55);
    ch.glow = 0.7;
    if (n.kind === 'step') {
      const lead = n.phase === 'show' ? role === 1 : role === 0;
      if (lead) moveCouple(role === 0 ? n.act : mirror(n.act));
      if (role === 0) C.overlay(sc.him, n.act === 'up' ? 'stepFwd' : n.act === 'down' ? 'stepBack' : n.act === 'act' ? 'stepClose' : 'stepSide', 0.35);
      F.emit({ x: ch.x, y: ch.y, k: 4, s: 40, c: Z.rgba(role ? COL.her : COL.him, 0.8), life: 0.45, add: true });
    }
  }
  function moveCouple(act) {
    const c = S.couple, m = STEP_MOVE[act];
    c.tx = Z.clamp(c.tx + m[0] * 0.06, -0.2, 0.2);
    c.tz = Z.clamp(c.tz + m[1] * 0.035, -0.08, 0.08);
    if (act === 'act') { c.tx *= 0.6; c.tz *= 0.6; }
  }
  function updateWaltz(dt, events) {
    const sc = S.sc, song = S.song, data = song.data;
    const t = songTime();
    for (const e of events) {
      const hit = S.judge.input(e.role, e.act, e.t - song.start - A.outLatency() - (sv().offset || 0) / 1000);
      if (!hit) song.flash[e.role] = Math.max(song.flash[e.role], 0.25);
    }
    S.judge.update(t);
    song.flash[0] = Math.max(0, song.flash[0] - dt * 4); song.flash[1] = Math.max(0, song.flash[1] - dt * 4);
    const bt = t / data.beat, b = Math.floor(bt);
    if (b !== song.lastBeat && t >= 0) { song.lastBeat = b; sc.beatK = 1; }
    const inBeat = ((bt % 3) + 3) % 3;
    const rise = inBeat < 1 ? Z.lerp(0.015, -0.01, inBeat) : -0.01 - Math.sin((inBeat - 1) / 2 * Math.PI) * 0.012;
    sc.him.target.bob = rise; sc.her.target.bob = rise;
    const c = S.couple, k = 1 - Math.exp(-8 * dt);
    c.ox += (c.tx - c.ox) * k; c.oz += (c.tz - c.oz) * k;
    placeCouple();
    sc.camT.x = S.couplePos.x; sc.camT.y = S.couplePos.y - 205; sc.camT.z = 1.3 + sc.mood * 0.08;
    const bar = Math.floor(bt / 3);
    if (bar !== song.lastBar && t >= 0) {
      song.lastBar = bar;
      if (bar === 0) banner('Hört auf den Takt: EINS – zwei – drei', 3.6);
      if (bar === 2) banner('Vor – Seit – Schluss', 2.2);
      if ([4, 6, 8, 10].includes(bar)) banner(nm('her') + ' zeigt\'s vor …', 1.6);
      if ([5, 7, 9, 11].includes(bar)) banner('… und ' + nm('him') + ' macht\'s nach!', 1.6);
      if (bar === 12) { banner('Super! Jetzt zusammen!', 2.6); A.sfx.sparkle(); }
      if (bar === 26) { banner('Finale – mit Drehung!', 2.4); sc.mood = Math.max(sc.mood, 0.5); }
      if (bar === 34) finishWaltz();
    }
    for (const n of data.her) {
      if (n.kind !== 'spin' || n.spun || t < n.t + 0.16) continue;
      n.spun = true;
      const m = data.him.find(x => x.t === n.t);
      if (n.res !== 'miss' && m && m.res !== 'miss') {
        sc.her.spinV = 2.3; A.sfx.sparkle();
        C.setPose(sc.him, 'holdHim', { aR1: 2.5, aR2: 3.0 });
        S.unRaise = 0.9;
        F.burst(sc.her.x, sc.her.y - 150 * sc.her.s, 18, { k: 3, s: 14, c: '#fff1c8', sp: 260, life: 0.8, add: true });
        F.float(sc.her.x, sc.her.y - 380 * sc.her.s, 'Drehung!', '#ffe28a', 46, 0.9);
      } else {
        sc.her.spinV = 0.9; C.express(sc.her, 'worried', 0.8);
        F.float(sc.her.x, sc.her.y - 380 * sc.her.s, 'Wackelig …', '#cfb8c8', 36, 0.8);
      }
    }
    if (S.unRaise > 0) { S.unRaise -= dt; if (S.unRaise <= 0) C.setPose(sc.him, 'holdHim'); }
  }
  function finishWaltz() {
    const sc = S.sc;
    S.stats.waltz = { him: Object.assign({}, S.judge.stats[0], { acc: S.judge.acc(0) }), her: Object.assign({}, S.judge.stats[1], { acc: S.judge.acc(1) }) };
    C.setPose(sc.him, 'holdHim', C.POSES.dipHim); C.setPose(sc.her, 'holdHer', C.POSES.dipHer);
    C.express(sc.her, 'love', 99); C.express(sc.him, 'love', 99);
    A.sfx.heart();
    F.burst((sc.him.x + sc.her.x) / 2, sc.him.y - 330 * sc.him.s, 30, { k: 1, s: 16, c: '#ff5d8f', sp: 260, up: 120, g: -40, life: 2, drag: 1.4 });
    sc.camT.z = 1.65; sc.camT.y = S.couplePos.y - 200;
    S.toOutro = 2.8;
    S.phase = 'dip';
  }
  Ch._dip = function (dt) {
    if (S.phase !== 'dip') return;
    S.toOutro -= dt;
    if (S.toOutro <= 0) { A.sfx.cheer(1); go('outro'); S.dlg = { lines: OUTRO(), i: -1, chars: 0, t: 0 }; C.setPose(S.sc.him, 'holdHim'); C.setPose(S.sc.her, 'holdHer'); }
  };
  function updateOutro(dt, confirm) {
    S.letter = Math.min(1, S.letter + dt * 1.5);
    if (!S.dlg) { if (S.pt > 1.2 && !S.done) { S.done = true; S.doneT = 0; A.stop(); } return; }
    dialog(dt, confirm, () => { S.pt = 0; C.express(S.sc.her, 'love', 99); C.express(S.sc.him, 'love', 99); });
  }
  const _upd = Ch.update;
  Ch.update = function (dt, events) { _upd(dt, events); if (S) { Ch._dip(dt); if (S.done) S.doneT += dt; } };

  // ---------------------------------------------------------------------------
  Ch.draw = function (c) {
    if (!S) return;
    const sc = S.sc;
    const sk = sc.shake && sv().shake !== false ? sc.shake : 0;
    c.save();
    if (sk) c.translate((Math.random() - 0.5) * sk * 18, (Math.random() - 0.5) * sk * 18);
    if (sc.shake) sc.shake = Math.max(0, sc.shake - 0.03);
    Ch.drawScene(c, sc);
    c.restore();
  };
  Ch.drawUI = function (c) {
    if (!S) return;
    const sc = S.sc, s = sv();
    const kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    if (S.phase === 'band' || (S.phase === 'applause' && S.pt < 1)) {
      const t = songTime(), data = S.song.data, fade = S.phase === 'applause' ? 1 - S.pt : Math.min(1, S.pt * 2);
      const singing = S.song.singing;
      R.drawHighway(c, { x: 110, w: 420, top: 150, hit: 860, notes: S.song.notes[0], now: t, speed: 620, color: COL.him, flash: S.song.flash[0], keys: kh, title: s.him.name + ' · ' + (singing ? 'Gesang 🎤' : instName(s.instrument)), combo: S.judge.stats[0].combo, alpha: fade });
      R.drawHighway(c, { x: 1390, w: 420, top: 150, hit: 860, notes: S.song.notes[1], now: t, speed: 620, color: COL.her, flash: S.song.flash[1], keys: ks, title: s.her.name + ' · Tanzen', combo: S.judge.stats[1].combo, alpha: fade });
      moodBar(c, sc.mood, fade);
      if (t < data.beat * 16 && t > data.beat * 8) { const left = Math.ceil((data.beat * 16 - t) / (data.beat * 4)); c.save(); c.textAlign = 'center'; c.font = '900 90px Georgia, serif'; c.fillStyle = 'rgba(255,240,220,0.9)'; c.fillText(String(left), 960, 330); c.restore(); }
    }
    if (S.phase === 'waltz') {
      const t = songTime(), data = S.song.data;
      const bar = Math.floor(t / data.beat / 3);
      R.drawTape(c, {
        y: 815, now: t, speed: 340, hitX: 560, beat: data.beat, beatsPerBar: 3,
        rows: [
          { label: s.her.name, color: COL.her, notes: data.her, flash: S.song.flash[1], dim: [5, 7, 9, 11].includes(bar) },
          { label: s.him.name, color: COL.him, notes: data.him, flash: S.song.flash[0], dim: [4, 6, 8, 10].includes(bar) }
        ]
      });
      c.save(); c.font = '600 22px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,240,230,0.75)';
      c.fillText(s.her.name + ': ' + ks.up + ks.left + ks.down + ks.right + ' + ' + ks.act + ' (Schluss)   ·   ' + s.him.name + ': ' + kh.up + kh.left + kh.down + kh.right + ' + ' + kh.act + ' (Schluss)', 960, 1052);
      c.textAlign = 'center'; c.font = '800 30px "Segoe UI", sans-serif';
      c.fillStyle = 'rgba(20,6,14,0.6)'; F.roundRect(c, 800, 22, 320, 54, 27); c.fill();
      c.fillStyle = '#ffd0e0'; c.fillText('Füße getreten: ' + S.stats.stomps, 960, 59);
      const inBar = ((t / data.beat) % 3 + 3) % 3;
      for (let i = 0; i < 3; i++) { const on = Math.floor(inBar) === i && t >= 0; c.fillStyle = on ? '#ffe28a' : 'rgba(255,255,255,0.18)'; c.beginPath(); c.arc(1660 + i * 44, 54, on ? (i === 0 ? 15 : 11) : 8, 0, 6.283); c.fill(); }
      c.restore();
    }
    F.drawFloats(c);
    if (S.bannerT > 0 && S.banner) Ch.banner(c, S.banner, S.bannerT / S.bannerMax, S.phase === 'waltz' ? 150 : 215);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (4.2 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'readyA') F.readyPanel(c, 'Teil 1 · Die Band', [
      [s.him.name, COL.him, 'spielt ' + instName(s.instrument) + ' – und singt später ein Lied selbst (goldene Pfeile)! Drückt, wenn die Pfeile die Linie treffen.', kh.up + ' ' + kh.left + ' ' + kh.down + ' ' + kh.right],
      [s.her.name, COL.her, 'tanzt. Gleiches Prinzip – eure Treffer bringen den Saal zum Kochen!', ks.up + ' ' + ks.left + ' ' + ks.down + ' ' + ks.right]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyB') F.readyPanel(c, 'Teil 2 · Der Walzer', [
      [s.her.name, COL.her, 'zeigt den Grundschritt vor: Zurück – Seit – Schluss. Danach tanzt ihr zusammen.', ks.down + ' ' + ks.left + ' ' + ks.act],
      [s.him.name, COL.him, 'macht nach: Vor – Seit – Schluss. Verpasst du einen Schritt, trittst du ihr auf den Fuß!', kh.up + ' ' + kh.right + ' ' + kh.act]
    ], S.ready, names, cols, keys);
    if (S.dlg && S.dlg.i >= 0) {
      const l = S.dlg.lines[S.dlg.i], ch = l.who === 'him' ? sc.him : sc.her, cam = sc.cam;
      const sx = (ch.x - cam.x) * cam.z + 960, sy = (ch.y - 330 * ch.s - cam.y) * cam.z + 540;
      F.bubble(c, sx, sy, l.text, { name: nm(l.who), color: COL[l.who], chars: Math.floor(S.dlg.chars), done: S.dlg.chars >= l.text.length, time: sc.t, k: S.dlg.t * 5 });
    }
    if (S.phase === 'outro' && !S.dlg) F.caption(c, 'Und genau so hat alles angefangen.', Math.min(1, S.pt * 2));
    F.letterbox(c, (S.phase === 'cut1' || S.phase === 'outro' || S.phase === 'narr' || S.phase === 'title') ? S.letter : 0);
    if (S.phase === 'title') F.titleCard(c, 1, 'Der Ball', 'Wo alles begann', Z.clamp(S.pt / 3.6, 0, 1));
  };
  Ch.banner = function (c, text, k, y) {
    const a = k > 0.85 ? (1 - k) / 0.15 : k < 0.2 ? k / 0.2 : 1;
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'italic 700 56px Georgia, serif';
    c.lineWidth = 10; c.strokeStyle = 'rgba(20,5,14,0.8)'; c.lineJoin = 'round';
    c.strokeText(text, 960, y);
    const gr = c.createLinearGradient(0, y - 30, 0, y + 30); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(1, '#f0b86a');
    c.fillStyle = gr; c.fillText(text, 960, y);
    c.restore();
  };
  function moodBar(c, m, a) {
    c.save(); c.globalAlpha = a;
    const x = 720, y = 40, w = 480, h = 22;
    c.fillStyle = 'rgba(20,6,14,0.65)'; F.roundRect(c, x - 14, y - 14, w + 28, h + 52, 22); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.1)'; F.roundRect(c, x, y + 20, w, h, 11); c.fill();
    const gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#ff5d8f'); gr.addColorStop(0.6, '#ffb05d'); gr.addColorStop(1, '#ffe28a');
    c.fillStyle = gr; F.roundRect(c, x, y + 20, Math.max(h, w * m), h, 11); c.fill();
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,240,230,0.85)'; c.textAlign = 'center'; c.fillText('STIMMUNG IM SAAL', x + w / 2, y + 6);
    c.fillStyle = '#ff5d8f'; C.heart(c, x + Math.max(h, w * m), y + 31, 16); c.fill();
    c.restore();
  }

  Ch.isDone = () => !!(S && S.done && S.doneT > 2.2);
  Ch.state = () => S;
  Ch.results = function () {
    const st = S.stats;
    const acc = ((st.band ? (st.band.him.acc + st.band.her.acc) / 2 : 0) + (st.waltz ? (st.waltz.him.acc + st.waltz.her.acc) / 2 : 0)) / 2;
    const pct = v => Math.round((v || 0) * 100) + ' %';
    return {
      stars: acc > 0.9 ? 3 : acc > 0.7 ? 2 : 1,
      kicker: 'Kapitel 1 · Der Ball',
      caption: 'Der Abend, an dem ' + sv().her.name + ' gefragt hat, ob sie ' + sv().him.name + ' den Walzer beibringen darf.',
      stats: [
        ['Band – ' + sv().him.name, st.band ? pct(st.band.him.acc) : '–'], ['Tanz – ' + sv().her.name, st.band ? pct(st.band.her.acc) : '–'],
        ['Walzer gemeinsam', st.waltz ? pct((st.waltz.him.acc + st.waltz.her.acc) / 2) : '–'], ['Füße getreten', st.stomps + (st.stomps === 0 ? ' 🏆' : st.stomps > 8 ? ' 😅' : '')]
      ],
      extra: { stomps: st.stomps }
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () { if (!S || !S.paused) return; const d = now() - S.pauseAt; S.paused = false; if (S.song) { S.song.start += d; A.shift(d); } A.resume(); };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
