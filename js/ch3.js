/* WIR ZWEI – Kapitel 3: Das erste Date.
 * A) Beim Italiener: Pasta mit Artischocken drehen + Blickkontakte   B) Killesberg bei Nacht: „Gleiche Wellenlänge“
 * C) In Opas silbernem W212 bis zum Morgen reden – inkl. viel zu frühem Hochzeits-Gespräch. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch3 = 7;
  const D = Z.date, H = Z.hill, C = Z.chars, F = Z.fx, A = Z.audio, M = Z.music;
  const COL = { him: '#6fb6ff', her: '#ff7aa8', Kellner: '#e8b86a' };
  const Ch = Z.ch3 = {};
  (Z.chapters = Z.chapters || {})[3] = Ch;
  let S = null;
  const sv = () => Z.save.get();
  const nm = r => r === 'him' ? sv().him.name : r === 'her' ? sv().her.name : r;
  const now = () => performance.now() / 1000;
  const SEQ = ['up', 'right', 'down', 'left'];

  // ---------------------------------------------------------------------------
  Ch.start = function () {
    const him = C.create('him', sv().him, 'casual'), her = C.create('her', sv().her, 'casual');
    const waiter = C.create('him', { skin: 2, hair: 0, style: 'seitlich', eyes: 0, topHex: '#1c1c22', pants: '#1c1c22' }, 'casual');
    S = {
      phase: 'title', pt: 0, t: 0, scene: 'trattoria', him, her, waiter, plates: [0, 0], letter: 1, fade: 1, fadeTo: 0,
      ready: [false, false], readyT: 0, dlg: null, banner: null, bannerT: 0,
      stats: { forks: [0, 0], blicks: 0, matches: 0, hits: 0, misses: 0 }, done: false, doneT: 0, paused: false
    };
    F.clear(); F.clearFloats(); A.stop();
    setupTrattoria();
    A.play(M.trattoria(), now() + 0.2, { loop: true });
    return S;
  };
  function go(p) { S.phase = p; S.pt = 0; S.ready = [false, false]; S.readyT = 0; }
  function banner(text, dur) { S.banner = text; S.bannerT = dur || 2.4; S.bannerMax = S.bannerT; }
  function readyCheck(events, dt, cb) {
    for (const e of events) if (e.act === 'act' && !S.ready[e.role]) { S.ready[e.role] = true; A.sfx.blip(e.role * 4); }
    if (S.ready[0] && S.ready[1]) { S.readyT += dt; if (S.readyT > 0.35) { S.ready = [false, false]; cb(); } }
  }
  function charOf(who) { return who === 'him' ? S.him : who === 'her' ? S.her : S.waiter; }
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
    d.chars = Math.min(l.text.length, d.chars + dt * 42);
    if (Math.floor(d.chars) !== before && Math.floor(d.chars) % 3 === 0 && d.chars < l.text.length) { A.sfx.blip(l.who === 'him' ? 0 : 6); charOf(l.who).talk = 0.15; }
  }
  function walkPose(ch, ph, moving, extra) {
    const k = moving ? 1 : 0, s1 = Math.sin(ph) * 0.36 * k;
    C.setPose(ch, Object.assign({
      lL1: s1, lL2: s1 * 0.45 - (Math.cos(ph) > 0 ? 0.2 * k : 0), lR1: -s1, lR2: -s1 * 0.45 - (Math.cos(ph) < 0 ? 0.2 * k : 0),
      aL1: -0.14 - s1 * 0.45, aL2: -0.1 - s1 * 0.55, aR1: 0.14 + s1 * 0.45, aR2: 0.1 + s1 * 0.55, bob: -Math.abs(Math.cos(ph)) * 0.01 * k
    }, extra || {}));
  }

  // ---------------------------------------------------------------------------
  // A) Trattoria
  // ---------------------------------------------------------------------------
  const EAT = { him: { aR1: 0.55, aR2: 0.75 }, her: { aL1: -0.55, aL2: -0.75 } };
  const BITE = { him: { aR1: 0.2, aR2: 2.95 }, her: { aL1: -0.2, aL2: -2.95 } };
  function setupTrattoria() {
    const { him, her, waiter } = S;
    S.scene = 'trattoria'; S.bg = D.buildTrattoria();
    Object.assign(him, { x: 700, y: 790, s: 1.2, turn: 0.45 }); C.setPose(him, 'sit', EAT.him); C.snap(him);
    Object.assign(her, { x: 1220, y: 790, s: 1.2, turn: -0.45 }); C.setPose(her, 'sit', EAT.her); C.snap(her);
    Object.assign(waiter, { x: 2150, y: 1010, s: 1.12, turn: -0.45 }); C.setPose(waiter, 'tray'); C.snap(waiter);
    S.plates = [0, 0];
  }
  const NARR = () => [
    'Das erste Date.',
    'Ein kleiner Italiener. Kerzenlicht. Und zwei sehr aufgeregte Menschen.'
  ];
  const WAITER = () => [
    { who: 'Kellner', text: 'Due pasta ai carciofi! Pasta mit Artischocken. Buon appetito!', expr: 'happy' },
    { who: 'her', text: 'Mmh, das sieht so gut aus!', expr: 'happy' },
    { who: 'him', text: 'Gute Wahl. Also … von uns beiden.', expr: 'shy' }
  ];
  function updateWaiterIn(dt, confirm) {
    const w = S.waiter;
    if (!S.wDone) {
      w.x = Math.max(1500, w.x - 380 * dt); w.ph = (w.ph || 0) + dt * 9; walkPose(w, w.ph, w.x > 1500, { aL1: -0.35, aL2: -0.5, aR1: 0.35, aR2: 0.5 });
      if (w.x <= 1500) { S.wDone = true; S.plates = [1, 1]; A.sfx.pickup(); C.setPose(w, 'idle'); F.burst(960, 760, 10, { k: 3, s: 10, c: '#fff1c8', sp: 120, life: 0.6, add: true }); S.dlg = { lines: WAITER(), i: -1, chars: 0, t: 0 }; }
      return;
    }
    if (S.dlg) dialog(dt, confirm, () => { go('readyPasta'); });
  }
  function startPasta() {
    const need = [8, 10, 12][sv().difficulty] || 10;
    S.pasta = { need, p: [{ dir: 0, prog: 0, wrongT: 0, biteT: 0 }, { dir: 0, prog: 0, wrongT: 0, biteT: 0 }], left: 45, blick: null, nextBlick: 4.5 };
    go('pasta'); banner('Guten Appetit!', 1.6);
  }
  function updatePasta(dt, events) {
    const P = S.pasta, chars = [S.him, S.her], keys = ['him', 'her'];
    P.left -= dt;
    // Blickkontakt-Momente
    P.nextBlick -= dt;
    if (!P.blick && P.nextBlick <= 0 && P.left > 3) { P.blick = { t: 0, dur: 1.6, hit: [false, false] }; A.sfx.heart(); }
    for (const e of events) {
      const r = e.role, st = P.p[r], ch = chars[r];
      if (e.act === 'act') {
        if (P.blick && !P.blick.hit[r]) { P.blick.hit[r] = true; C.express(ch, 'shy', 1.5); ch.lookX = r ? -1 : 1; }
        continue;
      }
      if (S.plates[r] <= 0.001 || st.biteT > 0) continue;
      if (e.act === SEQ[st.dir]) {
        st.dir = (st.dir + 1) % 4; st.prog += 1 / P.need; A.sfx.blip(2 + st.dir + r * 4);
        if (st.prog >= 1) {
          st.prog = 0; st.biteT = 0.55; S.stats.forks[r]++; S.plates[r] = Math.max(0, S.plates[r] - 0.1);
          C.setPose(ch, 'sit', BITE[keys[r]]); A.sfx.slurp(); C.express(ch, 'happy', 0.8);
          const [hx, hy] = C.headWorld(ch);
          const n = S.stats.forks[r];
          F.float(hx, hy - 40, n % 3 === 0 ? 'Artischocke! ♥' : ['Mmh!', 'Lecker!', 'Mhmm!'][n % 3], n % 3 === 0 ? '#b7e07a' : '#ffe28a', n % 3 === 0 ? 40 : 34, 0.9);
          if (S.plates[r] <= 0.001) { F.float(hx, hy - 100, 'Teller leer!', '#fff', 38, 1.2); A.sfx.sparkle(); }
        }
      } else if (SEQ.includes(e.act)) {
        st.prog = Math.max(0, st.prog - 0.2); st.wrongT = 0.35; A.sfx.miss();
        const [hx, hy] = C.handWorld(ch, r ? -1 : 1); F.float(hx, hy - 30, 'Rutscht ab!', '#ffc0a0', 26, 0.6);
      }
    }
    for (let r = 0; r < 2; r++) {
      const st = P.p[r], ch = chars[r];
      st.wrongT = Math.max(0, st.wrongT - dt);
      if (st.biteT > 0) { st.biteT -= dt; if (st.biteT <= 0) C.setPose(ch, 'sit', EAT[keys[r]]); }
      else C.setPose(ch, 'sit', Object.assign({}, EAT[keys[r]], { aR2: EAT[keys[r]].aR2 !== undefined ? EAT[keys[r]].aR2 + Math.sin(S.t * 14) * 0.12 * (st.prog > 0 ? 1 : 0) : 0.05, aL2: EAT[keys[r]].aL2 !== undefined ? EAT[keys[r]].aL2 - Math.sin(S.t * 14) * 0.12 * (st.prog > 0 ? 1 : 0) : -0.05 }));
    }
    if (P.blick) {
      P.blick.t += dt;
      if (P.blick.t >= P.blick.dur) {
        const h = P.blick.hit;
        if (h[0] && h[1]) {
          S.stats.blicks++; A.sfx.sparkle();
          C.express(S.him, 'love', 1.4); C.express(S.her, 'love', 1.4);
          F.burst(960, 560, 18, { k: 1, s: 14, c: '#ff5d8f', sp: 200, up: 80, g: -20, life: 1.5, drag: 1.3 });
          F.float(960, 470, 'Blickkontakt ♥', '#ff9ac0', 44, 1.2);
        } else if (h[0] || h[1]) {
          const who = h[0] ? S.him : S.her, other = h[0] ? S.her : S.him;
          C.express(who, 'shy', 1.4); C.express(other, 'smile');
          F.float(who.x, 470, 'Ertappt … 😳', '#ffd0e0', 32, 1.1);
        }
        for (const ch of chars) ch.lookX = 0;
        P.blick = null; P.nextBlick = 4 + Math.random() * 3;
      }
    }
    if (P.left <= 0 || (S.plates[0] <= 0.001 && S.plates[1] <= 0.001)) {
      go('afterPasta');
      C.setPose(S.him, 'sit', EAT.him); C.setPose(S.her, 'sit', EAT.her);
      S.dlg = { lines: AFTER_PASTA(), i: -1, chars: 0, t: 0 };
    }
  }
  const AFTER_PASTA = () => [
    { who: 'Kellner', text: 'Noch ein Tiramisu für die Signori?', expr: 'happy' },
    { who: 'her', text: 'Eigentlich … hätte ich Lust, noch spazieren zu gehen.', expr: 'shy' },
    { who: 'him', text: 'Der Killesberg ist direkt um die Ecke.', expr: 'smile' },
    { who: 'her', text: 'Perfekt.', expr: 'happy' }
  ];

  // ---------------------------------------------------------------------------
  // B) Killesberg – „Gleiche Wellenlänge“
  // ---------------------------------------------------------------------------
  const QUIZ = [
    ['Pizza oder Pasta?', ['Pizza', 'Pasta', 'Beides!']],
    ['Berge oder Meer?', ['Berge', 'Meer', 'Beides!']],
    ['Frühaufsteher oder Nachteule?', ['Frühaufsteher', 'Nachteule', 'Kommt drauf an']],
    ['Hund oder Katze?', ['Hund', 'Katze', 'Beides!']],
    ['Kaffee oder Tee?', ['Kaffee', 'Tee', 'Kakao']],
    ['Urlaub: Abenteuer oder Entspannung?', ['Abenteuer', 'Entspannung', 'Erst das eine, dann das andere']],
    ['Sommer oder Winter?', ['Sommer', 'Winter', 'Herbst!']],
    ['Lieber selbst kochen oder essen gehen?', ['Kochen', 'Essen gehen', 'Zusammen kochen']]
  ];
  const MISS_LINES = ['Gegensätze ziehen sich an!', 'Darüber reden wir noch …', 'Interessant …', 'Kompromiss?', 'Okay, notiert.', 'Wir finden eine Lösung.'];
  function setupPark() {
    const { him, her } = S;
    S.scene = 'park'; S.park = D.buildPark();
    S.walkX = 0;
    for (const ch of [him, her]) { ch.outfit = 'casual'; ch.back = false; }
    Object.assign(him, { x: 870, y: 965, s: 0.95, turn: 0.45, ph: 0 }); Object.assign(her, { x: 1020, y: 965, s: 0.95, turn: 0.45, ph: 1.3 });
    C.express(him, 'smile'); C.express(her, 'smile');
    S.quiz = { i: 0, pick: [-1, -1], reveal: 0, res: [] };
  }
  function updatePark(dt, events) {
    const { him, her } = S;
    S.walkX += 70 * dt;
    S.brush = Math.max(0, (S.brush || 0) - dt);
    for (const ch of [him, her]) { ch.ph += dt * 6.5; walkPose(ch, ch.ph, true); }
    if (S.brush > 0) {
      // Hände streifen sich: Arme strecken sich leicht zueinander
      const k = Math.sin(Math.min(1, (1.6 - S.brush) / 1.6) * Math.PI);
      C.setPose(him, Object.assign({}, him.target, { aR1: 0.14 + 0.5 * k, aR2: 0.1 + 1.2 * k }));
      C.setPose(her, Object.assign({}, her.target, { aL1: -0.14 - 0.5 * k, aL2: -0.1 - 1.2 * k }));
      if (Math.random() < dt * 8) F.emit({ x: (him.x + her.x) / 2 + (Math.random() - 0.5) * 30, y: him.y - 140, vy: -40, k: 3, s: 7, c: '#ffd0e0', life: 0.8, add: true });
    }
    if (Math.random() < dt * 6) F.emit({ x: Math.random() * 1920, y: 700 + Math.random() * 300, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 20, k: 0, s: 3, s1: 1, c: '#d8ff8a', life: 3, drag: 0.2, add: true, a: 0.9 });
    if (S.phase !== 'quiz') return;
    const Q = S.quiz;
    if (Q.reveal > 0) {
      Q.reveal -= dt;
      if (Q.reveal <= 0) {
        Q.i++; Q.pick = [-1, -1];
        if (Q.i >= QUIZ.length) { go('afterQuiz'); S.dlg = { lines: AFTER_QUIZ(), i: -1, chars: 0, t: 0 }; }
      }
      return;
    }
    const MAP = { left: 0, up: 1, right: 2 };
    for (const e of events) {
      if (MAP[e.act] === undefined || Q.pick[e.role] >= 0) continue;
      Q.pick[e.role] = MAP[e.act]; A.sfx.click();
    }
    if (Q.pick[0] >= 0 && Q.pick[1] >= 0) {
      Q.reveal = 2.6;
      const same = Q.pick[0] === Q.pick[1];
      Q.res.push(same);
      if (same) {
        S.stats.matches++; A.sfx.heart();
        S.brush = 1.6;
        if (!S.brushed) { S.brushed = true; F.float(945, 600, 'Ihre Hände streifen sich …', '#ffd0e0', 30, 2); }
        C.express(him, 'happy', 1.6); C.express(her, 'happy', 1.6);
        F.burst(945, 640, 16, { k: 1, s: 13, c: '#ff5d8f', sp: 180, up: 80, g: -20, life: 1.4, drag: 1.2 });
        Q.line = 'Gleiche Wellenlänge! ♥';
      } else {
        A.sfx.laugh(1); C.express(him, 'grin', 1.4); C.express(her, 'laugh', 1.4);
        Q.line = MISS_LINES[(Q.i * 7 + Q.pick[0]) % MISS_LINES.length];
      }
    }
  }
  const AFTER_QUIZ = () => [
    S.stats.matches >= 5 ? { who: 'her', text: 'Wir haben ganz schön viel gemeinsam, oder?', expr: 'happy' } : { who: 'her', text: 'Wir sind ja ganz schön verschieden … das mag ich.', expr: 'smile' },
    { who: 'him', text: 'Ich will irgendwie noch nicht, dass der Abend endet.', expr: 'shy' },
    { who: 'her', text: 'Dann lass ihn doch nicht enden.', expr: 'smile' },
    { who: 'him', text: 'Opa hat mir sein Auto geliehen. Wir könnten uns reinsetzen und einfach … reden?', expr: 'nervous' },
    { who: 'her', text: 'Go with the flow.', expr: 'laugh' }
  ];

  // ---------------------------------------------------------------------------
  // C) Opas W212 – Gesprächsfluss bis zum Sonnenaufgang
  // ---------------------------------------------------------------------------
  const TOPICS = ['Lieblingsmusik', 'Der Ball', 'Kindheit', 'Familie', 'Freunde', 'Glaube', 'Reisen', 'Träume', 'Lieblingsfilme', 'Peinlichste Momente', 'Das Wasserglas 😅', 'Hochzeit?!',
    'Go with the flow', 'Sternbilder', 'Pasta mit Artischocken', 'Opas Mercedes', 'Zukunft', 'Hunde oder Katzen', 'Lebensmotto', 'Was uns wichtig ist', 'Lieblingsorte', 'Noch fünf Minuten …', 'Sonnenaufgang?', 'Alles.'];
  const NEED = TOPICS.length;
  const CW = 1150, CBY = 1050;
  function setupCar() {
    const { him, her } = S;
    S.scene = 'car'; S.pan = H.buildPanorama();
    Object.assign(him, { x: 960 + 0.15 * CW, y: CBY - 0.355 * CW, s: 0.9, turn: -0.3 }); C.setPose(him, 'sit'); C.snap(him);
    Object.assign(her, { x: 960 - 0.15 * CW, y: CBY - 0.355 * CW, s: 0.9, turn: 0.3 }); C.setPose(her, 'sit'); C.snap(her);
    S.talk = { from: 1, t0: now() + 1.2, D: 1.7, k: 0, silence: 0, wedding: false, early: 0 };
    S.dawn = 0;
  }
  const WIN = () => [0.2, 0.16, 0.12][sv().difficulty] || 0.16;
  function updateTalk(dt, events) {
    const T = S.talk, n = now();
    S.dawn = Z.damp(S.dawn, S.stats.hits / NEED, 1.5, dt);
    const arr = T.t0 + T.D, to = 1 - T.from;
    if (T.silence > 0) {
      T.silence -= dt;
      if (T.silence <= 0) { T.t0 = n + 0.3; }
      return;
    }
    for (const e of events) {
      if (e.act !== 'act') continue;
      if (e.role !== to) continue;
      const d = e.t - arr;
      if (Math.abs(d) <= WIN()) {
        const perfect = Math.abs(d) < WIN() * 0.45;
        S.stats.hits++;
        const ch = to === 0 ? S.him : S.her;
        ch.talk = 0.9; C.express(ch, perfect && Math.random() < 0.5 ? 'laugh' : 'smile', 1.2);
        const [hx, hy] = C.headWorld(ch);
        F.float(hx, hy - 70, perfect ? 'Perfekt!' : 'Gut', perfect ? '#ffe28a' : '#cfe8ff', 32, 0.6);
        F.burst(hx, hy - 10, 4, { k: 1, s: 9, c: to ? COL.her : COL.him, sp: 90, up: 50, life: 0.9 });
        A.sfx.blip(8 + (S.stats.hits % 6));
        if (S.stats.hits === 6) F.float(960, 330, '(Ihre Hände liegen nebeneinander. Ganz leicht streicheln sich die Finger.)', '#ffd0e0', 30, 3.2);
        if (S.stats.hits === 12 && !T.wedding) { T.wedding = true; go('wedding'); S.dlg = { lines: WEDDING(), i: -1, chars: 0, t: 0 }; T.from = to; return; }
        if (S.stats.hits >= NEED) { go('sunrise'); S.dlg = { lines: SUNRISE(), i: -1, chars: 0, t: 0 }; A.sfx.sparkle(); return; }
        T.from = to; T.t0 = arr; T.D = Math.max(0.95, T.D * 0.975);
        return;
      } else if (d < -WIN() && T.early <= 0) { T.early = 0.5; const ch = to === 0 ? S.him : S.her; const [hx, hy] = C.headWorld(ch); F.float(hx, hy - 70, 'Zu früh – lass ausreden!', '#ffd0e0', 26, 0.8); }
    }
    T.early = Math.max(0, T.early - dt);
    if (n > arr + WIN()) {
      S.stats.misses++; T.silence = 1.3; A.sfx.miss();
      F.float(960, 330, '… (verlegenes Schweigen) …', '#d9c8e8', 36, 1.2);
      C.express(S.him, 'shy', 1.2); C.express(S.her, 'shy', 1.2);
    }
  }
  const WEDDING = () => [
    { who: 'her', text: '… und auf unserer Hochzeit spielt dann natürlich deine Band!', expr: 'happy' },
    { who: 'him', text: 'Unsere … Hochzeit? Das ist unser erstes Date!', expr: 'surprised' },
    { who: 'her', text: 'Oh. Okay. Da muss ich zurückrudern.', expr: 'shy' },
    { who: 'him', text: 'Nee, lass mal. Go with the flow.', expr: 'grin' },
    { who: 'her', text: 'Never let them know your next move.', expr: 'laugh', fx: () => { A.sfx.laugh(2); F.burst(960, 520, 24, { k: 1, s: 14, c: '#ff5d8f', sp: 220, up: 90, g: -20, life: 1.6, drag: 1.2 }); } }
  ];
  const SUNRISE = () => [
    { who: 'her', text: 'Ist das … die Sonne?', expr: 'surprised' },
    { who: 'him', text: 'Wir haben echt die ganze Nacht geredet.', expr: 'laugh' },
    { who: 'her', text: 'Über alles.', expr: 'love' },
    { who: 'him', text: 'Es war einfach schön.', expr: 'love' }
  ];
  function clock() {
    const mins = 23 * 60 + 30 + Math.round(S.dawn * (6.5 * 60));
    const h = Math.floor(mins / 60) % 24, m = mins % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  // ---------------------------------------------------------------------------
  Ch.update = function (dt, events) {
    if (!S) return;
    S.t += dt; S.pt += dt;
    S.bannerT = Math.max(0, S.bannerT - dt);
    const confirm = events.some(e => e.act === 'act') || Z.input.code('Enter') || Z.input.code('Space');
    for (const ch of [S.him, S.her, S.waiter]) C.update(ch, dt);
    F.update(dt); F.updateFloats(dt);
    S.fade = Math.max(0, S.fade - dt * 1.6);
    switch (S.phase) {
      case 'title': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('narr'); break;
      case 'narr': {
        if (!S.narr) S.narr = { i: 0, t: 0 };
        S.narr.t += dt;
        if (S.narr.t > 4 || (S.narr.t > 0.6 && confirm)) { S.narr.i++; S.narr.t = 0; if (S.narr.i >= NARR().length) { go('waiterIn'); S.wDone = false; } }
        break;
      }
      case 'waiterIn': S.letter = Math.min(1, S.letter); updateWaiterIn(dt, confirm); break;
      case 'readyPasta': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, startPasta); break;
      case 'pasta': updatePasta(dt, events); break;
      case 'afterPasta': S.letter = Math.min(1, S.letter + dt * 1.5); if (S.dlg) dialog(dt, confirm, () => go('toPark')); break;
      case 'toPark':
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupPark(); S.fade = 1; S.fadeTo = 0; A.play(M.summit(), now() + 0.2, { loop: true }); go('narrPark'); }
        break;
      case 'narrPark': updatePark(dt, events); if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('readyQuiz'); break;
      case 'readyQuiz': S.letter = Math.max(0, S.letter - dt * 2); updatePark(dt, events); readyCheck(events, dt, () => { go('quiz'); banner('Gleiche Wellenlänge?', 1.4); }); break;
      case 'quiz': updatePark(dt, events); break;
      case 'afterQuiz': S.letter = Math.min(1, S.letter + dt * 1.5); updatePark(dt, []); if (S.dlg) dialog(dt, confirm, () => go('toCar')); break;
      case 'toCar':
        updatePark(dt, []);
        S.fadeTo = Math.min(1, S.pt * 1.3);
        if (S.pt > 1.1) { setupCar(); S.fade = 1; S.fadeTo = 0; A.play(M.waltz(1, true), now() + 0.2, { loop: true }); go('narrCar'); }
        break;
      case 'narrCar': if (S.pt > 3.6 || (S.pt > 0.8 && confirm)) go('readyTalk'); break;
      case 'readyTalk': S.letter = Math.max(0, S.letter - dt * 2); readyCheck(events, dt, () => { go('talk'); S.talk.t0 = now() + 0.8; banner('Redet bis zum Morgen!', 2); }); break;
      case 'talk': updateTalk(dt, events); break;
      case 'wedding':
        S.letter = Math.min(1, S.letter + dt * 1.5);
        if (S.dlg) dialog(dt, confirm, () => { go('talk'); S.letter = 0; S.talk.t0 = now() + 0.8; F.float(960, 300, 'Erstes Date. Schon übers Heiraten geredet. 😅', '#ffe9c6', 40, 2.6); });
        break;
      case 'sunrise':
        S.dawn = Z.damp(S.dawn, 1.08, 0.8, dt);
        S.letter = Math.min(1, S.letter + dt * 1.5);
        if (S.dlg) dialog(dt, confirm, () => { go('end'); C.express(S.him, 'love', 99); C.express(S.her, 'love', 99); A.sfx.heart(); });
        break;
      case 'end':
        S.dawn = Z.damp(S.dawn, 1.15, 0.6, dt);
        if (Math.random() < dt * 3) F.emit({ x: 860 + Math.random() * 200, y: 560, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 30, k: 1, s: 8 + Math.random() * 8, c: '#ff7aa8', life: 3, drag: 0.2, a: 0.85 });
        if ((S.pt > 8 || (S.pt > 3.5 && confirm)) && !S.done) { S.done = true; A.stop(); }
        break;
    }
    if (S.done) S.doneT += dt;
  };

  // ---------------------------------------------------------------------------
  // Zeichnen
  // ---------------------------------------------------------------------------
  Ch.draw = function (c) {
    if (!S) return;
    if (S.scene === 'trattoria') drawTrattoria(c);
    else if (S.scene === 'park') drawPark(c);
    else drawCar(c);
    F.draw(c, 0, false);
    c.globalCompositeOperation = 'lighter'; F.draw(c, 0, true); c.globalCompositeOperation = 'source-over';
  };
  function drawTrattoria(c) {
    if (S.bg) c.drawImage(S.bg, 0, 0);
    D.stringLights(c, S.t);
    F.drawMotes(c, S.t, 0.5, '#ffd9a0');
    D.chair(c, S.him.x - 120, 1000); D.chair(c, S.her.x + 120, 1000, true);
    C.draw(c, S.him, { time: S.t, noShadow: true });
    C.draw(c, S.her, { time: S.t, noShadow: true });
    D.drawTable(c, S.t, S.plates);
    // Gabeln
    if (S.plates[0] > 0 || S.pasta) [[S.him, 1, 0], [S.her, -1, 1]].forEach(([ch, side, r]) => {
      const [hx, hy] = C.handWorld(ch, side), st = S.pasta ? S.pasta.p[r] : { prog: 0, wrongT: 0, biteT: 0 };
      const jig = st.wrongT > 0 ? Math.sin(S.t * 60) * 4 : 0;
      c.save(); c.translate(hx + jig, hy);
      const up = st.biteT > 0;
      c.rotate(up ? (side > 0 ? 2.4 : -2.4) : (side > 0 ? -0.35 : 0.35) + Math.sin(S.t * 14) * 0.08 * (st.prog > 0 ? 1 : 0));
      c.strokeStyle = '#d9dee6'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34); c.stroke();
      c.lineWidth = 2; for (const dx of [-4, 0, 4]) { c.beginPath(); c.moveTo(dx, 34); c.lineTo(dx, 46); c.stroke(); }
      const pr = up ? 1 : st.prog;
      if (pr > 0.02) { c.fillStyle = '#f2cf7a'; c.beginPath(); c.ellipse(0, 42, 5 + pr * 14, 4 + pr * 9, 0, 0, 6.283); c.fill(); c.strokeStyle = '#e0b354'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 42, 3 + pr * 9, 2 + pr * 5, 0.3, 0, 6.283); c.stroke(); }
      c.restore();
    });
    if (S.waiter.x < 2100) C.draw(c, S.waiter, { time: S.t });
    // Blickkontakt-Herz
    if (S.pasta && S.pasta.blick) {
      const b = S.pasta.blick, k = b.t / b.dur, sc = 1 + Math.sin(S.t * 10) * 0.08;
      c.save(); c.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1;
      c.strokeStyle = 'rgba(255,140,190,0.7)'; c.lineWidth = 3; c.setLineDash([8, 10]);
      const [ax, ay] = C.headWorld(S.him), [bx, by] = C.headWorld(S.her);
      c.beginPath(); c.moveTo(ax + 40, ay + 20); c.quadraticCurveTo(960, ay - 120, bx - 40, by + 20); c.stroke(); c.setLineDash([]);
      c.shadowColor = '#ff5d8f'; c.shadowBlur = 30; c.fillStyle = '#ff5d8f'; C.heart(c, 960, ay - 50, 42 * sc); c.fill(); c.shadowBlur = 0;
      c.font = '800 24px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
      c.fillText((b.hit[0] ? '✓' : Z.keyLabels(0).act) + '  +  ' + (b.hit[1] ? '✓' : Z.keyLabels(1).act), 960, ay - 115);
      c.restore();
    }
  }
  function drawPark(c) {
    H.drawSky(c, 1.4, 1500, 1500, S.t);
    const ng = c.createLinearGradient(0, 0, 0, 1080); ng.addColorStop(0, 'rgba(8,10,40,0.6)'); ng.addColorStop(1, 'rgba(10,10,40,0.25)');
    c.fillStyle = ng; c.fillRect(0, 0, 1920, 1080);
    D.moon(c, 1560, 170, 38);
    if (S.pan || (S.pan = H.buildPanorama())) { c.save(); c.globalAlpha = 0.85; const pw = S.pan.w, x0 = -((S.walkX * 0.05) % pw); for (let x = x0 - pw; x < 1920; x += pw) c.drawImage(S.pan.night, x, 260); c.restore(); }
    // Killesbergturm (mittlere Ebene)
    const tx = 1250 - S.walkX * 0.35;
    if (tx > -300 && tx < 2300) D.killesbergTurm(c, tx, 820, 560, S.t, true);
    if (S.park) { const pw = S.park.w, x0 = -((S.walkX * 0.5) % pw); for (let x = x0 - pw; x < 1920; x += pw) c.drawImage(S.park.cv, x, 380); }
    // Weg
    const gg = c.createLinearGradient(0, 880, 0, 1080); gg.addColorStop(0, '#1c2a34'); gg.addColorStop(1, '#0c1218');
    c.fillStyle = gg; c.fillRect(0, 880, 1920, 200);
    c.fillStyle = '#4a4038'; c.fillRect(0, 945, 1920, 60);
    c.fillStyle = 'rgba(255,210,150,0.08)'; c.fillRect(0, 945, 1920, 6);
    // Laternen
    for (let k = -1; k < 5; k++) { const lx = ((k * 620 - S.walkX) % 3100 + 3100) % 3100 - 300; D.lamp(c, lx, 950, 1, S.t); }
    for (const ch of [S.him, S.her]) C.draw(c, ch, { time: S.t });
  }
  function drawCar(c) {
    const k = Z.clamp(S.dawn, 0, 1.15);
    const p = Z.lerp(1.45, 0.62, Math.min(1, k));
    const sunY = Z.lerp(1400, 640, Z.clamp((k - 0.45) / 0.65, 0, 1));
    H.drawSky(c, p, 1480, sunY, S.t);
    const night = Z.clamp(1 - k * 1.25, 0, 1);
    if (night > 0) { c.fillStyle = 'rgba(8,10,40,' + 0.5 * night + ')'; c.fillRect(0, 0, 1920, 1080); D.moon(c, 380, 160 + (1 - night) * 120, 34); }
    if (S.pan) {
      c.save(); c.translate(0, 330); c.scale(0.83, 0.83);
      c.drawImage(S.pan.day, -1500, 0);
      if (night > 0) { c.globalAlpha = night; c.drawImage(S.pan.night, -1500, 0); }
      c.restore();
      c.fillStyle = Z.rgba('#1a1438', 0.35 * night); c.fillRect(0, 300, 1920, 600);
    }
    // Parkplatz
    const gg = c.createLinearGradient(0, 860, 0, 1080); gg.addColorStop(0, Z.mix('#2a2c34', '#5a5a5e', 1 - night)); gg.addColorStop(1, Z.mix('#101116', '#34343a', 1 - night));
    c.fillStyle = gg; c.fillRect(0, 860, 1920, 220);
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 6;
    for (const x of [260, 1660]) { c.beginPath(); c.moveTo(x, 900); c.lineTo(x + (x < 960 ? -120 : 120), 1080); c.stroke(); }
    c.fillStyle = Z.mix('#3a3a40', '#8a8a8a', 1 - night); for (let x = 0; x < 1920; x += 160) c.fillRect(x, 846, 10, 30); c.fillRect(0, 846, 1920, 8);
    // warmes Morgenlicht
    if (k > 0.5) { c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(1480, sunY, 40, 1480, sunY, 1200); lg.addColorStop(0, 'rgba(255,170,90,' + 0.35 * Z.clamp((k - 0.5) * 2, 0, 1) + ')'); lg.addColorStop(1, 'rgba(255,140,80,0)'); c.fillStyle = lg; c.fillRect(0, 0, 1920, 1080); c.restore(); }
    D.drawW212(c, 960, CBY, CW, S.t, cc => { C.draw(cc, S.her, { time: S.t, noShadow: true }); C.draw(cc, S.him, { time: S.t, noShadow: true }); },
      { night, sky: night > 0.5 ? 'rgba(120,140,220,0.16)' : 'rgba(255,190,140,0.18)', glint: 'rgba(255,190,130,' + (0.05 + 0.15 * (1 - night)) + ')' });
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  Ch.drawUI = function (c) {
    if (!S) return;
    const s = sv(), kh = Z.keyLabels(0), ks = Z.keyLabels(1);
    const names = [s.him.name, s.her.name], cols = [COL.him, COL.her], keys = [kh.act, ks.act];
    if (S.phase === 'pasta') drawPastaUI(c, kh, ks);
    if (S.phase === 'quiz' || (S.phase === 'afterQuiz' && S.pt < 0.3)) drawQuizUI(c, kh, ks);
    if (S.scene === 'car' && ['readyTalk', 'talk', 'wedding', 'sunrise', 'end', 'narrCar'].includes(S.phase)) drawTalkUI(c);
    if (S.dlg && S.dlg.i >= 0) {
      const l = S.dlg.lines[S.dlg.i], who = charOf(l.who);
      const [hx, hy] = C.headWorld(who);
      F.bubble(c, hx, hy - 10, l.text, { name: nm(l.who), color: COL[l.who] || '#888', chars: Math.floor(S.dlg.chars), done: S.dlg.chars >= l.text.length, time: S.t, k: S.dlg.t * 5 });
    }
    F.drawFloats(c);
    if (S.bannerT > 0 && S.banner) Z.ch1.banner(c, S.banner, S.bannerT / S.bannerMax, S.phase === 'quiz' ? 440 : 200);
    if (S.phase === 'narr' && S.narr) F.caption(c, NARR()[S.narr.i] || '', Math.min(1, S.narr.t * 2.5) * Math.min(1, (4 - S.narr.t) * 3), 'Weiter mit Leertaste / Enter');
    if (S.phase === 'narrPark') F.caption(c, 'Danach: ein Spaziergang über den Killesberg. Mitten in der Nacht.', Math.min(1, S.pt * 2) * Math.min(1, (3.6 - S.pt) * 3));
    if (S.phase === 'narrCar') F.caption(c, 'Opas silberner W212. Zwei Sitze. Und ganz viel zu erzählen.', Math.min(1, S.pt * 2) * Math.min(1, (3.6 - S.pt) * 3));
    if (S.phase === 'readyPasta') F.readyPanel(c, 'Pasta mit Artischocken', [
      [s.him.name, COL.him, 'Nudeln aufdrehen: Pfeile im Kreis drücken – ' + kh.up + ' ' + kh.right + ' ' + kh.down + ' ' + kh.left + ' – bis die Gabel voll ist. Falsche Richtung = rutscht ab!', kh.up + kh.right + kh.down + kh.left],
      [s.her.name, COL.her, 'Genauso: ' + ks.up + ' ' + ks.right + ' ' + ks.down + ' ' + ks.left + '. Erscheint ein Herz, drückt beide ' + kh.act + ' / ' + ks.act + ' für einen Blickkontakt ♥', ks.up + ks.right + ks.down + ks.left]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyQuiz') F.readyPanel(c, 'Gleiche Wellenlänge?', [
      [s.him.name, COL.him, 'Bei jeder Frage heimlich antworten: ' + kh.left + ' / ' + kh.up + ' / ' + kh.right + '. Nicht spicken!', kh.left + ' ' + kh.up + ' ' + kh.right],
      [s.her.name, COL.her, 'Antwort mit ' + ks.left + ' / ' + ks.up + ' / ' + ks.right + '. Gleiche Antwort = gleiche Wellenlänge ♥', ks.left + ' ' + ks.up + ' ' + ks.right]
    ], S.ready, names, cols, keys);
    if (S.phase === 'readyTalk') F.readyPanel(c, 'Bis zum Morgen', [
      [s.her.name, COL.her, 'Das Gespräch wandert hin und her. Kommt es bei dir an, drück ' + ks.act + ' genau dann – und antworte!', ks.act],
      [s.him.name, COL.him, 'Genauso mit ' + kh.act + '. Verpasst ihr den Moment: verlegenes Schweigen. Redet euch bis zum Sonnenaufgang!', kh.act]
    ], S.ready, [s.her.name, s.him.name], [COL.her, COL.him], [ks.act, kh.act]);
    F.fade(c, Math.max(S.fade, S.fadeTo || 0));
    const cine = ['title', 'narr', 'waiterIn', 'afterPasta', 'afterQuiz', 'wedding', 'sunrise', 'end', 'narrPark', 'narrCar'].includes(S.phase);
    F.letterbox(c, cine ? S.letter : 0);
    if (S.phase === 'end') F.caption(c, 'Über alles. Die ganze Nacht. Es war einfach schön.', Math.min(1, (S.pt - 0.5) * 1.5), S.pt > 3.5 ? 'Weiter mit Leertaste / Enter' : '');
    if (S.phase === 'title') F.titleCard(c, 3, 'Das erste Date', 'Pasta, Killesberg & Opas Mercedes', Z.clamp(S.pt / 3.6, 0, 1));
  };
  function panel(c, x, y, w, h) { c.fillStyle = 'rgba(20,6,14,0.68)'; F.roundRect(c, x, y, w, h, 24); c.fill(); }
  function drawPastaUI(c, kh, ks) {
    const P = S.pasta;
    // Zeit
    panel(c, 760, 26, 400, 70);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText('ZEIT ZUM ESSEN', 960, 48);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 790, 66, 340, 12, 6); c.fill();
    c.fillStyle = '#ffd27a'; F.roundRect(c, 790, 66, Math.max(12, 340 * Math.max(0, P.left) / 45), 12, 6); c.fill();
    c.restore();
    [[0, 230, COL.him, kh, sv().him.name], [1, 1690, COL.her, ks, sv().her.name]].forEach(([r, x, col, kl, name]) => {
      const st = P.p[r], y = 300;
      panel(c, x - 170, y - 190, 340, 380);
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '800 22px "Segoe UI", sans-serif'; c.fillStyle = col; c.fillText(name.toUpperCase(), x, y - 160);
      // Ring
      c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 14; c.beginPath(); c.arc(x, y, 100, 0, 6.283); c.stroke();
      c.strokeStyle = col; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, 100, -Math.PI / 2, -Math.PI / 2 + st.prog * 6.283); c.stroke();
      // Pfeile im Kreis
      SEQ.forEach((a, i) => {
        const ang = -Math.PI / 2 + i * Math.PI / 2, ax = x + Math.cos(ang) * 58, ay = y + Math.sin(ang) * 58, on = i === st.dir;
        Z.rhythm.arrow(c, ax, ay, on ? 50 : 38, a, on ? col : 'rgba(255,255,255,0.12)', on ? '#fff' : 'rgba(255,255,255,0.4)', on ? col : null);
        c.font = '700 16px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillText(kl[a], x + Math.cos(ang) * 128, y + Math.sin(ang) * 128);
      });
      c.fillStyle = '#f2cf7a'; c.beginPath(); c.arc(x, y, 8 + st.prog * 16, 0, 6.283); c.fill();
      c.font = '800 24px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(S.stats.forks[r] + (S.stats.forks[r] === 1 ? ' Gabel' : ' Gabeln'), x, y + 160);
      c.restore();
    });
    panel(c, 760, 110, 400, 56);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 22px "Segoe UI", sans-serif'; c.fillStyle = '#ff9ac0'; c.fillText('♥ Blickkontakte: ' + S.stats.blicks, 960, 138); c.restore();
  }
  function drawQuizUI(c, kh, ks) {
    const Q = S.quiz; if (!Q || Q.i >= QUIZ.length) return;
    const [q, opts] = QUIZ[Q.i];
    const x = 330, y = 40, w = 1260, h = 330;
    c.save();
    c.fillStyle = 'rgba(22,10,30,0.82)'; F.roundRect(c, x, y, w, h, 30); c.fill();
    c.strokeStyle = 'rgba(232,184,106,0.5)'; c.lineWidth = 2; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 18px "Segoe UI", sans-serif'; c.fillStyle = '#e8b86a'; c.fillText('FRAGE ' + (Q.i + 1) + ' VON ' + QUIZ.length + '   ·   ♥ ' + S.stats.matches, 960, y + 32);
    c.font = 'italic 700 46px Georgia, serif'; c.fillStyle = '#fff3e4'; c.fillText(q, 960, y + 88);
    const keysH = [kh.left, kh.up, kh.right], keysS = [ks.left, ks.up, ks.right];
    const rev = Q.reveal > 0;
    opts.forEach((o, i) => {
      const ox = x + 40 + i * ((w - 80) / 3), ow = (w - 80) / 3 - 20, oy = y + 140;
      const picked0 = rev && Q.pick[0] === i, picked1 = rev && Q.pick[1] === i;
      c.fillStyle = picked0 && picked1 ? 'rgba(255,93,143,0.35)' : (picked0 || picked1) ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)';
      F.roundRect(c, ox, oy, ow, 100, 20); c.fill();
      if (picked0 && picked1) { c.strokeStyle = '#ff5d8f'; c.lineWidth = 3; c.stroke(); }
      c.font = '700 28px "Segoe UI", sans-serif'; c.fillStyle = '#fff';
      const lines = F.wrap(c, o, ow - 30); lines.forEach((l, j) => c.fillText(l, ox + ow / 2, oy + 42 + (j - (lines.length - 1) / 2) * 30));
      c.font = '700 16px "Segoe UI", sans-serif'; c.fillStyle = COL.him; c.textAlign = 'left'; c.fillText(keysH[i], ox + 14, oy + 86);
      c.fillStyle = COL.her; c.textAlign = 'right'; c.fillText(keysS[i], ox + ow - 14, oy + 86); c.textAlign = 'center';
      if (picked0) { c.fillStyle = COL.him; c.beginPath(); c.arc(ox + 26, oy + 20, 12, 0, 6.283); c.fill(); }
      if (picked1) { c.fillStyle = COL.her; c.beginPath(); c.arc(ox + ow - 26, oy + 20, 12, 0, 6.283); c.fill(); }
    });
    c.font = '700 22px "Segoe UI", sans-serif';
    if (rev) { c.fillStyle = Q.res[Q.res.length - 1] ? '#ff9ac0' : '#ffe9c6'; c.font = 'italic 700 34px Georgia, serif'; c.fillText(Q.line || '', 960, y + 290); }
    else {
      c.fillStyle = Q.pick[0] >= 0 ? COL.him : 'rgba(255,255,255,0.5)'; c.fillText(sv().him.name + (Q.pick[0] >= 0 ? ' ✓ hat gewählt' : ' wählt …'), 760, y + 290);
      c.fillStyle = Q.pick[1] >= 0 ? COL.her : 'rgba(255,255,255,0.5)'; c.fillText(sv().her.name + (Q.pick[1] >= 0 ? ' ✓ hat gewählt' : ' wählt …'), 1160, y + 290);
    }
    c.restore();
  }
  function drawTalkUI(c) {
    // Uhr
    c.save();
    panel(c, 1660, 30, 220, 80);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 44px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.fillText(clock(), 1770, 72);
    panel(c, 40, 30, 380, 80);
    c.font = '800 18px "Segoe UI", sans-serif'; c.fillStyle = '#ffe9c6'; c.textAlign = 'left'; c.fillText('BIS ZUM SONNENAUFGANG', 64, 56);
    c.fillStyle = 'rgba(255,255,255,0.15)'; F.roundRect(c, 64, 74, 330, 12, 6); c.fill();
    c.fillStyle = '#ffb05d'; F.roundRect(c, 64, 74, Math.max(12, 330 * Math.min(1, S.stats.hits / NEED)), 12, 6); c.fill();
    c.restore();
    if (S.phase !== 'talk' && S.phase !== 'readyTalk') return;
    const T = S.talk; if (!T) return;
    const xL = 520, xR = 1400, y = 300;
    c.save();
    panel(c, xL - 120, y - 70, xR - xL + 240, 140);
    c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(xL, y); c.lineTo(xR, y); c.stroke();
    const ends = [[xL, COL.her, sv().her.name, 1], [xR, COL.him, sv().him.name, 0]];
    for (const [x, col, name, role] of ends) {
      const target = 1 - T.from === role && T.silence <= 0;
      const pulse = target ? 1 + Math.sin(S.t * 8) * 0.1 : 1;
      c.strokeStyle = col; c.lineWidth = target ? 6 : 3; c.beginPath(); c.arc(x, y, 38 * pulse, 0, 6.283); c.stroke();
      c.font = '800 20px "Segoe UI", sans-serif'; c.fillStyle = col; c.textAlign = 'center'; c.fillText(name, x, y + 60);
      c.font = '700 16px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillText(Z.keyLabels(role).act, x, y + 2);
    }
    if (S.phase === 'talk' && T.silence <= 0) {
      const k = Z.clamp((now() - T.t0) / T.D, 0, 1.15);
      const xs = T.from === 1 ? xL : xR, xe = T.from === 1 ? xR : xL;
      const bx = Z.lerp(xs, xe, k), by = y - Math.sin(Math.min(1, k) * Math.PI) * 30;
      c.shadowColor = '#ffe28a'; c.shadowBlur = 24;
      c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(bx, by, 16, 0, 6.283); c.fill(); c.shadowBlur = 0;
      const topic = TOPICS[Math.min(TOPICS.length - 1, S.stats.hits)];
      c.font = 'italic 700 30px Georgia, serif'; c.fillStyle = '#fff3e4'; c.textAlign = 'center'; c.fillText(topic, bx, by - 34);
    }
    c.restore();
  }

  // ---------------------------------------------------------------------------
  Ch.bloom = () => !S ? 0.5 : S.scene === 'car' ? Z.lerp(0.4, 0.18, Z.clamp(S.dawn, 0, 1)) : S.scene === 'park' ? 0.35 : 0.45;
  Ch.isDone = () => !!(S && S.done && S.doneT > 1.6);
  Ch.state = () => S;
  Ch.results = function () {
    const st = S.stats, need = S.pasta ? S.pasta.need : 10;
    const forks = st.forks[0] + st.forks[1];
    const talkAcc = st.hits / Math.max(1, st.hits + st.misses);
    const score = (Math.min(1, forks / 16) + Math.min(1, st.blicks / 4) + talkAcc) / 3;
    return {
      stars: score > 0.8 ? 3 : score > 0.55 ? 2 : 1,
      kicker: 'Kapitel 3 · Das erste Date',
      caption: 'Pasta mit Artischocken, der Killesberg bei Nacht und Opas silberner W212 bis zum Sonnenaufgang. Es war einfach schön.',
      stats: [['Gabeln Pasta', st.forks[0] + ' + ' + st.forks[1]], ['Blickkontakte', String(st.blicks)], ['Gleiche Wellenlänge', st.matches + ' / ' + QUIZ.length], ['Gesprächsfluss', Math.round(talkAcc * 100) + ' %']]
    };
  };
  Ch.pause = function () { if (!S || S.paused) return; S.paused = true; S.pauseAt = now(); A.suspend(); };
  Ch.resume = function () {
    if (!S || !S.paused) return; S.paused = false; const d = now() - S.pauseAt;
    if (S.talk) S.talk.t0 += d;
    A.shift(d); A.resume();
  };
  Ch.stop = function () { A.stop(); S = null; };
})(typeof window !== 'undefined' ? window : globalThis);
