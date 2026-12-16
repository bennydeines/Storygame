/* WIR ZWEI – Kapitel 10: Kappelberg. Die Frage aller Fragen.
 * A) Aufstieg durch die Weinberge: Er versteckt Ringschachtel & Nervosität, sie spielt Detektivin.
 * B) Oben: Schachtel ruhig halten (zu zweit), Worte finden, ihr Ja – und Freudensprünge mit Feuerwerk.
 * C) Danach in der Weinstube mit Lukas & Jenny: Neuigkeit verkünden und anstoßen. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch10 = 7;
  const KP = Z.kappel, C = Z.chars, F = Z.fx, A = Z.audio;
  const COL = { him: '#6fb6ff', her: '#ff7aa8', Lukas: '#ffb35a', Jenny: '#7fe0b0' };
  const Ch = Z.ch10 = {};
  (Z.chapters = Z.chapters || {})[10] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : r === 'her' ? sv().her.name : r;
  const now = () => performance.now() / 1000;
  const held = r => Z.input.held[r] || {};
  const FRIENDS = [
    { name: 'Lukas', role: 'him', look: { skin: 1, hair: 4, style: 'seitlich', eyes: 1, topHex: '#3f6f9a', pants: '#2b2b33' } },
    { name: 'Jenny', role: 'her', look: { skin: 0, hair: 5, style: 'zopf', casual: 'zopf', eyes: 2, topHex: '#c45a7e', pants: '#33334a' } }
  ];

  // ---------------------------------------------------------------------------
  // Musik (lokal komponiert): schleichend-verspielt, zärtlich, Freude
  // ---------------------------------------------------------------------------
  function song(bpm, bars, fill) { const beat = 60 / bpm, ev = []; const T = (bar, b) => (bar * 4 + b) * beat; fill(ev, T, beat); ev.sort((a, b) => a.t - b.t); return { name: 'kp', bpm, beat, length: T(bars, 0), events: ev }; }
  const SONG = {
    sneak: () => song(100, 16, (ev, T, beat) => {
      const prog = [[41, [57, 60, 65]], [38, [57, 62, 65]], [46, [58, 62, 65]], [36, [55, 60, 64]]];
      const mel = [72, 74, 72, 69, 70, 72, 69, 65, 67, 69, 70, 72, 74, 72, 70, 67];
      for (let bar = 0; bar < 16; bar++) {
        const [root, tn] = prog[bar % 4];
        ev.push({ t: T(bar, 0), i: 'bass', m: root, d: beat * 0.4, v: 0.7 }, { t: T(bar, 1.5), i: 'bass', m: root + 7, d: beat * 0.3, v: 0.55 }, { t: T(bar, 2), i: 'bass', m: root + 12, d: beat * 0.4, v: 0.6 }, { t: T(bar, 3), i: 'bass', m: root + 7, d: beat * 0.3, v: 0.5 });
        [0.5, 1.5, 2.5, 3.5].forEach(b => ev.push({ t: T(bar, b), i: 'pluck', m: tn[(b * 2 | 0) % 3], d: beat * 0.3, v: 0.5 }));
        for (let e = 0; e < 8; e++) ev.push({ t: T(bar, e / 2), i: 'shaker', v: e % 2 ? 0.4 : 0.75 });
        ev.push({ t: T(bar, 1), i: 'brush', v: 0.5 }, { t: T(bar, 3), i: 'brush', v: 0.5 });
        if (bar >= 4) { ev.push({ t: T(bar, 0), i: 'flute', m: mel[bar], d: beat * 0.45, v: 0.45 }, { t: T(bar, 0.75), i: 'flute', m: mel[(bar + 5) % 16], d: beat * 0.3, v: 0.35 }, { t: T(bar, 2), i: 'flute', m: mel[(bar + 2) % 16], d: beat * 0.9, v: 0.42 }); }
        if (bar % 4 === 3) ev.push({ t: T(bar, 3.5), i: 'glock', m: 84, d: 0.6, v: 0.3 });
      }
    }),
    tender: () => song(62, 8, (ev, T, beat) => {
      const chords = [[39, [63, 67, 70, 75]], [44, [63, 68, 72, 75]], [46, [62, 65, 70, 74]], [43, [62, 67, 70, 74]]];
      const mel = [79, 77, 75, 77, 74, 75, 72, 70];
      for (let bar = 0; bar < 8; bar++) {
        const [root, tn] = chords[bar % 4];
        ev.push({ t: T(bar, 0), i: 'bass', m: root - 12, d: beat * 3.8, v: 0.4 });
        for (const m of tn.slice(0, 3)) ev.push({ t: T(bar, 0), i: 'strings', m, d: beat * 3.9, v: 0.6 });
        [0, 1, 2, 3, 2, 1, 2, 3].forEach((k, e) => ev.push({ t: T(bar, e / 2), i: 'piano', m: tn[k] + (e === 0 ? -12 : 0), d: beat * 1.2, v: 0.36 }));
        ev.push({ t: T(bar, 0), i: 'piano', m: mel[bar], d: beat * 2.5, v: 0.48 }, { t: T(bar, 2.5), i: 'piano', m: mel[(bar + 3) % 8], d: beat * 1.3, v: 0.34 });
        if (bar % 2 === 1) ev.push({ t: T(bar, 3), i: 'glock', m: tn[3] + 12, d: 1, v: 0.28 });
      }
    }),
    joy: () => song(126, 8, (ev, T, beat) => {
      const chords = [[39, [63, 67, 70]], [46, [62, 65, 70]], [48, [63, 67, 72]], [44, [63, 68, 72]]];
      const mel = [75, 79, 82, 79, 77, 74, 75, 79, 84, 82, 79, 77, 75, 77, 79, 82];
      for (let bar = 0; bar < 8; bar++) {
        const [root, tn] = chords[bar % 4];
        for (let b = 0; b < 4; b++) { ev.push({ t: T(bar, b), i: 'kick', v: 0.55 }, { t: T(bar, b + 0.5), i: 'hat', v: 0.5 }, { t: T(bar, b), i: 'bass', m: root + (b % 2 ? 12 : 0), d: beat * 0.6, v: 0.6 }); if (b % 2) ev.push({ t: T(bar, b), i: 'snare', v: 0.5 }); }
        for (const m of tn) ev.push({ t: T(bar, 0), i: 'strings', m, d: beat * 3.8, v: 0.55 });
        [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((b, e) => ev.push({ t: T(bar, b), i: 'pluck', m: tn[e % 3] + 12, d: beat * 0.4, v: 0.4 }));
        ev.push({ t: T(bar, 0), i: 'glock', m: mel[bar * 2], d: beat * 1.6, v: 0.45 }, { t: T(bar, 2), i: 'glock', m: mel[bar * 2 + 1], d: beat * 1.6, v: 0.4 });
        if (bar === 0) ev.push({ t: T(bar, 0), i: 'crash', v: 0.7 });
      }
    })
  };

  // ---------------------------------------------------------------------------
  Ch.start = function () {
    const him = C.create('him', sv().him, 'casual'), her = C.create('her', sv().her, 'casual');
    const fr = FRIENDS.map(f => Object.assign(C.create(f.role, Object.assign({}, f.look), 'casual'), { who: f.name }));
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'walk', him, her, lukas: fr[0], jenny: fr[1], letter: 1, fade: 1, fadeTo: 0,
      ready: [false, false], readyT: 0, dlg: null, banner: null, bannerT: 0, chatter: [], choice: null, shake: 0,
      fw: KP.makeFireworks(), sky: 0.62,
      stats: { clues: 0, susp: 0, goodAns: 0, badAns: 0, steady: 0, speech: [], reactions: 0, answer: -1, jumps: 0, spins: 0, fireworks: 0, toasts: 0, perfectToasts: 0 },
      done: false, doneT: 0, paused: false
    };
    F.clear(); F.clearFloats(); A.stop();
    setupWalk();
    A.play(SONG.sneak(), now() + 0.2, { loop: true });
    return S;
  };
  function go(p) { S.phase = p; S.pt = 0; S.ready = [false, false]; S.readyT = 0; }
  function banner(text, dur) { S.banner = text; S.bannerT = dur || 2.4; S.bannerMax = S.bannerT; }
  function readyCheck(events, dt, cb) {
    for (const e of events) if (e.act === 'act' && !S.ready[e.role]) { S.ready[e.role] = true; A.sfx.blip(e.role * 4); }
    if (S.ready[0] && S.ready[1]) { S.readyT += dt; if (S.readyT > 0.35) { S.ready = [false, false]; cb(); } }
  }
  function charOf(who) { return who === 'him' ? S.him : who === 'her' ? S.her : who === 'Lukas' ? S.lukas : S.jenny; }
  function say(who, text, dur) { for (const c of S.chatter) c.t = Math.max(c.t, c.dur - 0.3); S.chatter.push({ who, text, t: 0, dur: dur || 3 }); }
  function startDlg(lines) { S.dlg = { lines, i: -1, chars: 0, t: 0 }; }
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
    if (Math.floor(d.chars) !== before && Math.floor(d.chars) % 3 === 0 && d.chars < l.text.length) { A.sfx.blip(l.who === 'him' || l.who === 'Lukas' ? 0 : 6); charOf(l.who).talk = 0.15; }
  }
  function walkPose(ch, ph, moving, extra) {
    const k = moving ? 1 : 0, s1 = Math.sin(ph) * 0.34 * k;
    C.setPose(ch, Object.assign({
      lL1: s1, lL2: s1 * 0.45 - (Math.cos(ph) > 0 ? 0.2 * k : 0), lR1: -s1, lR2: -s1 * 0.45 - (Math.cos(ph) < 0 ? 0.2 * k : 0),
      aL1: -0.14 - s1 * 0.45, aL2: -0.1 - s1 * 0.55, aR1: 0.14 + s1 * 0.45, aR2: 0.1 + s1 * 0.55,
      bob: -Math.abs(Math.cos(ph)) * 0.012 * k, lean: moving ? 0.05 : 0
    }, extra || {}));
  }

  // ---------------------------------------------------------------------------
  // A) Aufstieg – „Nichts anmerken lassen!“
  // ---------------------------------------------------------------------------
  const WL = 5400;
  const gY = x => 900 - x * 0.06 + 22 * Math.sin(x / 430) + 8 * Math.sin(x / 150);
  const QUESTIONS = [
    ['Warum schwitzt du so?', ['Ist halt warm heute.', 'ICH SCHWITZE NICHT. Du schwitzt!', 'Ich mache Sport. Innerlich.']],
    ['Was ist in deiner Jackentasche?', ['Taschentücher. Für den Heuschnupfen.', 'NICHTS! Welche Tasche? Ich hab keine Tasche!', 'Ein Stein. Ein … schöner Stein.']],
    ['Warum guckst du dauernd auf die Uhr?', ['Lukas und Jenny warten doch.', 'Uhr? Ich trag gar keine Uhr!', 'Ich messe den Sonnenstand.']],
    ['Seit wann gehst du freiwillig bergauf?', ['Seit du dabei bist.', 'Ich LIEBE Berge. Schon immer. Total!', 'Mein Arzt hat gesagt, Hügel sind gut.']],
    ['Wieso hast du dein schönes Hemd an?', ['Wir gehen doch nachher essen.', 'Das ist ein GANZ normales Hemd!!', 'Das war das einzige saubere.']],
    ['Du bist heute so komisch. Was ist los?', ['Nix. Ich freu mich einfach.', 'GAR NICHTS IST LOS. Wieso?!', 'Ich hab Hunger. Hunger macht komisch.']],
    ['Warum flüsterst du mit deinem Handy?', ['Hab Lukas nur Bescheid gegeben.', 'Ich flüstere nie! NIE!', 'Das war … ein Podcast.']]
  ];
  const ZONES = ['Gesicht', 'Hände', 'Jackentasche'];
  function setupWalk() {
    const { him, her } = S;
    S.scene = 'walk';
    S.pan = KP.buildPanorama(); S.vine = KP.buildVineyard(); S.row = KP.buildVineRow(false); S.rowD = KP.buildVineRow(true);
    S.walk = {
      x: 0, ph: 0, camX: 0, camY: 0, pulse: 0.3, mine: 0, guide: 0, breathOk: 0, susp: 0, lens: 1, lensV: 1, invCd: 0, askCd: 4, autoQ: 9,
      q: null, qOrder: [0, 1, 2], used: [], twitch: { on: false, t: 0, next: 5 }, pocketT: 0, flashZone: [0, 0, 0], sweatT: 0,
      walking: false
    };
    for (const ch of [him, her]) { ch.s = 0.86; ch.back = false; }
    him.turn = 0.45; her.turn = 0.45;
    placeWalk(0);
  }
  function placeWalk(dt) {
    const W = S.walk, { him, her } = S;
    W.camX = W.x; W.camY = gY(W.x + 960) - 760;
    him.x = 880; her.x = 1080;
    him.y = gY(W.x + him.x) - W.camY; her.y = gY(W.x + her.x) - W.camY;
    if (dt) { W.ph += dt * (W.walking ? 6.5 : 0); }
  }
  function nextQuestion() {
    const W = S.walk;
    let pool = QUESTIONS.map((_, i) => i).filter(i => !W.used.includes(i));
    if (!pool.length) { W.used = []; pool = QUESTIONS.map((_, i) => i); }
    const i = pool[(Math.random() * pool.length) | 0];
    W.used.push(i);
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    const tmax = [4.2, 3.4, 2.7][sv().difficulty];
    W.q = { i, order, t: 0, max: tmax };
    say('her', QUESTIONS[i][0], tmax + 0.2);
    C.express(S.her, 'focus', tmax); S.her.turn = -0.45;
    A.sfx.blip(8);
  }
  function answerQuestion(slot) {
    const W = S.walk, q = W.q; W.q = null;
    S.chatter.length = 0;
    const kind = slot < 0 ? -1 : q.order[slot];
    const [hx, hy] = C.headWorld(S.him);
    if (kind === 0) { say('him', QUESTIONS[q.i][1][0], 2.4); W.pulse = Math.max(0, W.pulse - 0.1); S.stats.goodAns++; C.express(S.her, 'smile', 1.5); F.float(hx, hy - 120, 'Lässig! 😎', '#cfe8ff', 34, 0.8); A.sfx.pickup(); }
    else if (kind === 1) { say('him', QUESTIONS[q.i][1][1], 2.4); W.susp = Math.min(1, W.susp + 0.12); W.pulse = Math.min(1, W.pulse + 0.1); W.pocketT = 3; S.stats.badAns++; C.express(S.him, 'nervous', 2); C.express(S.her, 'surprised', 2); F.float(hx, hy - 120, 'Überdreht!', '#ffb0b0', 34, 0.8); A.sfx.stumble(); S.shake = 0.25; }
    else if (kind === 2) { say('him', QUESTIONS[q.i][1][2], 2.4); W.susp = Math.min(1, W.susp + 0.05); C.express(S.her, 'laugh', 2); A.sfx.laugh(1); F.float(hx, hy - 120, 'Ähm …', '#ffe28a', 34, 0.8); }
    else { say('him', '…', 1.6); W.susp = Math.min(1, W.susp + 0.08); W.pulse = Math.min(1, W.pulse + 0.12); C.express(S.him, 'nervous', 2); C.express(S.her, 'focus', 2); F.float(hx, hy - 120, 'Schweigen …', '#9a8a98', 32, 0.8); A.sfx.miss(); }
    setTimeout(() => { if (S && S.her) S.her.turn = 0.45; }, 900);
  }
  function zonePos(z) {
    const { him } = S, u = 300 * him.s;
    if (z === 0) { const [x, y] = C.headWorld(him); return [x, y]; }
    if (z === 1) { const [x, y] = C.handWorld(him, 1); return [x, y]; }
    return [him.x + 0.07 * u, him.y - 0.47 * u];
  }
  function zoneActive(z) {
    const W = S.walk;
    if (z === 0) return W.pulse > 0.6;
    if (z === 1) return W.twitch.on;
    return W.pocketT > 0;
  }
  const CLUE_TXT = [['Schweiß auf der Stirn!', 'Puls: verdächtig hoch.', 'Rote Ohren!'], ['Zappelige Hände!', 'Hand Richtung Tasche!', 'Fingertrommeln!'], ['Da ist was Eckiges!', 'Die Tasche beult!', 'Er tätschelt die Tasche!']];
  function updateWalk(dt, events, playing) {
    const W = S.walk, { him, her } = S, diff = sv().difficulty;
    W.walking = true;
    W.x = Math.min(WL, W.x + dt * (playing ? WL / 56 : 70));
    const prog = W.x / WL;
    S.sky = 0.62 + prog * 0.42;
    placeWalk(dt);
    W.lensV = Z.damp(W.lensV, W.lens, 14, dt);
    W.invCd = Math.max(0, W.invCd - dt); W.askCd = Math.max(0, W.askCd - dt);
    W.pocketT = Math.max(0, W.pocketT - dt);
    for (let z = 0; z < 3; z++) W.flashZone[z] = Math.max(0, W.flashZone[z] - dt * 2);
    if (playing) {
      // Atmen: Leertaste halten = einatmen, loslassen = ausatmen
      W.guide = 0.5 - 0.5 * Math.cos(S.pt * 6.283 / 4.2);
      W.mine = Z.clamp(W.mine + (held(0).act ? 1 : -1) * dt * 0.52, 0, 1);
      const err = Math.abs(W.mine - W.guide);
      W.breathOk = Z.damp(W.breathOk, err < 0.2 ? 1 : 0, 6, dt);
      const rise = (0.028 + prog * 0.03) * [0.7, 1, 1.3][diff];
      W.pulse = Z.clamp(W.pulse + dt * (rise - (err < 0.2 ? 0.085 : err > 0.4 ? -0.02 : 0.01)), 0.05, 1);
      // Hand zuckt zur Tasche
      const tw = W.twitch;
      if (!tw.on) { tw.next -= dt; if (tw.next <= 0) { tw.on = true; tw.t = 0; } }
      else {
        tw.t += dt;
        if (tw.t > [1.8, 1.4, 1.1][diff]) { tw.on = false; tw.next = 4 + Math.random() * 3.5; W.pocketT = 3.2; W.pulse = Math.min(1, W.pulse + 0.05); const [px, py] = zonePos(2); F.float(px, py - 30, 'Griff zur Tasche!', '#ffb0b0', 28, 0.8); }
      }
      // Fragen kommen von alleine, wenn sie keine stellt
      if (!W.q) { W.autoQ -= dt; if (W.autoQ <= 0) { nextQuestion(); W.autoQ = 10 + Math.random() * 4; } }
      else { W.q.t += dt; if (W.q.t > W.q.max) answerQuestion(-1); }
      for (const e of events) {
        if (e.role === 0) {
          if (e.act === 'down' && tw.on) { tw.on = false; tw.next = 4 + Math.random() * 3.5; W.pulse = Math.max(0, W.pulse - 0.03); C.overlay(him, { aR1: 0.3, aR2: 0.1 }, 0.3); const [hx, hy] = zonePos(1); F.float(hx, hy - 40, 'Hand weg. Unauffällig.', '#cfe8ff', 26, 0.8); A.sfx.whoosh(); }
          if (W.q && (e.act === 'left' || e.act === 'up' || e.act === 'right')) answerQuestion(['left', 'up', 'right'].indexOf(e.act));
        } else {
          if (e.act === 'left') { W.lens = Math.max(0, W.lens - 1); A.sfx.click(); }
          if (e.act === 'right') { W.lens = Math.min(2, W.lens + 1); A.sfx.click(); }
          if (e.act === 'up' && !W.q && W.askCd <= 0) { nextQuestion(); W.askCd = 7; W.autoQ = 12; }
          if (e.act === 'act' && W.invCd <= 0) {
            W.invCd = 0.9;
            const z = W.lens, [zx, zy] = zonePos(z);
            her.turn = -0.45; C.overlay(her, 'point', 0.5);
            setTimeout(() => { if (S && S.her && S.phase === 'walk') S.her.turn = 0.45; }, 700);
            if (zoneActive(z)) {
              S.stats.clues++; W.susp = Math.min(1, W.susp + 0.1); W.flashZone[z] = 1;
              if (z === 1) { W.twitch.on = false; W.twitch.next = 4 + Math.random() * 3; }
              if (z === 2) W.pocketT = 0;
              F.float(zx, zy - 70, '🔍 ' + CLUE_TXT[z][S.stats.clues % 3], COL.her, 30, 1.1);
              A.sfx.sparkle(); C.express(her, 'grin', 1.5); C.express(him, 'nervous', 1.2);
              F.burst(zx, zy, 10, { k: 3, s: 9, c: '#ffd0e0', sp: 180, life: 0.6, add: true });
            } else {
              F.float(zx, zy - 60, ['Nichts Verdächtiges …', 'Hmm. Sauber.', 'Alles normal?'][(Math.random() * 3) | 0], '#d9c8d2', 26, 0.7);
              A.sfx.blip(2);
            }
          }
        }
      }
    }
    // Posen & Hinweise
    walkPose(her, W.ph + 0.8, true);
    const twK = W.twitch.on ? Z.clamp(W.twitch.t / 1.2, 0, 1) : 0;
    walkPose(him, W.ph, true, W.pocketT > 0 ? { aR1: 0.02, aR2: -0.55 } : twK > 0 ? { aR1: Z.lerp(0.14, 0.05, twK), aR2: Z.lerp(0.1, -0.45, twK) } : null);
    if (W.pulse > 0.6) { W.sweatT -= dt; if (W.sweatT <= 0) { W.sweatT = 0.5 - W.pulse * 0.3; const [hx, hy] = C.headWorld(him); F.emit({ x: hx + (Math.random() < 0.5 ? -26 : 26), y: hy - 10, vx: (Math.random() - 0.5) * 50, vy: -40, g: 600, k: 6, s: 5, c: '#bfe2ff', life: 0.7 }); } }
    if (!him.exprT || him.exprT <= 0) him.expr = W.pulse > 0.7 ? 'nervous' : W.pulse > 0.45 ? 'smile' : 'happy';
    if (Math.floor(W.ph / Math.PI) !== W._st) { W._st = Math.floor(W.ph / Math.PI); if (playing) A.sfx.step(); }
    S.stats.susp = W.susp;
    return W.x >= WL;
  }

  // ---------------------------------------------------------------------------
  // B) Oben: Schachtel ruhig halten, Worte, Ja, Freudensprünge
  // ---------------------------------------------------------------------------
  const KNEEL = { sit: 0, bob: 0.17, lean: 0.06, head: -0.06, lL1: 1.45, lL2: 0.05, lR1: 0.15, lR2: -1.45, aL1: 1.05, aL2: 1.55, aR1: 1.15, aR2: 1.6 };
  function setupTop() {
    const { him, her } = S;
    S.scene = 'top'; S.top = KP.buildTop(); topPan();
    S.sky = 1.05;
    Object.assign(him, { x: 830, y: 880, s: 1.02, turn: 0.4, back: false }); Object.assign(her, { x: 1080, y: 880, s: 1.02, turn: -0.4, back: false });
    C.setPose(him, 'idle'); C.setPose(her, 'idle'); C.snap(him); C.snap(her);
    S.box = { x: 0, y: 0, vx: 0, vy: 0, open: 0, steadyT: 0, total: 0, nt: 0, kick: [0, 0] };
  }
  function arrivalLines() {
    const st = S.stats, h = nm('her');
    const L = [];
    if (st.clues >= 4 || st.susp > 0.5) {
      L.push({ who: 'her', text: 'So, Herr Geheimnisvoll. Detektivin ' + h + ' hat ' + st.clues + ' Hinweise gesammelt.', expr: 'grin' });
      L.push({ who: 'her', text: 'Schweiß. Zappelige Hände. Eine sehr verdächtige Jackentasche.', expr: 'focus' });
      L.push({ who: 'him', text: 'Und … wie lautet dein Urteil?', expr: 'nervous' });
      L.push({ who: 'her', text: 'Eindeutig: Du hast heimlich schon den Nachtisch bestellt.', expr: 'laugh' });
      L.push({ who: 'him', text: '… Erwischt. Voll erwischt.', expr: 'grin' });
    } else {
      L.push({ who: 'her', text: 'Du warst heute so entspannt. Fast schon verdächtig entspannt.', expr: 'grin' });
      L.push({ who: 'him', text: 'Ich? Total entspannt. Die Ruhe selbst.', expr: 'nervous' });
    }
    L.push({ who: 'her', text: 'Aber schau mal … diese Aussicht. Man sieht bis zum Fernsehturm.', expr: 'happy' });
    L.push({ who: 'him', text: 'Ja. Wunderschön.', expr: 'love' });
    L.push({ who: 'her', text: 'Du schaust ja gar nicht hin.', expr: 'smile' });
    L.push({ who: 'him', text: 'Doch. Genau auf das Schönste hier oben.', expr: 'shy' });
    L.push({ who: 'him', text: h + ' … ich muss dir was sagen.', expr: 'nervous', fx: () => { C.express(S.her, 'surprised', 99); A.stop(); A.play(SONG.tender(), now() + 0.3, { loop: true }); } });
    return L;
  }
  function updateBox(dt, events, playing) {
    const B = S.box, diff = sv().difficulty;
    B.open = Math.min(1, B.open + dt * 1.6);
    if (playing) {
      B.total += dt; B.nt += dt;
      const shake = [0.8, 1.1, 1.45][diff] * (0.8 + Math.min(1, B.total / 12) * 0.6);
      // Zittern: Zufallsstöße + Sinus
      B.vx += (Math.sin(B.nt * 7.3) * 1.2 + (Math.random() - 0.5) * 7) * shake * dt;
      B.vy += (Math.cos(B.nt * 5.9) * 1.2 + (Math.random() - 0.5) * 7) * shake * dt;
      if (Math.random() < dt * 0.7) { B.vx += (Math.random() - 0.5) * 1.6 * shake; B.vy += (Math.random() - 0.5) * 1.6 * shake; }
      const hh = held(0), hs = held(1);
      if (hh.left) B.vx -= 3.2 * dt; if (hh.right) B.vx += 3.2 * dt;
      if (hs.up) B.vy -= 3.2 * dt; if (hs.down) B.vy += 3.2 * dt;
      B.vx *= Math.exp(-1.4 * dt); B.vy *= Math.exp(-1.4 * dt);
      B.x = Z.clamp(B.x + B.vx * dt, -1, 1); B.y = Z.clamp(B.y + B.vy * dt, -1, 1);
      if (Math.abs(B.x) >= 1) B.vx *= -0.4; if (Math.abs(B.y) >= 1) B.vy *= -0.4;
      const d = Math.hypot(B.x, B.y);
      if (d < 0.32) { B.steadyT += dt; if (Math.random() < dt * 8) { const [bx, by] = boxPos(); F.emit({ x: bx + (Math.random() - 0.5) * 30, y: by - 20, vx: (Math.random() - 0.5) * 40, vy: -60, k: 3, s: 7, c: '#fff6d6', life: 0.7, add: true }); } }
      S.him.expr = d < 0.32 ? 'love' : d < 0.6 ? 'nervous' : 'worried';
      S.her.expr = d < 0.32 ? 'love' : 'happy';
    }
  }
  function boxPos() {
    const B = S.box, [hx, hy] = C.handWorld(S.him, 1), [lx, ly] = C.handWorld(S.him, -1);
    return [(hx + lx) / 2 + 8 + B.x * 38, (hy + ly) / 2 - 10 + B.y * 30];
  }
  const SPEECH = [
    ['Wie fängt er an?', [
      ['Erinnerung', h => 'Weißt du noch, der Ball? Ich konnte keinen Walzer. Seitdem will ich jeden Tanz mit dir.'],
      ['Geständnis', h => 'Ich hab den ganzen Weg hier hoch so getan, als wär nichts. Das war gelogen.'],
      ['Direkt', h => h + ', seit ich dich kenne, gehst du mir nicht mehr aus dem Kopf.']
    ]],
    ['Was liegt ihm am Herzen?', [
      ['Abenteuer', h => 'Mit dir wird jeder Regen ein Abenteuer und jeder Umweg der richtige Weg.'],
      ['Für immer', h => 'Ich will mit dir lachen, beten, streiten, versöhnen – und mit dir alt werden.'],
      ['Dankbarkeit', h => 'Gott hat mir mit dir mehr geschenkt, als ich mir je erträumt hätte.']
    ]],
    ['Die Frage', [
      ['Klassisch', h => h + ' … willst du mich heiraten?'],
      ['Romantisch', h => 'Willst du den Rest des Weges mit mir gehen – als meine Frau?'],
      ['Von Herzen', h => 'Willst du meine Frau werden?']
    ]]
  ];
  const REACT = [['left', 'Tränen', 'love', '#9fd0ff'], ['up', 'Lächeln', 'happy', '#ffe28a'], ['right', 'Herzklopfen', 'love', '#ff7aa8']];
  const ANSWER = ['Ja!', 'JA! Natürlich ja!', 'Ja, ja, ja – tausendmal ja!'];
  function herReact(e) {
    const r = REACT.find(x => x[0] === e.act); if (!r || S.reactCd > 0) return;
    S.reactCd = 0.5; S.stats.reactions++;
    const [hx, hy] = C.headWorld(S.her);
    C.express(S.her, r[2], 1.5); C.bounce(S.her, 0.6);
    if (r[0] === 'left') for (let i = 0; i < 4; i++) F.emit({ x: hx + (i % 2 ? 22 : -22), y: hy + 6, vx: (i % 2 ? 1 : -1) * 20, vy: 10, g: 500, k: 6, s: 4, c: '#cfe8ff', life: 0.9 });
    else if (r[0] === 'up') F.burst(hx, hy - 30, 8, { k: 3, s: 9, c: '#ffe28a', sp: 160, life: 0.7, add: true });
    else F.burst(hx, hy - 30, 9, { k: 1, s: 12, c: '#ff7aa8', sp: 150, up: 60, life: 1.1 });
  }
  function updateJoy(dt, events) {
    const J = S.joy, { him, her } = S;
    J.t += dt;
    for (const e of events) {
      if (e.role === 1 && e.act === 'up' && J.jy === 0 && !J.lift) { J.vy = 1050; S.stats.jumps++; A.sfx.jump(); C.bounce(her, 1); }
      if (e.act === 'act') { J.req[e.role] = e.t; if (e.role === 0 && !J.lift) { C.overlay(him, 'cheer', 0.5); F.burst(him.x, him.y - 280, 8, { k: 1, s: 10, c: '#ff9ab8', sp: 160, up: 80, life: 1 }); A.sfx.pop(); } }
    }
    if (!J.lift && Math.abs(J.req[0] - J.req[1]) < 0.5 && Math.min(...J.req) > 0) {
      J.lift = 1.6; J.req = [-9, -9]; S.stats.spins++; A.sfx.cheer(0.5); A.sfx.heart();
      F.float(960, 330, ['Hochheben!', 'Drehen!', 'Juhuu!'][S.stats.spins % 3], '#ffe28a', 44, 0.9);
      for (let i = 0; i < 2; i++) KP.launch(S.fw, 500 + Math.random() * 900, 760, 400 + Math.random() * 1100, 160 + Math.random() * 200, 'heart');
    }
    // Sprung-Physik
    if (J.jy > 0 || J.vy > 0) { J.vy -= 2600 * dt; J.jy = Math.max(0, J.jy + J.vy * dt); if (J.jy === 0) { J.vy = 0; S.shake = 0.12; KP.launch(S.fw, 300 + Math.random() * 1300, 780, 260 + Math.random() * 1400, 140 + Math.random() * 260); S.stats.fireworks++; } }
    if (J.lift > 0) {
      J.lift -= dt; const k = Math.sin(Z.clamp(1 - J.lift / 1.6, 0, 1) * Math.PI);
      her.x = Z.lerp(1080, 960, k); her.y = 880 - k * 120; her.spinV = 3;
      C.setPose(him, 'cheer', { aL1: -2.3, aL2: -2.6, aR1: 2.3, aR2: 2.6 }); C.setPose(her, 'cheer');
      if (J.lift <= 0) { J.lift = 0; her.spinV = 0; }
    } else {
      her.x = Z.damp(her.x, 1080, 6, dt); her.y = 880 - J.jy;
      C.setPose(her, J.jy > 0 ? { aL1: -2.7, aL2: -3.0, aR1: 2.7, aR2: 3.0, lL1: -0.5, lL2: 0.4, lR1: 0.5, lR2: -0.4 } : 'cheer');
      C.setPose(him, J.t % 2 < 1 ? 'clap' : 'laugh');
    }
    her.expr = 'laugh'; him.expr = 'love';
    if (Math.random() < dt * 0.9) KP.launch(S.fw, 200 + Math.random() * 1500, 800, 200 + Math.random() * 1500, 150 + Math.random() * 280);
    return J.t > [18, 16, 15][sv().difficulty];
  }
  function ringLines() {
    const h = nm('her');
    return [
      { who: 'him', text: 'Darf ich?', expr: 'love', fx: () => { C.setPose(S.him, 'idle', { aR1: 0.9, aR2: 1.4 }); C.setPose(S.her, 'idle', { aL1: -0.9, aL2: -1.3 }); } },
      { who: 'her', text: 'Er passt. Er passt perfekt!', expr: 'love', fx: () => { const [x, y] = C.handWorld(S.her, -1); F.burst(x, y, 30, { k: 3, s: 12, c: '#fff6d6', sp: 260, life: 0.9, add: true }); A.sfx.sparkle(); S.ringOn = true; } },
      { who: 'her', text: 'Moment mal. Der Spaziergang … und das Essen mit Lukas und Jenny …', expr: 'surprised', fx: () => { C.setPose(S.him, 'idle'); C.setPose(S.her, 'idle'); } },
      { who: 'her', text: 'Das war alles nur ein Vorwand?!', expr: 'shock' },
      { who: 'him', text: 'Vielleicht. Ein bisschen. Komplett.', expr: 'grin' },
      { who: 'her', text: 'Never let them know your next move.', expr: 'laugh', fx: () => { A.sfx.laugh(2); C.setPose(S.her, 'laugh'); F.burst(S.her.x, S.her.y - 300, 24, { k: 1, s: 14, c: '#ff5d8f', sp: 240, up: 90, g: -20, life: 1.6, drag: 1.2 }); } },
      { who: 'him', text: 'Gaki.', expr: 'grin', fx: () => { S.tug = 1.4; C.setPose(S.him, 'idle', { aR1: 1.25, aR2: 1.45, lean: 0.05 }); A.sfx.pop(); } },
      { who: 'her', text: 'Hahaha! Du bist unmöglich. Und ab jetzt für immer meiner.', expr: 'laugh', fx: () => { A.sfx.laugh(2); C.setPose(S.him, 'idle'); C.overlay(S.her, 'laugh', 0.8); } },
      { who: 'her', text: 'Komm. Lukas und Jenny warten bestimmt schon. Oder … warten die überhaupt?', expr: 'grin' },
      { who: 'him', text: 'Doch, doch. Der Teil war wirklich echt.', expr: 'laugh' }
    ];
  }

  // ---------------------------------------------------------------------------
  // C) Weinstube: Neuigkeit + Anstoßen
  // ---------------------------------------------------------------------------
  const TABLE_TOP = 820;
  function setupDinner() {
    const { him, her, lukas, jenny } = S;
    S.scene = 'dinner'; S.din = KP.buildDinner();
    const place = (ch, x, turn) => { Object.assign(ch, { x, y: 790, s: 0.92, turn, back: false }); C.setPose(ch, 'sit'); C.snap(ch); };
    place(jenny, 560, 0.3); place(her, 850, 0.15); place(him, 1070, -0.15); place(lukas, 1360, -0.3);
    for (const ch of [him, her, lukas, jenny]) C.express(ch, 'smile');
    S.ringOn = true;
  }
  const DINNER = () => [
    { who: 'Jenny', text: 'Da seid ihr ja endlich! Und? Wie war der Spaziergang?', expr: 'happy' },
    { who: 'her', text: 'Ganz okay. Schöne Aussicht. Und dann …', expr: 'grin', fx: () => { C.setPose(S.her, 'sit', { aL1: -1.6, aL2: -2.6 }); const [x, y] = C.handWorld(S.her, -1); F.burst(x, y, 24, { k: 3, s: 11, c: '#fff6d6', sp: 220, life: 0.8, add: true }); A.sfx.sparkle(); } },
    { who: 'Jenny', text: 'IST. DAS. EIN. RING?!', expr: 'shock', fx: () => { S.shake = 0.4; A.sfx.cheer(0.6); C.setPose(S.jenny, 'sit', { aL1: -1.0, aL2: -2.2, aR1: 1.0, aR2: 2.2 }); } },
    { who: 'Lukas', text: 'Ich wusste es! Und ich hab nichts verraten. Kein Wort!', expr: 'laugh', fx: () => C.setPose(S.jenny, 'sit') },
    { who: 'her', text: 'Moment … Lukas wusste es?!', expr: 'surprised', fx: () => C.setPose(S.her, 'sit') },
    { who: 'him', text: 'Irgendwer musste ja den Tisch reservieren.', expr: 'grin' },
    { who: 'Lukas', text: 'Dann: Gläser hoch!', expr: 'happy' }
  ];
  const TOASTS = [['Lukas', 'Auf die Verlobten!'], ['Jenny', 'Auf den Kappelberg!'], ['Jenny', 'Auf Lukas & Jenny – die besten Komplizen!'], ['him', 'Und auf uns zwei. Für immer.']];
  function newToast(i) {
    const dur = [2.0, 1.6, 1.3][sv().difficulty] + Math.random() * 0.4;
    S.toast = { i, t: 0, dur, hit: [null, null], done: false, doneT: 0, feint: i === 2 && !S.feintDone, feintAt: 0.62 };
    say(TOASTS[i][0], TOASTS[i][1], 2.6);
  }
  function toastK(T) {
    // Annäherung 0..1, beschleunigend; Finte: kurz vorher zurückziehen
    let k = Z.clamp(T.t / T.dur, 0, 1.15);
    if (T.feint) { const f = T.feintAt; if (k > f) { const back = Z.clamp((k - f) / 0.25, 0, 1); k = f - Math.sin(back * Math.PI) * 0.35 * (1 - back) - back * 0.5; } }
    return Math.pow(Math.max(0, k), 1.8);
  }
  function updateToast(dt, events) {
    const T = S.toast; if (!T) return true;
    T.t += dt;
    if (T.feint && T.t / T.dur > 0.95) {
      T.feint = false; S.feintDone = true; T.t = 0; T.dur *= 0.9; T.hit = [null, null];
      say('Jenny', 'Wartet! Ich muss erst noch kurz weinen! 😭', 2.2); C.express(S.jenny, 'love', 2); A.sfx.laugh(1);
    }
    const win = [0.17, 0.12, 0.09][sv().difficulty];
    for (const e of events) {
      if (e.act !== 'act' || T.done || T.hit[e.role] !== null) continue;
      const dtHit = T.t - T.dur;
      if (T.feint) { T.hit[e.role] = 'early'; F.float(e.role ? 1180 : 740, 520, 'Zu früh! 😅', '#ffc0a0', 32, 0.7); A.sfx.miss(); continue; }
      T.hit[e.role] = Math.abs(dtHit) < win ? 'perfect' : Math.abs(dtHit) < win * 2.2 ? 'good' : dtHit < 0 ? 'early' : 'late';
      const lbl = { perfect: 'Perfekt!', good: 'Gut', early: 'Zu früh', late: 'Zu spät' }[T.hit[e.role]];
      F.float(e.role ? 1180 : 740, 520, lbl, T.hit[e.role] === 'perfect' ? '#ffe28a' : '#d9c8d2', 34, 0.7);
    }
    if (!T.done && !T.feint && T.t >= T.dur) {
      T.done = true; S.stats.toasts++;
      A.note('glock', 96, 0.8, 0.9); A.note('glock', 100, 0.8, 0.7); A.note('glock', 103, 1.0, 0.5);
      const both = T.hit[0] === 'perfect' && T.hit[1] === 'perfect';
      if (both) { S.stats.perfectToasts++; F.burst(960, 420, 36, { k: 3, s: 12, c: '#fff1c8', sp: 380, life: 0.9, add: true }); F.float(960, 300, 'Kliiing! ✨', '#ffe28a', 56, 1.1); A.sfx.sparkle(); }
      else F.burst(960, 420, 14, { k: 3, s: 9, c: '#fff1c8', sp: 220, life: 0.6, add: true });
      for (const ch of [S.him, S.her, S.lukas, S.jenny]) C.express(ch, both ? 'laugh' : 'happy', 1.4);
    }
    if (T.done) { T.doneT += dt; if (T.doneT > 1.3) { if (T.i + 1 < TOASTS.length) newToast(T.i + 1); else { S.toast = null; return true; } } }
    return false;
  }
  const FINAL = () => [
    { who: 'Lukas', text: 'Und? Wann ist die Hochzeit?', expr: 'grin' },
    { who: 'her', text: 'Lass uns erstmal ankommen.', expr: 'love' },
    { who: 'him', text: 'Aber nicht zu lange warten.', expr: 'love' },
    { who: 'her', text: 'Was für ein Tag.', expr: 'calm' },
    { who: 'him', text: 'Der schönste bisher.', expr: 'love' }
  ];

  // ---------------------------------------------------------------------------
  const NARR = () => ['Ein Spätsommerabend in Fellbach. Die Weinberge leuchten golden.', '„Lass uns noch auf den Kappelberg spazieren – danach essen wir mit Lukas und Jenny.“', 'So jedenfalls der offizielle Plan.', 'In ' + nm('him') + 's Jackentasche: eine kleine Schachtel.'];
  const INTRO = () => [
    { who: 'her', text: 'Schön hier. Wann treffen wir Lukas und Jenny eigentlich?', expr: 'happy' },
    { who: 'him', text: 'Äh – später! Erst mal hoch. Die Aussicht soll heute … besonders sein.', expr: 'nervous' },
    { who: 'her', text: 'Besonders?', expr: 'focus' },
    { who: 'him', text: 'Das Wetter! Ich meine: das Wetter ist besonders.', expr: 'grin' },
    { who: 'her', text: 'Aha. Du bist komisch heute. Ich behalte dich im Auge.', expr: 'grin' }
  ];
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt); S.shake = Math.max(0, S.shake - dt);
    S.reactCd = Math.max(0, (S.reactCd || 0) - dt); S.tug = Math.max(0, (S.tug || 0) - dt);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    for (const ch of [S.him, S.her, S.lukas, S.jenny]) C.update(ch, dt);
    F.update(dt); F.updateFloats(dt);
    KP.updateFireworks(S.fw, dt, r => { A.sfx.pop(); if (r.shape === 'heart') A.note('glock', 88 + ((Math.random() * 5) | 0), 0.5, 0.35); });
    for (let i = S.chatter.length - 1; i >= 0; i--) { S.chatter[i].t += dt; if (S.chatter[i].t > S.chatter[i].dur) S.chatter.splice(i, 1); }
    S.fade = Math.max(0, S.fade - dt * 1.6);
    switch (S.phase) {
      case 'title': updateWalk(dt, [], false); if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        updateWalk(dt, [], false);
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        if (S.narr.t > 4 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR().length) { go('intro'); startDlg(INTRO()); } }
        break;
      }
      case 'intro': S.walk.walking = false; placeWalk(0); walkPose(S.him, 0, false); walkPose(S.her, 0, false); S.her.turn = -0.4; if (S.dlg) dialog(dt, confirm, () => { S.her.turn = 0.45; go('readyA'); }); break;
      case 'readyA': S.letter = Math.max(0, S.letter - dt * 2); walkPose(S.him, 0, false); walkPose(S.her, 0, false); readyCheck(events, dt, () => { go('walk'); banner('Bloß nichts anmerken lassen!', 2); }); break;
      case 'walk': if (updateWalk(dt, events, true)) { go('toTop'); banner(S.stats.clues >= 4 ? 'Detektivin ' + nm('her') + ': ' + S.stats.clues + ' Hinweise!' : 'Geheimnis (fast) bewahrt!', 2.4); } break;
      case 'toTop':
        updateWalk(dt, [], false);
        S.fadeTo = Math.min(1, Math.max(0, S.pt - 1.2) * 1.3);
        if (S.pt > 2.1) { setupTop(); S.fade = 1; S.fadeTo = 0; go('arrive'); startDlg(arrivalLines()); S.letter = 1; }
        break;
      case 'arrive': S.sky = Math.min(1.25, S.sky + dt * 0.006); if (S.dlg) dialog(dt, confirm, () => { go('kneel'); }); break;
      case 'kneel': {
        const k = Z.clamp(S.pt / 1.2, 0, 1);
        C.setPose(S.him, KNEEL); S.him.poseK = 5; S.him.x = Z.lerp(830, 900, k);
        if (S.pt > 0.6 && !S._gasp) { S._gasp = true; C.express(S.her, 'shock', 99); C.setPose(S.her, 'shock', { aL1: -0.6, aL2: -2.6, aR1: 0.6, aR2: 2.6, head: 0.05 }); A.sfx.heart(); }
        if (S.pt > 1.4) { S.him.poseK = 12; S._gasp = false; go('readyB'); }
        break;
      }
      case 'readyB': S.letter = Math.max(0, S.letter - dt * 2); updateBox(dt, events, false); readyCheck(events, dt, () => { go('box'); banner('Ganz ruhig …', 1.6); }); break;
      case 'box': updateBox(dt, events, true); if (S.pt > [14, 15, 16][sv().difficulty]) { S.stats.steady = S.box.steadyT / S.pt; go('speech'); S.sp = { part: 0, sel: 0, said: false }; banner(S.stats.steady > 0.6 ? 'Ruhige Hände!' : 'Zitternd, aber tapfer.', 1.8); C.setPose(S.her, 'shy'); } break;
      case 'speech': {
        updateBox(dt, [], false);
        const sp = S.sp;
        for (const e of events) {
          if (e.role === 1) herReact(e);
          if (e.role === 0 && !S.dlg && S.pt > 0.4) {
            const idx = ['left', 'up', 'right'].indexOf(e.act);
            if (idx >= 0) { sp.sel = idx; S.stats.speech.push(idx); A.sfx.page(); startDlg([{ who: 'him', text: SPEECH[sp.part][1][idx][1](nm('her')), expr: sp.part === 2 ? 'love' : 'shy' }]); }
          }
        }
        if (S.dlg) dialog(dt, confirm && S.dlg.t > 0.8, () => {
          sp.part++; S.pt = 0;
          if (sp.part >= SPEECH.length) { go('answer'); S.choice = { role: 1, sel: 0, opts: ANSWER }; C.express(S.her, 'love', 99); }
        });
        break;
      }
      case 'answer': updateBox(dt, [], false); updateChoice(events, i => { S.stats.answer = i; go('yes'); startDlg([{ who: 'her', text: ANSWER[i], expr: 'love', fx: () => { A.sfx.heart(); A.stop(); A.play(SONG.joy(), now() + 0.15, { loop: true }); F.burst(S.her.x, S.her.y - 280, 50, { k: 1, s: 16, c: '#ff5d8f', sp: 420, up: 120, g: 120, life: 2, drag: 1 }); for (let k = 0; k < 4; k++) KP.launch(S.fw, 300 + k * 420, 800, 300 + k * 420 + (Math.random() - 0.5) * 200, 160 + Math.random() * 120, k % 2 ? 'heart' : 'ring'); } }]); }); break;
      case 'yes': if (S.dlg) dialog(dt, confirm, () => { go('joy'); S.joy = { t: 0, jy: 0, vy: 0, lift: 0, req: [-9, -9] }; S.him.poseK = 12; banner('Freudensprünge!', 1.6); }); break;
      case 'joy': S.sky = Math.min(1.45, S.sky + dt * 0.01); if (updateJoy(dt, events)) { S.her.spinV = 0; S.her.y = 880; S.her.x = 1080; C.setPose(S.him, 'idle'); C.setPose(S.her, 'idle'); go('ring'); startDlg(ringLines()); S.letter = 0; } break;
      case 'ring': S.letter = Math.min(1, S.letter + dt * 1.5); if (Math.random() < dt * 0.6) KP.launch(S.fw, 200 + Math.random() * 1500, 800, 200 + Math.random() * 1500, 150 + Math.random() * 250); if (S.dlg) dialog(dt, confirm, () => go('toDinner')); break;
      case 'toDinner':
        S.fadeTo = Math.min(1, S.pt * 1.2);
        if (S.pt > 1.2) { setupDinner(); S.fade = 1; S.fadeTo = 0; A.stop(); A.play(Z.music.acoustic('home'), now() + 0.2, { loop: true }); go('dinner'); startDlg(DINNER()); }
        break;
      case 'dinner': if (S.dlg) dialog(dt, confirm, () => go('readyC')); break;
      case 'readyC': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { go('toast'); newToast(0); }); break;
      case 'toast': if (updateToast(dt, events)) { go('final'); startDlg(FINAL()); S.letter = 0; } break;
      case 'final': S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => go('end')); break;
      case 'end':
        S.letter = Math.min(1, S.letter + dt * 1.2);
        if ((S.pt > 10 || (S.pt > 6 && confirm)) && !S.done) { S.done = true; A.stop(); }
        break;
    }
    if (S.done) S.doneT += dt;
  };
  function updateChoice(events, onPick) {
    const ch = S.choice;
    for (const e of events) {
      if (e.role !== ch.role) continue;
      if (e.act === 'up') { ch.sel = (ch.sel + ch.opts.length - 1) % ch.opts.length; A.sfx.click(); }
      if (e.act === 'down') { ch.sel = (ch.sel + 1) % ch.opts.length; A.sfx.click(); }
      if (e.act === 'act' && S.pt > 0.4) { A.sfx.page(); onPick(ch.sel); return; }
    }
  }

  // ---------------------------------------------------------------------------
  // Zeichnen
  // ---------------------------------------------------------------------------
  Ch.draw = function (c) {
    if (!S) return;
    c.save();
    if (S.shake > 0 && sv().shake) c.translate((Math.random() - 0.5) * 18 * S.shake, (Math.random() - 0.5) * 18 * S.shake);
    if (S.scene === 'walk') drawWalk(c);
    else if (S.scene === 'top') drawTop(c);
    else drawDinner(c);
    F.draw(c, 0, false);
    c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    c.restore();
  };
  function drawWalk(c) {
    const W = S.walk, cx = W.camX, cy = W.camY, p = S.sky, prog = W.x / WL;
    const sunX = 1620 - prog * 200, sunY = 250 + prog * 260;
    const drift = -(cy - (gY(960) - 760)) * 0.08;
    KP.drawSky(c, p, sunX, sunY, S.t, S.pan ? Z.clamp(612 + Math.floor(drift), 0, 1080) : 1080); // Panorama ist ab Zeile 352 deckend
    if (S.pan) { const pw = S.pan.w, x0 = -((cx * 0.05) % pw); for (let x = x0 - pw; x < 1920; x += pw) c.drawImage(S.pan.day, x, 260 + drift); }
    if (S.vine) { const vw = S.vine.w, x0 = -((cx * 0.22) % vw); for (let x = x0 - vw; x < 1920; x += vw) c.drawImage(S.vine.cv, x, 470 + drift * 2.5); }
    // goldener Dunst
    let hz = c.createLinearGradient(0, 380, 0, 640); hz.addColorStop(0, Z.rgba('#ffb070', 0.1 + prog * 0.12)); hz.addColorStop(1, 'rgba(255,170,110,0)');
    c.fillStyle = hz; c.fillRect(0, 380, 1920, 260);
    // Rebzeile hinter dem Weg (dem Hang folgend)
    if (S.row) {
      const rw = S.row.w, off = ((cx * 1.0) % rw + rw) % rw;
      for (let sx = -off - rw; sx < 1920 + rw; sx += 140) {
        const seg = ((sx + off) % rw + rw) % rw;
        const y = gY(cx + sx + 70) - cy - 50;
        c.drawImage(S.row.cv, seg, 0, 140, S.row.h, sx, y - S.row.h + 20, 141, S.row.h);
      }
    }
    // Boden + Weg
    // nur ein Streifen bis zur Mauer (kein Überzeichnen bis zum Bildrand)
    c.beginPath();
    for (let sx = -20; sx <= 1940; sx += 32) c.lineTo(sx, gY(sx + cx) - cy - 22);
    for (let sx = 1940; sx >= -20; sx -= 32) c.lineTo(sx, gY(sx + cx) - cy + 40);
    c.closePath();
    c.fillStyle = '#6e7e3c'; c.fill();
    c.lineJoin = 'round'; c.lineCap = 'round';
    const path = (dy) => { c.beginPath(); for (let sx = -20; sx <= 1940; sx += 14) c.lineTo(sx, gY(sx + cx) - cy + dy); };
    c.strokeStyle = '#8a6a48'; c.lineWidth = 50; path(6); c.stroke();
    c.strokeStyle = '#c8a27a'; c.lineWidth = 36; path(4); c.stroke();
    c.strokeStyle = 'rgba(255,220,170,0.35)'; c.lineWidth = 3; path(-10); c.stroke();
    // Steinchen auf dem Weg
    c.fillStyle = 'rgba(90,70,50,0.5)'; c.beginPath();
    for (let wx = Math.floor(cx / 90) * 90; wx < cx + 1940; wx += 90) { const h = Math.sin(wx * 12.9898) * 43758.5453, f = h - Math.floor(h), sx = wx + f * 60 - cx, y = gY(wx) - cy + 6 + (f - 0.5) * 18; c.moveTo(sx + 4, y); c.ellipse(sx, y, 3 + f * 3, 2, 0, 0, 6.283); }
    c.fill();
    // Weinbergmauer unterhalb des Wegs
    c.beginPath(); for (let sx = -20; sx <= 1940; sx += 16) c.lineTo(sx, gY(sx + cx) - cy + 34); c.lineTo(1940, 1100); c.lineTo(-20, 1100); c.closePath();
    const wg = c.createLinearGradient(0, 700, 0, 1080); wg.addColorStop(0, '#cfae80'); wg.addColorStop(1, '#6e5038');
    c.fillStyle = wg; c.fill();
    c.strokeStyle = 'rgba(70,48,28,0.45)'; c.lineWidth = 2; c.beginPath();
    for (let row = 0; row < 7; row++) {
      for (let sx = -20; sx <= 1940; sx += 48) { const y = gY(sx + cx) - cy + 60 + row * 40; if (sx === -20) c.moveTo(sx, y); else c.lineTo(sx, y); }
      const shift = (row % 2) * 55;
      for (let wx = Math.floor((cx - 100) / 110) * 110 + shift; wx < cx + 2020; wx += 110) { const sx = wx - cx, y = gY(wx) - cy + 60 + row * 40; c.moveTo(sx, y); c.lineTo(sx, y + 40); }
    }
    c.stroke();
    // Figuren
    C.draw(c, S.him, { time: S.t }); C.draw(c, S.her, { time: S.t });
    // Lupe in ihrer Hand
    if (S.phase === 'walk') { const [hx, hy] = C.handWorld(S.her, 1); c.save(); c.translate(hx, hy); c.rotate(-0.6); c.strokeStyle = '#5a3a24'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 22); c.stroke(); c.strokeStyle = '#e8c27a'; c.lineWidth = 4; c.beginPath(); c.arc(0, -12, 12, 0, 6.283); c.stroke(); c.fillStyle = 'rgba(200,230,255,0.4)'; c.fill(); c.restore(); }
    if (S.phase === 'walk') drawTells(c);
    // Vordergrund: dunkle Rebzeile, leicht schneller (Parallax)
    if (S.rowD) {
      const rw = S.rowD.w, off = ((cx * 1.35) % rw + rw) % rw;
      c.drawImage(S.rowD.cv, -off, 1080 - S.rowD.h + 70); c.drawImage(S.rowD.cv, -off + rw, 1080 - S.rowD.h + 70);
    }
    // Sonnenlicht
    c.save(); c.globalCompositeOperation = 'lighter';
    const lg = c.createRadialGradient(sunX, sunY, 40, sunX, sunY, 620); lg.addColorStop(0, Z.rgba('#ffa050', 0.26)); lg.addColorStop(1, 'rgba(255,120,60,0)');
    c.fillStyle = lg; c.fillRect(sunX - 620, Math.max(0, sunY - 620), 1240, 1240); c.restore();
    F.drawMotes(c, S.t, 0.6, '#ffe2b0');
  }
  function drawTells(c) {
    const W = S.walk;
    // Tasche beult / glimmt
    if (W.pocketT > 0) {
      const [px, py] = zonePos(2), a = Math.min(1, W.pocketT) * (0.6 + 0.4 * Math.sin(S.t * 10));
      c.save(); c.globalAlpha = a; c.strokeStyle = '#ffe28a'; c.lineWidth = 3; c.setLineDash([6, 5]);
      F.roundRect(c, px - 16, py - 12, 32, 24, 6); c.stroke(); c.setLineDash([]);
      c.font = '900 30px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffe28a'; c.fillText('!', px + 28, py - 16);
      c.restore();
    }
    // Lupe der Detektivin
    const z = W.lensV, zi = Math.round(z);
    const p0 = zonePos(Math.floor(z)), p1 = zonePos(Math.min(2, Math.ceil(z))), f = z - Math.floor(z);
    const lx = Z.lerp(p0[0], p1[0], f), ly = Z.lerp(p0[1], p1[1], f);
    const hot = W.flashZone[zi];
    c.save();
    c.lineWidth = 6; c.strokeStyle = hot > 0 ? '#ffe28a' : COL.her;
    c.globalAlpha = 0.9; c.beginPath(); c.arc(lx, ly, 46 + hot * 12, 0, 6.283); c.stroke();
    c.fillStyle = 'rgba(255,200,230,0.1)'; c.fill();
    c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx + 34, ly + 34); c.lineTo(lx + 66, ly + 66); c.stroke();
    c.font = '800 18px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.globalAlpha = 1;
    c.lineWidth = 4; c.strokeStyle = 'rgba(20,6,14,0.8)'; c.strokeText(ZONES[zi], lx, ly + 72 + 20); c.fillText(ZONES[zi], lx, ly + 72 + 20);
    c.restore();
  }
  // Panorama-Ausschnitt für den Aussichtspunkt einmalig skaliert vorrendern
  // Zeilen 292..684 des skalierten Panoramas: darüber leer, darunter vom Vordergrund (ab y 854) verdeckt
  const TP_Y = 170 + 292, TP_H = 684 - 292;
  function topPan() {
    if (S.topPan !== undefined) return S.topPan;
    S.topPan = null;
    if (!S.pan) return null;
    const day = Z.mkCanvas(1920, TP_H), night = Z.mkCanvas(1920, TP_H);
    if (!day || !night) return null;
    const put = (cx, img, alpha, op) => { cx.save(); cx.globalAlpha = alpha; cx.globalCompositeOperation = op || 'source-over'; cx.translate(-760, -292); cx.scale(1.25, 1.25); cx.drawImage(img, 0, 0); cx.restore(); };
    const d = day.getContext('2d'); put(d, S.pan.day, 1);
    const n = night.getContext('2d'); put(n, S.pan.day, 1); put(n, S.pan.night, 1);
    n.save(); n.globalCompositeOperation = 'source-atop'; n.fillStyle = 'rgba(30,20,70,0.3)'; n.fillRect(0, 0, 1920, TP_H); n.restore();
    put(n, S.pan.night, 0.8, 'lighter');
    return (S.topPan = { day, night });
  }
  function drawTop(c) {
    const p = S.sky;
    const tp = topPan();
    KP.drawSky(c, p, 1320, 410 + (p - 1.05) * 420, S.t, tp ? 612 : 1080); // ab y 612 deckt das Panorama
    if (tp) {
      // vorgerenderter Ausschnitt (Tag + fertig gemischte Nacht), statt 3× skaliert pro Frame
      const nk = Z.clamp((p - 1.05) / 0.3, 0, 1);
      if (nk < 1) c.drawImage(tp.day, 0, TP_Y);
      if (nk > 0) { c.globalAlpha = nk; c.drawImage(tp.night, 0, TP_Y); c.globalAlpha = 1; }
    }
    // Luftperspektive: Dunst über dem Tal, nach oben heller
    const hz = c.createLinearGradient(0, 430, 0, 880);
    hz.addColorStop(0, Z.rgba(KP.skyCols(p)[2], 0.55)); hz.addColorStop(0.45, Z.rgba(KP.skyCols(p)[1], 0.28)); hz.addColorStop(1, 'rgba(40,20,60,0.18)');
    c.fillStyle = hz; c.fillRect(0, 430, 1920, 424);
    KP.drawFireworks(c, S.fw, S.t);
    if (S.fw.flash > 0) { c.fillStyle = 'rgba(255,220,240,' + S.fw.flash * 0.08 + ')'; c.fillRect(0, 0, 1920, 1080); }
    if (S.top) c.drawImage(S.top.cv, 0, 0);
    // Abendlicht auf der Szene
    const la = 0.25 - (p - 1.05);
    if (la > 0.01) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const lg = c.createRadialGradient(1320, 600, 30, 1320, 600, 820); lg.addColorStop(0, Z.rgba('#ff9050', Math.min(0.3, la))); lg.addColorStop(1, 'rgba(255,110,60,0)');
      c.fillStyle = lg; c.fillRect(500, 0, 1420, 1080); c.restore();
    }
    const list = [S.him, S.her].sort((a, b) => a.y - b.y);
    for (const ch of list) C.draw(c, ch, { time: S.t });
    // Ringschachtel
    if (['kneel', 'readyB', 'box', 'speech', 'answer', 'yes'].includes(S.phase)) {
      const [bx, by] = boxPos();
      KP.ringBox(c, bx, by, 1.25, S.phase === 'kneel' ? Z.clamp((S.pt - 0.8) * 2, 0, 1) : S.box.open, S.t);
      if (S.phase === 'box') {
        c.save(); c.globalCompositeOperation = 'lighter';
        const d = Math.hypot(S.box.x, S.box.y), a = Z.clamp(1 - d / 0.4, 0, 1);
        const gl = c.createRadialGradient(bx, by - 20, 2, bx, by - 20, 90); gl.addColorStop(0, 'rgba(255,240,200,' + 0.5 * a + ')'); gl.addColorStop(1, 'rgba(255,220,160,0)');
        c.fillStyle = gl; c.fillRect(bx - 90, by - 110, 180, 180); c.restore();
      }
    }
    // Ring an ihrer Hand
    if (S.ringOn) { const [x, y] = C.handWorld(S.her, -1); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,250,220,' + (0.6 + 0.4 * Math.sin(S.t * 6)) + ')'; c.beginPath(); c.arc(x, y - 2, 3.5, 0, 6.283); c.fill(); c.restore(); }
    // Ärmelzupfen
    if (S.tug > 0) { const [x, y] = C.handWorld(S.him, 1); const k = Math.sin(S.tug * 20) * 4; c.save(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 10 + k, y - 4, 10 + i * 8, -0.6, 0.6); c.stroke(); } c.restore(); }
  }
  function drawDinner(c) {
    if (S.din) c.drawImage(S.din, 0, 0);
    KP.stringLights(c, S.t, 60);
    const list = [S.jenny, S.her, S.him, S.lukas];
    for (const ch of list) { // Stuhllehnen
      c.fillStyle = '#4a2a14'; F.roundRect(c, ch.x - 62, TABLE_TOP - 190, 124, 200, 14); c.fill();
      c.fillStyle = '#6a3e1e'; F.roundRect(c, ch.x - 52, TABLE_TOP - 180, 104, 30, 8); c.fill();
      c.fillStyle = 'rgba(255,200,140,0.12)'; c.fillRect(ch.x - 58, TABLE_TOP - 186, 6, 190);
    }
    for (const ch of list) C.draw(c, ch, { time: S.t, noShadow: true });
    KP.drawTable(c, S.t, 380, 1540, TABLE_TOP);
    if (S.ringOn) { const [x, y] = C.handWorld(S.her, -1); if (y < TABLE_TOP) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,250,220,' + (0.6 + 0.4 * Math.sin(S.t * 6)) + ')'; c.beginPath(); c.arc(x, y - 2, 3.5, 0, 6.283); c.fill(); c.restore(); } }
    // Gläser zum Anstoßen
    if (S.phase === 'toast' && S.toast) drawToast(c);
    // warmes Licht
    c.save(); c.globalCompositeOperation = 'lighter';
    const lg = c.createRadialGradient(960, 760, 40, 960, 760, 900); lg.addColorStop(0, 'rgba(255,170,90,0.16)'); lg.addColorStop(1, 'rgba(255,140,60,0)');
    c.fillStyle = lg; c.fillRect(0, 0, 1920, 1080); c.restore();
  }
  function drawToast(c) {
    const T = S.toast, k = toastK(T);
    const cx = 960, cy = 470, far = 520;
    const gx = d => cx + d * (far * (1 - k) + 34);
    c.save();
    // Leitlinie + Treffpunkt
    c.globalAlpha = 0.85;
    c.strokeStyle = 'rgba(255,226,138,0.35)'; c.setLineDash([8, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(cx - far - 60, cy - 70); c.lineTo(cx + far + 60, cy - 70); c.stroke(); c.setLineDash([]);
    const pulse = 0.6 + 0.4 * Math.sin(S.t * 8);
    c.strokeStyle = 'rgba(255,226,138,' + pulse + ')'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy - 70, 36, 0, 6.283); c.stroke();
    c.globalAlpha = 1;
    // Lukas & Jenny Gläser von oben
    KP.glass(c, cx - 120 + (1 - k) * -260, cy - 40 - (1 - k) * 120, 0.8, 0.35 * (1 - k) + 0.25, 'rgba(240,220,140,0.85)', 0.2);
    KP.glass(c, cx + 120 + (1 - k) * 260, cy - 40 - (1 - k) * 120, 0.8, -0.35 * (1 - k) - 0.25, 'rgba(180,40,70,0.85)', 0.2);
    KP.glass(c, gx(-1), cy, 1.15, 0.22 + (1 - k) * 0.2, 'rgba(160,30,60,0.88)', T.hit[0] === 'perfect' ? 1 : 0);
    KP.glass(c, gx(1), cy, 1.15, -0.22 - (1 - k) * 0.2, 'rgba(235,210,130,0.88)', T.hit[1] === 'perfect' ? 1 : 0);
    if (T.done && T.doneT < 0.4) { c.globalCompositeOperation = 'lighter'; const a = 1 - T.doneT / 0.4; const gl = c.createRadialGradient(cx, cy - 70, 2, cx, cy - 70, 160); gl.addColorStop(0, 'rgba(255,250,220,' + a + ')'); gl.addColorStop(1, 'rgba(255,230,180,0)'); c.fillStyle = gl; c.fillRect(cx - 160, cy - 230, 320, 320); }
    c.restore();
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  function panel(c, x, y, w, h) { c.fillStyle = 'rgba(20,6,14,0.76)'; F.roundRect(c, x, y, w, h, 22); c.fill(); }
  function meter(c, x, y, w, label, v, col, col2, hint) {
    panel(c, x - 16, y - 16, w + 32, 72);
    c.font = '800 16px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(label, x, y + 4);
    if (hint) { c.textAlign = 'right'; c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillText(hint, x + w, y + 4); }
    c.fillStyle = 'rgba(255,255,255,0.13)'; F.roundRect(c, x, y + 22, w, 16, 8); c.fill();
    const gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, col); gr.addColorStop(1, col2);
    c.fillStyle = gr; F.roundRect(c, x, y + 22, Math.max(16, w * Z.clamp(v, 0, 1)), 16, 8); c.fill();
  }
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'walk') drawWalkUI(c, kh, ks);
    if (S.phase === 'box') drawBoxUI(c, kh, ks);
    if (S.phase === 'speech') drawSpeechUI(c, kh, ks);
    if (S.phase === 'answer' && S.choice) drawChoice(c);
    if (S.phase === 'joy') drawJoyUI(c, kh, ks);
    if (S.phase === 'toast') drawToastUI(c, kh, ks);
    for (const ch of S.chatter) {
      const who = charOf(ch.who); const [hx, hy] = C.headWorld(who);
      const k = Math.min(1, ch.t * 5), a = ch.t > ch.dur - 0.3 ? (ch.dur - ch.t) / 0.3 : 1;
      F.bubble(c, hx, hy - 20, ch.text, { name: nm(ch.who), color: COL[ch.who] || '#888', k, size: 26, maxW: 440, alpha: a });
    }
    if (S.dlg && S.dlg.i >= 0) {
      const l = S.dlg.lines[S.dlg.i], who = charOf(l.who); const [hx, hy] = C.headWorld(who);
      F.bubble(c, hx, hy - 10, l.text, { name: nm(l.who), color: COL[l.who] || '#888', chars: Math.floor(S.dlg.chars), done: S.dlg.chars >= l.text.length, time: S.t, k: S.dlg.t * 5 });
    }
    F.drawFloats(c);
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, 210);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (4 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'readyA') F.readyPanel(c, 'Bloß nichts anmerken lassen!', [
      [s.him.name, COL.him, 'Atmen: ' + kh.act + ' halten = ein, loslassen = aus – im Takt des Kreises. Zuckt die Hand zur Tasche: ' + kh.down + '! Ihre Fragen lässig beantworten: ' + kh.left + ' ' + kh.up + ' ' + kh.right + '.', kh.act + '  ' + kh.down + '  ' + kh.left + kh.up + kh.right],
      [s.her.name, COL.her, 'Detektivin! Lupe mit ' + ks.left + ' ' + ks.right + ' auf Gesicht, Hände oder Tasche. ' + ks.act + ' = untersuchen, wenn dort was Verdächtiges ist. ' + ks.up + ' = Fangfrage stellen.', ks.left + ks.right + '  ' + ks.act + '  ' + ks.up]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyB') F.readyPanel(c, 'Die Frage aller Fragen', [
      [s.him.name, COL.him, 'Deine Hände zittern. Halt die Schachtel ruhig: ' + kh.left + ' / ' + kh.right + ' gleicht seitlich aus.', kh.left + '  ' + kh.right],
      [s.her.name, COL.her, 'Dein Blick gibt ihm Halt: ' + ks.up + ' / ' + ks.down + ' gleicht nach oben und unten aus. Zusammen bleibt der Ring im Licht.', ks.up + '  ' + ks.down]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyC') F.readyPanel(c, 'Prost!', [
      [s.him.name, COL.him, 'Die Gläser schwingen aufeinander zu. ' + kh.act + ' genau im Moment, in dem sie sich berühren.', kh.act],
      [s.her.name, COL.her, 'Genauso mit ' + ks.act + '. Trefft beide perfekt: Kliiing! (Vorsicht, Jenny ist heute sehr emotional …)', ks.act]
    ], S.ready, names, cols, keys);
    F.fade(c, Math.max(S.fade, S.fadeTo || 0));
    const cine = ['title', 'narr', 'intro', 'arrive', 'kneel', 'yes', 'ring', 'dinner', 'final', 'end'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'end') {
      F.caption(c, 'Kappelberg, Fellbach.', Math.min(1, S.pt * 1.2) * Math.min(1, (3.6 - S.pt) * 2));
      if (S.pt > 3.6) F.caption(c, 'Die Frage aller Fragen – und ein Ja für immer.', Math.min(1, (S.pt - 3.6) * 1.2), S.pt > 6 ? 'Weiter mit Leertaste / Enter' : '');
    }
    if (S.phase === 'title') F.titleCard(c, 10, 'Kappelberg', 'Die Frage aller Fragen', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function drawWalkUI(c, kh, ks) {
    const W = S.walk;
    c.save();
    // Er: Puls + Atemkreis
    meter(c, 60, 50, 360, 'PULS VON ' + sv().him.name.toUpperCase(), W.pulse, '#7fc4ff', '#ff6b8a', Math.round(62 + W.pulse * 90) + ' bpm');
    const bx = 160, by = 230;
    panel(c, 60, 140, 200, 200);
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.setLineDash([6, 6]);
    c.beginPath(); c.arc(bx, by, 22 + W.guide * 60, 0, 6.283); c.stroke(); c.setLineDash([]);
    const ok = W.breathOk;
    c.fillStyle = Z.rgba(ok > 0.5 ? '#7ff0a8' : '#7fc4ff', 0.35); c.strokeStyle = ok > 0.5 ? '#7ff0a8' : COL.him; c.lineWidth = 5;
    c.beginPath(); c.arc(bx, by, 22 + W.mine * 60, 0, 6.283); c.fill(); c.stroke();
    c.font = '800 15px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(held(0).act ? 'einatmen …' : 'ausatmen …', bx, by);
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillText(kh.act + ' halten', bx, by + 96);
    if (W.twitch.on) { c.globalAlpha = 0.7 + 0.3 * Math.sin(S.t * 16); c.font = '800 24px "Segoe UI", sans-serif'; c.fillStyle = '#ffb0b0'; c.fillText('Hand zuckt zur Tasche! ' + kh.down + '!', 240, 380); c.globalAlpha = 1; }
    // Sie: Verdacht
    meter(c, 1500, 50, 360, 'VERDACHT DER DETEKTIVIN', W.susp, '#ffd0e0', '#ff5d8f', '🔍 ' + S.stats.clues);
    c.font = '700 18px "Segoe UI", sans-serif'; c.textAlign = 'right'; c.fillStyle = 'rgba(255,255,255,0.75)';
    c.fillText(ks.left + ' ' + ks.right + ' Lupe · ' + ks.act + ' untersuchen · ' + ks.up + (W.askCd > 0 ? ' (' + Math.ceil(W.askCd) + ' s)' : '') + ' Fangfrage', 1860, 148);
    // Fortschritt
    const prog = W.x / WL;
    panel(c, 760, 30, 400, 64);
    c.font = '800 15px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'center'; c.fillText('AUF DEN KAPPELBERG', 960, 52);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 790, 68, 340, 10, 5); c.fill();
    c.fillStyle = '#ffd27a'; F.roundRect(c, 790, 68, Math.max(10, 340 * prog), 10, 5); c.fill();
    // Antwortkarten
    if (W.q) {
      const q = W.q, x0 = 400, y0 = 820, w = 1120;
      panel(c, x0, y0, w, 200);
      c.strokeStyle = Z.rgba(COL.him, 0.7); c.lineWidth = 2; F.roundRect(c, x0, y0, w, 200, 22); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, x0 + 30, y0 + 22, w - 60, 8, 4); c.fill();
      c.fillStyle = q.t / q.max > 0.7 ? '#ff6b8a' : '#ffd27a'; F.roundRect(c, x0 + 30, y0 + 22, Math.max(8, (w - 60) * (1 - q.t / q.max)), 8, 4); c.fill();
      ['left', 'up', 'right'].forEach((act, slot) => {
        const ox = x0 + 30 + slot * 360, oy = y0 + 46;
        c.fillStyle = 'rgba(255,255,255,0.07)'; F.roundRect(c, ox, oy, 340, 132, 18); c.fill();
        Z.rhythm.arrow(c, ox + 36, oy + 36, 34, act, Z.rgba(COL.him, 0.4), '#fff');
        c.font = '800 16px "Segoe UI", sans-serif'; c.fillStyle = COL.him; c.textAlign = 'center'; c.fillText(kh[act], ox + 36, oy + 76);
        c.font = '600 21px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left';
        F.wrap(c, '„' + QUESTIONS[q.i][1][q.order[slot]] + '“', 260).slice(0, 4).forEach((ln, j) => c.fillText(ln, ox + 72, oy + 26 + j * 26));
      });
    }
    c.restore();
  }
  function drawBoxUI(c, kh, ks) {
    const B = S.box, [bx, by] = boxPos();
    c.save();
    // Zielkreis um die Schachtel
    const cx = bx - B.x * 38, cy = by - B.y * 30;
    c.strokeStyle = 'rgba(255,226,138,0.85)'; c.lineWidth = 3; c.setLineDash([8, 8]);
    c.beginPath(); c.ellipse(cx, cy - 20, 0.32 * 38 + 14, 0.32 * 30 + 14, 0, 0, 6.283); c.stroke(); c.setLineDash([]);
    meter(c, 760, 40, 400, 'RUHIGE HÄNDE', B.steadyT / Math.max(1, B.total), '#7fc4ff', '#ffe28a', Math.max(0, Math.ceil([14, 15, 16][sv().difficulty] - S.pt)) + ' s');
    c.font = '700 22px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = COL.him;
    c.fillText(sv().him.name + ': ' + kh.left + ' ' + kh.right + ' seitlich ausgleichen', 720, 1030);
    c.fillStyle = COL.her; c.fillText(sv().her.name + ': ' + ks.up + ' ' + ks.down + ' hoch/runter ausgleichen', 1240, 1030);
    c.restore();
  }
  function drawSpeechUI(c, kh, ks) {
    const sp = S.sp; if (!sp || sp.part >= SPEECH.length) return;
    c.save();
    if (!S.dlg) {
      const [title, opts] = SPEECH[sp.part], x0 = 300, y0 = 800, w = 1320;
      panel(c, x0, y0, w, 210);
      c.strokeStyle = Z.rgba(COL.him, 0.7); c.lineWidth = 2; F.roundRect(c, x0, y0, w, 210, 22); c.stroke();
      c.font = 'italic 700 30px Georgia, serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(title + '  (' + (sp.part + 1) + '/3)', 960, y0 + 34);
      opts.forEach(([label, fn], i) => {
        const act = ['left', 'up', 'right'][i], ox = x0 + 30 + i * 425, oy = y0 + 64;
        c.fillStyle = 'rgba(255,255,255,0.07)'; F.roundRect(c, ox, oy, 405, 126, 18); c.fill();
        Z.rhythm.arrow(c, ox + 34, oy + 34, 32, act, Z.rgba(COL.him, 0.4), '#fff');
        c.font = '800 15px "Segoe UI", sans-serif'; c.fillStyle = COL.him; c.fillText(kh[act], ox + 34, oy + 72);
        c.font = '800 22px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(label, ox + 70, oy + 26);
        c.font = '500 17px "Segoe UI", sans-serif'; c.fillStyle = '#e6d6de';
        F.wrap(c, fn(sv().her.name), 320).slice(0, 3).forEach((ln, j) => c.fillText(ln, ox + 70, oy + 56 + j * 22));
        c.textAlign = 'center';
      });
    }
    c.font = '700 20px "Segoe UI", sans-serif'; c.textAlign = 'right'; c.fillStyle = COL.her;
    c.fillText(sv().her.name + ' reagiert: ' + ks.left + ' Tränen · ' + ks.up + ' Lächeln · ' + ks.right + ' Herzklopfen', 1880, 120);
    c.restore();
  }
  function drawJoyUI(c, kh, ks) {
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    panel(c, 560, 40, 800, 100);
    c.font = '700 24px "Segoe UI", sans-serif'; c.fillStyle = COL.her; c.fillText(sv().her.name + ': ' + ks.up + ' = vor Freude springen', 960, 72);
    c.fillStyle = '#ffe9c6'; c.fillText('Beide gleichzeitig ' + kh.act + ' + ' + ks.act + ' = hochheben & drehen!', 960, 110);
    panel(c, 1600, 40, 280, 64); c.font = '800 22px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText('Sprünge: ' + S.stats.jumps + '  ·  ' + S.stats.spins + '× ↻', 1740, 72);
    c.restore();
  }
  function drawToastUI(c, kh, ks) {
    const T = S.toast; if (!T) return;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    panel(c, 760, 30, 400, 64);
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText('ANSTOSSEN ' + (T.i + 1) + ' / ' + TOASTS.length + '   ·   Perfekt: ' + S.stats.perfectToasts, 960, 62);
    c.font = '700 22px "Segoe UI", sans-serif';
    [[0, 560, COL.him, kh.act], [1, 1360, COL.her, ks.act]].forEach(([r, x, col, key]) => {
      const h = T.hit[r];
      panel(c, x - 170, 120, 340, 54);
      c.fillStyle = h ? (h === 'perfect' ? '#ffe28a' : '#d9c8d2') : col;
      c.fillText((r ? sv().her.name : sv().him.name) + ': ' + (h ? ({ perfect: '✓ Perfekt', good: '✓ Gut', early: 'zu früh', late: 'zu spät' }[h]) : key + ' beim Berühren'), x, 148);
    });
    c.restore();
  }
  function drawChoice(c) {
    const ch = S.choice, role = ch.role, kl = Z.keyLabels(role);
    const col = role ? COL.her : COL.him, who = role ? sv().her.name : sv().him.name;
    c.save();
    const x = 360, y = 760, w = 1200;
    c.fillStyle = 'rgba(24,8,18,0.92)'; F.roundRect(c, x, y, w, 76 + ch.opts.length * 74, 28); c.fill();
    c.strokeStyle = Z.rgba(col, 0.7); c.lineWidth = 2; c.stroke();
    c.font = '800 24px "Segoe UI", sans-serif'; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(who + ' antwortet   (' + kl.up + ' ' + kl.down + ' wählen · ' + kl.act + ' bestätigen)', x + 40, y + 38);
    ch.opts.forEach((o, i) => {
      const oy = y + 70 + i * 74, on = i === ch.sel;
      c.fillStyle = on ? Z.rgba(col, 0.25) : 'rgba(255,255,255,0.05)'; F.roundRect(c, x + 30, oy, w - 60, 66, 18); c.fill();
      if (on) { c.strokeStyle = col; c.lineWidth = 3; c.stroke(); c.fillStyle = col; C.heart(c, x + 54, oy + 36, 12); c.fill(); }
      c.font = (on ? '700 ' : '500 ') + '27px "Segoe UI", sans-serif'; c.fillStyle = on ? '#fff' : '#d9c8d2';
      c.fillText('„' + o + '“', x + 80, oy + 33);
    });
    c.restore();
  }

  // ---------------------------------------------------------------------------
  Ch.bloom = () => !S ? 0.4 : S.scene === 'top' ? 0.5 : S.scene === 'dinner' ? 0.42 : 0.3;
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.debugState = () => S;
  Ch.results = function () {
    const st = S.stats;
    const score = (Math.min(1, st.steady * 1.25) + st.perfectToasts / 4 + Math.min(1, (st.goodAns + 1) / 4)) / 3;
    return {
      stars: score > 0.7 ? 3 : score > 0.4 ? 2 : 1,
      kicker: 'Kapitel 10 · Kappelberg',
      caption: 'Unter dem Vorwand eines Spaziergangs auf den Kappelberg – und oben die Frage aller Fragen. ' + nm('her') + ' sagte: „' + (ANSWER[st.answer] || 'Ja!') + '“ und sprang vor Freude.',
      stats: [['Hinweise der Detektivin', String(st.clues)], ['Ruhige Hände', Math.round(Math.min(1, st.steady) * 100) + ' %'], ['Freudensprünge', String(st.jumps)], ['Perfekt angestoßen', st.perfectToasts + ' / 4']]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () { if (!S || !S.paused) return; S.paused = false; A.shift(now() - S.pauseAt); A.resume(); };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
