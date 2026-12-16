/* WIR ZWEI – App: Schleife, Rendering, Bildschirme (Titel, Wer seid ihr?, Kapitel, Optionen, Erinnerung) */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).main = 7;
  const C = Z.chars, F = Z.fx, A = Z.audio;
  const $ = id => document.getElementById(id);
  const App = Z.app = { screen: 'boot', last: 0, chap: null, chapN: 0 };

  Z.CHAPTERS = [
    { n: 1, title: 'Der Ball', sub: '„Kann ich dir den Walzer beibringen?“', icon: '💃', ready: true },
    { n: 2, title: 'Die Uhlandshöhe', sub: 'Kaffee, Kuchen, ein Glas Wasser – und die Frage', icon: '⛰️', ready: true },
    { n: 3, title: 'Das erste Date', sub: 'Pasta mit Artischocken, Killesberg & Opas W212 bis zum Morgen', icon: '🍝', ready: true },
    { n: 4, title: 'Solitude im Regen', sub: 'Händchen halten, Abenteuer im Schlamm & Café', icon: '☔', ready: true },
    { n: 5, title: 'Taco-Abend', sub: 'Mehl auf dem WG-Boden & Arm in Arm am Aussichtspunkt', icon: '🌮', ready: true },
    { n: 6, title: 'Burg Teck', sub: 'Über die Mauer, durch den Regen – und der erste Kuss', icon: '🏰', ready: true },
    { n: 7, title: 'Der Luganer See', sub: 'Tretboot, Freunde & Rutschen im Aquapark Mailand', icon: '🏞️', ready: true },
    { n: 8, title: 'Die Insel', sub: 'Kroatien – Grillen, Meer & ganz viel Nähe', icon: '🏝️', ready: true },
    { n: 9, title: 'Teenscamp', sub: 'Highschool-Theater: Zicke, Sportler & der Prom', icon: '🎭', ready: true },
    { n: 10, title: 'Kappelberg', sub: 'Die Frage aller Fragen', icon: '💍', ready: true },
    { n: 11, title: 'Für immer', sub: 'Die Hochzeit – wird geschrieben, wenn es so weit ist', icon: '💒' }
  ];

  App.boot = function () {
    Z.input.rebuild();
    const cv = App.cv = $('game');
    App.ctx = cv.getContext('2d', { alpha: false });
    App.resize();
    g.addEventListener('resize', App.resize);
    document.addEventListener('visibilitychange', () => { if (document.hidden && App.screen === 'play') App.pause(); });
    App.menu = Z.ch1.makeScene();
    initMenuScene();
    wireUI();
    $('loading').classList.add('hidden');
    App.show(Z.save.get().setupDone ? 'title' : 'setup');
    const unlock = () => { A.init(); App.music(); g.removeEventListener('pointerdown', unlock); g.removeEventListener('keydown', unlock); };
    g.addEventListener('pointerdown', unlock); g.addEventListener('keydown', unlock);
    document.addEventListener('pointerenter', e => { if (e.target && e.target.matches && e.target.matches('button:not(:disabled)')) A.sfx.hover(); }, true);
    App.last = performance.now();
    requestAnimationFrame(App.frame);
  };
  App.resize = function () {
    const q = Z.save.get().quality;
    // Auflösung: Qualität legt die Obergrenze fest, App.rs (adaptiv) senkt sie bei Bedarf.
    const cap = q >= 2 ? 1.25 : q >= 1 ? 1 : 0.8;
    const dpr = Math.min(g.devicePixelRatio || 1, cap) * (App.rs || 1);
    const w = g.innerWidth, h = g.innerHeight;
    App.cv.width = Math.round(w * dpr); App.cv.height = Math.round(h * dpr);
    App.cv.style.width = w + 'px'; App.cv.style.height = h + 'px';
    const k = Math.max(App.cv.width / Z.VW, App.cv.height / Z.VH), kf = Math.min(App.cv.width / Z.VW, App.cv.height / Z.VH);
    App.k = k; App.kf = kf;
    App.ox = (App.cv.width - Z.VW * k) / 2; App.oy = (App.cv.height - Z.VH * k) / 2;
    App.uox = (App.cv.width - Z.VW * kf) / 2; App.uoy = (App.cv.height - Z.VH * kf) / 2;
  };

  function initMenuScene() {
    const sc = App.menu;
    sc.him.look = Z.save.get().him; sc.her.look = Z.save.get().her;
    C.setPose(sc.him, 'holdHim'); C.setPose(sc.her, 'holdHer'); C.snap(sc.him); C.snap(sc.her);
    sc.him.turn = 0.45; sc.her.turn = -0.45;
    sc.bandPlaying = true; sc.mood = 0.15;
    sc.cam.x = sc.camT.x = 960; sc.cam.y = sc.camT.y = 520; sc.cam.z = sc.camT.z = 1.12;
    App.menuT = 0;
  }
  function updateMenuScene(dt) {
    const sc = App.menu;
    App.menuT += dt;
    const t = App.menuT, beat = 60 / 78, a = t * 0.35;
    const fx = Math.sin(a) * 0.16, fz = 0.58 + Math.sin(a * 2) * 0.05;
    const p = Z.ball.floor(fx, fz), u = 300 * p.s;
    sc.him.s = sc.her.s = p.s;
    sc.him.x = p.x - 0.21 * u; sc.her.x = p.x + 0.21 * u; sc.him.y = sc.her.y = p.y;
    const inBeat = (t / beat) % 3;
    const rise = inBeat < 1 ? Z.lerp(0.012, -0.008, inBeat) : -0.008 - Math.sin((inBeat - 1) / 2 * Math.PI) * 0.01;
    sc.him.target.bob = sc.her.target.bob = rise;
    sc.him.target.lean = sc.her.target.lean = Math.sin(t * 1.2) * 0.04;
    const sb = Math.floor(t / (beat * 12)); if (sb !== App._spinBar) { App._spinBar = sb; if (sb > 0) sc.her.spinV = 1.8; }
    sc.clear = { x: p.x, y: p.y - 140, w: 330 };
    sc.camT.x = 960 + Math.sin(t * 0.1) * 60 + fx * 200; sc.camT.y = p.y - 260; sc.camT.z = App.screen === 'title' ? 1.2 : 1.05;
    Z.ch1.updateScene(sc, dt);
    sc.her.expr = 'smile'; sc.him.expr = 'smile';
  }
  App.music = function () {
    if (!A.running() || App.screen === 'play' || App._menuMusic) return;
    App._menuMusic = true;
    A.play(Z.music.waltz(1, true), performance.now() / 1000 + 0.2, { loop: true });
  };
  function stopMenuMusic() { App._menuMusic = false; A.stop(); }

  App.frame = function (tms) {
    requestAnimationFrame(App.frame);
    let dt = (tms - App.last) / 1000; App.last = tms;
    if (!(dt > 0)) dt = 0;
    adapt(dt);
    dt = Math.min(dt, 0.05);
    App.dt = dt;
    const I = Z.input;
    I.poll();
    const events = I.drain();
    if (App.screen === 'play') {
      if (I.code('Escape') || I.code('KeyP') || I.padStart) App.pause();
      else {
        if (App.iris && App.iris.dir > 0) { App.iris.t += dt; if (App.iris.t >= App.iris.dur) App.iris = null; }
        App.chap.update(dt, events);
        if (App.iris && App.iris.dir < 0) { App.iris.t += dt; if (App.iris.t >= App.iris.dur) { App.iris = null; App.finishChapter(); } }
        else if (App.chap.isDone()) { App._snap = takeSnap(); App.iris = { dir: -1, t: 0, dur: 0.9 }; }
      }
    } else if (App.screen === 'pause') {
      if (I.code('Escape') || I.code('KeyP') || I.padStart) App.resume();
    } else {
      updateMenuScene(dt);
      F.update(dt);
      if (App.screen === 'memory' && (I.code('Enter') || I.code('Space') || events.some(e => e.act === 'act')) && performance.now() - App.memAt > 1500) $('mBack').click();
      else if (App.screen !== 'title' && App.screen !== 'memory' && I.code('Escape')) App.show('title');
    }
    App.render();
    I.endFrame();
  };
  // Automatische Leistungsanpassung: Ist die Bildrate dauerhaft zu niedrig, wird erst der
  // Bloom gedrosselt und dann die Render-Auflösung schrittweise gesenkt (und später wieder erhöht).
  App.rs = 1; App.bloomK = 1;
  const perf = { acc: 0, n: 0, slow: 0, fast: 0, best: 1 / 60 };
  function adapt(dt) {
    if (dt <= 0 || dt > 0.25 || document.hidden) return;
    perf.best = Math.min(Math.max(dt, 1 / 250), perf.best + 0.00002); // ~ Bildschirm-Takt
    perf.acc += dt; perf.n++;
    if (perf.acc < 1) return;
    const avg = perf.acc / perf.n; perf.acc = 0; perf.n = 0;
    const budget = Math.max(perf.best, 1 / 75);
    if (avg > budget * 1.35) { perf.slow++; perf.fast = 0; } else if (avg < budget * 1.08) { perf.fast++; perf.slow = 0; } else { perf.slow = 0; perf.fast = 0; }
    if (perf.slow >= 2) {
      perf.slow = 0;
      if (App.bloomK > 0.5) App.bloomK = 0.5;
      else if (App.bloomK > 0) App.bloomK = 0;
      else if (App.rs > 0.55) { App.rs = Math.max(0.55, App.rs - 0.15); App.resize(); }
    } else if (perf.fast >= 8) {
      perf.fast = 0;
      if (App.rs < 1) { App.rs = Math.min(1, App.rs + 0.1); App.resize(); }
      else if (App.bloomK < 1) App.bloomK = Math.min(1, App.bloomK + 0.5);
    }
  }

  App.render = function () {
    const c = App.ctx, cv = App.cv;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0a0206'; c.fillRect(0, 0, cv.width, cv.height);
    c.setTransform(App.k, 0, 0, App.k, App.ox, App.oy);
    const playing = (App.screen === 'play' || App.screen === 'pause') && App.chap;
    if (playing) App.chap.draw(c); else Z.ch1.drawScene(c, App.menu);
    F.bloom(cv, c, App.bloomK * (playing ? (App.chap.bloom ? App.chap.bloom() : (App.chapN === 2 ? 0.4 : 0.55)) : 0.55), Z.save.get().quality);
    F.vignette(c, cv.width, cv.height, playing ? 0.8 : 1);
    c.setTransform(App.kf, 0, 0, App.kf, App.uox, App.uoy);
    if (playing) App.chap.drawUI(c);
    if (App.iris) drawIris(c, App.iris);
  };
  // Herz-Blende: öffnet sich beim Kapitelstart, schließt sich am Ende
  function heartPath(c, x, y, r) {
    c.moveTo(x, y + r * 0.95);
    c.bezierCurveTo(x - r * 1.35, y + r * 0.05, x - r * 1.05, y - r * 1.05, x, y - r * 0.4);
    c.bezierCurveTo(x + r * 1.05, y - r * 1.05, x + r * 1.35, y + r * 0.05, x, y + r * 0.95);
    c.closePath();
  }
  function drawIris(c, ir) {
    let k = Z.clamp(ir.t / ir.dur, 0, 1);
    if (ir.dir < 0) k = 1 - k;
    if (k >= 1) return;
    const e = ir.dir > 0 ? Z.ease.inOut(k) : Z.ease.out3(k);
    const r = 1500 * e;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const kk = App.kf, ox = App.uox, oy = App.uoy;
    c.beginPath(); c.rect(0, 0, App.cv.width, App.cv.height);
    if (r > 1) heartPath(c, ox + 960 * kk, oy + 560 * kk, r * kk);
    c.fillStyle = '#0a0206'; c.fill('evenodd');
    if (r > 1) { c.beginPath(); heartPath(c, ox + 960 * kk, oy + 560 * kk, r * kk); c.lineWidth = 6 * kk; c.strokeStyle = 'rgba(255,122,168,' + (0.8 * (1 - e)) + ')'; c.stroke(); }
    c.restore();
  }
  function takeSnap() {
    try {
      const cv = App.cv, w = cv.width, h = cv.height, sz = Math.min(w, h) * 0.8;
      const snap = Z.mkCanvas(640, 640), sc = snap.getContext('2d');
      sc.drawImage(cv, (w - sz) / 2, (h - sz) / 2 - h * 0.05, sz, sz, 0, 0, 640, 640);
      return snap.toDataURL('image/jpeg', 0.86);
    } catch (e) { return null; }
  }

  const SCREENS = ['title', 'setup', 'chapters', 'options', 'pause', 'memory'];
  App.show = function (name) {
    App.screen = name;
    SCREENS.forEach(s => $(s).classList.toggle('hidden', s !== name));
    $('ui').classList.toggle('hidden', name === 'play');
    Z.input.capture = name === 'play';
    if (name === 'title') refreshTitle();
    if (name === 'setup') openSetup();
    if (name === 'chapters') openChapters();
    if (name === 'options') openOptions();
    if (name !== 'play' && name !== 'pause') App.music();
  };
  function click() { A.init(); A.sfx.click(); }
  function wireUI() {
    $('bStory').onclick = () => { click(); App.show('chapters'); };
    $('bSetup').onclick = () => { click(); App.show('setup'); };
    $('bOptions').onclick = () => { click(); App.show('options'); };
    document.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => { click(); App.show('title'); }; });
    $('sDone').onclick = () => { click(); const s = Z.save.get(); s.setupDone = true; Z.save.write(); initMenuScene(); App.show('title'); };
    $('pResume').onclick = () => { click(); App.resume(); };
    $('pRestart').onclick = () => { click(); App.startChapter(App.chapN); };
    $('pMenu').onclick = () => { click(); if (App.chap) App.chap.stop(); App.chap = null; App.iris = null; App.show('chapters'); };
    $('mBack').onclick = () => { click(); App.show('chapters'); };
    $('mAgain').onclick = () => { click(); App.startChapter(App.chapN); };
  }
  function refreshTitle() {
    const s = Z.save.get();
    $('tNames').innerHTML = '<span style="color:#9fd0ff">' + Z.esc(s.him.name) + '</span> <i>&amp;</i> <span style="color:#ffa8c6">' + Z.esc(s.her.name) + '</span>';
    const done = Object.keys(s.chapters).length;
    $('tProgress').textContent = done ? done + ' von ' + Z.CHAPTERS.length + ' Kapiteln erlebt' : 'Eure Geschichte beginnt …';
  }

  // ---- Wer seid ihr? ----
  let prevRAF = 0;
  function openSetup() {
    const s = Z.save.get();
    const build = (role) => {
      const L = s[role], el = $('set_' + role), her = role === 'her';
      const row = (label, html) => '<div class="srow"><label>' + label + '</label><div class="opts">' + html + '</div></div>';
      const sw = (arr, key) => arr.map((c, i) => '<button type="button" class="sw' + (L[key] === i ? ' on' : '') + '" data-k="' + key + '" data-v="' + i + '" style="--c:' + (c.c || c) + '" title="' + (c.n || '') + '"></button>').join('');
      const chips = (arr, key) => arr.map(([id, n]) => '<button type="button" class="chip' + (L[key] === id ? ' on' : '') + '" data-k="' + key + '" data-v="' + id + '">' + n + '</button>').join('');
      el.querySelector('.form').innerHTML =
        row('Name', '<input type="text" maxlength="14" value="' + Z.esc(L.name) + '" data-k="name" spellcheck="false">') +
        row('Haut', sw(C.SKIN, 'skin')) + row('Haarfarbe', sw(C.HAIR, 'hair')) +
        row(her ? 'Frisur Ball' : 'Frisur', chips(her ? C.HER_STYLES : C.HIS_STYLES, 'style')) +
        (her ? row('Frisur Alltag', chips(C.HER_STYLES.filter(x => x[0] !== 'lockendutt'), 'casual')) : '') +
        row('Augen', C.EYES.map((c, i) => '<button type="button" class="sw' + (L.eyes === i ? ' on' : '') + '" data-k="eyes" data-v="' + i + '" style="--c:' + c + '" title="' + C.EYE_NAMES[i] + '"></button>').join('')) +
        (her ? row('Ballkleid', sw(C.DRESSES, 'dress')) : row('Anzug', sw(C.SUITS, 'suit'))) +
        row(her ? 'Pullover' : 'Jacke', sw(her ? C.TOPS_HER : C.TOPS_HIM, 'top'));
      el.querySelectorAll('[data-k]').forEach(b => {
        if (b.tagName === 'INPUT') { b.oninput = () => { L.name = b.value.trim().slice(0, 14) || (her ? 'Sie' : 'Er'); Z.save.write(); }; return; }
        b.onclick = () => { click(); L[b.dataset.k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; Z.save.write(); build(role); };
      });
    };
    build('him'); build('her');
    const ins = $('sInst');
    ins.innerHTML = C.INSTRUMENTS.map(([id, n]) => '<button type="button" class="chip' + (s.instrument === id ? ' on' : '') + '" data-v="' + id + '">' + n + '</button>').join('');
    ins.querySelectorAll('button').forEach(b => { b.onclick = () => { click(); s.instrument = b.dataset.v; Z.save.write(); openSetup(); }; });
    cancelAnimationFrame(prevRAF);
    const him = C.create('him', s.him), her = C.create('her', s.her);
    const tick = (tm) => {
      if (App.screen !== 'setup') return;
      const t = tm / 1000, casual = Math.floor(t / 5) % 2 === 1;
      [[him, 'pHim'], [her, 'pHer']].forEach(([ch, id], i) => {
        const cv = $(id), c = cv.getContext('2d');
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
        ch.look = s[i ? 'her' : 'him']; ch.outfit = casual ? 'casual' : 'formal';
        ch.x = cv.width / 2; ch.y = cv.height - 18; ch.s = cv.height / 380;
        ch.turn = Math.sin(t * 0.7 + i) * 0.35;
        C.setPose(ch, Math.sin(t * 0.5 + i * 2) > 0.7 ? 'wave' : 'idle', { bob: Math.sin(t * 2 + i) * 0.006 });
        C.update(ch, 1 / 60);
        C.draw(c, ch, { time: t });
      });
      prevRAF = requestAnimationFrame(tick);
    };
    prevRAF = requestAnimationFrame(tick);
  }

  function openChapters() {
    const s = Z.save.get(), list = $('chList');
    list.innerHTML = '';
    Z.CHAPTERS.forEach((ch, i) => {
      const rec = s.chapters[ch.n];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chap' + (ch.ready ? '' : ' soon') + (rec ? ' done' : '');
      b.style.setProperty('--d', (i * 35) + 'ms');
      b.innerHTML = '<span class="cn">' + ch.n + '</span><span class="ci">' + ch.icon + '</span><span class="ct"><b>' + ch.title + '</b><small>' + ch.sub + '</small></span>' +
        '<span class="cs">' + (ch.ready ? (rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : 'Spielen ▸') : (ch.n === 11 ? 'bald ♥' : 'in Arbeit')) + '</span>';
      if (ch.ready) b.onclick = () => { click(); App.startChapter(ch.n); };
      else b.disabled = true;
      list.appendChild(b);
    });
  }
  function openOptions() {
    const s = Z.save.get();
    const seg = (id, val, opts, cb) => {
      const el = $(id);
      el.innerHTML = opts.map(([v, n]) => '<button type="button" class="chip' + (val === v ? ' on' : '') + '" data-v="' + v + '">' + n + '</button>').join('');
      el.querySelectorAll('button').forEach(b => { b.onclick = () => { click(); cb(isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v); Z.save.write(); openOptions(); }; });
    };
    seg('oDiff', s.difficulty, [[0, 'Entspannt'], [1, 'Normal'], [2, 'Profi']], v => { s.difficulty = v; });
    seg('oQual', s.quality, [[0, 'Niedrig'], [1, 'Mittel'], [2, 'Hoch']], v => { s.quality = v; App.rs = 1; App.bloomK = 1; App.resize(); });
    seg('oSwap', s.swap ? 1 : 0, [[0, 'Er: WASD · Sie: Pfeile'], [1, 'Er: Pfeile · Sie: WASD']], v => { s.swap = !!v; Z.input.rebuild(); });
    seg('oShake', s.shake ? 1 : 0, [[1, 'An'], [0, 'Aus']], v => { s.shake = !!v; });
    const sl = (id, key, min, max, step, fmt) => {
      const el = $(id), outp = $(id + 'V');
      el.min = min; el.max = max; el.step = step; el.value = s[key]; outp.textContent = fmt(s[key]);
      el.oninput = () => { s[key] = +el.value; outp.textContent = fmt(s[key]); Z.save.write(); A.applyVolume(); };
    };
    sl('oMusic', 'music', 0, 1, 0.05, v => Math.round(v * 100) + ' %');
    sl('oSfx', 'sfx', 0, 1, 0.05, v => Math.round(v * 100) + ' %');
    sl('oOffset', 'offset', -150, 150, 5, v => (v > 0 ? '+' : '') + v + ' ms');
    $('oReset').onclick = () => { if (confirm('Wirklich alles zurücksetzen (Namen, Aussehen, Fortschritt)?')) { Z.save.reset(); Z.input.rebuild(); App.show('setup'); } };
  }

  App.startChapter = function (n) {
    A.init();
    stopMenuMusic();
    $('pause').classList.add('hidden'); $('memory').classList.add('hidden');
    if (App.chap) App.chap.stop();
    App.chapN = n; App.chap = Z.chapters[n];
    App.chap.start();
    App.iris = { dir: 1, t: 0, dur: 1.1 };
    App.screen = 'play';
    SCREENS.forEach(s => $(s).classList.add('hidden'));
    $('ui').classList.add('hidden');
    Z.input.capture = true;
    Z.input.drain();
  };
  App.pause = function () { if (App.screen !== 'play') return; App.chap.pause(); App.screen = 'pause'; $('ui').classList.remove('hidden'); $('pause').classList.remove('hidden'); };
  App.resume = function () { if (App.screen !== 'pause') return; $('pause').classList.add('hidden'); $('ui').classList.add('hidden'); App.screen = 'play'; App.chap.resume(); Z.input.drain(); };
  App.finishChapter = function () {
    const r = App.chap.results(), n = App.chapN;
    const img = App._snap || takeSnap(); App._snap = null;
    App.chap.stop();
    const s = Z.save.get(), prev = s.chapters[n];
    s.chapters[n] = { stars: Math.max(r.stars, prev ? prev.stars : 0), date: new Date().toISOString().slice(0, 10), img: img && img.length < 400000 ? img : (prev && prev.img) };
    Z.save.write();
    $('mImg').src = s.chapters[n].img || '';
    $('mImg').classList.toggle('hidden', !s.chapters[n].img);
    $('mKicker').textContent = r.kicker;
    $('mCap').textContent = r.caption;
    $('mStars').textContent = '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars);
    $('mStats').innerHTML = r.stats.map(([l, v]) => '<div><small>' + Z.esc(l) + '</small><b>' + Z.esc(v) + '</b></div>').join('');
    const next = Z.CHAPTERS.find(c => c.n === n + 1);
    $('mNext').textContent = next ? (next.ready ? 'Weiter mit Kapitel ' + next.n + ' – ' + next.title + '.' : 'Kapitel ' + next.n + ' – ' + next.title + ' – ist in Arbeit.') : '';
    App.screen = 'memory';
    SCREENS.forEach(x => $(x).classList.toggle('hidden', x !== 'memory'));
    $('ui').classList.remove('hidden');
    Z.input.capture = false;
    App.memAt = performance.now();
    A.sfx.heart();
    App.music();
  };
})(typeof window !== 'undefined' ? window : globalThis);
