/* WIR ZWEI – Kapitel 9: Teenscamp.
 * A) Camp-Gelände: Rollenvergabe für den Highschool-Tag (sie die Zicke, er der Sportler)
 * B) Akt 1 „Der Flur“: Regie-Karten – Gesten im perfekten komödiantischen Timing, Publikum lacht mit
 * C) Akt 2 „Das Drama“: Sie will Chad. Promposal-Battle: Chad macht Moves vor, er macht sie aus dem Gedächtnis nach,
 *    sie kontert Chad mit Augenrollen und feuert ihn an. Das Publikum stimmt ab.
 * D) Akt 3 „Prom“: Die Frage, ihr Ja – und das ganze Zelt ruft „KÜSSEN!“ im Takt. Bühnenkuss.
 * E) Epilog am Lagerfeuer. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch9 = 7;
  const K = Z.camp, C = Z.chars, F = Z.fx, A = Z.audio, M = Z.music;
  const COL = { him: '#6fb6ff', her: '#ff7aa8', Chad: '#ffd05a' };
  const Ch = Z.ch9 = {};
  (Z.chapters = Z.chapters || {})[9] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : r === 'her' ? sv().her.name : r;
  const now = () => performance.now() / 1000;
  const DIRS = ['up', 'left', 'down', 'right'];
  const SY = K.STAGE_Y;

  // ---------------------------------------------------------------------------
  // Posen (Gesten der Rollen)
  // ---------------------------------------------------------------------------
  const PZ = {
    flex: { aL1: -1.7, aL2: -3.0, aR1: 1.7, aR2: 3.0, bob: 0.01, head: 0.04 },
    ballUp: { aR1: 2.75, aR2: 3.0, aL1: -0.35, aL2: -0.15, bob: -0.02, head: -0.12 },
    wink: { aR1: 1.45, aR2: 1.55, aL1: -0.9, aL2: 0.6, lean: 0.06, head: 0.1 },
    squat: { bob: 0.075, lL1: -0.55, lL2: 0.3, lR1: 0.55, lR2: -0.3, aL1: -1.5, aL2: -1.5, aR1: 1.5, aR2: 1.5 },
    hairFlip: { aR1: 2.6, aR2: 3.6, aL1: -0.9, aL2: 0.6, head: -0.22, lean: -0.07 },
    eyeRoll: { aL1: -0.45, aL2: 1.0, aR1: 0.45, aR2: -1.0, head: 0.16, lean: 0.04 },
    selfie: { aR1: 2.05, aR2: 2.45, aL1: -0.9, aL2: 0.6, head: 0.14, lean: 0.03 },
    hip: { aL1: -0.9, aL2: 0.6, aR1: 0.9, aR2: -0.6, lean: -0.09, head: -0.12 },
    sign: { aL1: -2.75, aL2: -3.0, aR1: 2.75, aR2: 3.0, bob: -0.01 },
    rose: { aR1: 1.2, aR2: 1.85, aL1: -0.9, aL2: 0.6, lean: 0.08 },
    airGuitar: { aL1: -0.9, aL2: -2.0, aR1: 0.45, aR2: -0.9, lean: -0.1, head: -0.15, lL1: -0.3, lR1: 0.3 },
    kneel: { bob: 0.12, lL1: -1.25, lL2: 0.15, lR1: 0.35, lR2: 0.9, aR1: 1.25, aR2: 1.9, aL1: -0.5, aL2: 0.3, lean: 0.05 },
    slump: { aL1: -0.1, aL2: -0.05, aR1: 0.1, aR2: 0.05, head: 0.3, lean: 0.12, bob: 0.02 }
  };
  const GEST = [
    { left: ['Bizeps', 'flex', ['Die zwei heißen Hantel und Hantelina.', 'Beintag? Nie gehört.']], up: ['Ball', 'ballUp', ['Touchdown! … Ist das das richtige Spiel?', 'Ich fang ihn. Meistens.']], right: ['Zwinkern', 'wink', ['Hey. Ich bin der Kapitän. Von … allem.', 'Ja, das Trikot ist echt.']], down: ['Kniebeuge', 'squat', ['Zwölf … dreizehn … ich zähl nur bis dreizehn.', 'Für die Gains!']] },
    { left: ['Haarwurf', 'hairFlip', ['Ähm, hallo? Das ist MEIN Flur.', 'Mein Haar hat mehr Follower als du.']], up: ['Augenrollen', 'eyeRoll', ['Wow. Einfach … wow.', 'Ich bin nicht zickig. Ich hab Standards.']], right: ['Selfie', 'selfie', ['Moment, das Licht ist gerade perfekt.', '#flurqueen']], down: ['Hand an die Hüfte', 'hip', ['Mittwochs tragen wir Pink.', 'Pink ist keine Farbe. Pink ist eine Haltung.']] }
  ];
  const MOVES = { up: ['Plakat', 'sign', 74], left: ['Rose', 'rose', 67], right: ['Luftgitarre', 'airGuitar', 79], down: ['Kniefall', 'kneel', 62] };

  // ---------------------------------------------------------------------------
  // Musik (lokal): Highschool-Pop, Battle-Variante und KÜSSEN-Chant
  // ---------------------------------------------------------------------------
  function popSong(variant) {
    const battle = variant === 'battle', chant = variant === 'chant';
    const bpm = battle ? 112 : 100, beat = 60 / bpm, bars = 8;
    const T = (bar, b) => (bar * 4 + b) * beat;
    const prog = battle ? [[45, [57, 60, 64]], [41, [57, 60, 65]], [48, [55, 60, 64]], [43, [55, 59, 62]]] : [[48, [60, 64, 67]], [43, [59, 62, 67]], [45, [57, 60, 64]], [41, [57, 60, 65]]];
    const mel = battle ? [76, 76, 74, 72, 76, 79, 77, 76] : [72, 74, 76, 79, 77, 76, 74, 72];
    const ev = [];
    for (let bar = 0; bar < bars; bar++) {
      const [root, tones] = prog[bar % 4];
      ev.push({ t: T(bar, 0), i: 'bass', m: root, d: beat * 0.9, v: 0.75 }, { t: T(bar, 1.5), i: 'bass', m: root, d: beat * 0.4, v: 0.5 }, { t: T(bar, 2), i: 'bass', m: root + 7, d: beat * 0.9, v: 0.6 }, { t: T(bar, 3), i: 'bass', m: root + 12, d: beat * 0.5, v: 0.5 });
      for (const b of [0, 2]) ev.push({ t: T(bar, b), i: 'kick', v: 0.8 });
      if (battle) ev.push({ t: T(bar, 2.5), i: 'kick', v: 0.55 });
      for (const b of [1, 3]) ev.push({ t: T(bar, b), i: 'snare', v: chant ? 0.9 : 0.6 });
      for (let e = 0; e < (battle ? 16 : 8); e++) ev.push({ t: T(bar, e * (battle ? 0.25 : 0.5)), i: 'hat', v: e % 2 ? 0.35 : 0.6 });
      for (const b of [0, 1.5, 2.5]) for (const m of tones) ev.push({ t: T(bar, b), i: 'epiano', m, d: beat * 0.8, v: 0.32 });
      if (bar >= 4 && !chant) ev.push({ t: T(bar, 0), i: 'glock', m: mel[bar] , d: 0.8, v: 0.4 }, { t: T(bar, 2), i: 'glock', m: mel[(bar + 3) % 8], d: 0.8, v: 0.32 });
      if (chant) ev.push({ t: T(bar, 0), i: 'voice', m: 69, d: beat * 0.7, v: 0.9 }, { t: T(bar, 1), i: 'voice', m: 64, d: beat * 0.8, v: 0.9 }, { t: T(bar, 2), i: 'voice', m: 69, d: beat * 0.7, v: 0.9 }, { t: T(bar, 3), i: 'voice', m: 64, d: beat * 0.8, v: 0.9 });
      if (bar === 0) ev.push({ t: T(0, 0), i: 'crash', v: 0.5 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'camp_' + (variant || 'pop'), bpm, beat, length: T(bars, 0), events: ev };
  }
  function playSong(variant, delay) { const song = popSong(variant); S.song = { song, start: now() + (delay || 0.4), beat: song.beat, last: -1 }; A.play(song, S.song.start, { loop: true }); }
  function songT() { return S.song ? now() - S.song.start - A.outLatency() - (sv().offset || 0) / 1000 : 0; }
  function evT(e) { return e.t - S.song.start - A.outLatency() - (sv().offset || 0) / 1000; }

  // Kleine eigene Geräusche
  function crickets() { A.note('glock', 100, 0.05, 0.25); setTimeout(() => A.note('glock', 100, 0.05, 0.22), 90); setTimeout(() => A.note('glock', 101, 0.05, 0.2), 180); }
  function boo() { A.note('voice', 45, 0.7, 0.6); A.note('voice', 40, 0.8, 0.5); }
  function whistle() { A.note('flute', 98, 0.18, 1); setTimeout(() => A.note('flute', 98, 0.35, 1), 220); }
  function ooh() { A.note('voice', 57, 0.9, 0.7); A.note('voice', 52, 0.9, 0.6); }

  // ---------------------------------------------------------------------------
  // Start & Grundgerüst
  // ---------------------------------------------------------------------------
  Ch.start = function () {
    const lookHim = Object.assign({}, sv().him), lookHer = Object.assign({}, sv().her);
    const him = C.create('him', lookHim, 'casual'), her = C.create('her', lookHer, 'casual');
    const chad = C.create('him', { name: 'Chad', skin: 1, hair: 5, style: 'seitlich', eyes: 1, topHex: '#f2f2f6', pants: '#2c3c62' }, 'casual');
    chad.name = 'Chad';
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'camp', him, her, chad, letter: 1, fade: 1, fadeTo: 0,
      ready: [false, false], readyT: 0, dlg: null, banner: null, bannerT: 0, chatter: [], choice: null,
      cam: { x: 960, y: 540, z: 1 }, camT: { x: 960, y: 540, z: 1 }, aud: K.makeAudience(19), hype: 0.15, cheer: 0, beatK: 0, promK: 0, spot: [0, 0, 0],
      costume: false, props: { ball: null, items: [] }, kissK: 0, flash: 0,
      stats: { perfect: 0, good: 0, miss: 0, doubles: 0, laughs: 0, rolls: 0, cheers: 0, seqOK: 0, seqFail: 0, vote: 0.5, kissHits: 0, kissBeats: 0, kissPerfect: false, whistle: false, ask: -1, answer: -1, kissHype: 0 },
      done: false, doneT: 0, paused: false
    };
    F.clear(); F.clearFloats(); A.stop();
    setupCamp();
    A.play(M.acoustic('hike'), now() + 0.2, { loop: true });
    return S;
  };
  Ch.debugState = () => S;
  function go(p) { S.phase = p; S.pt = 0; S.ready = [false, false]; S.readyT = 0; }
  function banner(text, dur) { S.banner = text; S.bannerT = dur || 2.4; S.bannerMax = S.bannerT; }
  function readyCheck(events, dt, cb) {
    for (const e of events) if (e.act === 'act' && !S.ready[e.role]) { S.ready[e.role] = true; A.sfx.blip(e.role * 4); }
    if (S.ready[0] && S.ready[1]) { S.readyT += dt; if (S.readyT > 0.35) { S.ready = [false, false]; cb(); } }
  }
  function charOf(who) { return who === 'him' ? S.him : who === 'her' ? S.her : S.chad; }
  function say(who, text, dur) { for (const c of S.chatter) c.t = Math.max(c.t, c.dur - 0.3); S.chatter.push({ who, text, t: 0, dur: dur || 2.6 }); S.lastSay = S.t; }
  function lines(arr) { S.dlg = { lines: arr, i: -1, chars: 0, t: 0 }; }
  function dialog(dt, confirm, onEnd) {
    const d = S.dlg;
    d.t += dt;
    if (d.i < 0 || (confirm && d.chars >= d.lines[d.i].text.length && d.t > 0.25)) {
      d.i++; d.chars = 0; d.t = 0;
      if (d.i >= d.lines.length) { S.dlg = null; onEnd(); return; }
      const l = d.lines[d.i];
      if (l.expr) C.express(charOf(l.who), l.expr, 99);
      if (l.pose) { C.overlay(charOf(l.who), PZ[l.pose], 1.4); }
      if (l.fx) l.fx();
      A.sfx.page();
    } else if (confirm && d.chars < d.lines[d.i].text.length && d.t > 0.12) d.chars = d.lines[d.i].text.length;
    const l = d.lines[d.i], before = Math.floor(d.chars);
    d.chars = Math.min(l.text.length, d.chars + dt * 40);
    if (Math.floor(d.chars) !== before && Math.floor(d.chars) % 3 === 0 && d.chars < l.text.length) { A.sfx.blip(l.who === 'him' ? 0 : l.who === 'her' ? 6 : -4); charOf(l.who).talk = 0.15; }
  }
  function walkPose(ch, ph, moving) {
    const k = moving ? 1 : 0, s1 = Math.sin(ph) * 0.36 * k;
    C.setPose(ch, { lL1: s1, lL2: s1 * 0.45 - (Math.cos(ph) > 0 ? 0.22 * k : 0), lR1: -s1, lR2: -s1 * 0.45 - (Math.cos(ph) < 0 ? 0.22 * k : 0), aL1: -0.14 - s1 * 0.45, aL2: -0.1 - s1 * 0.55, aR1: 0.14 + s1 * 0.45, aR2: 0.1 + s1 * 0.55, bob: -Math.abs(Math.cos(ph)) * 0.012 * k });
  }
  function laugh(k, x) {
    S.stats.laughs++; S.cheer = Math.min(1, S.cheer + 0.25 * k); A.sfx.laugh(Math.round(2 + k * 4));
    const n = Math.round(1 + k * 3);
    for (let i = 0; i < n; i++) F.float((x || 960) + (Math.random() - 0.5) * 900, 900 - Math.random() * 60, ['HAHA', 'HAHAHA', '😂', 'LOL', 'Hihi'][Math.floor(Math.random() * 5)], '#fff1d0', 30 + k * 10, 0.9);
  }

  // ---------------------------------------------------------------------------
  // A) Camp-Gelände
  // ---------------------------------------------------------------------------
  function setupCamp() {
    const { him, her } = S;
    S.scene = 'camp'; S.bg = K.buildCampDay();
    Object.assign(him, { x: 780, y: 968, s: 1.02, turn: 0.35 }); Object.assign(her, { x: 1010, y: 968, s: 1.02, turn: -0.35 });
    C.setPose(him, 'idle'); C.setPose(her, 'idle'); C.snap(him); C.snap(her);
  }
  const NARR = () => ['Sommer. Ein Teenscamp – Zelte, Wald und über hundert Teenager.', sv().him.name + ' und ' + sv().her.name + ' sind als Mitarbeiter dabei.', 'Heute ist Highschool-Tag. Und das Theater braucht noch zwei Hauptrollen …'];
  const CAMP = () => [
    { who: 'him', text: 'Wir spielen also ein Highschool-Paar.', expr: 'grin' },
    { who: 'her', text: 'Ich bin die Zicke. Ich hab mich mein ganzes Leben auf diese Rolle vorbereitet.', expr: 'grin', pose: 'hip' },
    { who: 'him', text: 'Und ich bin der Sportler. Ich hab sogar eine Trillerpfeife bekommen!', expr: 'happy', pose: 'flex' },
    { who: 'her', text: 'Sportler haben keine Trillerpfeife. Das ist der Trainer.', expr: 'laugh' },
    { who: 'him', text: '… Ich bin ein sehr vielseitiger Sportler.', expr: 'shy' },
    { who: 'her', text: 'Komm, Kapitän. Kostüm an, Vorhang auf!', expr: 'happy' }
  ];

  // ---------------------------------------------------------------------------
  // Bühne
  // ---------------------------------------------------------------------------
  function setupStage() {
    const { him, her, chad } = S;
    S.scene = 'stage'; S.bg = K.buildStage(); S.costume = true; K.prewarmAudience(S.aud);
    him.look.topHex = '#b8283a'; him.look.pants = '#2a2e3a';
    her.look.topHex = '#ff6fae'; her.look.pants = '#f3eef2';
    Object.assign(him, { x: 760, y: SY, s: 0.9, turn: 0.3 }); Object.assign(her, { x: 1120, y: SY, s: 0.9, turn: -0.3 });
    Object.assign(chad, { x: 2150, y: SY, s: 0.92, turn: -0.4 });
    for (const ch of [him, her, chad]) { C.setPose(ch, 'idle'); C.snap(ch); }
    C.express(her, 'grin', 99); C.express(him, 'grin', 99);
    S.cam.x = S.camT.x = 960; S.cam.y = S.camT.y = 540; S.cam.z = S.camT.z = 1;
    S.spot = [1, 1, 0];
  }

  // --- Akt 1: Regie-Karten -----------------------------------------------------
  function setupActA() {
    const diff = sv().difficulty, r = Z.rng(909);
    const gap = [2.2, 1.8, 1.45][diff], lead = [1.6, 1.3, 1.05][diff], N = [18, 22, 26][diff];
    const cues = []; let t = 2.2, role = 1;
    for (let i = 0; i < N; i++) {
      const dbl = i % 5 === 4;
      if (!dbl && r() < 0.72) role = 1 - role;
      cues.push({ t, roles: dbl ? [0, 1] : [role], acts: [DIRS[Math.floor(r() * 4)], DIRS[Math.floor(r() * 4)]], res: [null, null], done: false });
      t += gap * (dbl ? 1.25 : 1) * (0.9 + r() * 0.2);
    }
    S.actA = { time: 0, cues, lead, pw: [0.15, 0.12, 0.09][diff], gw: [0.34, 0.28, 0.22][diff], end: t + 1.5 };
  }
  function actAJudge(cue, role, res, act) {
    cue.res[role] = res;
    const ch = role ? S.her : S.him, G = GEST[role][act];
    const [hx, hy] = C.headWorld(ch);
    if (res === 'perfect' || res === 'good') {
      perform(ch, role, act, G);
      S.stats[res]++;
      S.hype = Math.min(1, S.hype + (res === 'perfect' ? 0.06 : 0.035));
      F.float(hx, hy - 150, res === 'perfect' ? 'Perfekt!' : 'Gut', res === 'perfect' ? '#ffe28a' : '#cfe8ff', res === 'perfect' ? 42 : 34, 0.6);
      if (res === 'perfect') { laugh(0.6, ch.x); C.bounce(ch, 1); }
      else { S.cheer = Math.min(1, S.cheer + 0.1); A.sfx.laugh(2); }
      if (res === 'perfect' && (S.t - (S.lastSay || -9)) > 2.4 && Math.random() < 0.7) say(role ? 'her' : 'him', G[2][Math.floor(Math.random() * G[2].length)], 2.3);
    } else {
      S.stats.miss++; S.hype = Math.max(0, S.hype - 0.04);
      if (res === 'wrong') { perform(ch, role, act, G); F.float(hx, hy - 150, 'Falsche Geste!', '#ffb0a0', 32, 0.7); A.sfx.laugh(1); }
      else { C.overlay(ch, PZ.slump, 0.8); C.express(ch, 'nervous', 1); F.float(hx, hy - 150, '*zirp zirp*', '#a8d8a0', 30, 0.9); crickets(); }
    }
    if (cue.roles.every(r => cue.res[r]) && !cue.done) {
      cue.done = true;
      if (cue.roles.length === 2 && cue.roles.every(r => cue.res[r] === 'perfect' || cue.res[r] === 'good')) {
        S.stats.doubles++; S.hype = Math.min(1, S.hype + 0.08); laugh(1.2, 960); A.sfx.sparkle();
        F.float(960, 360, 'Doppel-Pointe!', '#ff9ad0', 54, 1.1); S.camT.z = 1.08; S.camPunch = 0.4;
        F.burst(960, 420, 24, { k: 2, s: 9, c: F.confetti(), sp: 420, up: 160, g: 500, life: 1.6, drag: 1 });
      }
    }
  }
  function perform(ch, role, act, G) {
    const name = G ? G[1] : MOVES[act][1];
    C.overlay(ch, PZ[name], 0.75);
    const [hx, hy] = C.handWorld(ch, 1);
    if (name === 'ballUp') S.props.ball = { x: hx, y: hy, vy: -900, vx: 30, t: 0, owner: ch };
    if (name === 'hairFlip') ch.hairV = (ch.hairV || 0) + 9;
    if (name === 'selfie') { prop(ch, 'phone', 0.8); setTimeout(() => { if (S) F.burst(hx, hy - 10, 10, { k: 3, s: 16, c: '#ffffff', sp: 200, life: 0.35, add: true }); }, 250); }
    if (name === 'wink') { C.express(ch, 'grin', 0.9); F.burst(C.headWorld(ch)[0] + 20, C.headWorld(ch)[1], 6, { k: 3, s: 12, c: '#fff1a8', sp: 140, life: 0.6, add: true }); }
    if (name === 'eyeRoll') C.express(ch, 'calm', 0.9);
    if (name === 'flex') F.burst(ch.x, hy - 30, 8, { k: 3, s: 10, c: '#ffe28a', sp: 220, life: 0.5, add: true });
    if (name === 'squat' || name === 'kneel') C.bounce(ch, 1);
    if (name === 'sign') prop(ch, 'sign', 0.9);
    if (name === 'rose') prop(ch, 'rose', 0.9);
    if (name === 'airGuitar') { for (let i = 0; i < 4; i++) F.emit({ x: ch.x + (Math.random() - 0.5) * 80, y: hy - 40, vx: (Math.random() - 0.5) * 120, vy: -140, k: 5, s: 14, c: ch === S.chad ? COL.Chad : COL.him, life: 1, drag: 0.5, add: true }); }
    if (name === 'kneel') prop(ch, 'heart', 0.9);
  }
  function prop(ch, kind, dur, extra) { ch.prop = Object.assign({ kind, t: 0, dur }, extra || {}); }
  function updateActA(dt, events) {
    const P = S.actA;
    P.time += dt;
    for (const e of events) {
      if (!DIRS.includes(e.act)) continue;
      const et = P.time - (now() - e.t);
      const cue = P.cues.find(c => c.roles.includes(e.role) && !c.res[e.role] && Math.abs(et - c.t) < P.lead);
      if (!cue) continue;
      const off = Math.abs(et - cue.t);
      if (off > P.gw) { if (et < cue.t) { const [hx, hy] = C.headWorld(e.role ? S.her : S.him); F.float(hx, hy - 150, 'Zu früh!', '#c8b8c8', 28, 0.5); A.sfx.miss(); actAJudge(cue, e.role, 'early', e.act); } continue; }
      const want = cue.acts[e.role];
      actAJudge(cue, e.role, e.act !== want ? 'wrong' : off < P.pw ? 'perfect' : 'good', e.act);
    }
    for (const cue of P.cues) for (const r of cue.roles) if (!cue.res[r] && P.time > cue.t + P.gw) actAJudge(cue, r, 'miss');
    S.hype = Math.max(0, S.hype - dt * 0.008);
    if (P.time > P.end) return true;
    return false;
  }

  // --- Akt 2: Promposal-Battle ----------------------------------------------------
  function setupBattle() {
    const diff = sv().difficulty;
    S.battle = { round: 0, lens: [[3, 3, 4], [3, 4, 5], [4, 5, 6]][diff], md: [0.85, 0.7, 0.58][diff], stage: 'between', t: 0, i: 0, seq: [], entered: [], rollWin: null, rolled: false, cheerUntil: -1, r: Z.rng(4242), msg: 'Runde 1', vote: 0.5, ghost: diff === 0 };
    S.stats.vote = 0.5;
  }
  function newSeq() { const B = S.battle, out = []; for (let i = 0; i < B.lens[B.round]; i++) out.push(DIRS[Math.floor(B.r() * 4)]); return out; }
  function updateBattle(dt, events) {
    const B = S.battle;
    B.t += dt;
    const { him, her, chad } = S;
    if (B.stage === 'between') {
      if (B.t > 1.6) { B.stage = 'chad'; B.seq = newSeq(); B.i = -1; B.t = 0; B.entered = []; B.next = 0.5; S.spot = [0.25, 0.6, 1]; }
    } else if (B.stage === 'chad') {
      if (B.t >= B.next) {
        if (B.rollWin && !B.rolled) { B.vote -= 0.035; ooh(); }
        B.i++;
        if (B.i >= B.seq.length) { B.stage = 'toHim'; B.t = 0; B.rollWin = null; banner('Jetzt du, ' + sv().him.name + '!', 1.3); S.spot = [1, 0.6, 0.2]; }
        else {
          const act = B.seq[B.i];
          perform(chad, -1, act, null); A.note('guitar', MOVES[act][2], 0.4, 0.9);
          B.rollWin = [B.t + 0.05, B.t + 0.05 + 0.5]; B.rolled = false; B.next = B.t + B.md;
          chad.flashI = 1;
        }
      }
      for (const e of events) if (e.role === 1 && (e.act === 'up' || e.act === 'act')) {
        if (B.rollWin && !B.rolled && B.t >= B.rollWin[0] - 0.1 && B.t <= B.rollWin[1]) {
          B.rolled = true; B.vote += 0.035; S.stats.rolls++;
          perform(her, 1, 'up', GEST[1].up);
          const [hx, hy] = C.headWorld(her); F.float(hx, hy - 150, 'Augenroll-Konter!', COL.her, 34, 0.8);
          C.express(chad, 'shock', 0.6); C.overlay(chad, PZ.slump, 0.5); laugh(0.5, 1300);
        }
      }
    } else if (B.stage === 'toHim') {
      if (B.t > 1.1) { B.stage = 'him'; B.t = 0; B.deadline = 4.5; }
    } else if (B.stage === 'him') {
      for (const e of events) {
        if (e.role === 0 && DIRS.includes(e.act)) {
          const want = B.seq[B.entered.length];
          if (e.act === want) {
            B.entered.push(e.act); perform(him, 0, e.act, null); A.note('piano', MOVES[e.act][2], 0.4, 1);
            B.vote += 0.045; B.cheerUntil = B.t + 0.65; B.deadline = B.t + 4.5; S.hype = Math.min(1, S.hype + 0.03);
            const [hx, hy] = C.headWorld(him); F.float(hx, hy - 150, MOVES[e.act][0] + '!', '#cfe8ff', 32, 0.6);
            if (B.entered.length >= B.seq.length) { roundEnd(true); break; }
          } else {
            B.vote -= 0.06; S.stats.seqFail++;
            perform(him, 0, e.act, null);
            if (e.act === 'up') prop(him, 'sign', 1.2, { fail: true });
            const [hx, hy] = C.headWorld(him); F.float(hx, hy - 150, ['Ups!', 'Blackout!', 'Äh …'][S.stats.seqFail % 3], '#ffb0a0', 36, 0.8);
            C.express(him, 'nervous', 1.2); A.sfx.laugh(3); B.vote = Math.max(0.05, B.vote); roundEnd(false); break;
          }
        }
        if (e.role === 1 && e.act === 'act' && B.t <= B.cheerUntil) {
          B.cheerUntil = -1; B.vote += 0.025; S.stats.cheers++; S.cheer = Math.min(1, S.cheer + 0.3);
          C.overlay(her, PZ.sign, 0.5); prop(her, 'pompom', 0.6);
          const [hx, hy] = C.headWorld(her); F.float(hx, hy - 150, 'Go, Team!', COL.her, 30, 0.6);
          F.burst(hx, hy + 60, 10, { k: 2, s: 8, c: F.confetti(), sp: 260, up: 100, g: 500, life: 1 });
        }
      }
      if (B.stage === 'him' && B.t > B.deadline) { B.vote -= 0.05; S.stats.seqFail++; F.float(him.x, 380, 'Blackout!', '#ffb0a0', 36, 0.8); crickets(); roundEnd(false); }
    } else if (B.stage === 'roundEnd') {
      if (B.t > 2.0) {
        B.round++;
        if (B.round >= B.lens.length) return true;
        B.stage = 'between'; B.t = 0; B.msg = B.round === B.lens.length - 1 ? 'Finale!' : 'Runde ' + (B.round + 1);
        banner(B.msg, 1.4);
      }
    }
    B.vote = Z.clamp(B.vote, 0.02, 0.98); S.stats.vote = B.vote;
    chad.flashI = Math.max(0, (chad.flashI || 0) - dt * 3);
    return false;
  }
  function roundEnd(ok) {
    const B = S.battle;
    B.stage = 'roundEnd'; B.t = 0;
    if (ok) { S.stats.seqOK++; B.vote += 0.04; S.cheer = 1; A.sfx.cheer(0.8); C.express(S.him, 'laugh', 1.6); C.overlay(S.him, PZ.flex, 1); F.burst(S.him.x, SY - 300, 26, { k: 2, s: 9, c: F.confetti(), sp: 420, up: 200, g: 500, life: 1.8 }); F.float(960, 380, 'Runde an ' + sv().him.name + '!', '#9fd0ff', 48, 1.2); }
    else { C.overlay(S.chad, PZ.flex, 1); C.express(S.chad, 'grin', 1.5); boo(); F.float(960, 380, 'Runde an Chad …', '#ffd05a', 44, 1.2); }
  }

  // --- Akt 3: KÜSSEN!-Chant -------------------------------------------------------
  function setupKiss() {
    const diff = sv().difficulty, NB = 24;
    S.hype = 0.3;
    playSong('chant', 0.8);
    const beats = [];
    for (let b = 4; b < 4 + NB; b++) beats.push({ b, t: b * S.song.beat, res: [null, null] });
    S.kiss = { beats, final: { t: (4 + NB + 3) * S.song.beat, req: [null, null], done: false }, win: [[0.09, 0.18], [0.07, 0.15], [0.055, 0.12]][diff], lastB: -1, k: 0, on: false, perfect: false };
  }
  function updateKiss(dt, events) {
    const KS = S.kiss, t = songT(), sb = S.song.beat;
    const b = Math.floor(t / sb);
    if (b !== KS.lastB && t >= 0) {
      KS.lastB = b; S.beatK = 1;
      if (b >= 0 && b < 4 + 24) {
        const syl = b % 2 === 0 ? 'KÜS-' : 'SEN!';
        const big = 34 + S.hype * 40;
        F.float(300 + Math.random() * 1320, 860 + Math.random() * 40, syl, b % 2 ? '#ff9ad0' : '#ffffff', big, 0.7);
      }
      if (b < 4) A.sfx.count(b === 3);
      if (b >= 4 + 24 && b < 4 + 24 + 3) { F.float(960, 330, ['3', '2', '1'][b - 28], '#ffe28a', 80, 0.6); A.sfx.count(b === 30); }
    }
    for (const e of events) {
      if (e.act !== 'act' || KS.on) continue;
      const et = evT(e);
      if (Math.abs(et - KS.final.t) < 0.45) { KS.final.req[e.role] = et; continue; }
      let best = null, bd = 9;
      for (const n of KS.beats) { if (n.res[e.role]) continue; const d = Math.abs(et - n.t); if (d < bd) { bd = d; best = n; } }
      if (best && bd < KS.win[1]) {
        const res = bd < KS.win[0] ? 'perfect' : 'good';
        best.res[e.role] = res; S.stats.kissHits++;
        S.hype = Math.min(1, S.hype + (res === 'perfect' ? 0.035 : 0.022));
        S.cheer = Math.min(1, S.cheer + 0.08);
        const ch = e.role ? S.her : S.him; C.bounce(ch, 0.5);
        const [bx, by] = C.headWorld(ch); F.burst(bx, by - 40, 4, { k: 1, s: 10, c: e.role ? COL.her : COL.him, sp: 160, life: 0.6, add: true });
      }
    }
    for (const n of KS.beats) for (let r = 0; r < 2; r++) if (!n.res[r] && t > n.t + KS.win[1]) { n.res[r] = 'miss'; S.hype = Math.max(0, S.hype - 0.025); }
    // Gag: zu früh zu viel Hype -> Camp-Leitung pfeift
    if (!S.stats.whistle && S.hype >= 0.99 && t < (4 + 16) * sb) {
      S.stats.whistle = true; S.hype = 0.72; whistle();
      F.float(960, 420, '*TRILLERPFEIFE*', '#ffffff', 46, 1.2);
      say('him', 'Das ist ein Familienprogramm, Leute!', 2.4); laugh(1, 960);
    }
    S.stats.kissBeats = KS.beats.length * 2;
    // Spannung: die beiden rücken näher, je höher der Hype
    const near = Z.clamp((t - 4 * sb) / (24 * sb), 0, 1) * 0.5 + S.hype * 0.3;
    S.him.x = Z.damp(S.him.x, 860 + near * 50, 3, dt); S.her.x = Z.damp(S.her.x, 1060 - near * 50, 3, dt);
    S.camT.z = 1 + near * 0.18; S.camT.y = 540 - near * 60;
    const f = KS.final;
    const both = f.req[0] !== null && f.req[1] !== null;
    if (!KS.on && (both || t > f.t + 0.7)) {
      KS.on = true;
      KS.perfect = both && Math.abs(f.req[0] - f.t) < 0.25 && Math.abs(f.req[1] - f.t) < 0.25;
      S.stats.kissPerfect = KS.perfect; S.stats.kissHype = S.hype;
      A.sfx.heart(); C.express(S.him, 'calm', 99); C.express(S.her, 'calm', 99);
      if (!both) F.float(960, 360, 'Das Publikum hilft nach …', '#ffd0e0', 36, 1.2);
    }
    if (KS.on) {
      KS.k = Math.min(1, KS.k + dt * 1.1);
      const e = Z.ease.inOut(KS.k);
      C.setPose(S.him, { lean: -0.16 * e, head: -0.2 * e, aR1: 0.4 + 0.5 * e, aR2: 0.3 + 1.0 * e });
      C.setPose(S.her, { lean: 0.16 * e, head: 0.2 * e, aL1: -0.4 - 0.5 * e, aL2: -0.3 - 1.0 * e, bob: -0.01 * e });
      S.him.x = Z.damp(S.him.x, 922, 6, dt); S.her.x = Z.damp(S.her.x, 998, 6, dt);
      S.camT.z = 1.3; S.camT.x = 960; S.camT.y = 470;
      if (KS.k >= 1 && !KS.boom) {
        KS.boom = true; S.flash = 0.8; S.cheer = 1; S.hype = 1;
        A.sfx.cheer(1.6); A.sfx.sparkle();
        F.burst(960, 520, 60, { k: 1, s: 18, c: '#ff5d8f', sp: 420, up: 120, g: -20, life: 2.6, drag: 1.1 });
        for (const x of [200, 1720]) F.burst(x, 840, 70, { k: 2, s: 11, c: F.confetti(), sp: 900, dir: x < 960 ? -1.1 : -2.0, spread: 0.7, g: 600, life: 3, drag: 0.9 });
        for (let i = 0; i < 6; i++) F.float(260 + i * 280, 880 - (i % 2) * 60, ['KÜSSEN!!!', 'AAAAH!', 'OMG!', 'Süüüß!', 'Zugabe!', '♥♥♥'][i], i % 2 ? '#ff9ad0' : '#ffffff', 50, 2.2);
      }
      if (KS.boom) {
        KS.after = (KS.after || 0) + dt;
        if (Math.random() < dt * 10) F.emit({ x: 960 + (Math.random() - 0.5) * 200, y: 520, vx: (Math.random() - 0.5) * 60, vy: -80 - Math.random() * 60, k: 1, s: 8 + Math.random() * 10, c: '#ff7aa8', life: 2.4, drag: 0.3 });
        if (KS.after > 4) return true;
      }
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Dialoge Akt 2/3, Epilog
  // ---------------------------------------------------------------------------
  const ACT1_END = () => [
    { who: 'her', text: 'Schatz, dein Trikot passt heute farblich null zu meinem Outfit.', expr: 'grin', pose: 'hip' },
    { who: 'him', text: 'Es ist ein Sporttrikot. Es hat genau zwei Farben.', expr: 'surprised' },
    { who: 'her', text: 'Und übrigens … zum Prom gehe ich mit Chad.', expr: 'grin', pose: 'hairFlip', fx: () => { ooh(); F.float(960, 880, 'UUUUUH!', '#ffffff', 56, 1.4); S.cheer = 0.6; } },
    { who: 'him', text: 'Mit … CHAD?!', expr: 'shock' }
  ];
  const CHAD_IN = () => [
    { who: 'Chad', text: 'Chad. Wie in … Chad.', expr: 'grin', pose: 'wink' },
    { who: 'her', text: 'Er hat ein Cabrio.', expr: 'love' },
    { who: 'him', text: 'Ich hab … eine Trillerpfeife!', expr: 'nervous' },
    { who: 'Chad', text: 'Süß. Dann klären wir das wie Männer: Promposal-Battle. Hier. Jetzt.', expr: 'grin', pose: 'flex', fx: () => { A.sfx.cheer(0.6); S.cheer = 0.8; } }
  ];
  const BATTLE_END = () => S.stats.vote >= 0.5 ? [
    { who: 'her', text: 'Okay … das war beeindruckend.', expr: 'surprised' },
    { who: 'Chad', text: 'Respekt, Bro. Ich fahr dann mit meinem Cabrio allein zum Prom.', expr: 'shy', pose: 'slump' },
    { who: 'him', text: 'Fahr vorsichtig, Chad.', expr: 'grin' }
  ] : [
    { who: 'Chad', text: 'Ha! Gewonnen! … Moment, warum ruft ihr alle seinen Namen?', expr: 'surprised', fx: () => { F.float(960, 880, 'TEAM ' + sv().him.name.toUpperCase() + '!', '#9fd0ff', 54, 1.6); A.sfx.cheer(0.9); } },
    { who: 'Chad', text: 'Okay. Okay. Ich fahr dann mit meinem Cabrio allein zum Prom.', expr: 'shy', pose: 'slump' },
    { who: 'her', text: 'Das Volk hat entschieden.', expr: 'grin' }
  ];
  const ASK = ['Willst du mit mir zum Prom gehen?', 'Ich hab kein Cabrio. Aber einen Ball, eine Pfeife – und dich. Prom?', 'Rosen sind rot, Chad ist jetzt fort – Prom mit mir? Sag nur ein Wort!'];
  const ANSWER = ['Ja.', 'Ja! … aber die Trillerpfeife bleibt zuhause.', 'Ich muss kurz meine Follower fragen … JA!'];
  const FIRE = () => [
    { who: 'her', text: 'Die Kids reden über nichts anderes mehr.', expr: 'laugh' },
    { who: 'him', text: 'Einer hat mich gefragt, ob das gerade nur gespielt war.', expr: 'smile' },
    { who: 'her', text: 'Und? Was hast du gesagt?', expr: 'grin' },
    { who: 'him', text: 'Der Sportler – gespielt. Der Rest – nicht.', expr: 'love' },
    { who: 'her', text: 'Gute Antwort, Kapitän.', expr: 'shy' },
    { who: 'her', text: 'Aber Chad war schon ziemlich heiß.', expr: 'laugh' },
    { who: 'him', text: 'CHAD?!', expr: 'shock', fx: () => A.sfx.laugh(2) },
    { who: 'her', text: 'Spaß. Du hast das Battle gewonnen. Fair und ehrlich.', expr: 'love' }
  ];
  function setupFire() {
    const { him, her } = S;
    S.scene = 'fire'; S.bg = K.buildCampNight(); S.costume = false;
    him.look.topHex = sv().him.topHex; delete him.look.topHex; delete him.look.pants;
    delete her.look.topHex; delete her.look.pants;
    Object.assign(him, { x: 900, y: 906, s: 0.92, turn: 0.25 }); Object.assign(her, { x: 770, y: 906, s: 0.92, turn: 0.35 });
    C.setPose(him, 'sit'); C.setPose(her, 'sit', { lean: 0.1, head: 0.12 }); C.snap(him); C.snap(her);
    C.express(him, 'smile', 99); C.express(her, 'smile', 99);
    S.cam.x = S.camT.x = 1000; S.cam.y = S.camT.y = 640; S.cam.z = 1.0; S.camT.z = 1.14; S.camHold = true;
    S.hype = 0; S.cheer = 0;
  }

  // ---------------------------------------------------------------------------
  // Update
  // ---------------------------------------------------------------------------
  function updateChoice(events, onPick) {
    const ch = S.choice;
    for (const e of events) {
      if (e.role !== ch.role) continue;
      if (e.act === 'up') { ch.sel = (ch.sel + ch.opts.length - 1) % ch.opts.length; A.sfx.click(); }
      if (e.act === 'down') { ch.sel = (ch.sel + 1) % ch.opts.length; A.sfx.click(); }
      if (e.act === 'act' && S.pt > 0.4) { A.sfx.page(); onPick(ch.sel); return; }
    }
  }
  function toScene(p, setup, after) { S.fadeTo = Math.min(1, S.pt * 1.3); if (S.pt > 1.1) { setup(); S.fade = 1; S.fadeTo = 0; after(); } }
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    S.flash = Math.max(0, S.flash - dt * 2);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    for (const ch of [S.him, S.her, S.chad]) {
      C.update(ch, dt);
      if (ch.prop) { ch.prop.t += dt; if (ch.prop.t > ch.prop.dur) ch.prop = null; }
    }
    F.update(dt); F.updateFloats(dt);
    for (let i = S.chatter.length - 1; i >= 0; i--) { S.chatter[i].t += dt; if (S.chatter[i].t > S.chatter[i].dur) S.chatter.splice(i, 1); }
    S.fade = Math.max(0, S.fade - dt * 1.6);
    // Kamera
    S.camPunch = Math.max(0, (S.camPunch || 0) - dt);
    if (S.camPunch <= 0 && S.phase !== 'kiss' && !S.camHold) { S.camT.z = Z.damp(S.camT.z, 1, 2, dt); }
    const kc = 1 - Math.exp(-4 * dt);
    S.cam.x += (S.camT.x - S.cam.x) * kc; S.cam.y += (S.camT.y - S.cam.y) * kc; S.cam.z += (S.camT.z - S.cam.z) * kc;
    // Beat für Publikum
    if (S.song && S.scene === 'stage' && S.phase !== 'kiss') { const b = Math.floor(songT() / S.song.beat); if (b !== S.song.last) { S.song.last = b; S.beatK = 1; } }
    S.beatK = Math.max(0, S.beatK - dt * 4);
    S.cheer = Math.max(0, S.cheer - dt * 0.5);
    S.promK = S.prom ? Math.min(1, S.promK + dt * 0.7) : S.promK;
    // Ball-Requisite
    const bl = S.props.ball;
    if (bl) { bl.t += dt; bl.vy += 2000 * dt; bl.x += bl.vx * dt; bl.y += bl.vy * dt; const [hx, hy] = C.handWorld(bl.owner, 1); if (bl.vy > 0 && bl.y >= hy) { S.props.ball = null; A.sfx.pop(); } }
    switch (S.phase) {
      case 'title': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        if (S.narr.t > 3.8 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR().length) { go('camp'); lines(CAMP()); } }
        break;
      }
      case 'camp': if (S.dlg) dialog(dt, confirm, () => go('toStage')); break;
      case 'toStage': toScene('stage', setupStage, () => { playSong('pop', 0.3); go('curtain'); }); break;
      case 'curtain':
        S.letter = Math.max(0, S.letter - dt * 2);
        if (!S.curtainCheer) { S.curtainCheer = true; A.sfx.cheer(0.7); S.cheer = 0.8; }
        if (S.pt > 2.4) { go('readyA'); setupActA(); }
        break;
      case 'readyA': readyCheck(events, dt, () => { go('actA'); banner('Akt 1 – Der Flur', 1.8); }); break;
      case 'actA': if (updateActA(dt, events)) { go('act1End'); S.letter = 0; lines(ACT1_END()); } break;
      case 'act1End': S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => go('chadIn')); break;
      case 'chadIn': {
        const ch = S.chad, k = Math.min(1, S.pt / 1.6);
        ch.x = Z.lerp(2150, 1440, Z.ease.out3(k)); walkPose(ch, S.pt * 9, k < 1); S.spot[2] = k;
        if (S.pt < 0.1) { A.sfx.whoosh(); S.cheer = 0.7; }
        if (k >= 1 && !S.dlg && !S.chadTalked) { S.chadTalked = true; C.setPose(ch, 'idle'); lines(CHAD_IN()); }
        if (S.dlg) dialog(dt, confirm, () => { go('readyB'); setupBattle(); playSong('battle', 0.3); S.letter = 1; });
        break;
      }
      case 'readyB': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { go('battle'); banner('Promposal-Battle! Runde 1', 1.6); }); break;
      case 'battle': if (updateBattle(dt, events)) { go('battleEnd'); lines(BATTLE_END()); S.spot = [1, 1, 1]; } break;
      case 'battleEnd':
        S.letter = Math.min(1, S.letter + dt * 1.5);
        if (S.dlg) dialog(dt, confirm, () => { go('chadOut'); });
        break;
      case 'chadOut': {
        const k = Math.min(1, S.pt / 1.6), ch = S.chad;
        ch.turn = 0.4; ch.x = Z.lerp(1440, 2200, Z.ease.in3(k)); walkPose(ch, S.pt * 9, true); S.spot[2] = 1 - k;
        if (k >= 1) { go('prom'); S.prom = true; A.sfx.sparkle(); playSong('pop', 0.2); S.her.x = 1120; }
        break;
      }
      case 'prom': {
        S.her.x = Z.damp(S.her.x, 1060, 3, dt); S.him.x = Z.damp(S.him.x, 860, 3, dt);
        if (S.pt > 2.4) { go('ask'); S.choice = { role: 0, sel: 0, opts: ASK }; C.express(S.him, 'nervous', 99); }
        break;
      }
      case 'ask': updateChoice(events, i => { S.stats.ask = i; go('asking'); lines([{ who: 'him', text: ASK[i], expr: 'nervous', pose: i === 0 ? 'kneel' : i === 1 ? 'sign' : 'rose' }]); C.express(S.her, 'surprised', 99); }); break;
      case 'asking': if (S.dlg) dialog(dt, confirm, () => { go('answer'); S.choice = { role: 1, sel: 0, opts: ANSWER }; }); break;
      case 'answer': updateChoice(events, i => { S.stats.answer = i; go('yes'); lines([{ who: 'her', text: ANSWER[i], expr: 'love', fx: () => { A.sfx.cheer(1); S.cheer = 1; F.burst(960, 500, 30, { k: 1, s: 14, c: '#ff7aa8', sp: 300, up: 80, g: 200, life: 1.6 }); } }]); }); break;
      case 'yes': if (S.dlg) dialog(dt, confirm, () => { go('chantIntro'); banner('Das Publikum hat eine Meinung …', 2.2); C.express(S.him, 'shy', 99); C.express(S.her, 'love', 99); }); break;
      case 'chantIntro':
        if (S.pt > 0.6 && S.pt < 0.7) F.float(960, 870, 'KÜS-SEN! KÜS-SEN!', '#ffffff', 52, 1.6);
        if (S.pt > 2.4) go('readyC');
        break;
      case 'readyC': readyCheck(events, dt, () => { go('kiss'); setupKiss(); }); break;
      case 'kiss': if (updateKiss(dt, events)) go('toFire'); break;
      case 'toFire': toScene('fire', setupFire, () => { A.play(M.summit(), now() + 0.2, { loop: true }); S.song = null; go('fire'); S.letter = 1; lines(FIRE()); }); break;
      case 'fire': if (S.dlg) dialog(dt, confirm, () => go('end')); if (Math.random() < dt * 6) F.emit({ x: K.FIRE_X + (Math.random() - 0.5) * 60, y: K.FIRE_Y - 80, vx: (Math.random() - 0.5) * 40, vy: -90 - Math.random() * 60, k: 0, s: 3, s1: 0.5, c: '#ffb050', life: 1.8, drag: 0.4, add: true }); break;
      case 'end':
        S.letter = Math.min(1, S.letter + dt * 1.2);
        if (Math.random() < dt * 6) F.emit({ x: K.FIRE_X + (Math.random() - 0.5) * 60, y: K.FIRE_Y - 80, vx: (Math.random() - 0.5) * 40, vy: -90 - Math.random() * 60, k: 0, s: 3, s1: 0.5, c: '#ffb050', life: 1.8, drag: 0.4, add: true });
        if (S.pt > 1 && S.pt < 1.1) { C.setPose(S.her, 'sit', { lean: 0.22, head: 0.3 }); C.express(S.her, 'calm', 99); C.express(S.him, 'love', 99); }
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
    if (S.scene === 'camp') { if (S.bg) c.drawImage(S.bg, 0, 0); drawChars(c); F.drawMotes(c, S.t, 0.35, '#fff6d0'); }
    else if (S.scene === 'stage') drawStage(c);
    else drawFire(c);
    if (S.scene === 'camp') { F.draw(c, 0, false); c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over'; }
    if (S.flash > 0) { c.fillStyle = 'rgba(255,240,250,' + S.flash * 0.5 + ')'; c.fillRect(0, 0, 1920, 1080); }
  };
  function drawChars(c) {
    const list = [S.him, S.her]; if (S.scene === 'stage' && S.chad.x < 2100) list.push(S.chad);
    list.sort((a, b) => a.y - b.y || a.x - b.x);
    for (const ch of list) { C.draw(c, ch, { time: S.t }); drawCostume(c, ch); drawProp(c, ch); }
  }
  function drawStage(c) {
    const cam = S.cam;
    c.save();
    c.translate(960, 540); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
    if (S.bg) c.drawImage(S.bg, 0, 0);
    K.drawProm(c, S.t, S.promK);
    const spots = [[S.him, S.spot[0]], [S.her, S.spot[1]], [S.chad, S.spot[2]]];
    for (const [ch, k] of spots) if (k > 0.01 && ch.x < 2100) K.drawSpot(c, ch.x, SY + 6, k * (0.7 + S.beatK * 0.15));
    drawChars(c);
    if (S.props.ball) drawBall(c, S.props.ball.x, S.props.ball.y, S.props.ball.t * 12);
    const mood = 0.25 + S.hype * 0.6 + S.cheer * 0.3;
    K.drawBeams(c, S.t, Math.min(1, mood), S.prom ? ['255,90,160', '190,120,255', '255,200,230'] : ['255,200,120', '120,180,255', '255,110,150']);
    if (S.phase === 'kiss' && S.kiss && S.kiss.on) drawKissGlow(c, S.kiss.k);
    F.draw(c, 0, false); c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    c.restore();
    K.drawAudience(c, S.aud, S.t, S.hype, S.beatK, S.cheer);
  }
  function drawKissGlow(c, k) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(960, SY - 300, 5, 960, SY - 300, 380); gl.addColorStop(0, 'rgba(255,150,190,' + 0.45 * k + ')'); gl.addColorStop(1, 'rgba(255,120,170,0)');
    c.fillStyle = gl; c.fillRect(580, SY - 680, 760, 760); c.restore();
  }
  function drawFire(c) {
    const cam = S.cam;
    c.save(); c.translate(960, 540); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
    if (S.bg) c.drawImage(S.bg, 0, 0);
    // warmes Licht auf den Figuren
    c.save(); c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(K.FIRE_X, K.FIRE_Y - 60, 20, K.FIRE_X, K.FIRE_Y - 60, 900); gl.addColorStop(0, 'rgba(255,140,60,0.22)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = gl; c.fillRect(0, 0, 1920, 1080); c.restore();
    drawChars(c);
    K.drawFire(c, S.t, 1);
    F.draw(c, 0, false); c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    c.restore();
    F.drawMotes(c, S.t, 0.25, '#ffd8a0');
  }
  function drawBall(c, x, y, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = '#8a4a22'; c.beginPath(); c.ellipse(0, 0, 26, 16, 0, 0, 6.283); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); for (let i = -6; i <= 6; i += 4) { c.moveTo(i, -4); c.lineTo(i, 4); } c.stroke();
    c.restore();
  }
  // Kostüme: Lettermanjacke mit Buchstabe, Schleife für sie, Sonnenbrille & Kragen für Chad
  function drawCostume(c, ch) {
    if (S.scene !== 'stage') return;
    const u = 300 * ch.s, [hx, hy0] = C.headWorld(ch), tf = ch.turn || 0;
    // Kopf ist seit der Grafik-Überarbeitung kleiner (Faktor 0,87 um den Hals): Kopf-Offsets umrechnen
    const hu = u * 0.87, hy = hy0 + 0.0325 * u;
    if (ch === S.him) {
      const y = ch.y + (-0.66 + ch.pose.bob) * u, x = ch.x - 0.045 * u + tf * 0.02 * u;
      c.save(); c.font = '900 ' + Math.round(0.085 * u) + 'px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#ffe9a8'; c.strokeStyle = '#5a0a14'; c.lineWidth = 3; c.strokeText('W', x, y); c.fillText('W', x, y);
      c.restore();
    } else if (ch === S.her) {
      const bx = hx - 0.07 * hu + tf * 0.04 * hu, by = hy - 0.125 * hu, s = 0.05 * hu;
      c.save(); c.fillStyle = '#ff3d8b';
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx - s * 1.6, by - s * 1.1, bx - s * 1.5, by + s * 0.6); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + s * 1.6, by - s * 1.1, bx + s * 1.5, by + s * 0.6); c.closePath(); c.fill();
      c.fillStyle = '#ff80b5'; c.beginPath(); c.arc(bx, by, s * 0.4, 0, 6.283); c.fill();
      c.restore();
    } else if (ch === S.chad) {
      const ex = hx + tf * 0.03 * hu, ey = hy - 0.075 * hu, w = 0.062 * hu, h = 0.036 * hu; // Sonnenbrille lässig ins Haar geschoben
      c.save(); c.fillStyle = 'rgba(10,10,16,0.95)';
      for (const sx of [-1, 1]) { Z.fx.roundRect(c, ex + sx * 0.052 * hu - w / 2, ey - h / 2, w, h, h * 0.4); c.fill(); }
      c.fillRect(ex - 0.03 * hu, ey - h * 0.35, 0.06 * hu, h * 0.22);
      c.fillStyle = 'rgba(255,255,255,0.55)'; for (const sx of [-1, 1]) c.fillRect(ex + sx * 0.052 * hu - w * 0.35, ey - h * 0.3, w * 0.28, h * 0.2);
      // hochgestellter Kragen
      const ny = ch.y + (-0.79 + ch.pose.bob) * u;
      c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(40,40,60,0.5)'; c.lineWidth = 2;
      for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(ch.x + sx * 0.02 * u, ny + 0.02 * u); c.lineTo(ch.x + sx * 0.09 * u, ny - 0.03 * u); c.lineTo(ch.x + sx * 0.08 * u, ny + 0.04 * u); c.closePath(); c.fill(); c.stroke(); }
      if (ch.flashI > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = ch.flashI; c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 0.07 * u, ey - 0.01 * u, 8, 0, 6.283); c.fill(); }
      c.restore();
    }
  }
  function drawProp(c, ch) {
    const p = ch.prop; if (!p) return;
    const a = Math.min(1, (p.dur - p.t) * 5, p.t * 8);
    const [rx, ry] = C.handWorld(ch, 1), [lx, ly] = C.handWorld(ch, -1);
    c.save(); c.globalAlpha = Z.clamp(a, 0, 1);
    if (p.kind === 'phone') { c.fillStyle = '#1a1a22'; Z.fx.roundRect(c, rx - 12, ry - 34, 24, 40, 5); c.fill(); c.fillStyle = '#ff9ad0'; c.fillRect(rx - 9, ry - 31, 18, 30); }
    if (p.kind === 'rose') {
      c.strokeStyle = '#2f7a3a'; c.lineWidth = 4; c.beginPath(); c.moveTo(rx, ry + 10); c.lineTo(rx + 24, ry - 40); c.stroke();
      c.fillStyle = '#d8203c'; c.beginPath(); c.arc(rx + 26, ry - 46, 13, 0, 6.283); c.fill(); c.fillStyle = '#a01028'; c.beginPath(); c.arc(rx + 24, ry - 48, 6, 0, 6.283); c.fill();
    }
    if (p.kind === 'sign') {
      const x = (rx + lx) / 2, y = Math.min(ry, ly) - 50;
      c.save(); c.translate(x, y); if (p.fail) c.rotate(Math.PI);
      c.fillStyle = '#fffaf0'; Z.fx.roundRect(c, -100, -48, 200, 96, 10); c.fill(); c.strokeStyle = '#c0a070'; c.lineWidth = 3; c.stroke();
      c.font = '900 40px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = ch === S.chad ? '#d09a10' : '#d8306a'; c.fillText(ch === S.chad ? 'PROM? 😎' : 'PROM? ♥', 0, 2);
      c.restore();
    }
    if (p.kind === 'pompom') { for (const [x, y] of [[rx, ry], [lx, ly]]) { for (let i = 0; i < 10; i++) { const an = i * 0.628 + S.t * 8; c.fillStyle = i % 2 ? '#ff5d8f' : '#ffd23f'; c.beginPath(); c.arc(x + Math.cos(an) * 14, y + Math.sin(an) * 14, 8, 0, 6.283); c.fill(); } } }
    if (p.kind === 'heart') { c.fillStyle = '#ff5d8f'; C.heart(c, rx + 10, ry - 20 - p.t * 30, 18); c.fill(); }
    c.restore();
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  function panel(c, x, y, w, h) { c.fillStyle = 'rgba(20,6,14,0.74)'; F.roundRect(c, x, y, w, h, 22); c.fill(); }
  function worldToUI(x, y) { const cam = S.cam; return [(x - cam.x) * cam.z + 960, (y - cam.y) * cam.z + 540]; }
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.scene === 'stage' && ['actA', 'act1End', 'chadIn', 'readyB', 'battle', 'battleEnd', 'chadOut', 'readyA'].includes(S.phase)) drawHype(c);
    if (S.phase === 'actA') drawActA(c, kh, ks);
    if (S.phase === 'battle') drawBattle(c, kh, ks);
    if (S.phase === 'kiss') drawKissUI(c, kh, ks);
    if ((S.phase === 'ask' || S.phase === 'answer') && S.choice) drawChoice(c);
    for (const ch of S.chatter) {
      const who = charOf(ch.who); const [hx0, hy0] = C.headWorld(who); const [hx, hy] = worldToUI(hx0, hy0);
      const k = Math.min(1, ch.t * 5), a = ch.t > ch.dur - 0.3 ? (ch.dur - ch.t) / 0.3 : 1;
      F.bubble(c, hx, hy - 20, ch.text, { name: nm(ch.who), color: COL[ch.who], k, size: 26, maxW: 420, alpha: a });
    }
    if (S.dlg && S.dlg.i >= 0) {
      const l = S.dlg.lines[S.dlg.i], who = charOf(l.who); const [hx0, hy0] = C.headWorld(who); const [hx, hy] = worldToUI(hx0, hy0);
      F.bubble(c, hx, hy - 10, l.text, { name: nm(l.who), color: COL[l.who], chars: Math.floor(S.dlg.chars), done: S.dlg.chars >= l.text.length, time: S.t, k: S.dlg.t * 5 });
    }
    F.drawFloats(c);
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, 220);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (3.8 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'curtain') F.caption(c, 'Das große Zelt. Über hundert Teenager. Vorhang auf!', Math.min(1, S.pt * 2) * Math.min(1, (2.4 - S.pt) * 3));
    if (S.phase === 'readyA') F.readyPanel(c, 'Akt 1 · Der Flur', [
      [s.him.name, COL.him, 'spielt den Sportler. Über dir erscheinen Regie-Karten: Drück die Geste genau dann, wenn der Ring die Karte trifft. ' + kh.left + ' Bizeps · ' + kh.up + ' Ball · ' + kh.right + ' Zwinkern · ' + kh.down + ' Kniebeuge', kh.up + ' ' + kh.left + ' ' + kh.down + ' ' + kh.right],
      [s.her.name, COL.her, 'spielt die Zicke: ' + ks.left + ' Haarwurf · ' + ks.up + ' Augenrollen · ' + ks.right + ' Selfie · ' + ks.down + ' Hüfte. Goldene Karten: beide gleichzeitig = Doppel-Pointe!', ks.up + ' ' + ks.left + ' ' + ks.down + ' ' + ks.right]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyB') F.readyPanel(c, 'Akt 2 · Promposal-Battle', [
      [s.him.name, COL.him, 'Chad macht Moves vor – merk sie dir! Dann machst du sie nach: ' + kh.up + ' Plakat · ' + kh.left + ' Rose · ' + kh.right + ' Luftgitarre · ' + kh.down + ' Kniefall.', kh.up + ' ' + kh.left + ' ' + kh.down + ' ' + kh.right],
      [s.her.name, COL.her, 'Bei jedem Move von Chad: ' + ks.up + ' = Augenrollen (genau beim Blitz). Nach jedem richtigen Move von ' + s.him.name + ': ' + ks.act + ' = anfeuern!', ks.up + '  ' + ks.act]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyC') F.readyPanel(c, 'Akt 3 · KÜSSEN!', [
      [s.him.name, COL.him, 'Das ganze Zelt ruft im Takt. Drück ' + kh.act + ', wenn dein blaues Herz die Mitte erreicht.', kh.act],
      [s.her.name, COL.her, 'Drück ' + ks.act + ' mit deinem rosa Herz. Ganz am Ende: das goldene Herz – beide gleichzeitig. Aber nicht zu wild, die Camp-Leitung schaut zu …', ks.act]
    ], S.ready, names, cols, keys);
    F.fade(c, Math.max(S.fade, S.fadeTo || 0));
    const cine = ['title', 'narr', 'camp', 'act1End', 'chadIn', 'battleEnd', 'asking', 'yes', 'fire', 'end'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'end') {
      F.caption(c, 'Ein Highschool-Tag, ein Promposal-Battle und ein Bühnenkuss.', Math.min(1, S.pt * 1.2) * Math.min(1, (3.6 - S.pt) * 2));
      if (S.pt > 3.6) F.caption(c, 'Nur gespielt? Nicht ganz.', Math.min(1, (S.pt - 3.6) * 1.2), S.pt > 5 ? 'Weiter mit Leertaste / Enter' : '');
    }
    if (S.phase === 'title') F.titleCard(c, 9, 'Teenscamp', 'Zicke, Sportler & der Prom', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function drawHype(c) {
    c.save();
    const x = 720, y = 34, w = 480, h = 20, m = S.hype;
    panel(c, x - 14, y - 12, w + 28, h + 50);
    c.fillStyle = 'rgba(255,255,255,0.1)'; F.roundRect(c, x, y + 20, w, h, 10); c.fill();
    const gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#ff5d8f'); gr.addColorStop(0.6, '#ffb05d'); gr.addColorStop(1, '#ffe28a');
    c.fillStyle = gr; F.roundRect(c, x, y + 20, Math.max(h, w * m), h, 10); c.fill();
    c.font = '800 17px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,240,230,0.85)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PUBLIKUM  ·  ' + S.stats.laughs + ' Lacher', x + w / 2, y + 6);
    c.restore();
  }
  function drawCard(c, x, y, act, label, col, ring, gold, judged) {
    c.save(); c.translate(x, y);
    const s = 1 + (gold ? 0.08 : 0);
    c.scale(s, s);
    c.fillStyle = gold ? 'rgba(60,40,10,0.92)' : 'rgba(24,8,18,0.9)'; F.roundRect(c, -78, -58, 156, 116, 18); c.fill();
    c.strokeStyle = gold ? '#ffd23f' : col; c.lineWidth = 3; c.stroke();
    Z.rhythm.arrowFast(c, 0, -12, 44, act, gold ? '#ffd23f' : col, '#fff', null);
    c.font = '800 17px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(label, 0, 38);
    if (!judged && ring !== null) {
      const r = 70 + Math.max(0, ring) * 150, near = Math.abs(ring) < 0.08;
      c.globalAlpha = Z.clamp(1.3 - ring, 0, 1) * (ring < -0.1 ? Math.max(0, 1 + (ring + 0.1) * 5) : 1);
      c.strokeStyle = near ? '#ffffff' : (gold ? '#ffd23f' : col); c.lineWidth = near ? 8 : 5;
      c.beginPath(); c.arc(0, 0, Math.max(40, r), 0, 6.283); c.stroke();
      c.globalAlpha = 0.55; c.lineWidth = 2; c.strokeStyle = '#ffffff'; c.setLineDash([6, 6]); c.beginPath(); c.arc(0, 0, 70, 0, 6.283); c.stroke(); c.setLineDash([]);
    }
    c.restore();
  }
  function drawActA(c, kh, ks) {
    const P = S.actA;
    for (const cue of P.cues) {
      const dtc = cue.t - P.time;
      if (dtc > P.lead || dtc < -0.35) continue;
      const ring = dtc / P.lead;
      for (const r of cue.roles) {
        if (cue.res[r]) continue;
        const ch = r ? S.her : S.him, [hx0, hy0] = C.headWorld(ch), [hx, hy] = worldToUI(hx0, hy0);
        const act = cue.acts[r], G = GEST[r][act];
        const pop = Z.ease.outBack(Z.clamp((P.lead - dtc) * 5, 0, 1));
        c.save(); c.translate(hx + (r ? 40 : -40), hy - 230); c.scale(pop, pop);
        drawCard(c, 0, 0, act, G[0] + '  ' + (r ? ks : kh)[act], r ? COL.her : COL.him, ring, cue.roles.length === 2, false);
        c.restore();
      }
    }
    // Fortschritt
    c.save(); panel(c, 40, 30, 300, 70);
    const k = Z.clamp(P.time / P.end, 0, 1);
    c.font = '800 16px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'left'; c.fillText('AKT 1 · DER FLUR', 62, 56);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 62, 72, 256, 10, 5); c.fill();
    c.fillStyle = '#ff9ad0'; F.roundRect(c, 62, 72, Math.max(10, 256 * k), 10, 5); c.fill();
    c.restore();
  }
  function drawBattle(c, kh, ks) {
    const B = S.battle;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    // Abstimmungs-Tauziehen
    const x = 560, y = 120, w = 800;
    panel(c, x - 20, y - 26, w + 40, 82);
    c.font = '800 16px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText('PUBLIKUMS-VOTING  ·  ' + (B.round + 1) + '/' + B.lens.length, 960, y - 8);
    c.fillStyle = COL.Chad; F.roundRect(c, x, y + 10, w, 24, 12); c.fill();
    c.fillStyle = COL.him; F.roundRect(c, x, y + 10, Math.max(24, w * B.vote), 24, 12); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + w * B.vote, y + 22, 14, 0, 6.283); c.fill();
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#0a0a14'; c.textAlign = 'left'; c.fillText(sv().him.name, x + 12, y + 23); c.textAlign = 'right'; c.fillText('Chad', x + w - 12, y + 23);
    c.textAlign = 'center';
    // Sequenz-Slots
    const n = B.seq.length;
    if (n && B.stage !== 'between') {
      const sx = 960 - (n - 1) * 46;
      for (let i = 0; i < n; i++) {
        const px = sx + i * 92, py = 250;
        c.fillStyle = 'rgba(20,6,14,0.7)'; F.roundRect(c, px - 38, py - 38, 76, 76, 14); c.fill();
        let show = null, col = COL.Chad, alpha = 1;
        if (B.stage === 'chad' && i <= B.i) show = B.seq[i];
        if ((B.stage === 'him' || B.stage === 'toHim' || B.stage === 'roundEnd') && i < B.entered.length) { show = B.entered[i]; col = COL.him; }
        else if ((B.stage === 'him' || B.stage === 'toHim') && B.ghost) { show = B.seq[i]; alpha = 0.25; }
        if (B.stage === 'roundEnd' && i >= B.entered.length) { show = B.seq[i]; alpha = 0.45; }
        if (show) { c.globalAlpha = alpha; Z.rhythm.arrowFast(c, px, py, 46, show, col, '#fff', null); c.globalAlpha = 1; }
        if (B.stage === 'him' && i === B.entered.length) { c.strokeStyle = COL.him; c.lineWidth = 3; F.roundRect(c, px - 38, py - 38, 76, 76, 14); c.stroke(); }
      }
    }
    // Augenroll-Hinweis
    if (B.stage === 'chad' && B.rollWin && !B.rolled && B.t >= B.rollWin[0] - 0.1 && B.t <= B.rollWin[1]) {
      const [hx0, hy0] = C.headWorld(S.her), [hx, hy] = worldToUI(hx0, hy0);
      c.globalAlpha = 0.7 + 0.3 * Math.sin(S.t * 20);
      c.fillStyle = 'rgba(20,6,14,0.85)'; F.roundRect(c, hx - 110, hy - 200, 220, 56, 16); c.fill();
      c.font = '800 22px "Segoe UI", sans-serif'; c.fillStyle = COL.her; c.fillText('🙄 ' + ks.up + ' jetzt!', hx, hy - 172);
      c.globalAlpha = 1;
    }
    if (B.stage === 'him' && B.t <= B.cheerUntil) {
      const [hx0, hy0] = C.headWorld(S.her), [hx, hy] = worldToUI(hx0, hy0);
      c.fillStyle = 'rgba(20,6,14,0.85)'; F.roundRect(c, hx - 110, hy - 200, 220, 56, 16); c.fill();
      c.font = '800 22px "Segoe UI", sans-serif'; c.fillStyle = COL.her; c.fillText('📣 ' + ks.act + ' anfeuern!', hx, hy - 172);
    }
    const msg = B.stage === 'chad' ? 'Chad legt vor … merk dir die Moves!' : B.stage === 'him' ? sv().him.name + ' ist dran: ' + kh.up + ' ' + kh.left + ' ' + kh.down + ' ' + kh.right : '';
    if (msg) { c.font = '700 26px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(msg, 960, 330); }
    c.restore();
  }
  function drawKissUI(c, kh, ks) {
    const KS = S.kiss; if (!KS) return;
    const t = songT(), speed = 340, y = 190, cx = 960;
    c.save();
    panel(c, 300, y - 70, 1320, 140);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    // Mitte: Herz pulsiert im Takt
    const pulse = 1 + S.beatK * 0.18;
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; C.heart(c, cx, y + 4, 36 * pulse); c.stroke();
    c.save(); c.beginPath(); c.rect(310, y - 66, 1300, 132); c.clip();
    for (const n of KS.beats) {
      const d = (n.t - t) * speed;
      if (d > 660 || d < -60) continue;
      for (let r = 0; r < 2; r++) {
        if (n.res[r] && n.res[r] !== 'miss') continue;
        const x = r ? cx + d : cx - d;
        c.globalAlpha = n.res[r] === 'miss' ? 0.25 : 1;
        c.fillStyle = r ? COL.her : COL.him; C.heart(c, x, y + 4, 22); c.fill();
      }
      c.globalAlpha = 1;
    }
    const fd = (KS.final.t - t) * speed;
    if (!KS.on && fd < 700 && fd > -80) {
      for (const r of [0, 1]) { const x = r ? cx + fd : cx - fd; c.fillStyle = '#ffd23f'; C.heart(c, x, y + 4, 34); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); }
    }
    c.restore();
    c.font = '800 18px "Segoe UI", sans-serif';
    c.fillStyle = COL.him; c.textAlign = 'left'; c.fillText(sv().him.name + ' · ' + kh.act, 330, y - 48);
    c.fillStyle = COL.her; c.textAlign = 'right'; c.fillText(ks.act + ' · ' + sv().her.name, 1590, y - 48);
    c.textAlign = 'center'; c.fillStyle = '#ffe9c6'; c.fillText(KS.on ? '♥' : t > KS.final.t - 3 * S.song.beat ? 'GLEICH … ZUSAMMEN!' : 'KÜS-SEN!-HYPE', cx, y - 48);
    // Hype-Leiste unten im Panel
    const hx = 520, hw = 880;
    c.fillStyle = 'rgba(255,255,255,0.12)'; F.roundRect(c, hx, y + 46, hw, 10, 5); c.fill();
    c.fillStyle = 'rgba(255,210,63,0.35)'; c.fillRect(hx + hw * 0.8, y + 46, hw * 0.2, 10);
    const gr = c.createLinearGradient(hx, 0, hx + hw, 0); gr.addColorStop(0, '#ff5d8f'); gr.addColorStop(1, '#ffd23f');
    c.fillStyle = gr; F.roundRect(c, hx, y + 46, Math.max(10, hw * S.hype), 10, 5); c.fill();
    c.restore();
  }
  function drawChoice(c) {
    const ch = S.choice, role = ch.role, kl = Z.keyLabels(role);
    const col = role ? COL.her : COL.him, who = role ? sv().her.name : sv().him.name;
    c.save();
    const x = 260, y = 640, w = 1400;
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
  Ch.bloom = () => !S ? 0.4 : S.scene === 'camp' ? 0.12 : S.scene === 'fire' ? 0.45 : 0.4;
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.state = () => S;
  Ch.results = function () {
    const st = S.stats;
    const hits = st.perfect + st.good, acc = hits / Math.max(1, hits + st.miss);
    const kissAcc = st.kissHits / Math.max(1, st.kissBeats);
    const score = (acc + (st.vote >= 0.5 ? 1 : st.vote * 1.6) + kissAcc + (st.kissPerfect ? 0.3 : 0)) / 3.1;
    return {
      stars: score > 0.8 ? 3 : score > 0.55 ? 2 : 1,
      kicker: 'Kapitel 9 · Teenscamp',
      caption: 'Sie die Zicke, er der Sportler – ein Promposal-Battle gegen Chad und ein Bühnenkuss, bei dem das ganze Zelt „KÜSSEN!“ geschrien hat.',
      stats: [['Lacher im Publikum', String(st.laughs)], ['Promposal-Battle', st.vote >= 0.5 ? 'Gewonnen (' + Math.round(st.vote * 100) + ' %)' : 'Publikum war trotzdem Team ' + sv().him.name], ['Augenroll-Konter gegen Chad', String(st.rolls)], ['KÜSSEN!-Takt', Math.round(kissAcc * 100) + ' %' + (st.kissPerfect ? ' · perfekter Kuss' : '')]]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () { if (!S || !S.paused) return; S.paused = false; const d = now() - S.pauseAt; A.shift(d); if (S.song) S.song.start += d; A.resume(); };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
