/* WIR ZWEI – Kapitel 6 Kulissen: Gemeinde, Burg Teck auf der Alb, Mauer in Nahansicht, Regen-Abstieg */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_teck = 6;
  const K = Z.teck = {};
  const cache = {};

  // ---------------------------------------------------------------------------
  // Gemeinde (kurze Eröffnung): Saal mit Stuhlreihen, Fenster, Kreuz aus Holz
  // ---------------------------------------------------------------------------
  K.buildChurch = function () {
    if (cache.ch) return cache.ch;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d');
    let gr = c.createLinearGradient(0, 0, 0, 800); gr.addColorStop(0, '#efe6d6'); gr.addColorStop(1, '#ddd0b8');
    c.fillStyle = gr; c.fillRect(0, 0, 1920, 800);
    // Holzdecke
    c.fillStyle = '#b08458'; c.fillRect(0, 0, 1920, 90);
    for (let x = 0; x < 1920; x += 80) { c.fillStyle = 'rgba(60,30,10,0.25)'; c.fillRect(x, 0, 4, 90); }
    // hohe Fenster mit Licht
    for (const x of [180, 520, 1320, 1660]) {
      gr = c.createLinearGradient(0, 140, 0, 640); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(1, '#f2dcae');
      c.fillStyle = gr; Z.fx.roundRect(c, x, 140, 120, 500, 60); c.fill();
      c.strokeStyle = '#a07a50'; c.lineWidth = 8; c.stroke();
      c.lineWidth = 4; c.beginPath(); c.moveTo(x + 60, 150); c.lineTo(x + 60, 640); c.moveTo(x, 390); c.lineTo(x + 120, 390); c.stroke();
    }
    // Holzkreuz + Bühne
    c.fillStyle = '#7a5434'; c.fillRect(945, 170, 30, 300); c.fillRect(880, 250, 160, 28);
    c.fillStyle = '#9a6e44'; c.fillRect(640, 560, 640, 60);
    c.fillStyle = '#7a5434'; c.fillRect(640, 616, 640, 20);
    // Instrumente auf der Bühne (er spielt Bass!)
    c.fillStyle = '#2a2a30'; c.fillRect(720, 500, 70, 60); c.fillStyle = '#c8c8d0'; c.beginPath(); c.ellipse(1180, 470, 50, 10, 0, 0, 6.283); c.fill();
    c.fillStyle = '#5a2a1a'; c.save(); c.translate(860, 520); c.rotate(-0.3); c.beginPath(); c.ellipse(0, 0, 22, 30, 0, 0, 6.283); c.fill(); c.fillRect(-4, -110, 8, 90); c.restore();
    // Boden
    gr = c.createLinearGradient(0, 800, 0, 1080); gr.addColorStop(0, '#a88a64'); gr.addColorStop(1, '#7a6040');
    c.fillStyle = gr; c.fillRect(0, 800, 1920, 280);
    // Stuhlreihen (Rückansicht)
    for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) {
      const x = 200 + k * 190 + (row % 2) * 40, y = 700 + row * 90, s = 0.8 + row * 0.12;
      c.fillStyle = '#6a7a8a'; c.fillRect(x, y - 70 * s, 80 * s, 60 * s);
      c.fillStyle = '#4a5a6a'; c.fillRect(x, y - 12 * s, 80 * s, 10 * s); c.fillRect(x + 4, y, 6, 40 * s); c.fillRect(x + 70 * s, y, 6, 40 * s);
    }
    cache.ch = cv;
    return cv;
  };

  // ---------------------------------------------------------------------------
  // Burg Teck von außen (Ruine auf dem Albtrauf mit Turm)
  // ---------------------------------------------------------------------------
  K.drawCastle = function (c, x, base, s, t) {
    c.save(); c.translate(x, base); c.scale(s, s);
    const stone = '#b9ab92', stone2 = '#a2947a', dark = '#7a6e5a';
    // Felsen / Berg
    c.fillStyle = '#6f7a4a'; c.beginPath(); c.moveTo(-700, 260); c.quadraticCurveTo(-420, 40, -180, 30); c.lineTo(420, 20); c.quadraticCurveTo(620, 60, 800, 260); c.fill();
    c.fillStyle = '#9a8a6a'; for (const [px, py, w] of [[-300, 70, 90], [250, 60, 110], [480, 110, 80]]) { c.beginPath(); c.moveTo(px - w / 2, py + 60); c.lineTo(px - w / 4, py); c.lineTo(px + w / 3, py + 6); c.lineTo(px + w / 2, py + 60); c.fill(); }
    // Ringmauer mit Zinnen
    c.fillStyle = stone; c.fillRect(-420, -140, 860, 170);
    c.fillStyle = stone2; for (let k = -420; k < 440; k += 56) c.fillRect(k, -176, 34, 38);
    c.strokeStyle = 'rgba(60,50,40,0.35)'; c.lineWidth = 2;
    for (let y = -130, r = 0; y < 30; y += 28, r++) { c.beginPath(); c.moveTo(-420, y); c.lineTo(440, y); c.stroke(); for (let k = -420 + (r % 2) * 30; k < 440; k += 60) { c.beginPath(); c.moveTo(k, y); c.lineTo(k, y + 28); c.stroke(); } }
    // Tor
    c.fillStyle = '#3a3026'; c.beginPath(); c.moveTo(-60, 30); c.lineTo(-60, -50); c.arc(0, -50, 60, Math.PI, 0); c.lineTo(60, 30); c.fill();
    // Turm (rund, mit Aussichtsplattform)
    c.fillStyle = stone; c.fillRect(160, -420, 150, 450);
    const tg = c.createLinearGradient(160, 0, 310, 0); tg.addColorStop(0, 'rgba(0,0,0,0.15)'); tg.addColorStop(0.4, 'rgba(255,255,255,0.12)'); tg.addColorStop(1, 'rgba(0,0,0,0.25)');
    c.fillStyle = tg; c.fillRect(160, -420, 150, 450);
    c.fillStyle = stone2; for (let k = 150; k < 320; k += 40) c.fillRect(k, -456, 26, 38);
    c.fillStyle = dark; for (const y of [-340, -240, -140]) { c.beginPath(); c.moveTo(225, y + 40); c.lineTo(225, y); c.arc(235, y, 10, Math.PI, 0); c.lineTo(245, y + 40); c.fill(); }
    // Wanderheim-Dach hinten
    c.fillStyle = '#8a3a2a'; c.beginPath(); c.moveTo(-380, -140); c.lineTo(-260, -230); c.lineTo(-60, -230); c.lineTo(40, -140); c.fill();
    // Fahne
    if (t !== undefined) {
      c.strokeStyle = '#3a3026'; c.lineWidth = 6; c.beginPath(); c.moveTo(235, -456); c.lineTo(235, -560); c.stroke();
      c.fillStyle = '#c8303a'; c.beginPath(); c.moveTo(238, -556);
      for (let k = 0; k <= 6; k++) c.lineTo(238 + k * 14, -556 + Math.sin(t * 5 + k) * 5);
      for (let k = 6; k >= 0; k--) c.lineTo(238 + k * 14, -516 + Math.sin(t * 5 + k) * 5);
      c.fill();
    }
    c.restore();
  };
  // Alb-Landschaft (Parallax-Hintergrund)
  K.buildAlb = function () {
    if (cache.alb) return cache.alb;
    const W = 3600, H = 600, cv = Z.mkCanvas(W, H); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(66);
    const ridge = (y0, amp, col, seed) => { const rr = Z.rng(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, H); let y = y0; for (let x = 0; x <= W; x += 30) { y += (rr() - 0.5) * amp; y = Z.clamp(y, y0 - amp * 4, y0 + amp * 2); c.lineTo(x, y); } c.lineTo(W, H); c.fill(); };
    ridge(220, 10, 'rgba(120,140,170,0.55)', 1);
    ridge(290, 12, 'rgba(100,130,120,0.75)', 2);
    ridge(360, 10, '#6f8a5a', 3);
    // Felder & Dörfer
    for (let i = 0; i < 60; i++) { c.fillStyle = Z.mix('#9ab060', '#c8b870', r()); c.globalAlpha = 0.6; c.fillRect(r() * W, 420 + r() * 150, 60 + r() * 120, 18 + r() * 20); }
    c.globalAlpha = 1;
    for (let i = 0; i < 40; i++) { const x = r() * W, y = 440 + r() * 120; c.fillStyle = '#e8dcc8'; c.fillRect(x, y, 14, 10); c.fillStyle = '#b5503a'; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + 7, y - 8); c.lineTo(x + 16, y); c.fill(); }
    cache.alb = { cv, w: W };
    return cache.alb;
  };

  // ---------------------------------------------------------------------------
  // Mauer in Nahansicht (zum Klettern), Höhe in "Steinreihen"
  // ---------------------------------------------------------------------------
  K.buildWall = function (rows) {
    const key = 'w' + rows;
    if (cache[key]) return cache[key];
    const W = 1200, RH = 90, H = rows * RH + 260, cv = Z.mkCanvas(W, H); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(9);
    for (let row = 0; row < rows + 3; row++) {
      const y = H - (row + 1) * RH;
      for (let x = -(row % 2) * 70; x < W; x += 140) {
        const w = 132 + (r() - 0.5) * 16;
        const col = Z.mix('#b3a488', '#c9bb9c', r());
        const gr = c.createLinearGradient(0, y, 0, y + RH - 6); gr.addColorStop(0, Z.shade(col, 0.12)); gr.addColorStop(1, Z.shade(col, -0.15));
        c.fillStyle = gr; Z.fx.roundRect(c, x + 3, y + 3, w, RH - 6, 10); c.fill();
        c.fillStyle = 'rgba(0,0,0,0.08)'; for (let k = 0; k < 6; k++) c.fillRect(x + 10 + r() * (w - 20), y + 10 + r() * (RH - 26), 4 + r() * 8, 3);
        if (r() < 0.25) { c.fillStyle = 'rgba(90,120,60,0.55)'; c.beginPath(); c.ellipse(x + r() * w, y + RH - 10, 20 + r() * 20, 6, 0, 0, 6.283); c.fill(); }
      }
      c.fillStyle = 'rgba(60,50,40,0.45)'; c.fillRect(0, y - 2, W, 5);
    }
    // Zinnen oben
    c.clearRect(0, 0, W, 180);
    for (let x = 0; x < W; x += 200) { c.fillStyle = '#b8aa8e'; Z.fx.roundRect(c, x + 20, 70, 130, 110, 8); c.fill(); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 20, 160, 130, 20); }
    cache[key] = { cv, w: W, h: H, rh: RH };
    return cache[key];
  };
  // Griffe (dynamisch)
  K.hold = function (c, x, y, act, col, on) {
    c.save(); c.translate(x, y);
    c.fillStyle = on ? col : 'rgba(80,60,40,0.85)'; c.beginPath(); c.ellipse(0, 0, 26, 16, 0, 0, 6.283); c.fill();
    c.strokeStyle = on ? '#fff' : 'rgba(255,255,255,0.25)'; c.lineWidth = 3; c.stroke();
    c.restore();
    if (on) Z.rhythm.arrow(c, x, y - 2, 30, act, col, '#fff', col);
  };
})(typeof window !== 'undefined' ? window : globalThis);
