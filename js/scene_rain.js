/* WIR ZWEI – Kapitel 4 Kulissen: Schloss Solitude im Regen, Wald mit Schlamm, gemütliches Café, Regen-System */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_rain = 7;
  const R = Z.rain = {};
  const cache = {};

  // ---------------------------------------------------------------------------
  // Regen: Streifen + Spritzer (eigene, leichte Simulation)
  // ---------------------------------------------------------------------------
  R.makeRain = function (n, seed) {
    const r = Z.rng(seed || 3), drops = [];
    for (let i = 0; i < n; i++) drops.push({ x: r() * 2200 - 140, y: r() * 1100, l: 18 + r() * 30, v: 1100 + r() * 700, a: 0.15 + r() * 0.35, z: r() });
    return { drops, splash: [] };
  };
  R.updateRain = function (rn, dt, level, wind, groundY) {
    for (const d of rn.drops) {
      d.y += d.v * dt; d.x += wind * d.v * dt;
      if (d.y > (groundY || 1080) - 20 + d.z * 120) {
        if (Math.random() < 0.35 * level) rn.splash.push({ x: d.x, y: (groundY || 1080) - 20 + d.z * 120, t: 0 });
        d.y = -40 - Math.random() * 200; d.x = Math.random() * 2200 - 140;
      }
    }
    for (let i = rn.splash.length - 1; i >= 0; i--) { rn.splash[i].t += dt; if (rn.splash[i].t > 0.35) rn.splash.splice(i, 1); }
    if (rn.splash.length > 200) rn.splash.splice(0, rn.splash.length - 200);
  };
  R.drawRain = function (c, rn, level, wind, col) {
    c.save();
    c.lineCap = 'round';
    const n = Math.floor(rn.drops.length * Z.clamp(level, 0, 1));
    c.strokeStyle = col || 'rgba(200,215,240,1)';
    for (let i = 0; i < n; i++) {
      const d = rn.drops[i];
      c.globalAlpha = d.a; c.lineWidth = 1 + d.z * 1.6;
      c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x - wind * d.l, d.y - d.l); c.stroke();
    }
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(220,230,250,0.6)'; c.lineWidth = 1.5;
    for (const s of rn.splash) {
      const k = s.t / 0.35;
      c.globalAlpha = 1 - k;
      c.beginPath(); c.ellipse(s.x, s.y, 4 + k * 14, 1.5 + k * 4, 0, 0, 6.283); c.stroke();
    }
    c.restore();
  };

  // Wolkendecke
  R.drawOvercast = function (c, t, dark, flash) {
    const gr = c.createLinearGradient(0, 0, 0, 700);
    gr.addColorStop(0, Z.mix('#5a6578', '#262b38', dark)); gr.addColorStop(1, Z.mix('#9aa4b4', '#4a5262', dark));
    c.fillStyle = gr; c.fillRect(0, 0, 1920, 1080);
    const r = Z.rng(9);
    for (let i = 0; i < 16; i++) {
      const y = r() * 360, w = 300 + r() * 500, x = ((r() * 2600 + t * (6 + r() * 8)) % 2600) - 340;
      c.fillStyle = Z.rgba(Z.mix('#717c8e', '#2c3240', dark), 0.55);
      c.beginPath(); c.ellipse(x, y, w / 2, 40 + r() * 40, 0, 0, 6.283); c.fill();
      c.fillStyle = Z.rgba(Z.mix('#8a95a6', '#3a4252', dark), 0.4);
      c.beginPath(); c.ellipse(x + w * 0.1, y - 24, w / 3, 32, 0, 0, 6.283); c.fill();
    }
    if (flash > 0) { c.fillStyle = 'rgba(230,240,255,' + flash * 0.65 + ')'; c.fillRect(0, 0, 1920, 1080); }
  };

  // ---------------------------------------------------------------------------
  // Schloss Solitude (helles Lustschloss mit ovalem Mittelbau und Kuppel)
  // ---------------------------------------------------------------------------
  R.buildSolitude = function () {
    if (cache.sol) return cache.sol;
    const W = 1600, H = 520, cv = Z.mkCanvas(W, H); if (!cv) return null;
    const c = cv.getContext('2d');
    const wall = '#e6dcc8', wall2 = '#cfc3ab', roof = '#5d6470', trim = '#f4efe4';
    const base = 470;
    // Terrasse + Treppe
    c.fillStyle = '#b8ad98'; c.fillRect(80, base - 20, W - 160, 50);
    c.fillStyle = '#a69b86'; for (let k = 0; k < 6; k++) c.fillRect(640 - k * 22, base + 30 + k * 0 - k * 0, 320 + k * 44, 8);
    for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#bcb19c' : '#c9bea8'; c.fillRect(620 - k * 18, base - 20 + k * 9, 360 + k * 36, 9); }
    // Balustrade
    c.fillStyle = trim; c.fillRect(80, base - 40, W - 160, 8);
    for (let x = 90; x < W - 90; x += 14) { c.beginPath(); c.ellipse(x, base - 28, 4, 9, 0, 0, 6.283); c.fill(); }
    // Flügel
    const wing = (x0, x1) => {
      c.fillStyle = wall; c.fillRect(x0, base - 200, x1 - x0, 160);
      c.fillStyle = wall2; c.fillRect(x0, base - 52, x1 - x0, 12);
      c.fillStyle = roof; c.beginPath(); c.moveTo(x0 - 10, base - 200); c.lineTo(x0 + 30, base - 250); c.lineTo(x1 - 30, base - 250); c.lineTo(x1 + 10, base - 200); c.fill();
      c.fillStyle = trim; c.fillRect(x0 - 12, base - 206, x1 - x0 + 24, 8);
      for (let x = x0 + 26; x < x1 - 30; x += 58) {
        c.fillStyle = '#41505e'; c.fillRect(x, base - 175, 30, 110);
        c.fillStyle = 'rgba(160,190,220,0.35)'; c.fillRect(x + 3, base - 172, 10, 104);
        c.fillStyle = trim; c.fillRect(x - 4, base - 182, 38, 8); c.fillRect(x - 4, base - 66, 38, 6);
        c.beginPath(); c.arc(x + 15, base - 182, 19, Math.PI, 0); c.fill();
        c.fillStyle = '#41505e'; c.beginPath(); c.arc(x + 15, base - 178, 13, Math.PI, 0); c.fill();
        // Pilaster
        c.fillStyle = wall2; c.fillRect(x + 40, base - 196, 6, 150);
      }
      // Dachgauben
      for (let x = x0 + 50; x < x1 - 60; x += 116) { c.fillStyle = wall; c.fillRect(x, base - 246, 26, 24); c.fillStyle = roof; c.beginPath(); c.moveTo(x - 4, base - 246); c.lineTo(x + 13, base - 262); c.lineTo(x + 30, base - 246); c.fill(); c.fillStyle = '#41505e'; c.fillRect(x + 7, base - 242, 12, 16); }
      // Statuen
      for (let x = x0 + 20; x < x1; x += (x1 - x0 - 40) / 3) { c.fillStyle = '#d9d0bd'; c.fillRect(x - 4, base - 222, 8, 16); c.beginPath(); c.arc(x, base - 226, 5, 0, 6.283); c.fill(); }
    };
    wing(140, 640); wing(960, 1460);
    // Ovaler Mittelbau
    const cx = 800;
    c.fillStyle = wall; c.beginPath(); c.moveTo(cx - 170, base - 40); c.lineTo(cx - 170, base - 260); c.quadraticCurveTo(cx, base - 300, cx + 170, base - 260); c.lineTo(cx + 170, base - 40); c.fill();
    c.fillStyle = wall2; c.fillRect(cx - 170, base - 56, 340, 16);
    // Säulen
    for (let k = -2; k <= 2; k++) {
      const x = cx + k * 62;
      const gr = c.createLinearGradient(x - 9, 0, x + 9, 0); gr.addColorStop(0, '#d8cdb6'); gr.addColorStop(0.5, '#fbf7ee'); gr.addColorStop(1, '#c9bda4');
      c.fillStyle = gr; c.fillRect(x - 9, base - 250, 18, 196);
      c.fillStyle = trim; c.fillRect(x - 13, base - 256, 26, 8); c.fillRect(x - 13, base - 58, 26, 6);
    }
    for (let k = -2; k < 2; k++) { const x = cx + k * 62 + 31; c.fillStyle = '#3c4a58'; c.fillRect(x - 14, base - 200, 28, 140); c.beginPath(); c.arc(x, base - 200, 14, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,214,150,0.45)'; c.fillRect(x - 10, base - 190, 20, 120); }
    // Gesims + Attika
    c.fillStyle = trim; c.beginPath(); c.moveTo(cx - 180, base - 262); c.quadraticCurveTo(cx, base - 306, cx + 180, base - 262); c.lineTo(cx + 180, base - 248); c.quadraticCurveTo(cx, base - 292, cx - 180, base - 248); c.fill();
    // Kuppel
    c.fillStyle = roof; c.beginPath(); c.moveTo(cx - 150, base - 280); c.quadraticCurveTo(cx - 140, base - 400, cx, base - 410); c.quadraticCurveTo(cx + 140, base - 400, cx + 150, base - 280); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 2; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(cx + k * 40, base - 285); c.quadraticCurveTo(cx + k * 22, base - 380, cx, base - 408); c.stroke(); }
    c.fillStyle = wall; c.fillRect(cx - 26, base - 450, 52, 46); c.fillStyle = roof; c.beginPath(); c.arc(cx, base - 450, 28, Math.PI, 0); c.fill();
    c.fillStyle = '#c9a24a'; c.fillRect(cx - 3, base - 500, 6, 30); c.beginPath(); c.arc(cx, base - 504, 8, 0, 6.283); c.fill();
    // Wappen
    c.fillStyle = trim; c.beginPath(); c.ellipse(cx, base - 274, 34, 20, 0, 0, 6.283); c.fill();
    // Nässe-Glanz unten
    const wg = c.createLinearGradient(0, base - 120, 0, base); wg.addColorStop(0, 'rgba(60,70,90,0)'); wg.addColorStop(1, 'rgba(60,70,90,0.25)');
    c.fillStyle = wg; c.fillRect(0, base - 120, W, 160);
    cache.sol = cv;
    return cv;
  };
  // Allee & Park (Parallax-Streifen)
  R.buildAlley = function () {
    if (cache.alley) return cache.alley;
    const W = 3000, H = 600, cv = Z.mkCanvas(W, H); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(21);
    const gr = c.createLinearGradient(0, 300, 0, H); gr.addColorStop(0, '#5e7a52'); gr.addColorStop(1, '#3d5638');
    c.fillStyle = gr; c.fillRect(0, 330, W, H - 330);
    for (let x = 0; x < W; x += 150) {
      const s = 0.85 + r() * 0.3, y = 360;
      c.fillStyle = '#3a2c22'; c.fillRect(x - 6 * s, y - 120 * s, 12 * s, 130 * s);
      const tc = Z.mix('#3f5a3c', '#55704a', r());
      for (let k = 0; k < 6; k++) { c.fillStyle = Z.shade(tc, (r() - 0.5) * 0.2); c.beginPath(); c.arc(x + (r() - 0.5) * 70 * s, y - 150 * s - r() * 70 * s, 40 * s + r() * 20 * s, 0, 6.283); c.fill(); }
      c.fillStyle = 'rgba(200,215,235,0.12)'; c.beginPath(); c.arc(x, y - 190 * s, 40 * s, 0, 6.283); c.fill();
    }
    // Nebel
    const fg = c.createLinearGradient(0, 200, 0, 420); fg.addColorStop(0, 'rgba(170,180,195,0)'); fg.addColorStop(1, 'rgba(170,180,195,0.35)');
    c.fillStyle = fg; c.fillRect(0, 200, W, 240);
    cache.alley = { cv, w: W };
    return cache.alley;
  };
  // Wald: Stamm-Ebenen (fern/nah)
  R.buildForest = function (seed, dark) {
    const key = 'f' + seed + dark;
    if (cache[key]) return cache[key];
    const W = 2600, H = 1000, cv = Z.mkCanvas(W, H); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(seed);
    for (let i = 0; i < (dark ? 26 : 40); i++) {
      const x = r() * W, w = (dark ? 40 : 18) + r() * (dark ? 40 : 22);
      const col = dark ? Z.mix('#1e2a22', '#2c3a2c', r()) : Z.mix('#4a5a50', '#5a6a5e', r());
      c.fillStyle = col; c.fillRect(x, 0, w, H);
      c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x + w * 0.15, 0, w * 0.12, H);
      if (dark) { c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; for (let y = 0; y < H; y += 40 + r() * 40) { c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + w - 4, y + 6); c.stroke(); } }
      // Äste
      c.strokeStyle = col; c.lineWidth = dark ? 10 : 5; c.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const y = r() * 600, d = r() < 0.5 ? -1 : 1; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2 + d * (60 + r() * 80), y - 40 - r() * 50); c.stroke(); }
    }
    // Blätterdach
    for (let i = 0; i < 60; i++) { c.fillStyle = dark ? Z.rgba('#1c2c20', 0.9) : Z.rgba('#3f5a46', 0.85); c.beginPath(); c.arc(r() * W, r() * 180, 60 + r() * 80, 0, 6.283); c.fill(); }
    cache[key] = { cv, w: W };
    return cache[key];
  };

  // ---------------------------------------------------------------------------
  // Café (1920x1080)
  // ---------------------------------------------------------------------------
  R.buildCafe = function () {
    if (cache.cafe) return cache.cafe;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(5);
    let gr = c.createLinearGradient(0, 0, 0, 760); gr.addColorStop(0, '#4a3226'); gr.addColorStop(1, '#6a4632');
    c.fillStyle = gr; c.fillRect(0, 0, 1920, 760);
    // Holzvertäfelung
    for (let x = 0; x < 1920; x += 64) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x, 0, 3, 760); }
    // Großes Fenster mit Regen draußen
    const wx = 520, wy = 120, ww = 880, wh = 460;
    gr = c.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#6f7a8c'); gr.addColorStop(1, '#4a5466');
    c.fillStyle = gr; c.fillRect(wx, wy, ww, wh);
    // Straße draußen (unscharf)
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.filter = 'blur(4px)';
    for (let k = 0; k < 7; k++) { c.fillStyle = Z.mix('#3a4252', '#5a6070', r()); c.fillRect(wx - 20 + k * 140, wy + 80 + r() * 80, 120, 400); }
    for (let k = 0; k < 24; k++) { c.fillStyle = r() < 0.5 ? 'rgba(255,210,140,0.8)' : 'rgba(255,240,220,0.7)'; c.beginPath(); c.arc(wx + r() * ww, wy + 160 + r() * 200, 6 + r() * 10, 0, 6.283); c.fill(); }
    c.fillStyle = '#2a2e38'; c.fillRect(wx, wy + wh - 90, ww, 90);
    c.filter = 'none'; c.restore();
    c.fillStyle = '#2e1e16'; c.fillRect(wx - 18, wy - 18, ww + 36, 18); c.fillRect(wx - 18, wy + wh, ww + 36, 26); c.fillRect(wx - 18, wy, 18, wh); c.fillRect(wx + ww, wy, 18, wh);
    c.fillRect(wx + ww / 2 - 8, wy, 16, wh); c.fillRect(wx, wy + 150, ww, 12);
    // Schriftzug auf der Scheibe (gespiegelt wirkt von innen)
    c.save(); c.font = 'italic 700 46px Georgia, serif'; c.fillStyle = 'rgba(255,240,210,0.35)'; c.textAlign = 'center'; c.fillText('Café', wx + ww / 4, wy + 120); c.restore();
    // Theke links
    c.fillStyle = '#3a261c'; c.fillRect(0, 430, 440, 340);
    c.fillStyle = '#7a5440'; c.fillRect(0, 420, 450, 20);
    c.fillStyle = '#c9c4bc'; c.fillRect(70, 300, 200, 120); c.fillStyle = '#9a948c'; c.fillRect(80, 320, 180, 40);
    c.fillStyle = '#2a2a30'; c.fillRect(110, 380, 30, 30); c.fillRect(200, 380, 30, 30);
    c.fillStyle = '#e8e2d6'; for (let k = 0; k < 5; k++) { c.fillRect(300 + k * 26, 390, 20, 30); }
    // Tafel mit Karte
    c.fillStyle = '#1e2420'; c.fillRect(60, 120, 320, 150); c.strokeStyle = '#7a5440'; c.lineWidth = 8; c.strokeRect(60, 120, 320, 150);
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.font = '600 24px "Segoe Print", "Comic Sans MS", cursive'; c.textAlign = 'left';
    c.fillText('Cappuccino', 84, 160); c.fillText('Pasta Arrabbiata', 84, 196); c.fillText('Kuchen des Tages', 84, 232);
    // Regal rechts mit Pflanzen & Tassen
    c.fillStyle = '#5a3a28'; c.fillRect(1480, 220, 400, 14); c.fillRect(1480, 360, 400, 14);
    for (let k = 0; k < 6; k++) { c.fillStyle = ['#e8e2d6', '#c96a4a', '#7aa3b8'][k % 3]; c.fillRect(1500 + k * 60, 180, 40, 40); }
    for (let k = 0; k < 3; k++) { c.fillStyle = '#b87a4a'; c.fillRect(1520 + k * 120, 310, 50, 50); for (let j = 0; j < 7; j++) { c.fillStyle = '#4f7a3c'; c.beginPath(); c.ellipse(1545 + k * 120 + Math.cos(j) * 22, 300 - Math.abs(Math.sin(j * 1.3)) * 34, 9, 22, Math.cos(j), 0, 6.283); c.fill(); } }
    // Boden
    gr = c.createLinearGradient(0, 760, 0, 1080); gr.addColorStop(0, '#7a5034'); gr.addColorStop(1, '#4a2e1c');
    c.fillStyle = gr; c.fillRect(0, 760, 1920, 320);
    for (let y = 760; y < 1080; y += 30) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, y, 1920, 2); }
    cache.cafe = cv;
    return cv;
  };
  // Tropfen an der Scheibe (dynamisch)
  R.windowDrops = function (c, t, x0, y0, w, h) {
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
    const r = Z.rng(77);
    for (let i = 0; i < 70; i++) {
      const x = x0 + r() * w, sp = 10 + r() * 40, len = 20 + r() * 60;
      const y = y0 + ((r() * h + t * sp) % (h + 80)) - 40;
      c.strokeStyle = 'rgba(220,235,255,0.35)'; c.lineWidth = 2 + r() * 2;
      c.beginPath(); c.moveTo(x, y - len); c.quadraticCurveTo(x + Math.sin(i) * 4, y - len / 2, x, y); c.stroke();
      c.fillStyle = 'rgba(230,240,255,0.5)'; c.beginPath(); c.arc(x, y, 3 + r() * 2, 0, 6.283); c.fill();
    }
    c.restore();
  };
  // Hängelampen (dynamisch, warmes Licht)
  R.cafeLamps = function (c, t) {
    for (const x of [380, 960, 1540]) {
      c.strokeStyle = '#1a120c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 110); c.stroke();
      c.fillStyle = '#2a1a10'; c.beginPath(); c.moveTo(x - 50, 160); c.quadraticCurveTo(x, 90, x + 50, 160); c.fill();
      c.fillStyle = '#ffe2a0'; c.beginPath(); c.ellipse(x, 160, 22, 8, 0, 0, 6.283); c.fill();
      c.save(); c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(x, 170, 10, x, 170, 520); gl.addColorStop(0, 'rgba(255,200,120,0.32)'); gl.addColorStop(1, 'rgba(255,160,80,0)');
      c.fillStyle = gl; c.fillRect(x - 520, 0, 1040, 900); c.restore();
    }
  };
  // Tisch mit Pasta Arrabbiata + Cappuccino
  R.cafeTable = function (c, t, amt, cups) {
    const top = 800, x0 = 460, x1 = 1460;
    c.save();
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(960, 1060, 520, 30, 0, 0, 6.283); c.fill();
    // Tischfront (verdeckt die Beine)
    const fr = c.createLinearGradient(0, top + 20, 0, top + 240); fr.addColorStop(0, '#5a3a24'); fr.addColorStop(1, '#3a2416');
    c.fillStyle = fr; c.fillRect(x0 + 20, top + 20, x1 - x0 - 40, 220);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; for (let x = x0 + 80; x < x1 - 40; x += 120) { c.beginPath(); c.moveTo(x, top + 30); c.lineTo(x, top + 236); c.stroke(); }
    const gr = c.createLinearGradient(0, top - 20, 0, top + 40); gr.addColorStop(0, '#8a5a3a'); gr.addColorStop(1, '#5a3a24');
    c.fillStyle = gr; Z.fx.roundRect(c, x0, top - 20, x1 - x0, 46, 12); c.fill();
    c.fillStyle = 'rgba(255,230,190,0.18)'; c.fillRect(x0 + 20, top - 18, x1 - x0 - 40, 5);
    (amt || [1, 1]).forEach((a, i) => {
      const px = i ? 1180 : 740, py = top - 26;
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(px, py + 6, 120, 20, 0, 0, 6.283); c.fill();
      c.fillStyle = '#fbfaf6'; c.beginPath(); c.ellipse(px, py, 118, 22, 0, 0, 6.283); c.fill();
      if (a > 0.02) {
        const w = 34 + a * 56, h = 10 + a * 34;
        c.fillStyle = '#e8a060'; c.beginPath(); c.ellipse(px, py - 2, w, h * 0.55, 0, Math.PI, 0); c.fill();
        c.fillStyle = '#c8381e'; c.beginPath(); c.ellipse(px, py - h * 0.25, w * 0.85, h * 0.45, 0, Math.PI, 0); c.fill();
        c.strokeStyle = '#a82a14'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(px - w * 0.6 + k * w * 0.24, py - h * 0.1); c.lineTo(px - w * 0.5 + k * w * 0.24, py - h * 0.55); c.stroke(); }
        c.fillStyle = '#e02a1a'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(px - 20 + k * 22, py - h * 0.5, 6, 3, k, 0, 6.283); c.fill(); }
        c.fillStyle = '#4f8a3c'; c.beginPath(); c.ellipse(px + 8, py - h * 0.7, 9, 4, 0.4, 0, 6.283); c.fill();
      }
    });
    (cups || [1, 1]).forEach((cl, i) => {
      const cx = i ? 1360 : 560, cy = top - 30;
      c.fillStyle = '#fbfaf6'; c.beginPath(); c.ellipse(cx, cy + 22, 52, 10, 0, 0, 6.283); c.fill();
      c.fillStyle = '#f4f0ea'; c.beginPath(); c.moveTo(cx - 36, cy - 30); c.lineTo(cx + 36, cy - 30); c.quadraticCurveTo(cx + 34, cy + 14, cx, cy + 16); c.quadraticCurveTo(cx - 34, cy + 14, cx - 36, cy - 30); c.fill();
      c.strokeStyle = '#f4f0ea'; c.lineWidth = 7; c.beginPath(); c.arc(cx + 42, cy - 10, 12, -1.3, 1.3); c.stroke();
      c.fillStyle = '#7a4a26'; c.beginPath(); c.ellipse(cx, cy - 30, 34, 8, 0, 0, 6.283); c.fill();
      if (cl > 0.05) { c.fillStyle = '#f4e8d4'; Z.chars.heart(c, cx, cy - 28, 10 * cl); c.fill(); }
      // Dampf
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 4;
      for (let k = 0; k < 2; k++) { const ph = t * 1.3 + k * 2 + i; c.beginPath(); c.moveTo(cx - 8 + k * 16, cy - 44); c.bezierCurveTo(cx - 20 + k * 16 + Math.sin(ph) * 10, cy - 70, cx + 4 + k * 16 + Math.cos(ph) * 10, cy - 90, cx - 6 + k * 16, cy - 120); c.stroke(); }
    });
    c.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
