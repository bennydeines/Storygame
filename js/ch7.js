/* WIR ZWEI – Kapitel 7: Der Luganer See.
 * A) Promenade in Lugano      B) Tretboot: im Takt treten, Lenkung über das Tempo-Verhältnis, Wellen gemeinsam abfangen
 * C) Aquapark Mailand: Warteschlange (Gaki!)   D) Doppelreifen-Röhrenrutsche in Pseudo-3D: gemeinsam in die Kurven lehnen,
 *    gemeinsam über Buckel springen, Splash-Boni   E) Großer Platscher   F) Sonnenuntergang am See. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch7 = 7;
  const L = Z.lake, C = Z.chars, F = Z.fx, A = Z.audio;
  const COL = { him: '#6fb6ff', her: '#ff7aa8' };
  const Ch = {};
  (Z.chapters = Z.chapters || {})[7] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : sv().her.name;
  const now = () => performance.now() / 1000;
  const held = r => Z.input.held[r] || {};

  // ---------------------------------------------------------------------------
  // Musik (lokal komponiert)
  // ---------------------------------------------------------------------------
  // "Lago" – leichter Bossa (F-Dur, 100 BPM). Der Takt ist zugleich das Tret-Metronom.
  const LAKE_BPM = 100, LAKE_BEAT = 60 / LAKE_BPM;
  function lakeSong() {
    const beat = LAKE_BEAT, bars = 8, T = (bar, b) => (bar * 4 + b) * beat;
    const ch = [[41, [57, 60, 64, 69]], [38, [57, 60, 62, 65]], [46, [58, 62, 65, 69]], [36, [55, 60, 64, 67]]];
    const mel = [[72, 0, 1.5], [74, 1.5, 0.5], [72, 2, 1], [69, 3, 1]], ev = [];
    for (let bar = 0; bar < bars; bar++) {
      const [root, tn] = ch[bar % 4];
      ev.push({ t: T(bar, 0), i: 'bass', m: root, d: beat * 1.3, v: 0.7 }, { t: T(bar, 1.5), i: 'bass', m: root + 7, d: beat * 0.9, v: 0.5 }, { t: T(bar, 2), i: 'bass', m: root + 7, d: beat * 1.2, v: 0.55 }, { t: T(bar, 3.5), i: 'bass', m: root, d: beat * 0.5, v: 0.45 });
      for (const b of [0.5, 1.5, 2, 3, 3.5]) for (const m of tn.slice(0, 3)) ev.push({ t: T(bar, b), i: 'pluck', m, d: beat * 0.45, v: 0.38 });
      for (let e = 0; e < 8; e++) ev.push({ t: T(bar, e / 2), i: 'shaker', v: e % 2 ? 0.5 : 0.95 });
      ev.push({ t: T(bar, 1), i: 'brush', v: 0.6 }, { t: T(bar, 3), i: 'brush', v: 0.6 });
      if (bar >= 2) for (const [m, on, d] of mel) ev.push({ t: T(bar, on), i: 'flute', m: m + (bar % 4 === 2 ? 2 : bar % 4 === 3 ? -2 : 0), d: d * beat * 0.9, v: 0.5 });
      if (bar % 2 === 0) ev.push({ t: T(bar, 0), i: 'glock', m: tn[3] + 12, d: 1, v: 0.25 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'lago', bpm: LAKE_BPM, beat, length: T(bars, 0), events: ev };
  }
  // "Acqua" – treibender Sommer-Pop (C-Dur, 126 BPM)
  function parkSong() {
    const bpm = 126, beat = 60 / bpm, bars = 8, T = (bar, b) => (bar * 4 + b) * beat;
    const ch = [[36, [60, 64, 67]], [45, [57, 60, 64]], [41, [57, 60, 65]], [43, [59, 62, 67]]];
    const mel = [79, 76, 77, 74, 76, 72, 74, 71], ev = [];
    for (let bar = 0; bar < bars; bar++) {
      const [root, tn] = ch[bar % 4];
      for (let b = 0; b < 4; b++) ev.push({ t: T(bar, b), i: 'kick', v: 0.8 });
      ev.push({ t: T(bar, 1), i: 'snare', v: 0.7 }, { t: T(bar, 3), i: 'snare', v: 0.7 });
      for (let e = 0; e < 8; e++) { ev.push({ t: T(bar, e / 2 + 0.5), i: 'hat', v: 0.55 }); ev.push({ t: T(bar, e / 2), i: 'bass', m: root + (e % 2 ? 12 : 0), d: beat * 0.4, v: 0.55 }); }
      for (const b of [0.5, 1.5, 2.5, 3.5]) for (const m of tn) ev.push({ t: T(bar, b), i: 'epiano', m: m + 12, d: beat * 0.35, v: 0.32 });
      if (bar >= 2) { ev.push({ t: T(bar, 0), i: 'glock', m: mel[bar], d: 1, v: 0.35 }, { t: T(bar, 1.5), i: 'glock', m: mel[(bar + 3) % 8], d: 1, v: 0.28 }, { t: T(bar, 2.5), i: 'glock', m: mel[(bar + 5) % 8], d: 1, v: 0.28 }); }
      if (bar % 4 === 0) ev.push({ t: T(bar, 0), i: 'crash', v: 0.6 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'acqua', bpm, beat, length: T(bars, 0), events: ev };
  }
  // "Tramonto" – ruhiges Klavier
  function sunsetSong() {
    const bpm = 68, beat = 60 / bpm, bars = 8, T = (bar, b) => (bar * 4 + b) * beat;
    const ch = [[41, [65, 69, 72, 77]], [45, [64, 69, 72, 76]], [46, [65, 70, 74, 77]], [48, [64, 67, 72, 76]]], ev = [];
    for (let bar = 0; bar < bars; bar++) {
      const [root, tn] = ch[bar % 4];
      ev.push({ t: T(bar, 0), i: 'bass', m: root - 12, d: beat * 3.8, v: 0.4 });
      for (const m of tn.slice(0, 3)) ev.push({ t: T(bar, 0), i: 'strings', m: m - 12, d: beat * 3.9, v: 0.55 });
      [0, 1, 2, 3, 2, 1, 2, 3].forEach((k, e) => ev.push({ t: T(bar, e / 2), i: 'piano', m: tn[k], d: beat * 1.1, v: 0.36 }));
      if (bar >= 2) ev.push({ t: T(bar, 0), i: 'piano', m: tn[3] + 12, d: beat * 2.6, v: 0.45 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'tramonto', bpm, beat, length: T(bars, 0), events: ev };
  }

  // ---------------------------------------------------------------------------
  // Gerüst (wie in den anderen Kapiteln)
  // ---------------------------------------------------------------------------
  Ch.start = function () {
    const him = C.create('him', sv().him, 'casual'), her = C.create('her', sv().her, 'casual');
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'shore', him, her, extras: [], letter: 1, fade: 1, fadeTo: 0, shake: 0,
      ready: [false, false], readyT: 0, dlg: null, banner: null, bannerT: 0, chatter: [],
      stats: { boatT: 0, bumps: 0, swans: 0, bottles: 0, bottleMax: 0, onBeat: 0, strokes: 0, waves: 0, wavesOk: 0, bonus: 0, bonusMax: 0, airs: 0, bonks: 0, wipeouts: 0, slideT: 0 },
      done: false, doneT: 0, paused: false
    };
    F.clear(); F.clearFloats(); A.stop();
    setupShore(0);
    A.play(lakeSong(), now() + 0.3, { loop: true });
    return S;
  };
  Ch.debugState = () => S;
  function go(p) { S.phase = p; S.pt = 0; S.ready = [false, false]; S.readyT = 0; }
  function banner(text, dur) { S.banner = text; S.bannerT = dur || 2.4; S.bannerMax = S.bannerT; }
  function readyCheck(events, dt, cb) {
    for (const e of events) if (e.act === 'act' && !S.ready[e.role]) { S.ready[e.role] = true; A.sfx.blip(e.role * 4); }
    if (S.ready[0] && S.ready[1]) { S.readyT += dt; if (S.readyT > 0.35) { S.ready = [false, false]; cb(); } }
  }
  function charOf(who) { return who === 'him' ? S.him : S.her; }
  function say(who, text, dur) { for (const c of S.chatter) c.t = Math.max(c.t, c.dur - 0.3); S.chatter.push({ who, text, t: 0, dur: dur || 3 }); }
  function talk(lines) { S.dlg = { lines, i: -1, chars: 0, t: 0 }; }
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
  function place(ch, x, y, s, turn, pose) { Object.assign(ch, { x, y, s, turn, back: false }); C.setPose(ch, pose || 'idle'); C.snap(ch); }

  // ---------------------------------------------------------------------------
  // A) Promenade
  // ---------------------------------------------------------------------------
  function setupShore(p) {
    S.scene = p ? 'sunset' : 'shore'; S.bg = L.buildShore(p);
    place(S.him, 830, 1000, 1.0, 0.35); place(S.her, 1030, 1000, 1.0, -0.35);
  }
  const NARR = () => ['Sommerurlaub am Luganer See.', 'Berge, Palmen, Gelato – und ganz viel Zeit zu zweit.'];
  const PROM = () => [
    { who: 'her', text: 'Schau dir das an … Berge, Palmen, der See. Wie im Film.', expr: 'happy' },
    { who: 'him', text: 'Und da unten am Steg: Tretboote.', expr: 'grin' },
    { who: 'her', text: 'Du willst doch nur, dass ich für dich trete.', expr: 'laugh' },
    { who: 'him', text: 'Zusammen! Ich links, du rechts. Wer aus dem Takt kommt, fährt im Kreis.', expr: 'happy' },
    { who: 'her', text: 'Deal. Und wer zuerst schlappmacht, zahlt das Gelato.', expr: 'grin' }
  ];

  // ---------------------------------------------------------------------------
  // B) Tretboot
  // ---------------------------------------------------------------------------
  const BOAT_L = 15000, BOAT_MAX = 80, FOV_B = 520, BOAT_Y = 985;
  const NOTES = ['„Gelato um vier?“', '„Du hast schöne Augen. Und Waden.“', '„Links ist da, wo der Daumen rechts ist.“', '„Ciao bella!“', '„Wer das liest, muss den anderen küssen.“', '„Achtung, hier wohnt ein beleidigter Schwan.“', '„Ti amo (sagt Google)“', '„Treten ist das neue Tanzen.“'];
  function setupBoat() {
    S.scene = 'boat'; S.view = L.buildLakeView(); S.water = L.buildLakeWater();
    const r = Z.rng(707), objs = [];
    let z = 1500, nb = 0;
    while (z < BOAT_L - 700) {
      const k = r();
      if (k < 0.36) objs.push({ kind: 'buoy', x: (r() - 0.5) * 1100, z });
      else if (k < 0.58) objs.push({ kind: 'swan', x: (r() - 0.5) * 900, z, vx: (r() < 0.5 ? -1 : 1) * (40 + r() * 50) });
      else { objs.push({ kind: 'bottle', x: (r() - 0.5) * 1000, z, note: NOTES[nb % NOTES.length] }); nb++; }
      if (r() < 0.35) objs.push({ kind: 'bottle', x: (r() - 0.5) * 1000, z: z + 200, note: NOTES[(nb++) % NOTES.length] });
      z += 380 + r() * 300;
    }
    for (const fz of [BOAT_L * 0.33, BOAT_L * 0.7]) objs.push({ kind: 'ferry', x: -2200, z: fz, active: false }, { kind: 'wave', x: 0, z: fz - 260, amp: 0, done: false });
    S.stats.bottleMax = objs.filter(o => o.kind === 'bottle').length;
    S.boat = { bx: 0, bz: 0, a: 0, v: [0, 0], last: [null, null], rot: [0, 0], rock: 0, rockV: 0, objs, t0: now(), time: 0, pulse: [0, 0], hint: [0, 0], fwd: 0, warn: 0 };
    for (const ch of [S.him, S.her]) { ch.back = true; ch.s = 0.6; C.setPose(ch, 'sit'); C.snap(ch); }
    S.boat.lines = [[2200, 'her', 'Wir sind ja ein richtiges Team!'], [5200, 'him', 'Schau mal, die Fähre nach Morcote!'], [8000, 'her', 'Meine Beine brennen. Aber schön!'], [11500, 'him', 'Das Gelato ist mir sicher.'], [13600, 'her', 'Fast da – letzter Sprint!']].map(([z, who, text]) => ({ z, who, text, shown: false }));
  }
  function songT(tEvt) { return tEvt - S.boat.t0 - A.outLatency() - (sv().offset || 0) / 1000; }
  function updateBoat(dt, events, playing) {
    const B = S.boat, win = [0.11, 0.085, 0.06][sv().difficulty], half = LAKE_BEAT / 2;
    if (playing) {
      B.time += dt;
      for (const e of events) {
        if (e.act !== 'left' && e.act !== 'right') continue;
        const r = e.role;
        if (e.act === B.last[r]) { B.hint[r] = 1; continue; }   // nicht abwechselnd
        B.last[r] = e.act;
        const st = songT(e.t), ph = st / half, off = Math.abs(ph - Math.round(ph)) * half;
        S.stats.strokes++;
        if (off < win) { B.v[r] = Math.min(1.5, B.v[r] + 0.3); S.stats.onBeat++; B.pulse[r] = 1; }
        else B.v[r] = Math.min(1.5, B.v[r] + 0.06);
        C.overlay(r ? S.her : S.him, { lean: r ? 0.05 : -0.05, bob: 0.01 }, 0.12);
      }
    }
    for (let i = 0; i < 2; i++) { B.v[i] *= Math.exp(-0.9 * dt); B.rot[i] += B.v[i] * dt * 7; B.pulse[i] = Math.max(0, B.pulse[i] - dt * 4); B.hint[i] = Math.max(0, B.hint[i] - dt * 2); }
    B.fwd = (B.v[0] + B.v[1]) * 190 + (playing ? 15 : 0);
    // Lenkung: er sitzt links, sie rechts. Tritt er schneller, dreht das Boot nach rechts.
    const da = (B.v[0] - B.v[1]) * 1.25 - B.a * 0.55;
    B.a = Z.clamp(B.a + da * dt, -1, 1);
    B.bx += Math.sin(B.a) * B.fwd * dt; B.bz += Math.cos(B.a) * B.fwd * dt;
    if (Math.abs(B.bx) > 820) { B.bx = Math.sign(B.bx) * 820; B.a *= -0.4; B.v[0] *= 0.6; B.v[1] *= 0.6; bump('Ufer!', '#ffd6a0'); }
    B.rockV += (-B.rock * 30 - B.rockV * 3) * dt; B.rock += B.rockV * dt;
    // Objekte
    for (const o of B.objs) {
      if (o.kind === 'swan') { o.x += o.vx * dt; if (Math.abs(o.x) > 700) o.vx *= -1; }
      if (o.kind === 'ferry') {
        if (!o.active && B.bz > o.z - 3200) o.active = true;
        if (o.active) o.x += 520 * dt;
        if (o.active && o.x > -600 && !o.waved) { o.waved = true; const w = B.objs.find(q => q.kind === 'wave' && Math.abs(q.z - (o.z - 260)) < 1); if (w) w.amp = 1; A.sfx.whoosh(); }
        continue;
      }
      if (o.hit || o.kind === 'wave' && (o.done || o.amp <= 0)) continue;
      const dz = o.z - B.bz, dx = o.x - B.bx;
      if (o.kind === 'wave') {
        if (dz < 0) {
          o.done = true; S.stats.waves++;
          if (held(0).up && held(1).up) { S.stats.wavesOk++; F.float(960, 640, 'Festgehalten! ♥', '#ffe28a', 44, 1); A.sfx.sparkle(); B.rockV += 2; }
          else { B.rockV += 7; B.v[0] *= 0.55; B.v[1] *= 0.55; S.shake = 0.35; F.float(960, 640, 'Welle!', '#bfe4ff', 48, 0.9); A.sfx.splash(); C.express(S.her, 'surprised', 1); C.express(S.him, 'surprised', 1); for (let k = 0; k < 30; k++) F.emit({ x: 760 + Math.random() * 400, y: BOAT_Y - 40, vx: (Math.random() - 0.5) * 500, vy: -300 - Math.random() * 400, g: 1300, k: 6, s: 6, c: '#cfeaff', life: 1 }); }
        }
        continue;
      }
      if (Math.abs(dz) < 55) {
        const rad = o.kind === 'bottle' ? 120 : o.kind === 'swan' ? 130 : 95;
        if (Math.abs(dx) < rad) {
          o.hit = true;
          if (o.kind === 'bottle') { S.stats.bottles++; A.sfx.pickup(); F.float(960, 560, 'Flaschenpost: ' + o.note, '#fff3d6', 30, 2.2); F.burst(960, BOAT_Y - 120, 14, { k: 3, s: 10, c: '#fff4c8', sp: 260, life: 0.7, add: true }); }
          else if (o.kind === 'swan') { S.stats.swans++; B.v[0] *= 0.45; B.v[1] *= 0.45; B.rockV += 4; A.sfx.ouch(); bump('Schwan beleidigt!', '#ffffff'); F.burst(960, BOAT_Y - 160, 12, { k: 0, s: 6, c: '#ffffff', sp: 300, g: 400, life: 0.9 }); }
          else { S.stats.bumps++; B.v[0] *= 0.4; B.v[1] *= 0.4; B.rockV += 5; A.sfx.thump(0.8); bump('Boing!', '#ffb0a0'); }
        }
      }
    }
    for (const l of B.lines) if (!l.shown && B.bz > l.z) { l.shown = true; say(l.who, l.text, 2.8); }
    // Welle nähert sich? → Hinweis
    const wv = B.objs.find(o => o.kind === 'wave' && o.amp > 0 && !o.done && o.z - B.bz < 900);
    B.warn = wv ? 1 : Math.max(0, B.warn - dt * 2);
    // Kielwasser
    if (B.fwd > 60 && Math.random() < dt * 30) for (const sx of [-225, 225]) F.emit({ x: 960 + sx, y: BOAT_Y + 4, vx: sx * 0.3 + (Math.random() - 0.5) * 60, vy: 40 + Math.random() * 40, k: 0, s: 5 + Math.random() * 5, s1: 14, c: 'rgba(235,248,255,0.8)', life: 0.9, drag: 1.5, a: 0.7 });
    for (let i = 0; i < 2; i++) { const ch = i ? S.her : S.him; ch.expr = B.v[i] > 1 ? 'focus' : B.v[i] > 0.4 ? 'happy' : ch.expr; }
    if (playing && (B.bz >= BOAT_L || B.time >= BOAT_MAX)) {
      S.stats.boatT = B.time;
      if (B.bz >= BOAT_L) { banner('Angekommen!', 2); A.sfx.cheer(0.5); F.burst(960, 500, 40, { k: 2, s: 10, c: F.confetti(), sp: 480, up: 200, g: 500, life: 2.2, drag: 1 }); }
      else banner('Der Bootsverleih winkt – Zeit ist um!', 2.4);
      return true;
    }
    return false;
  }
  function bump(text, col) { S.shake = 0.3; F.float(960, 700, text, col, 40, 0.9); C.express(S.him, 'surprised', 0.8); C.express(S.her, 'surprised', 0.8); }
  const BOAT_END = () => [
    { who: 'her', text: 'Geschafft! Wir sind ein richtig gutes Tret-Team.', expr: 'happy' },
    S.stats.swans ? { who: 'him', text: 'Nur der Schwan ist immer noch beleidigt.', expr: 'grin' } : { who: 'him', text: 'Und kein einziger Schwan hat uns erwischt.', expr: 'grin' },
    { who: 'her', text: 'Moment … warum blubbert das Wasser neben dir?', expr: 'surprised', fx: () => { S.bubbles = 2.2; A.sfx.glug(); } },
    { who: 'him', text: 'Das … war ein Fisch. Ein großer.', expr: 'nervous' },
    { who: 'her', text: 'Stinker!', expr: 'laugh', fx: () => { A.sfx.laugh(2); S.shake = 0.2; } },
    { who: 'him', text: 'Hier gibt es Hechte. Weiß doch jeder.', expr: 'grin' }
  ];

  // ---------------------------------------------------------------------------
  // C) Aquapark: Warteschlange
  // ---------------------------------------------------------------------------
  const DECK = 812;
  function setupPark(queue) {
    S.scene = 'park'; S.bg = L.buildPark();
    place(S.him, 1040, DECK, 0.62, 0.3); place(S.her, 1160, DECK, 0.62, -0.3);
    if (queue) {
      const looks = [
        { role: 'him', look: { skin: 2, hair: 0, style: 'kurz', eyes: 0, topHex: '#e85a4a', pants: '#2a3a5a' }, x: 1250 },
        { role: 'her', look: { skin: 0, hair: 5, style: 'zopf', eyes: 1, topHex: '#5ec8b0', pants: '#384868' }, x: 1340 },
        { role: 'him', look: { skin: 4, hair: 1, style: 'locken', eyes: 0, topHex: '#ffd25a', pants: '#303040' }, x: 1440 }
      ];
      S.extras = looks.map(e => { const ch = C.create(e.role, e.look, 'casual'); place(ch, e.x, DECK, 0.6, -0.35); return ch; });
    } else S.extras = [];
  }
  const PARK_NARR = () => ['Am nächsten Tag: Ausflug nach Mailand.', 'Ziel: der Aquapark. Ziel im Ziel: die größte Rutsche.'];
  const QUEUE = () => [
    { who: 'him', text: 'Da ist sie. Die Doppelreifen-Röhre. Achtzehn Meter.', expr: 'focus' },
    { who: 'her', text: 'Von hier unten sieht die gar nicht so hoch aus …', expr: 'smile' },
    { who: 'her', text: 'Gaki!', expr: 'grin', fx: () => { S.tug = 1; A.sfx.pop(); C.overlay(S.her, { aL1: -1.3, aL2: -1.5, lean: -0.08 }, 0.6); C.overlay(S.him, { lean: 0.1, aR1: 0.6, aR2: 0.9 }, 0.5); } },
    { who: 'him', text: 'Gaki!', expr: 'laugh', fx: () => { A.sfx.laugh(2); C.bounce(S.him, 1); C.bounce(S.her, 1); F.burst(1100, DECK - 260, 10, { k: 1, s: 10, c: '#ff7aa8', sp: 160, up: 60, life: 1.2 }); } },
    { who: 'her', text: 'Okay. Du links, ich rechts – und wir lehnen uns zusammen in die Kurven.', expr: 'happy' },
    { who: 'him', text: 'Und bei den Buckeln springen wir gleichzeitig. Bereit?', expr: 'grin' }
  ];

  // ---------------------------------------------------------------------------
  // D) Röhrenrutsche (Pseudo-3D)
  // ---------------------------------------------------------------------------
  const SEG = 200, R_TUBE = 480, FOV_S = 900, RIDER_Z = 900, DRAW = 64, VPY = 330, CAMH = 180;
  function buildTrack() {
    // [Länge, Kurve, Tunnel, Buckel-Abstand]
    const plan = [[18, 0, 0, 0], [30, 0.5, 0, 0], [24, -0.6, 0, 9], [20, 0, 1, 0], [34, 1.0, 1, 0], [30, -1.0, 1, 0], [22, 0, 0, 7], [30, 0.75, 0, 0], [30, -0.8, 0, 10], [26, 0, 1, 8], [36, -1.1, 1, 0], [28, 1.1, 1, 0], [20, 0.3, 0, 6], [28, -0.6, 0, 0], [22, 0, 0, 0]];
    const segs = [], r = Z.rng(3301);
    let prev = 0;
    for (const [len, curve, tunnel, bumpEvery] of plan) {
      for (let i = 0; i < len; i++) {
        const k = Math.min(1, i / 6, (len - i) / 6);
        const cv = prev + (curve - prev) * Math.min(1, i / 6);
        segs.push({ curve: cv * (0.35 + 0.65 * Math.max(k, 0.6)), tunnel: !!tunnel, bump: bumpEvery > 0 && i > 2 && i % bumpEvery === 0 && i < len - 3, item: null, hit: false });
      }
      prev = curve;
    }
    // Splash-Boni: in Kurven an der Wand (Mut!), sonst unten
    for (let i = 14; i < segs.length - 10; i += 9 + Math.floor(r() * 5)) {
      if (segs[i].bump) continue;
      const cv = segs[i].curve;
      segs[i].item = { th: Math.abs(cv) > 0.4 ? -Math.sign(cv) * (0.45 + r() * 0.35) * -1 : (r() - 0.5) * 1.1, got: false };
    }
    return segs;
  }
  function setupSlide() {
    S.scene = 'slide';
    const segs = buildTrack();
    S.stats.bonusMax = segs.filter(s => s.item).length;
    S.sl = { segs, pos: 0, speed: 1600, th: 0, thV: 0, jy: 0, jv: 0, jreq: [-9, -9], wipe: 0, spin: 0, lean: 0, hop: 0, lights: 0, warn: 0, end: segs.length * SEG };
    for (const ch of [S.him, S.her]) { ch.back = true; ch.s = 0.42; C.setPose(ch, 'sit'); C.snap(ch); }
  }
  function segAt(z) { const s = S.sl.segs; return s[Z.clamp(Math.floor(z / SEG), 0, s.length - 1)]; }
  function updateSlide(dt, events) {
    const P = S.sl, diff = sv().difficulty;
    S.stats.slideT += dt;
    const sg = segAt(P.pos + RIDER_Z);
    // Tempo: wird schneller, in Tunneln noch mehr
    const target = (sg.tunnel ? 2700 : 2250) + Math.min(350, P.pos / 220);
    P.speed = Z.damp(P.speed, P.wipe > 0 ? 1200 : target, 0.9, dt);
    const prevPos = P.pos;
    P.pos += P.speed * dt;
    // Lehnen: rechts positiv; beide zählen
    const h0 = held(0), h1 = held(1);
    const lean = ((h0.right ? 1 : 0) + (h1.right ? 1 : 0)) - ((h0.left ? 1 : 0) + (h1.left ? 1 : 0));
    P.lean = Z.damp(P.lean, lean / 2, 10, dt);
    if (P.wipe > 0) {
      P.wipe -= dt; P.spin += dt * 14; P.th = Z.damp(P.th, 0, 4, dt); P.thV = 0;
    } else {
      const cf = [2.0, 2.5, 2.9][diff];
      const acc = -sg.curve * cf * (P.speed / 2800) + lean * 1.45 - Math.sin(P.th) * 3.0;
      P.thV = (P.thV + acc * dt) * Math.exp(-1.7 * dt);
      P.th += P.thV * dt;
      if (Math.abs(P.th) > 1.38) {
        P.wipe = 1.1; S.stats.wipeouts++; A.sfx.stumble(); A.sfx.splash(); S.shake = 0.5;
        F.float(960, 420, ['Überschlag!', 'Zu hoch!', 'Waaah!'][S.stats.wipeouts % 3], '#ffd0e0', 56, 1);
        C.express(S.him, 'shock', 1.2); C.express(S.her, 'shock', 1.2);
      }
    }
    // Springen: beide ↑ kurz nacheinander
    for (const e of events) if (e.act === 'up') {
      P.jreq[e.role] = e.t;
      if (Math.abs(P.jreq[0] - P.jreq[1]) < 0.4 && P.jy === 0 && P.wipe <= 0) { P.jv = 1050; P.jreq = [-9, -9]; A.sfx.jump(); C.overlay(S.him, 'cheer', 0.6); C.overlay(S.her, 'cheer', 0.6); }
      else if (P.jy === 0) { P.hop = 0.25; }
    }
    if (P.jy > 0 || P.jv > 0) { P.jv -= 2600 * dt; P.jy = Math.max(0, P.jy + P.jv * dt); if (P.jy === 0) { P.jv = 0; A.sfx.puddle(); } }
    P.hop = Math.max(0, P.hop - dt);
    // Ereignisse beim Überfahren von Segmenten
    const a = Math.floor((prevPos + RIDER_Z) / SEG), b = Math.floor((P.pos + RIDER_Z) / SEG);
    for (let i = a + 1; i <= b && i < P.segs.length; i++) {
      const s = P.segs[i];
      if (s.bump && !s.hit) {
        s.hit = true;
        if (P.jy > 40) { S.stats.airs++; F.float(960, 380, 'Abgehoben! ✦', '#ffe28a', 52, 0.9); A.sfx.sparkle(); F.burst(960, 760, 22, { k: 6, s: 6, c: '#bfeaff', sp: 420, up: 200, g: 1400, life: 0.9 }); }
        else { S.stats.bonks++; P.speed *= 0.82; S.shake = 0.35; A.sfx.thump(0.7); F.float(960, 420, 'Holper!', '#ffc0a0', 44, 0.8); P.thV += (Math.random() - 0.5) * 2; }
      }
      if (s.item && !s.item.got && P.wipe <= 0 && P.jy < 60) {
        if (Math.abs(P.th - s.item.th) < 0.34) { s.item.got = true; S.stats.bonus++; A.sfx.pickup(); F.float(960 + Math.sin(P.th) * 380, 560, '+1 Splash', '#9ee8ff', 36, 0.7); }
      }
    }
    // Buckel-Warnung
    let warn = 0; for (let k = 2; k < 14; k++) { const s = segAt(P.pos + RIDER_Z + k * SEG); if (s.bump && !s.hit) { warn = 1; break; } }
    P.warn = warn;
    P.lights += dt * (sg.tunnel ? 3 : 1);
    // Gischt am Reifen
    if (Math.random() < dt * 40) {
      const [rx, ry] = riderScreen();
      F.emit({ x: rx + (Math.random() - 0.5) * 140, y: ry + 10, vx: (Math.random() - 0.5) * 300, vy: 100 + Math.random() * 200, g: 600, k: 6, s: 4 + Math.random() * 3, c: '#d8f4ff', life: 0.5, a: 0.8 });
    }
    // Stimmung
    const fear = Math.abs(P.th) > 0.9;
    for (const ch of [S.him, S.her]) if (!ch.exprT) ch.expr = fear ? 'surprised' : sg.tunnel ? 'grin' : 'laugh';
    if (sg.tunnel && !P.saidTunnel) { P.saidTunnel = true; say('her', 'Waaah, ist das dunkel!', 2); }
    return P.pos + RIDER_Z >= P.end;
  }
  // Projektionsdaten der Ringe (wird von Update und Zeichnen geteilt)
  function rings() {
    const P = S.sl, i0 = Math.floor(P.pos / SEG), frac = (P.pos % SEG) / SEG, out = [];
    let x = 0, dx = 0;
    const base = segAt(P.pos);
    dx = -base.curve * frac * 26;
    for (let k = 0; k <= DRAW; k++) {
      const idx = i0 + k; if (idx >= P.segs.length + 6) break;
      const z = (k - frac) * SEG + 60;
      if (z < 40) { continue; }
      const sg = P.segs[Math.min(idx, P.segs.length - 1)];
      const sc = FOV_S / z;
      out.push({ idx, z, sc, x, sg, end: idx >= P.segs.length });
      dx += sg.curve * 26; x += dx;
    }
    // Bildschirmkoordinaten + Einschluss (die Röhre verschwindet hinter der Kurve)
    const camX = interpX(out, RIDER_Z);
    let prev = null;
    for (const r of out) {
      r.R = R_TUBE * r.sc;
      r.cx = 960 + (r.x - camX) * r.sc * 0.9;
      r.cy = VPY + CAMH * r.sc + Math.sin(r.idx * 0.35) * 30 * r.sc;
      if (prev) {
        const ddx = r.cx - prev.cx, ddy = r.cy - prev.cy, d = Math.hypot(ddx, ddy), lim = Math.max(0, prev.R - r.R - 2);
        if (d > lim) { r.cx = prev.cx + ddx / d * lim; r.cy = prev.cy + ddy / d * lim; r.hidden = true; }
        if (prev.hidden) r.hidden = true;
      }
      prev = r;
    }
    return out;
  }
  function interpX(out, z) { for (let i = 1; i < out.length; i++) if (out[i].z >= z) { const a = out[i - 1], b = out[i], k = (z - a.z) / (b.z - a.z); return a.x + (b.x - a.x) * k; } return 0; }
  function riderScreen() {
    const P = S.sl, sc = FOV_S / RIDER_Z, R = R_TUBE * sc, cy = VPY + CAMH * sc + Math.sin(((P.pos + RIDER_Z) / SEG) * 0.35) * 30 * sc;
    const r = R - 40 - P.jy * sc * 0.5 - P.hop * 40;
    return [960 + Math.sin(P.th) * r, cy + Math.cos(P.th) * r];
  }

  // ---------------------------------------------------------------------------
  // E) Platscher + F) Sonnenuntergang
  // ---------------------------------------------------------------------------
  const SPLASH_X = 900;
  function setupSplash() {
    setupPark(false);
    S.scene = 'pool';
    place(S.him, SPLASH_X - 95, 1380, 0.86, 0.35); place(S.her, SPLASH_X + 95, 1380, 0.86, -0.35);
    S.pop = 0;
    A.sfx.splash(); A.sfx.splash(); S.shake = 0.6;
    for (let k = 0; k < 90; k++) F.emit({ x: SPLASH_X + (Math.random() - 0.5) * 160, y: 880, vx: (Math.random() - 0.5) * 900, vy: -500 - Math.random() * 900, g: 1500, k: 6, s: 5 + Math.random() * 7, c: Math.random() < 0.5 ? '#e8faff' : '#9fe4ff', life: 1.6, drag: 0.3 });
    for (let k = 0; k < 8; k++) F.emit({ x: SPLASH_X, y: 880, k: 4, s: 160 + k * 40, c: 'rgba(255,255,255,0.7)', life: 0.6 + k * 0.12 });
  }
  const POOL = () => [
    { who: 'her', text: 'NOCHMAL!', expr: 'laugh' },
    S.stats.wipeouts > 1 ? { who: 'him', text: 'Wir haben uns ' + S.stats.wipeouts + '-mal überschlagen. Ich hab Wasser im Gehirn.', expr: 'laugh' } : { who: 'him', text: 'Wir waren wie ein Formel-1-Team. Nur nasser.', expr: 'grin' },
    { who: 'her', text: 'Ich hab die ganze Zeit geschrien.', expr: 'happy' },
    { who: 'him', text: 'Ich auch. Aber sehr männlich.', expr: 'grin', fx: () => A.sfx.laugh(1) }
  ];
  const SUNSET = () => [
    { who: 'her', text: 'Was für ein Tag.', expr: 'calm' },
    { who: 'him', text: 'Tretboot, Rutsche, Gelato … und du.', expr: 'shy' },
    { who: 'her', text: 'Ich hab immer noch Wasser im Ohr.', expr: 'laugh' },
    { who: 'her', text: 'Aber ich würd\'s sofort wieder machen. Mit dir.', expr: 'love' }
  ];

  // ---------------------------------------------------------------------------
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    S.shake = Math.max(0, S.shake - dt);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    C.update(S.him, dt); C.update(S.her, dt); for (const e of S.extras) C.update(e, dt);
    F.update(dt); F.updateFloats(dt);
    for (let i = S.chatter.length - 1; i >= 0; i--) { S.chatter[i].t += dt; if (S.chatter[i].t > S.chatter[i].dur) S.chatter.splice(i, 1); }
    S.fade = Math.max(0, S.fade - dt * 1.6);
    if (S.bubbles > 0) { S.bubbles -= dt; if (Math.random() < dt * 14) F.emit({ x: 960 - 250 + (Math.random() - 0.5) * 40, y: BOAT_Y + 10, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 40, k: 4, s: 10 + Math.random() * 10, c: 'rgba(230,250,255,0.9)', life: 0.8 }); }
    if (S.tug > 0) S.tug = Math.max(0, S.tug - dt * 1.5);
    switch (S.phase) {
      case 'title': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': narr(dt, confirm, NARR(), () => { go('prom'); talk(PROM()); }); break;
      case 'prom': walkIdle(dt); if (S.dlg) dialog(dt, confirm, () => go('toBoat')); break;
      case 'toBoat':
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupBoat(); S.fade = 1; S.fadeTo = 0; go('readyBoat'); }
        break;
      case 'readyBoat': S.letter = Math.max(0, S.letter - dt * 2); updateBoat(dt, [], false); readyCheck(events, dt, () => { S.boat.t0 = A.current() ? A.current().start : now(); go('boat'); banner('Treten! Im Takt!', 1.6); }); break;
      case 'boat': if (updateBoat(dt, events, true)) { go('boatEnd'); S.letter = 0; } break;
      case 'boatEnd':
        updateBoat(dt, [], false); S.letter = Math.min(1, S.letter + dt * 1.5);
        if (S.pt > 1.4 && !S.dlg && !S.boatTalked) { S.boatTalked = true; talk(BOAT_END()); }
        if (S.dlg) dialog(dt, confirm, () => go('toPark'));
        break;
      case 'toPark':
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupPark(true); S.fade = 1; S.fadeTo = 0; A.play(parkSong(), now() + 0.2, { loop: true }); go('narrPark'); S.narr = null; }
        break;
      case 'narrPark': narr(dt, confirm, PARK_NARR(), () => { go('queue'); talk(QUEUE()); }); break;
      case 'queue': if (S.dlg) dialog(dt, confirm, () => go('readySlide')); break;
      case 'readySlide': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => go('toSlide')); break;
      case 'toSlide':
        S.fadeTo = Math.min(1, S.pt * 2);
        if (S.pt > 0.6) { setupSlide(); S.fade = 1; S.fadeTo = 0; go('slide'); banner('Los!', 1.2); A.sfx.whoosh(); }
        break;
      case 'slide': if (updateSlide(dt, events)) { go('flash'); A.sfx.whoosh(); } break;
      case 'flash': updateSlide(dt, []); if (S.pt > 0.5) { setupSplash(); go('splash'); } break;
      case 'splash': {
        S.pop = Math.min(1, S.pop + dt * (S.pt > 0.8 ? 1.6 : 0));
        const e = Z.ease.outBack(S.pop), y = 1380 - 315 * e;
        S.him.y = y; S.her.y = y + 4;
        if (S.pt > 0.8 && S.pt - dt <= 0.8) { C.setPose(S.him, 'cheer'); C.setPose(S.her, 'cheer'); C.express(S.him, 'laugh', 99); C.express(S.her, 'laugh', 99); A.sfx.cheer(0.6); }
        if (S.pt > 2.4) { C.setPose(S.him, 'idle'); C.setPose(S.her, 'idle'); go('pool'); talk(POOL()); }
        break;
      }
      case 'pool': poolBob(); if (S.dlg) dialog(dt, confirm, () => go('toSunset')); break;
      case 'toSunset':
        poolBob();
        S.fadeTo = Math.min(1, S.pt * 1.0);
        if (S.pt > 1.4) { setupShore(1); S.fade = 1; S.fadeTo = 0; A.play(sunsetSong(), now() + 0.3, { loop: true }); go('sunset'); talk(SUNSET()); S.letter = 0; C.setPose(S.her, 'idle', { head: 0.12, lean: 0.06 }); }
        break;
      case 'sunset': S.letter = Math.min(1, S.letter + dt * 1.2); if (S.dlg) dialog(dt, confirm, () => { go('end'); S.him.x = 880; S.her.x = 990; C.setPose(S.her, 'idle', { head: 0.2, lean: 0.14 }); C.setPose(S.him, 'idle', { aR1: 0.9, aR2: 1.6, head: -0.06 }); C.express(S.him, 'love', 99); C.express(S.her, 'calm', 99); A.sfx.heart(); }); break;
      case 'end':
        S.letter = Math.min(1, S.letter + dt * 1.2);
        if (Math.random() < dt * 2.5) F.emit({ x: 935 + Math.random() * 30, y: 700, vx: (Math.random() - 0.5) * 30, vy: -50, k: 1, s: 8 + Math.random() * 8, c: '#ff7aa8', life: 3, drag: 0.2, a: 0.85 });
        if ((S.pt > 9 || (S.pt > 5 && confirm)) && !S.done) { S.done = true; A.stop(); }
        break;
    }
    if (S.done) S.doneT += dt;
  };
  function narr(dt, confirm, list, onEnd) {
    if (!S.narr) S.narr = { i: 0, t: 0, list };
    S.narr.t += dt;
    if (S.narr.t > 3.6 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= list.length) { S.narr = null; onEnd(); } }
  }
  function walkIdle() { S.him.expr = S.him.exprT ? S.him.expr : 'smile'; }
  function poolBob() { const b = Math.sin(S.t * 2.2) * 6; S.him.y = 1065 + b; S.her.y = 1069 - b; }

  // ---------------------------------------------------------------------------
  // Zeichnen
  // ---------------------------------------------------------------------------
  Ch.draw = function (c) {
    if (!S) return;
    c.save();
    if (S.shake > 0 && sv().shake) c.translate((Math.random() - 0.5) * 18 * S.shake, (Math.random() - 0.5) * 18 * S.shake);
    if (S.scene === 'shore' || S.scene === 'sunset') drawShore(c);
    else if (S.scene === 'boat') drawBoat(c);
    else if (S.scene === 'park') drawPark(c);
    else if (S.scene === 'slide') drawSlide(c);
    else if (S.scene === 'pool') drawPool(c);
    if (S.scene !== 'boat' && S.scene !== 'slide' && S.scene !== 'pool') { F.draw(c, 0, false); c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over'; }
    c.restore();
  };
  function drawShore(c) {
    if (S.bg) c.drawImage(S.bg, 0, 0);
    // Glitzern auf dem See
    c.save(); c.globalCompositeOperation = 'lighter';
    const ev = S.scene === 'sunset';
    for (let k = 0; k < 26; k++) { const x = (k * 173.3 + Math.sin(S.t * 0.7 + k) * 30) % 1920, y = 640 + (k * 37) % 190, a = Math.max(0, Math.sin(S.t * 3 + k * 1.7)); c.fillStyle = ev ? 'rgba(255,190,120,' + a * 0.5 + ')' : 'rgba(255,255,240,' + a * 0.6 + ')'; c.fillRect(x, y, 10 + (k % 4) * 6, 2); }
    c.restore();
    // Segelboot zieht vorbei
    const bx = ((S.t * 18) % 2400) - 240;
    c.fillStyle = ev ? '#5a4060' : '#ffffff'; c.beginPath(); c.moveTo(bx, 700); c.lineTo(bx + 40, 700); c.lineTo(bx + 34, 708); c.lineTo(bx + 6, 708); c.fill();
    c.beginPath(); c.moveTo(bx + 20, 698); c.lineTo(bx + 20, 650); c.lineTo(bx + 38, 696); c.fill();
    C.draw(c, S.him, { time: S.t }); C.draw(c, S.her, { time: S.t });
    F.drawMotes(c, S.t, ev ? 0.6 : 0.35, ev ? '#ffd0a0' : '#ffffff');
  }
  function proj(B, ox, oz) {
    const dx = ox - B.bx, dz = oz - B.bz, ca = Math.cos(B.a), sa = Math.sin(B.a);
    const rx = dx * ca - dz * sa, rz = dx * sa + dz * ca;
    const sc = FOV_B / (rz + FOV_B);
    return { x: 960 + rx * sc * 1.1, y: L.HOR + (BOAT_Y - 40 - L.HOR) * sc, s: sc, rz };
  }
  function drawBoat(c) {
    const B = S.boat, v = S.view;
    // Horizont schwenkt mit dem Kurs
    const hx = Z.clamp(-440 - B.a * 620 - B.bx * 0.08, -(v.w - 1920), 0);
    c.drawImage(v.cv, hx, L.HOR - v.h);
    c.drawImage(S.water, 0, L.HOR);
    // Kräusel-Linien (bewegen sich mit der Fahrt)
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(220,240,255,0.22)';
    const step = 140, z0 = Math.ceil(B.bz / step) * step;
    for (let k = 0; k < 34; k++) {
      const z = z0 + k * step, p = proj(B, B.bx, z); if (p.rz < 5) continue;
      c.lineWidth = Math.max(1, 3 * p.s);
      const seed = (z / step) | 0;
      for (let j = 0; j < 3; j++) {
        const ox = ((seed * 97 + j * 331) % 1400) - 700, q = proj(B, B.bx + ox, z), w = 180 * q.s + 10;
        c.globalAlpha = Math.min(1, q.s * 2.2); c.beginPath(); c.moveTo(q.x - w, q.y); c.quadraticCurveTo(q.x, q.y - 3 * q.s, q.x + w, q.y); c.stroke();
      }
    }
    c.globalAlpha = 1; c.restore();
    // Objekte hinten nach vorne
    const list = [];
    for (const o of B.objs) {
      if (o.hit && o.kind !== 'buoy' && o.kind !== 'swan') continue;
      if (o.kind === 'ferry' && !o.active) continue;
      if (o.kind === 'wave' && (o.amp <= 0 || o.done)) continue;
      const p = proj(B, o.x, o.z);
      if (p.rz < -60 || p.rz > 7000) continue;
      list.push({ o, p });
    }
    list.sort((a, b) => b.p.rz - a.p.rz);
    for (const { o, p } of list) {
      if (o.kind === 'buoy') L.buoy(c, p.x, p.y, p.s * 1.3, S.t);
      else if (o.kind === 'swan') L.swan(c, p.x, p.y, p.s * 1.2, S.t, o.vx > 0 ? 1 : -1);
      else if (o.kind === 'bottle') { L.bottle(c, p.x, p.y, p.s * 1.5, S.t); if (p.rz < 3000) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (0.35 + 0.25 * Math.sin(S.t * 5 + o.z)) * Math.min(1, p.s * 3); c.translate(p.x, p.y - 8 * p.s); c.scale(p.s * 1.6, p.s * 1.6); F.drawSprite(c, glowSprite(), 0, 0); c.restore(); } }
      else if (o.kind === 'ferry') L.ferry(c, p.x, p.y, p.s * 1.4, 1);
      else if (o.kind === 'wave') drawWave(c, B, o);
    }
    // Boot mit den beiden (von hinten)
    const rock = B.rock * 0.06 + B.a * 0.05;
    L.pedalBoatBack(c, 960, BOAT_Y, 1, B.rot[0], B.rot[1], rock, () => {
      c.save(); c.beginPath(); c.rect(-400, -400, 800, 360); c.clip(); c.translate(-960, -BOAT_Y);
      S.him.x = 875; S.her.x = 1045; S.him.y = S.her.y = BOAT_Y - 30;
      S.him.pose.bob = Math.sin(B.rot[0]) * 0.008; S.her.pose.bob = Math.sin(B.rot[1]) * 0.008;
      C.draw(c, S.him, { time: S.t, noShadow: true }); C.draw(c, S.her, { time: S.t, noShadow: true });
      c.restore();
    });
    F.draw(c, 0, false); c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
  }
  function glowSprite() {
    return F.blurSprite('ch7glow', 0, 0, 0, null, () => {
      const cv = Z.mkCanvas(160, 160), x = cv.getContext('2d'), gr = x.createRadialGradient(80, 80, 2, 80, 80, 78);
      gr.addColorStop(0, 'rgba(255,246,200,0.9)'); gr.addColorStop(0.3, 'rgba(255,230,160,0.35)'); gr.addColorStop(1, 'rgba(255,220,140,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 160, 160); return { cv, ox: 80, oy: 80 };
    });
  }
  function drawWave(c, B, o) {
    c.save(); c.strokeStyle = 'rgba(240,250,255,0.85)'; c.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const z = o.z - j * 90;
      c.beginPath(); let first = true;
      for (let x = -1100; x <= 1100; x += 110) {
        const p = proj(B, x, z); if (p.rz < 10) { first = true; continue; }
        const yy = p.y - Math.sin(x * 0.01 + S.t * 4) * 10 * p.s - 14 * p.s;
        if (first) { c.moveTo(p.x, yy); first = false; } else c.lineTo(p.x, yy);
        c.lineWidth = Math.max(2, 10 * p.s);
      }
      c.stroke();
    }
    c.restore();
  }
  function drawPark(c) {
    if (S.bg) c.drawImage(S.bg, 0, 0);
    drawPoolWaves(c);
    for (const e of S.extras) C.draw(c, e, { time: S.t });
    C.draw(c, S.him, { time: S.t }); C.draw(c, S.her, { time: S.t });
    if (S.tug > 0) { // „Zupf!“-Linien am Ärmel
      const [hx, hy] = C.handWorld(S.him, 1);
      c.save(); c.globalAlpha = S.tug; c.strokeStyle = '#ffe28a'; c.lineWidth = 4; c.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const a = -0.6 + k * 0.6; c.beginPath(); c.moveTo(hx + Math.cos(a) * 30, hy - 30 + Math.sin(a) * 30); c.lineTo(hx + Math.cos(a) * 52, hy - 30 + Math.sin(a) * 52); c.stroke(); }
      c.restore();
    }
  }
  function drawPoolWaves(c) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 40; k++) { const x = (k * 97 + S.t * (20 + k % 5 * 8)) % 2000 - 40, y = 840 + (k * 41) % 230, a = 0.08 + 0.08 * Math.sin(S.t * 2 + k); c.fillStyle = 'rgba(220,255,255,' + a + ')'; c.beginPath(); c.ellipse(x, y, 50 + (k % 3) * 20, 5, 0, 0, 6.283); c.fill(); }
    c.restore();
  }
  function drawPool(c) {
    if (S.bg) c.drawImage(S.bg, 0, 0);
    drawPoolWaves(c);
    C.draw(c, S.him, { time: S.t, noShadow: true }); C.draw(c, S.her, { time: S.t, noShadow: true });
    L.drawPoolFront(c, S.t, 905);
    F.draw(c, 0, false); c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
  }
  const STRIPE_OPEN = ['#ffd23f', '#f4b82a'], STRIPE_TUN = ['#28306e', '#1f2558'], LED = ['#ff5d8f', '#5ee6ff', '#ffd23f', '#a78bff'];
  function drawSlide(c) {
    const P = S.sl, rs = rings();
    const tunnelNow = segAt(P.pos + RIDER_Z).tunnel;
    // Himmel
    const sk = c.createLinearGradient(0, 0, 0, 700); sk.addColorStop(0, '#3a8fe6'); sk.addColorStop(1, '#bfe6fb');
    c.fillStyle = sk; c.fillRect(0, 0, 1920, 1080);
    c.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 5; k++) { const x = (k * 470 - P.pos * 0.02) % 2300; const xx = x < -200 ? x + 2300 : x; c.beginPath(); c.ellipse(xx, 120 + (k % 3) * 60, 120, 30, 0, 0, 6.283); c.fill(); }
    // Ringe: nah (groß) zuerst, fern (klein) darüber
    for (const r of rs) {
      if (r.end) { // Licht am Ende
        c.save(); c.globalCompositeOperation = 'lighter';
        const gl = c.createRadialGradient(r.cx, r.cy, 1, r.cx, r.cy, r.R * 1.2); gl.addColorStop(0, 'rgba(255,255,255,0.95)'); gl.addColorStop(1, 'rgba(160,230,255,0)');
        c.fillStyle = gl; c.beginPath(); c.arc(r.cx, r.cy, r.R * 1.2, 0, 6.283); c.fill(); c.restore();
        break;
      }
      const col = (r.sg.tunnel ? STRIPE_TUN : STRIPE_OPEN)[r.idx % 2];
      c.fillStyle = r.sg.bump ? (r.idx % 2 ? '#1a1a1a' : '#ffd23f') : col;
      c.beginPath();
      if (r.sg.tunnel) c.arc(r.cx, r.cy, r.R, 0, 6.283); else c.arc(r.cx, r.cy, r.R, -0.05, Math.PI + 0.05);
      c.fill();
      // Wasserrinne
      c.fillStyle = r.sg.tunnel ? (r.idx % 2 ? '#2f4fa0' : '#2a4790') : (r.idx % 2 ? '#8fdcff' : '#7fd2fa');
      c.beginPath(); c.arc(r.cx, r.cy, r.R, Math.PI / 2 - 0.38, Math.PI / 2 + 0.38); c.arc(r.cx, r.cy, r.R * 0.9, Math.PI / 2 + 0.3, Math.PI / 2 - 0.3, true); c.fill();
      if (!r.sg.tunnel && r.sc > 0.1) { c.fillStyle = r.idx % 2 ? '#e09a1a' : '#eaa828'; for (const a0 of [-0.05, Math.PI - 0.07]) { c.beginPath(); c.arc(r.cx, r.cy, r.R, a0, a0 + 0.12); c.arc(r.cx, r.cy, r.R * 0.96, a0 + 0.12, a0, true); c.fill(); } }
      if (r.sg.tunnel && r.idx % 3 === 0) { // LED-Ring
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * 6.283 + 0.2, colL = LED[(k + Math.floor(P.lights)) % 4];
          c.fillStyle = colL; c.beginPath(); c.arc(r.cx + Math.cos(a) * r.R * 0.97, r.cy + Math.sin(a) * r.R * 0.97, Math.max(1.5, 9 * r.sc), 0, 6.283); c.fill();
        }
      }
      // Splash-Bonus auf der Wand
      if (r.sg.item && !r.sg.item.got && r.sc > 0.12) {
        const a = r.sg.item.th, ix = r.cx + Math.sin(a) * r.R * 0.86, iy = r.cy + Math.cos(a) * r.R * 0.86, s = 60 * r.sc;
        c.save(); c.translate(ix, iy); c.rotate(-a);
        c.fillStyle = '#4fd0ff'; c.beginPath(); c.moveTo(0, -s * 1.4); c.quadraticCurveTo(s, -s * 0.1, 0, s * 0.6); c.quadraticCurveTo(-s, -s * 0.1, 0, -s * 1.4); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(-s * 0.25, -s * 0.3, s * 0.2, 0, 6.283); c.fill();
        c.restore();
      }
    }
    // dunkler Tunnel: Vignette
    if (tunnelNow) {
      const vg = c.createRadialGradient(960, 420, 200, 960, 420, 1100); vg.addColorStop(0, 'rgba(5,5,25,0)'); vg.addColorStop(1, 'rgba(5,5,25,0.75)');
      c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080);
    }
    // Speedlines
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = tunnelNow ? 'rgba(170,200,255,0.25)' : 'rgba(255,255,255,0.3)'; c.lineWidth = 3;
    const vp = rs.length > 8 ? rs[8] : { cx: 960, cy: 400 };
    for (let k = 0; k < 26; k++) {
      const a = (k * 2.399 + Math.floor(S.t * 12) * 0.7) % 6.283, ph = (S.t * 2.6 + k * 0.137) % 1;
      const r0 = 250 + ph * 900, r1 = r0 + 80 + P.speed * 0.05;
      c.globalAlpha = Math.sin(ph * Math.PI);
      c.beginPath(); c.moveTo(vp.cx + Math.cos(a) * r0, vp.cy + Math.sin(a) * r0); c.lineTo(vp.cx + Math.cos(a) * r1, vp.cy + Math.sin(a) * r1); c.stroke();
    }
    c.restore();
    // Reifen + die beiden
    const [rx, ry] = riderScreen();
    c.save(); c.translate(rx, ry); c.rotate(-P.th + P.lean * 0.15 + (P.wipe > 0 ? Math.sin(P.spin) * 0.6 : 0));
    const sq = 1 + P.jy * 0.0004;
    c.scale(sq, sq);
    c.fillStyle = 'rgba(10,40,70,0.3)'; c.beginPath(); c.ellipse(0, 26 + P.jy * 0.3, 190, 26, 0, 0, 6.283); c.fill();
    c.translate(0, -P.jy * 0.6);
    for (const [ox, col] of [[-80, '#ff7a3a'], [80, '#ffb02a']]) {
      c.fillStyle = Z.shade(col, -0.25); c.beginPath(); c.ellipse(ox, 8, 96, 34, 0, 0, 6.283); c.fill();
      c.fillStyle = col; c.beginPath(); c.ellipse(ox, 0, 96, 32, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(30,30,40,0.7)'; c.beginPath(); c.ellipse(ox, -2, 46, 14, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(ox - 30, -16, 36, 7, -0.2, 0, 6.283); c.fill();
    }
    S.him.x = -80; S.her.x = 80; S.him.y = S.her.y = 6;
    const air = P.jy > 30;
    C.setPose(S.him, air ? 'cheer' : 'sit', air ? null : { lean: P.lean * 0.3, aL1: -0.8, aL2: -1.6 - P.lean * 0.4, aR1: 0.8, aR2: 1.6 - P.lean * 0.4 });
    C.setPose(S.her, air ? 'cheer' : 'sit', air ? null : { lean: P.lean * 0.3, aL1: -0.8, aL2: -1.6 - P.lean * 0.4, aR1: 0.8, aR2: 1.6 - P.lean * 0.4 });
    C.draw(c, S.him, { time: S.t, noShadow: true }); C.draw(c, S.her, { time: S.t, noShadow: true });
    c.restore();
    // Spritzer
    F.draw(c, 0, false); c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    if (S.phase === 'flash') { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, S.pt * 2) + ')'; c.fillRect(0, 0, 1920, 1080); }
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  function panel(c, x, y, w, h, a) { c.fillStyle = 'rgba(20,6,14,' + (a || 0.74) + ')'; F.roundRect(c, x, y, w, h, 22); c.fill(); }
  function bar(c, x, y, w, v, col) { c.fillStyle = 'rgba(255,255,255,0.14)'; F.roundRect(c, x, y, w, 12, 6); c.fill(); c.fillStyle = col; F.roundRect(c, x, y, Math.max(12, w * Z.clamp(v, 0, 1)), 12, 6); c.fill(); }
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'boat') drawBoatUI(c, kh, ks);
    if (S.phase === 'slide') drawSlideUI(c, kh, ks);
    for (const ch of S.chatter) {
      const who = charOf(ch.who); let [hx, hy] = C.headWorld(who);
      if (S.scene === 'slide') { hx = 960; hy = 300; }
      const k = Math.min(1, ch.t * 5), a = ch.t > ch.dur - 0.3 ? (ch.dur - ch.t) / 0.3 : 1;
      F.bubble(c, hx, hy - 20, ch.text, { name: nm(ch.who), color: COL[ch.who], k, size: 26, maxW: 420, alpha: a });
    }
    if (S.dlg && S.dlg.i >= 0) {
      const l = S.dlg.lines[S.dlg.i], who = charOf(l.who); const [hx, hy] = C.headWorld(who);
      F.bubble(c, hx, hy - 10, l.text, { name: nm(l.who), color: COL[l.who], chars: Math.floor(S.dlg.chars), done: S.dlg.chars >= l.text.length, time: S.t, k: S.dlg.t * 5 });
    }
    F.drawFloats(c);
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, 200);
    if (S.narr) F.caption(c, S.narr.list[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (3.6 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'readyBoat') F.readyPanel(c, 'Tretboot auf dem Luganer See', [
      [s.him.name, COL.him, 'tritt links: ' + kh.left + ' / ' + kh.right + ' abwechselnd – genau im Takt der Musik (auf jeden halben Schlag). Im Takt = Tempo! Trittst du schneller als ' + s.her.name + ', dreht das Boot nach rechts.', kh.left + ' ' + kh.right],
      [s.her.name, COL.her, 'tritt rechts: ' + ks.left + ' / ' + ks.right + ' im Takt. Lenken geht nur über euer Tempo! Kommt eine Welle: beide ' + kh.up + ' + ' + ks.up + ' halten (festhalten). Flaschenpost einsammeln ♥', ks.left + ' ' + ks.right + '  ' + ks.up]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readySlide') F.readyPanel(c, 'Die Doppelreifen-Röhre', [
      [s.him.name, COL.him, 'Kurven drücken euch nach außen. Lehnt euch gemeinsam in die Kurve: ' + kh.left + ' / ' + kh.right + ' halten. Zu hoch an der Wand = Überschlag!', kh.left + ' ' + kh.right + '  ' + kh.up],
      [s.her.name, COL.her, 'Genauso mit ' + ks.left + ' / ' + ks.right + '. Bei gelb-schwarzen Buckeln: beide gleichzeitig ' + kh.up + ' + ' + ks.up + ' = abheben! Blaue Tropfen an der Wand = Splash-Bonus.', ks.left + ' ' + ks.right + '  ' + ks.up]
    ], S.ready, names, cols, keys);
    F.fade(c, Math.max(S.fade, S.fadeTo || 0));
    const cine = ['title', 'narr', 'prom', 'narrPark', 'queue', 'pool', 'sunset', 'end'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'end') {
      F.caption(c, 'Der Luganer See. Tretboot, Rutsche, Sonnenuntergang.', Math.min(1, S.pt * 1.2) * Math.min(1, (3.4 - S.pt) * 2));
      if (S.pt > 3.4) F.caption(c, 'Ein Sommer, den wir nie vergessen.', Math.min(1, (S.pt - 3.4) * 1.2), S.pt > 5 ? 'Weiter mit Leertaste / Enter' : '');
    }
    if (S.phase === 'title') F.titleCard(c, 7, 'Der Luganer See', 'Tretboot, Freunde & der Aquapark', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function pedalPanel(c, x, role, kl) {
    const B = S.boat, col = role ? COL.her : COL.him, name = role ? sv().her.name : sv().him.name;
    panel(c, x, 880, 330, 150);
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = '800 22px "Segoe UI", sans-serif'; c.fillStyle = col; c.fillText(name + (role ? ' · rechts' : ' · links'), x + 20, 906);
    // Pedale: welches ist dran?
    const next = B.last[role] === 'left' ? 'right' : 'left';
    ['left', 'right'].forEach((a, i) => {
      const px = x + 60 + i * 90, on = a === next;
      c.fillStyle = on ? Z.rgba(col, 0.55) : 'rgba(255,255,255,0.08)'; F.roundRect(c, px - 34, 930, 68, 56, 14); c.fill();
      if (on && B.hint[role] > 0) { c.strokeStyle = '#ff6b8a'; c.lineWidth = 3; c.stroke(); }
      c.font = '800 26px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = on ? '#fff' : 'rgba(255,255,255,0.45)'; c.fillText(kl[a], px, 958);
    });
    // Takt-Puls (halbe Schläge)
    const st = now() - B.t0 - A.outLatency() - (sv().offset || 0) / 1000, half = LAKE_BEAT / 2;
    const ph = ((st / half) % 1 + 1) % 1, near = Math.min(ph, 1 - ph);
    const cx = x + 270, cy = 958;
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 26, 0, 6.283); c.stroke();
    c.strokeStyle = near < 0.15 ? '#ffe28a' : col; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 26 + (1 - ph) * 30, 0, 6.283); c.globalAlpha = 0.3 + ph * 0.7; c.stroke(); c.globalAlpha = 1;
    if (B.pulse[role] > 0) { c.fillStyle = Z.rgba('#ffe28a', B.pulse[role]); c.beginPath(); c.arc(cx, cy, 22, 0, 6.283); c.fill(); }
    bar(c, x + 20, 1004, 290, B.v[role] / 1.5, col);
  }
  function drawBoatUI(c, kh, ks) {
    const B = S.boat;
    c.save();
    panel(c, 560, 24, 800, 92);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6';
    c.fillText('ZUM ANLEGESTEG', 590, 50);
    c.textAlign = 'right'; c.fillText('Flaschenpost ' + S.stats.bottles + '   ·   ' + Math.max(0, Math.ceil(BOAT_MAX - B.time)) + ' s', 1330, 50);
    bar(c, 590, 76, 740, B.bz / BOAT_L, '#7fd0ff');
    c.fillStyle = '#fff'; c.beginPath(); c.arc(590 + 740 * Z.clamp(B.bz / BOAT_L, 0, 1), 82, 9, 0, 6.283); c.fill();
    // Kurs-Anzeige
    c.save(); c.translate(960, 170); panel(c, -70, -40, 140, 80, 0.55);
    c.rotate(B.a); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -28); c.lineTo(14, 14); c.lineTo(0, 6); c.lineTo(-14, 14); c.fill(); c.restore();
    const turn = B.v[0] - B.v[1];
    if (Math.abs(turn) > 0.35) { c.textAlign = 'center'; c.font = '700 20px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillText(turn > 0 ? 'dreht nach rechts →' : '← dreht nach links', 960, 232); }
    pedalPanel(c, 40, 0, kh); pedalPanel(c, 1550, 1, ks);
    if (B.warn > 0) {
      c.globalAlpha = Math.min(1, B.warn) * (0.65 + 0.35 * Math.sin(S.t * 10));
      panel(c, 610, 270, 700, 70);
      c.textAlign = 'center'; c.font = '800 28px "Segoe UI", sans-serif'; c.fillStyle = '#bfe4ff';
      const ok = held(0).up && held(1).up;
      c.fillText(ok ? '✓ Festhalten …' : '🌊 Welle! Beide ' + kh.up + ' + ' + ks.up + ' halten!', 960, 306);
      c.globalAlpha = 1;
    }
    c.restore();
  }
  function drawSlideUI(c, kh, ks) {
    const P = S.sl;
    c.save();
    panel(c, 560, 24, 800, 92);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6';
    c.fillText('RÖHRE', 590, 50);
    c.textAlign = 'right'; c.fillText('Splash ' + S.stats.bonus + '/' + S.stats.bonusMax + '   ·   ' + Math.round(P.speed / 60) + ' km/h', 1330, 50);
    bar(c, 590, 76, 740, (P.pos + RIDER_Z) / P.end, '#ffd23f');
    // Lehn-Anzeige pro Person
    [[0, kh, 40], [1, ks, 1640]].forEach(([r, kl, x]) => {
      const h = held(r), col = r ? COL.her : COL.him;
      panel(c, x, 940, 240, 90, 0.6);
      c.textAlign = 'center'; c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = col; c.fillText(r ? sv().her.name : sv().him.name, x + 120, 960);
      ['left', 'up', 'right'].forEach((a, i) => { const on = h[a]; c.fillStyle = on ? col : 'rgba(255,255,255,0.1)'; F.roundRect(c, x + 26 + i * 66, 978, 56, 40, 10); c.fill(); c.fillStyle = on ? '#1a0610' : 'rgba(255,255,255,0.6)'; c.font = '800 20px "Segoe UI", sans-serif'; c.fillText(kl[a], x + 54 + i * 66, 999); });
    });
    // Wand-Höhe
    const wall = Math.abs(P.th) / 1.38;
    if (wall > 0.55 && P.wipe <= 0) { c.globalAlpha = 0.6 + 0.4 * Math.sin(S.t * 14); c.textAlign = 'center'; c.font = '800 30px "Segoe UI", sans-serif'; c.fillStyle = '#ff9ab8'; c.fillText(P.th > 0 ? '← Zu hoch! Lehnt euch nach links!' : 'Zu hoch! Lehnt euch nach rechts! →', 960, 200); c.globalAlpha = 1; }
    if (P.warn) { c.globalAlpha = 0.65 + 0.35 * Math.sin(S.t * 12); panel(c, 660, 236, 600, 64); c.textAlign = 'center'; c.font = '800 28px "Segoe UI", sans-serif'; c.fillStyle = '#ffe28a'; c.fillText('⚠ Buckel! Beide ' + kh.up + ' + ' + ks.up + '!', 960, 268); c.globalAlpha = 1; }
    c.restore();
  }

  // ---------------------------------------------------------------------------
  Ch.bloom = () => !S ? 0.4 : S.scene === 'sunset' ? 0.5 : S.scene === 'slide' ? 0.35 : S.scene === 'park' || S.scene === 'pool' ? 0.18 : 0.25;
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.results = function () {
    const st = S.stats;
    const beat = st.onBeat / Math.max(1, st.strokes);
    const boat = Z.clamp((st.boatT < BOAT_MAX ? 1 - (st.boatT - 45) / 60 : 0.3) - st.bumps * 0.05 - st.swans * 0.05, 0, 1) * 0.6 + Z.clamp(st.bottles / Math.max(1, st.bottleMax), 0, 1) * 0.4;
    const slide = Z.clamp(st.bonus / Math.max(1, st.bonusMax) * 0.5 + st.airs / Math.max(1, st.airs + st.bonks) * 0.3 + Math.max(0, 0.2 - st.wipeouts * 0.05), 0, 1);
    const score = (boat + slide + beat) / 3;
    return {
      stars: score > 0.62 ? 3 : score > 0.4 ? 2 : 1,
      kicker: 'Kapitel 7 · Der Luganer See',
      caption: 'Im Tretboot über den Luganer See, mit dem Doppelreifen durch die Röhre in Mailand – und abends Sonnenuntergang an der Promenade.',
      stats: [['Tretboot-Zeit', Math.round(st.boatT) + ' s'], ['Im Takt getreten', Math.round(beat * 100) + ' %'], ['Flaschenpost', st.bottles + ' / ' + st.bottleMax], ['Splash-Boni', st.bonus + ' / ' + st.bonusMax], ['Abgehoben', String(st.airs)], ['Überschläge', String(st.wipeouts)]]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () { if (!S || !S.paused) return; S.paused = false; const d = now() - S.pauseAt; A.shift(d); if (S.boat) S.boat.t0 += d; A.resume(); };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
