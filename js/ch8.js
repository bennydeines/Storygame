/* WIR ZWEI – Kapitel 8: Die Insel (Kroatien).
 * A) Grillabend auf der Terrasse: Steingrill, sechs Plätze, zwei Grillzangen – wenden im perfekten Garpunkt, servieren.
 * B) Abends im flachen Meer: Flaschenpost fangen, offene Fragen ehrlich beantworten – nichts ist peinlich.
 * C) Die große Welle – ein Kuss im Abendlicht. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch8 = 7;
  const I = Z.island, C = Z.chars, F = Z.fx, A = Z.audio;
  const COL = { him: '#6fb6ff', her: '#ff7aa8' };
  const Ch = Z.ch8 = {};
  (Z.chapters = Z.chapters || {})[8] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : sv().her.name;
  const now = () => performance.now() / 1000;
  const GRILL_TIME = 55;

  // ---------------------------------------------------------------------------
  // Musik: dalmatinischer Abend (Gitarre + Mandolinen-Tremolo) und ruhiges Meer
  // ---------------------------------------------------------------------------
  function islandSong() {
    const bpm = 100, beat = 60 / bpm, BAR = 4, bars = 16, T = (b, x) => (b * BAR + x) * beat;
    const ch = { D: [38, [62, 66, 69]], G: [43, [62, 67, 71]], A: [45, [61, 64, 69]], Bm: [47, [62, 66, 71]], Em: [40, [64, 67, 71]] };
    const prog = ['D', 'G', 'A', 'D', 'Bm', 'G', 'Em', 'A', 'D', 'G', 'A', 'Bm', 'G', 'A', 'D', 'D'];
    const mel = [74, 76, 78, 76, 74, 71, 74, 73, 74, 76, 78, 79, 78, 76, 74, 74];
    const ev = [];
    for (let b = 0; b < bars; b++) {
      const [root, tn] = ch[prog[b]];
      ev.push({ t: T(b, 0), i: 'bass', m: root, d: beat * 1.6, v: 0.7 }, { t: T(b, 2), i: 'bass', m: root + 7, d: beat * 1.4, v: 0.5 });
      [0, 1, 2, 1, 0, 2, 1, 2].forEach((k, e) => ev.push({ t: T(b, e / 2), i: 'pluck', m: tn[k] - (e === 0 ? 12 : 0), d: beat * 0.8, v: e % 2 ? 0.45 : 0.7 }));
      for (let e = 0; e < 8; e++) ev.push({ t: T(b, e / 2), i: 'shaker', v: e % 2 ? 0.45 : 0.8 });
      if (b >= 2) {
        const m = mel[b];
        for (let q = 0; q < 8; q++) ev.push({ t: T(b, q / 4), i: 'pluck', m: m, d: beat * 0.22, v: q ? 0.3 : 0.55 });
        for (let q = 0; q < 6; q++) ev.push({ t: T(b, 2 + q / 4), i: 'pluck', m: mel[(b + 1) % bars] - 2, d: beat * 0.22, v: q ? 0.28 : 0.5 });
      }
      if (b % 4 === 0) ev.push({ t: T(b, 0), i: 'glock', m: tn[2] + 12, d: 1, v: 0.3 });
      if (b >= 8) ev.push({ t: T(b, 0), i: 'strings', m: tn[0], d: beat * 3.8, v: 0.4 }, { t: T(b, 0), i: 'strings', m: tn[2], d: beat * 3.8, v: 0.35 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'island', bpm, beat, length: T(bars, 0), events: ev };
  }
  function seaSong() {
    const bpm = 58, beat = 60 / bpm, BAR = 4, bars = 8, T = (b, x) => (b * BAR + x) * beat;
    const chords = [[41, [65, 69, 72, 77]], [40, [64, 67, 72, 76]], [38, [62, 65, 69, 74]], [46, [65, 70, 74, 77]]];
    const mel = [81, 79, 77, 79, 76, 77, 74, 77];
    const ev = [];
    for (let b = 0; b < bars; b++) {
      const [root, tn] = chords[b % 4];
      ev.push({ t: T(b, 0), i: 'bass', m: root - 12, d: beat * 3.8, v: 0.4 });
      for (const m of tn.slice(0, 3)) ev.push({ t: T(b, 0), i: 'strings', m, d: beat * 3.9, v: 0.55 });
      [0, 2, 1, 3, 2, 1, 2, 3].forEach((k, e) => ev.push({ t: T(b, e / 2), i: 'piano', m: tn[k] - (e === 0 ? 12 : 0), d: beat * 1.3, v: 0.36 }));
      if (b >= 2) ev.push({ t: T(b, 0.5), i: 'piano', m: mel[b], d: beat * 2.6, v: 0.42 }, { t: T(b, 3), i: 'piano', m: mel[(b + 5) % 8], d: beat * 1, v: 0.3 });
      if (b % 2) ev.push({ t: T(b, 2), i: 'glock', m: tn[3] + 12, d: 1, v: 0.22 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'sea', bpm, beat, length: T(bars, 0), events: ev };
  }

  // ---------------------------------------------------------------------------
  Ch.start = function () {
    const him = C.create('him', sv().him, 'casual'), her = C.create('her', sv().her, 'casual');
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'terrace', him, her, letter: 1, fade: 1, fadeTo: 0,
      ready: [false, false], readyT: 0, dlg: null, banner: null, bannerT: 0, chatter: [],
      stats: { served: 0, perfect: 0, good: 0, burnt: 0, raw: 0, catches: 0, together: 0, matches: 0, asked: 0, kissT: 0, trust: 0 },
      done: false, doneT: 0, paused: false, shake: 0
    };
    F.clear(); F.clearFloats(); A.stop();
    S.bg = I.buildTerrace(); S.grillCv = I.buildGrill();
    setupTerrace();
    A.play(islandSong(), now() + 0.2, { loop: true });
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
  function lines(arr) { S.dlg = { lines: arr, i: -1, chars: 0, t: 0 }; }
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

  // ---------------------------------------------------------------------------
  // A) Terrasse & Grill
  // ---------------------------------------------------------------------------
  const CH_Y = 706, CH_S = 1.02;
  function setupTerrace() {
    const { him, her } = S;
    S.scene = 'terrace';
    Object.assign(him, { x: 760, y: CH_Y, s: CH_S, turn: 0.3, back: false }); Object.assign(her, { x: 1160, y: CH_Y, s: CH_S, turn: -0.3, back: false });
    C.setPose(him, 'idle'); C.setPose(her, 'idle'); C.snap(him); C.snap(her);
    S.grill = { slots: [], cur: [1, 4], plate: [], t: 0, spawnT: 0.4, flameT: 5, over: false, heat: 0.6, chatCd: 0, tongs: [0, 0] };
    for (const [i, w] of [[1, 0.3], [4, 0.6], [2, 2.2], [3, 2.6], [0, 4.5], [5, 5]]) S.grill.slots[i] = { item: null, wait: w, flame: 0 };
  }
  const NARR = () => [
    'Kroatien. Eine kleine Insel, Steinhäuser, Lavendel – und überall Meer.',
    'Tagsüber im Wasser, abends am Grill. Gekocht, gelacht, ganz viel geküsst.',
    'Eine unfassbar schöne Zeit.'
  ];
  const ARRIVE = () => [
    { who: 'her', text: 'Schau dir diesen Himmel an. Das ist doch nicht echt.', expr: 'happy' },
    { who: 'him', text: 'Und der Grill ist auch schon heiß. Ich übernehm das!', expr: 'grin' },
    { who: 'her', text: 'Du meinst: WIR übernehmen das. Gib mir die zweite Zange.', expr: 'grin' },
    { who: 'him', text: 'Ćevapčići, Paprika, Mais … und der Fisch guckt mich an.', expr: 'focus' }
  ];
  const KINDS = ['cevapi', 'cevapi', 'paprika', 'fisch', 'mais'];
  function q(k) { return k >= 0.62 && k <= 0.85 ? 2 : (k >= 0.45 && k < 0.62) || (k > 0.85 && k <= 1.0) ? 1 : k > 1.0 ? 0.5 : 0; }
  function spawnItem(sl, i) {
    const kind = KINDS[Math.floor(Math.random() * KINDS.length)];
    sl.item = { kind, stage: 0, cook: [0, 0], q: [], flipT: -1, serveT: -1, burnT: -1, place: 0, x: I.slotX(i), y: I.SLOT_Y, rot: (Math.random() - 0.5) * 0.25 };
    A.sfx.sizzle();
  }
  function updateGrill(dt, events, live) {
    const G = S.grill, diff = sv().difficulty, mul = [0.6, 0.75, 0.95][diff];
    if (live) G.t += dt;
    G.chatCd -= dt;
    const ending = G.t >= GRILL_TIME;
    // Eingaben
    if (live) for (const e of events) {
      const r = e.role, ch = r ? S.her : S.him;
      if (e.act === 'left') { G.cur[r] = Math.max(0, G.cur[r] - 1); A.sfx.blip(r ? 7 : 2); }
      else if (e.act === 'right') { G.cur[r] = Math.min(5, G.cur[r] + 1); A.sfx.blip(r ? 7 : 2); }
      else if (e.act === 'act') { act(r, G.slots[G.cur[r]], G.cur[r]); G.tongs[r] = 1; C.overlay(ch, { aR1: 1.3, aR2: 1.9, aL1: -0.9, aL2: -1.4, lean: 0.06 }, 0.25); }
    }
    G.tongs[0] = Math.max(0, G.tongs[0] - dt * 5); G.tongs[1] = Math.max(0, G.tongs[1] - dt * 5);
    // Flammen
    if (live && !ending) {
      G.flameT -= dt;
      if (G.flameT <= 0) {
        G.flameT = 3.5 + Math.random() * 3.5;
        const occ = G.slots.filter(s => s.item && s.item.flipT < 0 && s.item.serveT < 0 && s.item.burnT < 0);
        if (occ.length) {
          const s = occ[Math.floor(Math.random() * occ.length)]; s.flame = 1.6; A.sfx.sizzle(); S.shake = 0.12;
          if (G.chatCd <= 0) { G.chatCd = 6; say(Math.random() < 0.5 ? 'her' : 'him', ['Feuer! … Ich meine: Aroma.', 'Uiii, Flammenshow!', 'Das gehört so. Glaub ich.'][Math.floor(Math.random() * 3)], 2.4); }
        }
      }
    }
    // Plätze
    G.slots.forEach((sl, i) => {
      sl.flame = Math.max(0, sl.flame - dt);
      const it = sl.item;
      if (!it) {
        if (live && !ending) { sl.wait -= dt; if (sl.wait <= 0) spawnItem(sl, i); }
        return;
      }
      it.place = Math.min(1, it.place + dt * 4);
      if (it.serveT >= 0) {
        it.serveT += dt;
        if (it.serveT >= 0.65) { G.plate.push({ kind: it.kind, k: it.cook[1], ox: (Math.random() - 0.5) * 120, oy: (Math.random() - 0.5) * 22 - Math.min(G.plate.length, 14) * 2.2, r: (Math.random() - 0.5) * 0.8 }); sl.item = null; sl.wait = 1.0 + Math.random() * 1.6; A.sfx.pop(); }
        return;
      }
      if (it.burnT >= 0) { it.burnT += dt; if (it.burnT > 0.9) { sl.item = null; sl.wait = 1.4; } return; }
      if (it.flipT >= 0) { it.flipT += dt; if (it.flipT >= 0.42) it.flipT = -1; else return; }
      if (!live && !ending) return;
      const f = I.FOOD[it.kind];
      const bottom = it.stage;
      it.cook[bottom] += f.speed * mul * (sl.flame > 0 ? 2.3 : 1) * dt;
      if (Math.random() < dt * (2 + it.cook[bottom] * 8)) F.emit({ x: it.x + (Math.random() - 0.5) * 70, y: it.y - 10, vx: (Math.random() - 0.5) * 20, vy: -60 - Math.random() * 40, k: 0, s: 6, s1: 22, c: it.cook[bottom] > 1 ? 'rgba(50,40,40,0.5)' : 'rgba(235,230,225,0.28)', life: 1.6, drag: 0.6 });
      if (it.cook[bottom] > 1.4) {
        it.burnT = 0; S.stats.burnt++; A.sfx.miss(); C.express(S.him, 'shock', 1); C.express(S.her, 'surprised', 1);
        F.float(it.x, it.y - 90, 'Verkohlt!', '#a09090', 38, 0.9);
        F.burst(it.x, it.y - 10, 14, { k: 0, s: 14, s1: 34, c: 'rgba(40,34,34,0.55)', sp: 90, up: 80, life: 1.8, drag: 1 });
        if (G.chatCd <= 0) { G.chatCd = 5; say(Math.random() < 0.5 ? 'him' : 'her', ['Das war … Kunst.', 'Extra knusprig. Sehr extra.', 'Den essen wir nicht. Den beerdigen wir.'][S.stats.burnt % 3], 2.4); }
      }
    });
    // Figuren folgen ihren Zangen
    let hx = I.slotX(G.cur[0]) - 40, sx = I.slotX(G.cur[1]) + 40;
    if (sx - hx < 150) { const m = (hx + sx) / 2; hx = m - 75; sx = m + 75; }
    for (const [ch, tx] of [[S.him, hx], [S.her, sx]]) {
      const old = ch.x; ch.x = Z.damp(ch.x, tx, 9, dt);
      const v = (ch.x - old) / Math.max(dt, 1e-4);
      ch.turn = Z.damp(ch.turn, Math.abs(v) > 40 ? Z.clamp(v / 300, -0.8, 0.8) : (ch === S.him ? 0.15 : -0.15), 8, dt);
    }
    G.heat = Z.damp(G.heat, 0.6 + G.slots.reduce((a, s) => a + (s.flame > 0 ? 0.25 : 0), 0), 4, dt);
    return ending && G.slots.every(s => !s.item || s.item.serveT >= 0);
  }
  function act(role, sl, i) {
    const it = sl.item, ch = role ? S.her : S.him;
    if (!it || it.flipT >= 0 || it.serveT >= 0 || it.burnT >= 0) { A.sfx.blip(1); return; }
    const k = it.cook[it.stage];
    if (k < 0.35) { F.float(it.x, it.y - 90, 'Noch roh!', '#ffc0b0', 32, 0.6); A.sfx.miss(); S.stats.raw++; return; }
    const qq = q(k);
    const txt = qq === 2 ? 'Perfekt!' : qq === 1 ? 'Gut' : 'Angekokelt';
    F.float(it.x, it.y - 90, txt, qq === 2 ? '#ffe28a' : qq === 1 ? '#cfe8ff' : '#c0a898', qq === 2 ? 42 : 34, 0.6);
    it.q.push(qq);
    if (qq === 2) { S.stats.perfect++; F.burst(it.x, it.y - 10, 10, { k: 3, s: 10, c: '#fff1c8', sp: 200, up: 60, life: 0.6, add: true }); A.sfx.sparkle(); C.express(ch, 'happy', 1); C.bounce(ch, 0.8); }
    else if (qq === 1) { S.stats.good++; A.sfx.pop(); }
    if (it.stage === 0) { it.stage = 1; it.flipT = 0; A.sfx.whoosh(); }
    else {
      it.serveT = 0; S.stats.served++;
      if (S.grill.chatCd <= 0 && qq === 2 && Math.random() < 0.5) { S.grill.chatCd = 5; say(role ? 'him' : 'her', role ? ['Grillmeisterin!', 'Okay, du darfst bleiben.', 'Das riecht nach Urlaub.'][S.stats.served % 3] : ['Wow. Heirate den Grill.', 'Ein Künstler am Rost!', 'Das sieht ja aus wie im Restaurant.'][S.stats.served % 3], 2.4); }
    }
  }
  const DINNER = () => {
    const st = S.stats, out = [];
    if (st.served >= 12 && st.burnt <= 2) out.push({ who: 'her', text: 'Das ist das beste Essen der ganzen Reise. Und wir haben es zusammen gemacht.', expr: 'happy' });
    else if (st.burnt > 4) out.push({ who: 'her', text: 'Okay. Wir haben einen Teller voller … Charakter.', expr: 'laugh' });
    else out.push({ who: 'her', text: 'Mmmh! Das schmeckt nach Meer und Sommer.', expr: 'happy' });
    out.push({ who: 'him', text: st.perfect >= 8 ? 'Ich sag ja: Wir sind ein gutes Team.' : 'Hauptsache, wir haben zusammen gegrillt.', expr: 'smile' });
    out.push({ who: 'her', text: 'Lass uns nachher noch ins Meer. Wenn die Sonne untergeht.', expr: 'love' });
    out.push({ who: 'him', text: 'Ich dachte schon, du fragst nie.', expr: 'grin' });
    return out;
  };

  // ---------------------------------------------------------------------------
  // B) Im flachen Meer
  // ---------------------------------------------------------------------------
  const QUESTIONS = [
    { q: 'Wann fühlst du dich mir am nächsten?', o: ['Wenn wir reden', 'Wenn wir einfach schweigen', 'Wenn wir zusammen lachen'], same: ['her', 'Genau so. Wie jetzt gerade.'], diff: ['him', 'Erzähl mal – warum gerade da?'] },
    { q: 'Was brauchst du, um dich ganz fallen zu lassen?', o: ['Vertrauen', 'Zeit', 'Ehrlichkeit'], same: ['him', 'Dann haben wir das gleiche Fundament.'], diff: ['her', 'Gut zu wissen. Ich merk mir das.'] },
    { q: 'Worüber fällt es dir schwer zu reden?', o: ['Unsicherheiten', 'Wünsche', 'Ängste'], same: ['her', 'Mit dir … irgendwie gerade gar nicht.'], diff: ['him', 'Hier draußen darf alles gesagt werden.'] },
    { q: 'Wo liegen deine Grenzen – und wie zeigst du sie mir?', o: ['Ich sag es direkt', 'Ich brauch einen Moment', 'Frag mich einfach'], same: ['him', 'Dann machen wir das genau so.'], diff: ['her', 'Und ich verspreche, ich frag nach.'] },
    { q: 'Was bedeutet Treue für dich?', o: ['Ein Versprechen', 'Sich jeden Tag neu entscheiden', 'Gott in unserer Mitte'], same: ['her', 'Das unterschreib ich sofort.'], diff: ['him', 'Ich glaub, es ist alles davon.'] },
    { q: 'Was wünschst du dir für unsere Zukunft?', o: ['Ein Zuhause voller Leben', 'Gemeinsam im Glauben wachsen', 'Noch ganz viele Abenteuer'], same: ['him', 'Dann fangen wir am besten gleich damit an.'], diff: ['her', 'Warum eigentlich nicht alles davon?'] },
    { q: 'Gibt es etwas, das dir vor mir peinlich ist?', o: ['Ehrlich gesagt: ja', 'Nicht mehr', 'Frag mich morgen nochmal'], same: ['him', '… okay. Das war jetzt doch kurz peinlich.'], diff: ['her', 'Hier draußen ist irgendwie gar nichts peinlich.'] }
  ];
  const CH_SEA = { y: 925, s: 1.18, hx: 845, sx: 1075 };
  const WATER_TOP = 880;
  function setupSea() {
    const { him, her } = S;
    S.scene = 'sea'; S.seaBg = I.buildSea();
    Object.assign(him, { x: CH_SEA.hx, y: CH_SEA.y, s: CH_SEA.s, turn: 0.35, back: false }); Object.assign(her, { x: CH_SEA.sx, y: CH_SEA.y, s: CH_SEA.s, turn: -0.35, back: false });
    C.setPose(him, 'sit'); C.setPose(her, 'sit'); C.snap(him); C.snap(her);
    C.express(him, 'calm', 99); C.express(her, 'calm', 99);
    S.talk = { i: 0, sub: 'drift', st: 0, p: 0, caught: -1, press: [-9, -9], pick: [-1, -1], trust: 0.08, wave: 0 };
    S.waveT = 2;
  }
  const SEA_INTRO = () => [
    { who: 'her', text: 'Das Wasser ist so warm. Ich will hier nie wieder raus.', expr: 'calm' },
    { who: 'him', text: 'Dann bleiben wir einfach sitzen. Bis die Sonne weg ist.', expr: 'smile' },
    { who: 'her', text: 'Darf ich dich was fragen? So … richtig ehrlich?', expr: 'shy' },
    { who: 'him', text: 'Alles. Frag mich alles.', expr: 'calm' }
  ];
  const AFTER_TALK = () => [
    { who: 'her', text: 'Ich hätte nie gedacht, dass man über all das so reden kann. Ohne rot zu werden.', expr: 'shy' },
    { who: 'him', text: 'Weißt du was, Sanella? Mit dir kann ich über wirklich alles reden.', expr: 'love' },
    { who: 'her', text: '… so hast du mich ja ewig nicht genannt.', expr: 'love', fx: () => { A.sfx.heart(); F.burst(S.her.x, S.her.y - 260, 12, { k: 1, s: 12, c: '#ff7aa8', sp: 120, up: 60, g: -20, life: 1.6, drag: 1.2 }); } },
    { who: 'him', text: 'Weil es ein besonderer Moment ist.', expr: 'shy' },
    { who: 'her', text: 'Nichts ist peinlich. Nicht mit dir.', expr: 'love' }
  ];
  function driftDur() { return [4.2, 3.5, 2.9][sv().difficulty]; }
  function bottlePos(p) {
    const k = Z.ease.inOut(Z.clamp(p, 0, 1.1));
    const x = Z.lerp(1250, 960, k) + Math.sin(p * 9) * 18 * (1 - k);
    const y = Z.lerp(I.HZ + 6, WATER_TOP + 6, Math.pow(k, 1.6)) + Math.sin(S.t * 2.4) * (2 + k * 5);
    return [x, y, Z.lerp(0.18, 1.15, Math.pow(k, 1.4))];
  }
  function updateTalk(dt, events) {
    const T = S.talk, diff = sv().difficulty;
    T.st += dt;
    if (T.sub === 'drift') {
      T.p = T.st / driftDur();
      const inWin = T.p >= 0.78 && T.p <= 1.06;
      for (const e of events) {
        if (e.act !== 'act') continue;
        if (T.caught < 0) {
          if (inWin) {
            T.caught = e.role; T.press[e.role] = T.st; T.catchAt = T.st; S.stats.catches++; T.trust += 0.04;
            const [x, y] = bottlePos(T.p); F.burst(x, y, 16, { k: 6, s: 6, c: 'rgba(200,240,255,0.9)', sp: 220, up: 120, g: 600, life: 0.8 }); A.sfx.puddle();
            F.float(x, y - 80, 'Gefangen!', '#ffe28a', 38, 0.7);
            C.overlay(e.role ? S.her : S.him, { aR1: 1.6, aR2: 2.2, aL1: -1.6, aL2: -2.2 }, 0.4);
          } else if (T.p < 0.78) { const [x, y] = bottlePos(T.p); F.float(960 + (e.role ? 220 : -220), WATER_TOP - 140, 'Zu früh!', '#9adfe8', 30, 0.5); F.burst(e.role ? S.her.x : S.him.x, WATER_TOP, 6, { k: 6, s: 5, c: 'rgba(200,240,255,0.9)', sp: 140, up: 100, g: 600, life: 0.6 }); void x; void y; }
        } else if (e.role !== T.caught && T.st - T.catchAt < 0.7 && T.press[e.role] < 0) {
          T.press[e.role] = T.st; S.stats.together++; T.trust += 0.05; A.sfx.sparkle();
          F.float(960, WATER_TOP - 230, 'Zusammen gefangen ♥', '#ffb0cc', 40, 1);
        }
      }
      if (T.caught >= 0 && T.st - T.catchAt > 0.75) toCard();
      else if (T.caught < 0 && T.p > 1.12) { F.float(960, WATER_TOP - 180, 'Angespült – auch gut.', '#cde', 32, 0.9); toCard(); }
    } else if (T.sub === 'card') {
      for (const e of events) {
        const i = ['left', 'up', 'right'].indexOf(e.act);
        if (i >= 0 && T.pick[e.role] < 0) { T.pick[e.role] = i; A.sfx.click(); C.express(e.role ? S.her : S.him, 'focus', 99); }
      }
      if (T.pick[0] >= 0 && T.pick[1] >= 0) {
        T.sub = 'reveal'; T.st = 0;
        const Q = QUESTIONS[T.i], same = T.pick[0] === T.pick[1];
        S.stats.asked++;
        if (same) { S.stats.matches++; T.trust += 0.1; A.sfx.heart(); F.burst(960, WATER_TOP - 200, 22, { k: 1, s: 13, c: '#ff7aa8', sp: 220, up: 90, g: -10, life: 1.6, drag: 1.1 }); C.express(S.him, 'love', 2.4); C.express(S.her, 'love', 2.4); }
        else { T.trust += 0.06; A.sfx.page(); C.express(S.him, 'smile', 2.4); C.express(S.her, 'happy', 2.4); }
        const [who, text] = same ? Q.same : Q.diff;
        say(who, text, 2.8);
        C.overlay(S.her, { lean: -0.1, head: -0.12 }, 0.8); C.overlay(S.him, { lean: 0.1, head: 0.12 }, 0.8);
      }
    } else if (T.sub === 'reveal') {
      if (T.st > 3.2 || (T.st > 1.4 && events.some(e => e.act === 'act'))) {
        T.i++;
        if (T.i >= QUESTIONS.length) return true;
        T.sub = 'drift'; T.st = 0; T.p = 0; T.caught = -1; T.press = [-9, -9]; T.pick = [-1, -1];
        C.express(S.him, 'calm', 99); C.express(S.her, 'calm', 99);
      }
    }
    T.trust = Math.min(1, T.trust);
    void diff;
    return false;
  }
  function toCard() { const T = S.talk; T.sub = 'card'; T.st = 0; A.sfx.page(); }

  // C) Die große Welle – Kuss
  function updateKiss(dt, events) {
    const K = S.kiss;
    K.w += dt / 6.5; // Welle läuft heran (0..1 = bei ihnen)
    if (K.w > 1.35 && !K.on) { K.w = 0; K.tries++; }
    for (const e of events) if (e.act === 'act') K.req[e.role] = S.t;
    const inWin = K.w > 0.82 && K.w < 1.12;
    if (!K.on && ((inWin && Math.abs(K.req[0] - K.req[1]) < 0.6 && S.t - Math.max(K.req[0], K.req[1]) < 0.4) || S.pt > 22)) {
      K.on = true; A.sfx.heart(); A.sfx.sparkle(); A.sfx.splash();
      C.express(S.him, 'calm', 99); C.express(S.her, 'calm', 99);
      F.burst(960, WATER_TOP - 10, 40, { k: 6, s: 6, c: 'rgba(220,245,255,0.95)', sp: 360, up: 200, g: 700, life: 1.2 });
    }
    if (K.on) {
      K.k = Math.min(1, K.k + dt * 0.8);
      const e = Z.ease.inOut(K.k);
      C.setPose(S.him, 'sit', { lean: 0.16 * e, head: 0.24 * e, aR1: 0.3 + 0.6 * e, aR2: 0.1 + 0.9 * e });
      C.setPose(S.her, 'sit', { lean: -0.16 * e, head: -0.24 * e, aL1: -0.3 - 0.6 * e, aL2: -0.1 - 0.9 * e });
      S.him.x = CH_SEA.hx + 38 * e; S.her.x = CH_SEA.sx - 38 * e;
      S.him.turn = 0.35 + 0.3 * e; S.her.turn = -0.35 - 0.3 * e;
      if (K.k >= 1) {
        S.stats.kissT += dt;
        if (Math.random() < dt * 6) F.emit({ x: 960 + (Math.random() - 0.5) * 120, y: CH_SEA.y - 270, vx: (Math.random() - 0.5) * 40, vy: -50 - Math.random() * 40, k: 1, s: 8 + Math.random() * 10, c: '#ff7aa8', life: 2.6, drag: 0.3 });
        if (!K.burst) { K.burst = true; F.burst(960, CH_SEA.y - 270, 40, { k: 1, s: 16, c: '#ff5d8f', sp: 260, up: 100, g: -20, life: 2.6, drag: 1.1 }); }
        if (S.stats.kissT > 3) go('end');
      }
    }
  }

  // ---------------------------------------------------------------------------
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    S.shake = Math.max(0, S.shake - dt);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    C.update(S.him, dt); C.update(S.her, dt);
    F.update(dt); F.updateFloats(dt);
    for (let i = S.chatter.length - 1; i >= 0; i--) { S.chatter[i].t += dt; if (S.chatter[i].t > S.chatter[i].dur) S.chatter.splice(i, 1); }
    S.fade = Math.max(0, S.fade - dt * 1.5);
    if (S.scene === 'sea' && !S.done) {
      S.waveT -= dt; if (S.waveT <= 0) { S.waveT = 4 + Math.random() * 3; A.sfx.whoosh(); }
      if (Math.random() < dt * 0.6) A.rain(0.28);
    }
    switch (S.phase) {
      case 'title': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        if (S.narr.t > 3.8 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR().length) { go('arrive'); lines(ARRIVE()); } }
        break;
      }
      case 'arrive': updateGrill(dt, [], false); if (S.dlg) dialog(dt, confirm, () => go('readyGrill')); break;
      case 'readyGrill': S.letter = Math.max(0, S.letter - dt * 2); updateGrill(dt, [], false); readyCheck(events, dt, () => { go('grill'); banner('Auf den Rost!', 1.6); }); break;
      case 'grill':
        if (updateGrill(dt, events, true)) { go('grillEnd'); banner('Feierabend am Grill!', 2.2); A.sfx.cheer(0.5); C.setPose(S.him, 'cheer'); C.setPose(S.her, 'cheer'); }
        else if (S.grill.t >= GRILL_TIME && !S.grill.over) { S.grill.over = true; banner('Letzte Runde!', 1.6); }
        break;
      case 'grillEnd':
        updateGrill(dt, [], false);
        if (S.pt > 2.4) { C.setPose(S.him, 'idle'); C.setPose(S.her, 'idle'); go('dinner'); lines(DINNER()); S.letter = 0; }
        break;
      case 'dinner': S.letter = Math.min(1, S.letter + dt * 1.5); updateGrill(dt, [], false); if (S.dlg) dialog(dt, confirm, () => go('toSea')); break;
      case 'toSea':
        S.fadeTo = Math.min(1, S.pt * 1.2);
        if (S.pt > 1.2) { setupSea(); S.fade = 1; S.fadeTo = 0; F.clear(); A.play(seaSong(), now() + 0.3, { loop: true }); A.rain(0.28); go('seaNarr'); }
        break;
      case 'seaNarr': if (S.pt > 3.8 || (S.pt > 0.8 && confirm)) { go('seaIntro'); lines(SEA_INTRO()); } break;
      case 'seaIntro': if (S.dlg) dialog(dt, confirm, () => go('readyTalk')); break;
      case 'readyTalk': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { go('talk'); banner('Flaschenpost!', 1.6); }); break;
      case 'talk': if (updateTalk(dt, events)) { go('afterTalk'); lines(AFTER_TALK()); C.express(S.him, 'calm', 99); C.express(S.her, 'calm', 99); } break;
      case 'afterTalk': S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => { go('kiss'); S.kiss = { w: 0, k: 0, on: false, req: [-9, -9], tries: 0 }; S.letter = 0; }); break;
      case 'kiss': updateKiss(dt, events); break;
      case 'end':
        S.letter = Math.min(1, S.letter + dt * 1.2);
        if (Math.random() < dt * 3) F.emit({ x: 900 + Math.random() * 120, y: CH_SEA.y - 270, vx: (Math.random() - 0.5) * 30, vy: -50, k: 1, s: 8 + Math.random() * 8, c: '#ff7aa8', life: 3, drag: 0.2, a: 0.85 });
        if ((S.pt > 9.5 || (S.pt > 5 && confirm)) && !S.done) { S.done = true; A.stop(); }
        break;
    }
    if (S.done) S.doneT += dt;
  };

  // ---------------------------------------------------------------------------
  // Zeichnen
  // ---------------------------------------------------------------------------
  Ch.draw = function (c) {
    if (!S) return;
    c.save();
    if (S.shake > 0 && sv().shake) c.translate((Math.random() - 0.5) * 10 * S.shake / 0.12, (Math.random() - 0.5) * 6 * S.shake / 0.12);
    if (S.scene === 'terrace') drawTerrace(c); else drawSea(c);
    F.draw(c, 0, false);
    c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
    c.restore();
  };
  function drawTerrace(c) {
    if (S.bg) c.drawImage(S.bg, 0, 0);
    I.drawTerraceFx(c, S.t, 0);
    F.drawMotes(c, S.t, 0.45, '#ffd9a8');
    C.draw(c, S.him, { time: S.t, noShadow: true }); C.draw(c, S.her, { time: S.t, noShadow: true });
    if (S.grillCv) c.drawImage(S.grillCv, 0, 0);
    const G = S.grill;
    // Glut + Flammen
    c.save(); c.globalCompositeOperation = 'lighter';
    const gl = I.glow('#ff7a30', 120);
    if (gl) for (let i = 0; i < 6; i++) { c.globalAlpha = (0.22 + 0.08 * Math.sin(S.t * 5 + i * 2)) * G.heat; c.drawImage(gl, I.slotX(i) - 120, I.SLOT_Y - 110); }
    c.globalAlpha = 1;
    G.slots.forEach((sl, i) => { if (sl.flame > 0) drawFlame(c, I.slotX(i), I.SLOT_Y + 20, Math.min(1, sl.flame * 2)); });
    c.restore();
    // Grillgut
    G.slots.forEach((sl, i) => {
      const it = sl.item; if (!it) return;
      let x = it.x, y = it.y, s = 1.12 * (0.6 + 0.4 * Z.ease.outBack(it.place)), rot = it.rot, top = it.cook[it.stage === 0 ? 1 : 0];
      if (it.flipT >= 0) { const k = it.flipT / 0.42; y -= Math.sin(k * Math.PI) * 90; rot += k * Math.PI * 0.15; c.save(); c.translate(x, y); c.scale(1, Math.max(0.08, Math.abs(Math.cos(k * Math.PI)))); c.translate(-x, -y); top = k < 0.5 ? it.cook[1] : it.cook[0]; I.drawFood(c, it.kind, x, y, s, top, rot); c.restore(); return; }
      if (it.serveT >= 0) {
        const k = Z.clamp(it.serveT / 0.65, 0, 1), e = Z.ease.inOut(k);
        x = Z.lerp(it.x, I.PLATE.x, e); y = Z.lerp(it.y, I.PLATE.y - 10, e) - Math.sin(k * Math.PI) * 220; s *= 1 - 0.35 * e; rot += k * 6;
        I.drawFood(c, it.kind, x, y, s, it.cook[0], rot); return;
      }
      if (it.burnT >= 0) { c.save(); c.globalAlpha = Math.max(0, 1 - it.burnT / 0.9); I.drawFood(c, it.kind, x, y + it.burnT * 10, s * (1 - it.burnT * 0.2), 1.3, rot); c.restore(); return; }
      I.drawFood(c, it.kind, x, y, s, top, rot);
    });
    // Teller
    for (const p of G.plate) I.drawFood(c, p.kind, I.PLATE.x + p.ox, I.PLATE.y - 6 + p.oy, 0.42, Math.min(p.k, 0.8), p.r);
    // Zangen
    [0, 1].forEach(r => {
      const ch = r ? S.her : S.him, [hx, hy] = C.handWorld(ch, r ? -1 : 1), x = I.slotX(G.cur[r]) + (G.cur[0] === G.cur[1] ? (r ? 20 : -20) : 0), y = I.SLOT_Y - 6 + G.tongs[r] * 10;
      const ang = Math.atan2(y - hy, x - hx), op = 4 + G.tongs[r] * -3;
      c.strokeStyle = '#9aa0aa'; c.lineWidth = 5; c.lineCap = 'round';
      for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(hx, hy); c.lineTo(x + Math.cos(ang + Math.PI / 2) * op * sgn * 2, y + Math.sin(ang + Math.PI / 2) * op * sgn * 2); c.stroke(); }
      c.strokeStyle = '#2a2a2e'; c.lineWidth = 7; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(ang) * 40, hy + Math.sin(ang) * 40); c.stroke();
    });
    if (S.phase === 'grill' || S.phase === 'readyGrill') drawCursors(c);
    I.drawLights(c, S.t);
  }
  function drawFlame(c, x, y, k) {
    for (let i = 0; i < 5; i++) {
      const fx = x + (i - 2) * 16 + Math.sin(S.t * 13 + i) * 6, h = (60 + Math.sin(S.t * 17 + i * 3) * 22) * k * (i === 2 ? 1.4 : 1);
      const gr = c.createLinearGradient(0, y, 0, y - h);
      gr.addColorStop(0, 'rgba(255,190,60,0.85)'); gr.addColorStop(0.5, 'rgba(255,110,30,0.6)'); gr.addColorStop(1, 'rgba(255,60,20,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(fx - 13, y); c.quadraticCurveTo(fx - 10, y - h * 0.5, fx + Math.sin(S.t * 9 + i) * 8, y - h); c.quadraticCurveTo(fx + 10, y - h * 0.5, fx + 13, y); c.fill();
    }
  }
  function drawCursors(c) {
    const G = S.grill;
    [0, 1].forEach(r => {
      const i = G.cur[r], x = I.slotX(i), col = r ? COL.her : COL.him, same = G.cur[0] === G.cur[1];
      const off = same ? (r ? 8 : -8) : 0;
      c.save(); c.strokeStyle = col; c.lineWidth = 5; c.globalAlpha = 0.85 + 0.15 * Math.sin(S.t * 6);
      const w = 62, y0 = I.SLOT_Y - 44 + off, y1 = I.SLOT_Y + 38 + off;
      c.beginPath(); c.moveTo(x - w, y0 + 16); c.lineTo(x - w, y0); c.lineTo(x - w + 16, y0); c.moveTo(x + w - 16, y0); c.lineTo(x + w, y0); c.lineTo(x + w, y0 + 16);
      c.moveTo(x - w, y1 - 16); c.lineTo(x - w, y1); c.lineTo(x - w + 16, y1); c.moveTo(x + w - 16, y1); c.lineTo(x + w, y1); c.lineTo(x + w, y1 - 16); c.stroke();
      c.restore();
    });
    // Garanzeigen
    G.slots.forEach((sl, i) => {
      const it = sl.item; if (!it || it.serveT >= 0 || it.burnT >= 0) return;
      const x = I.slotX(i), y = I.SLOT_Y - 70, w = 96, k = it.cook[it.stage];
      c.fillStyle = 'rgba(20,8,6,0.7)'; Z.fx.roundRect(c, x - w / 2 - 4, y - 6, w + 8, 20, 10); c.fill();
      const X = v => x - w / 2 + w * Z.clamp(v / 1.4, 0, 1);
      c.fillStyle = 'rgba(140,200,255,0.35)'; c.fillRect(X(0.45), y, X(0.62) - X(0.45), 8); c.fillRect(X(0.85), y, X(1.0) - X(0.85), 8);
      c.fillStyle = '#ffd36b'; c.fillRect(X(0.62), y, X(0.85) - X(0.62), 8);
      c.fillStyle = 'rgba(120,40,30,0.6)'; c.fillRect(X(1.0), y, X(1.4) - X(1.0), 8);
      const hot = k >= 0.62 && k <= 0.85;
      c.fillStyle = hot ? '#ffffff' : k > 1 ? '#ff6a4a' : '#ffe9c6';
      c.beginPath(); c.arc(X(k), y + 4, hot ? 8 : 6, 0, 6.283); c.fill();
      for (let s = 0; s < 2; s++) { c.fillStyle = s < it.stage || (s === it.stage && false) ? '#ffd36b' : 'rgba(255,255,255,0.3)'; c.beginPath(); c.arc(x - 8 + s * 16, y + 24, 4, 0, 6.283); c.fill(); }
    });
  }
  function drawSea(c) {
    if (S.seaBg) c.drawImage(S.seaBg, 0, 0);
    I.drawSeaFx(c, S.t);
    const T = S.talk;
    // Flaschenpost (hinter den Figuren, solange weit weg)
    let bp = null;
    if (S.phase === 'talk' && T && T.sub === 'drift') bp = bottlePos(T.p);
    if (bp && bp[1] < WATER_TOP - 10) I.drawBottle(c, bp[0], bp[1], bp[2], S.t, T.p > 0.7 ? 0.8 : 0.3);
    // Gegenlicht hinter den beiden
    const gl = I.glow('#ffb070', 260);
    if (gl) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35 + (S.kiss && S.kiss.on ? 0.35 * S.kiss.k : 0); c.drawImage(gl, 960 - 260, CH_SEA.y - 420); c.restore(); }
    // Figuren nur bis knapp unter die Wasserlinie (darunter ist das Wasser fast undurchsichtig)
    c.save(); c.beginPath(); c.rect(0, 0, 1920, WATER_TOP + 90); c.clip();
    C.draw(c, S.him, { time: S.t, noShadow: true }); C.draw(c, S.her, { time: S.t, noShadow: true });
    c.restore();
    // große Welle beim Kuss
    let swell = 0;
    if (S.kiss) { const w = S.kiss.w; swell = Math.max(0, Math.sin(Z.clamp((w - 0.75) / 0.5, 0, 1) * Math.PI)) * 22; }
    I.drawWaterFront(c, S.t, WATER_TOP, 0, 1920, swell);
    if (S.kiss && !S.kiss.on) drawWaveCrest(c, S.kiss.w);
    if (bp && bp[1] >= WATER_TOP - 10) I.drawBottle(c, bp[0], bp[1] - 10, bp[2], S.t, T.p > 0.7 ? 0.9 : 0.4);
    if (bp && T.caught < 0) {
      const inWin = T.p >= 0.78 && T.p <= 1.06, k = Z.clamp((T.p - 0.55) / 0.25, 0, 1);
      if (k > 0) {
        const [x, y] = bottlePos(1);
        c.save(); c.globalAlpha = k; c.strokeStyle = inWin ? '#ffffff' : 'rgba(255,226,138,0.8)'; c.lineWidth = inWin ? 6 : 4; c.setLineDash(inWin ? [] : [12, 10]);
        c.beginPath(); c.ellipse(x, y - 20, 110 + (inWin ? Math.sin(S.t * 12) * 6 : 0), 46, 0, 0, 6.283); c.stroke(); c.restore();
      }
    }
  }
  function drawWaveCrest(c, w) {
    const k = Z.clamp(w, 0, 1.3), y = Z.lerp(I.HZ + 10, WATER_TOP, Math.pow(Math.min(k, 1), 1.7));
    const a = Math.sin(Math.min(1, k / 1.1) * Math.PI) * 0.9;
    if (a <= 0.02) return;
    const inWin = w > 0.82 && w < 1.12;
    c.save(); c.globalAlpha = a;
    c.strokeStyle = inWin ? '#ffffff' : 'rgba(255,235,220,0.8)'; c.lineWidth = 3 + k * 6;
    c.beginPath();
    for (let x = 0; x <= 1920; x += 40) { const yy = y + Math.sin(x / 120 + S.t * 2) * (3 + k * 6); x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
    c.stroke(); c.restore();
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  function panel(c, x, y, w, h, a) { c.fillStyle = 'rgba(20,6,14,' + (a || 0.74) + ')'; F.roundRect(c, x, y, w, h, 22); c.fill(); }
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'grill') drawGrillUI(c, kh, ks);
    if (S.phase === 'talk') drawTalkUI(c, kh, ks);
    if (S.phase === 'kiss' && !S.kiss.on) {
      c.save(); panel(c, 560, 120, 800, 86); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '700 27px "Segoe UI", sans-serif'; c.fillStyle = '#ffd0e0';
      c.fillText('Wenn die große Welle bei euch ist: beide ' + kh.act + ' + ' + ks.act + ' ♥', 960, 163); c.restore();
    }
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
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, 230);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (3.8 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'seaNarr') F.caption(c, 'Später am Abend. Das Meer ist warm, das Wasser flach – und die Sonne sinkt.', Math.min(1, S.pt * 2) * Math.min(1, (3.8 - S.pt) * 3));
    if (S.phase === 'readyGrill') F.readyPanel(c, 'Grillabend', [
      [s.him.name, COL.him, 'Zange bewegen: ' + kh.left + ' / ' + kh.right + '. ' + kh.act + ' = wenden, wenn die Anzeige im goldenen Bereich ist – nochmal ' + kh.act + ' = ab auf den Teller.', kh.left + ' ' + kh.right + '  ' + kh.act],
      [s.her.name, COL.her, 'Zweite Zange: ' + ks.left + ' / ' + ks.right + ', wenden & servieren mit ' + ks.act + '. Teilt euch die sechs Plätze auf – und Achtung, Flammen!', ks.left + ' ' + ks.right + '  ' + ks.act]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyTalk') F.readyPanel(c, 'Im flachen Meer', [
      [s.her.name, COL.her, 'Flaschenpost treibt heran: ' + ks.act + ', wenn sie im Kreis ist (beide kurz nacheinander = Bonus). Dann ehrlich antworten mit ' + ks.left + ' ' + ks.up + ' ' + ks.right + '.', ks.act + '  ' + ks.left + ks.up + ks.right],
      [s.him.name, COL.him, 'Genauso: fangen mit ' + kh.act + ', antworten mit ' + kh.left + ' ' + kh.up + ' ' + kh.right + '. Es gibt kein Falsch – nur Nähe.', kh.act + '  ' + kh.left + kh.up + kh.right]
    ], S.ready, [s.her.name, s.him.name], [COL.her, COL.him], [ks.act, kh.act]);
    F.fade(c, Math.max(S.fade, S.fadeTo || 0));
    const cine = ['title', 'narr', 'arrive', 'dinner', 'seaNarr', 'seaIntro', 'afterTalk', 'end'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'end') {
      F.caption(c, 'Kroatien. Grillabende, salzige Küsse und das Meer.', Math.min(1, S.pt * 1.2) * Math.min(1, (3.8 - S.pt) * 2));
      if (S.pt > 3.8) F.caption(c, 'Und Gespräche, in denen nichts peinlich war.', Math.min(1, (S.pt - 3.8) * 1.2), S.pt > 5 ? 'Weiter mit Leertaste / Enter' : '');
    }
    if (S.phase === 'title') F.titleCard(c, 8, 'Die Insel', 'Kroatien – Grillen, Meer & ganz viel Nähe', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function drawGrillUI(c, kh, ks) {
    const G = S.grill, left = Math.max(0, GRILL_TIME - G.t);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    panel(c, 700, 26, 520, 92);
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText(left > 0 ? 'GRILLZEIT ' + Math.ceil(left) + ' s' : 'LETZTE RUNDE', 960, 50);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 730, 66, 460, 10, 5); c.fill();
    c.fillStyle = '#ffb35a'; F.roundRect(c, 730, 66, Math.max(10, 460 * left / GRILL_TIME), 10, 5); c.fill();
    c.font = '700 20px "Segoe UI", sans-serif'; c.fillStyle = '#fff';
    c.fillText('🍽 ' + S.stats.served + '   ✨ ' + S.stats.perfect + '   🔥 ' + S.stats.burnt, 960, 98);
    c.font = '700 22px "Segoe UI", sans-serif';
    panel(c, 300, 1012, 1320, 52, 0.7);
    c.fillStyle = COL.him; c.fillText(sv().him.name + ': ' + kh.left + ' ' + kh.right + ' Zange · ' + kh.act + ' wenden/servieren', 640, 1038);
    c.fillStyle = COL.her; c.fillText(sv().her.name + ': ' + ks.left + ' ' + ks.right + ' Zange · ' + ks.act + ' wenden/servieren', 1290, 1038);
    c.restore();
  }
  function drawTalkUI(c, kh, ks) {
    const T = S.talk;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    // Nähe-Meter
    panel(c, 40, 30, 360, 74);
    c.font = '800 17px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'left'; c.fillText('NÄHE', 112, 52);
    c.fillStyle = '#ff7aa8'; C.heart(c, 80, 66, 16); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 112, 70, 260, 12, 6); c.fill();
    const gr = c.createLinearGradient(112, 0, 372, 0); gr.addColorStop(0, '#ff9ab8'); gr.addColorStop(1, '#ffd36b');
    c.fillStyle = gr; F.roundRect(c, 112, 70, Math.max(12, 260 * T.trust), 12, 6); c.fill();
    c.textAlign = 'center';
    panel(c, 1600, 30, 280, 74); c.font = '700 22px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText('Frage ' + Math.min(QUESTIONS.length, T.i + 1) + ' / ' + QUESTIONS.length, 1740, 67);
    if (T.sub === 'drift' && T.caught < 0) { c.font = '700 26px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,240,225,' + (0.6 + 0.4 * Math.sin(S.t * 4)) + ')'; c.fillText('Flaschenpost fangen: ' + kh.act + ' / ' + ks.act + ', wenn sie im Kreis ist', 960, 160); }
    if (T.sub === 'card' || T.sub === 'reveal') drawCard(c, kh, ks);
    c.restore();
  }
  function drawCard(c, kh, ks) {
    const T = S.talk, Q = QUESTIONS[T.i], k = Z.ease.outBack(Math.min(1, (T.sub === 'card' ? T.st : 1) * 3));
    const x = 340, y = 130, w = 1240, h = 330;
    c.save(); c.translate(960, y + h / 2); c.scale(k, k); c.translate(-960, -(y + h / 2));
    // Pergament
    const pg = c.createLinearGradient(0, y, 0, y + h); pg.addColorStop(0, '#f8eed6'); pg.addColorStop(1, '#ead9b4');
    c.fillStyle = 'rgba(0,0,0,0.3)'; F.roundRect(c, x + 8, y + 12, w, h, 26); c.fill();
    c.fillStyle = pg; F.roundRect(c, x, y, w, h, 26); c.fill();
    c.strokeStyle = 'rgba(150,110,60,0.5)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#c84a4a'; c.fillRect(x + w / 2 - 50, y - 6, 100, 12);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'italic 700 42px Georgia, serif'; c.fillStyle = '#4a2a1a'; c.fillText(Q.q, 960, y + 62);
    const acts = ['left', 'up', 'right'], reveal = T.sub === 'reveal';
    Q.o.forEach((o, i) => {
      const ox = x + 40 + i * 395, oy = y + 120, ow = 370, oh = 130;
      const p0 = T.pick[0] === i, p1 = T.pick[1] === i;
      c.fillStyle = reveal && p0 && p1 ? 'rgba(255,93,143,0.3)' : reveal && (p0 || p1) ? 'rgba(120,80,40,0.14)' : 'rgba(120,80,40,0.07)';
      F.roundRect(c, ox, oy, ow, oh, 20); c.fill();
      Z.rhythm.arrow(c, ox + 40, oy + 40, 34, acts[i], 'rgba(120,80,40,0.25)', '#6a4a2a');
      c.font = '700 26px "Segoe UI", sans-serif'; c.fillStyle = '#3a2216';
      F.wrap(c, o, ow - 90).forEach((ln, j, all) => c.fillText(ln, ox + ow / 2 + 26, oy + oh / 2 - (all.length - 1) * 16 + j * 32));
      c.font = '700 16px "Segoe UI", sans-serif';
      c.textAlign = 'left'; c.fillStyle = COL.him; c.fillText(kh[acts[i]], ox + 16, oy + oh - 18);
      c.textAlign = 'right'; c.fillStyle = COL.her; c.fillText(ks[acts[i]], ox + ow - 16, oy + oh - 18); c.textAlign = 'center';
      if (reveal) {
        if (p0) { c.fillStyle = COL.him; c.beginPath(); c.arc(ox + 30, oy + oh - 46, 12, 0, 6.283); c.fill(); }
        if (p1) { c.fillStyle = COL.her; c.beginPath(); c.arc(ox + ow - 30, oy + oh - 46, 12, 0, 6.283); c.fill(); }
      }
    });
    c.font = '700 22px "Segoe UI", sans-serif';
    if (!reveal) {
      c.fillStyle = T.pick[0] >= 0 ? COL.him : 'rgba(90,60,40,0.6)'; c.fillText(sv().him.name + (T.pick[0] >= 0 ? ' hat geantwortet ✓' : ' überlegt …'), 760, y + h - 34);
      c.fillStyle = T.pick[1] >= 0 ? COL.her : 'rgba(90,60,40,0.6)'; c.fillText(sv().her.name + (T.pick[1] >= 0 ? ' hat geantwortet ✓' : ' überlegt …'), 1160, y + h - 34);
    } else {
      const same = T.pick[0] === T.pick[1];
      c.fillStyle = same ? '#c83a6a' : '#6a4a2a'; c.fillText(same ? 'Gleiche Welle ♥' : 'Verschieden – und genau darüber redet ihr jetzt.', 960, y + h - 34);
    }
    c.restore();
  }

  // ---------------------------------------------------------------------------
  Ch.bloom = () => !S ? 0.4 : S.scene === 'sea' ? 0.5 : 0.38;
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.state = () => S;
  Ch.results = function () {
    const st = S.stats;
    const grill = (st.perfect + st.good * 0.6) / Math.max(1, (st.served * 2 + st.burnt * 2));
    const sea = (st.catches / QUESTIONS.length) * 0.4 + (st.together / QUESTIONS.length) * 0.2 + (st.matches / QUESTIONS.length) * 0.4;
    const score = grill * 0.5 + Math.min(1, st.served / 14) * 0.15 + sea * 0.35;
    return {
      stars: score > 0.68 ? 3 : score > 0.45 ? 2 : 1,
      kicker: 'Kapitel 8 · Die Insel',
      caption: 'Grillabende auf der Terrasse, das warme Meer – und Gespräche im flachen Wasser, in denen nichts peinlich war.',
      stats: [['Serviert', String(st.served)], ['Perfekt gewendet', String(st.perfect)], ['Verkohlt', String(st.burnt)], ['Gleiche Welle', st.matches + ' / ' + QUESTIONS.length]]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () { if (!S || !S.paused) return; S.paused = false; A.shift(now() - S.pauseAt); A.resume(); };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
