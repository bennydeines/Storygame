/* WIR ZWEI – Kapitel 3 Kulissen: Trattoria, Killesberg bei Nacht (mit Killesbergturm), Opas silberner W212 */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_date = 7;
  const D = Z.date = {};
  const cache = {};

  // ---------------------------------------------------------------------------
  // Trattoria (1920x1080)
  // ---------------------------------------------------------------------------
  D.buildTrattoria = function () {
    if (cache.tr) return cache.tr;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(11);
    // Backsteinwand
    let gr = c.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, '#5a2a1a'); gr.addColorStop(1, '#8a4428');
    c.fillStyle = gr; c.fillRect(0, 0, 1920, 900);
    for (let y = 0, row = 0; y < 900; y += 34, row++) for (let x = -(row % 2) * 45; x < 1920; x += 90) {
      c.fillStyle = Z.mix('#9a4a2c', '#b8603a', r()); c.globalAlpha = 0.55 + r() * 0.3;
      c.fillRect(x + 2, y + 2, 86, 30);
    }
    c.globalAlpha = 1;
    // warmes Wandlicht
    const wl = c.createRadialGradient(960, 420, 50, 960, 420, 900); wl.addColorStop(0, 'rgba(255,190,110,0.35)'); wl.addColorStop(1, 'rgba(40,10,0,0.45)');
    c.fillStyle = wl; c.fillRect(0, 0, 1920, 900);
    // Bogenfenster mit nächtlicher Gasse
    for (const [x, w] of [[180, 280], [1460, 280]]) {
      const y = 150, h = 420;
      c.save();
      c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath();
      gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#0e1638'); gr.addColorStop(1, '#2a2a4a');
      c.fillStyle = gr; c.fill(); c.clip();
      c.fillStyle = '#1a1424'; for (let k = 0; k < 6; k++) c.fillRect(x + k * 52 - 10, y + 160 + r() * 80, 48, 400);
      for (let k = 0; k < 30; k++) { c.fillStyle = r() < 0.7 ? 'rgba(255,200,110,0.9)' : 'rgba(255,240,210,0.9)'; c.fillRect(x + r() * w, y + 200 + r() * 200, 5, 7); }
      const lamp = c.createRadialGradient(x + w * 0.7, y + 260, 2, x + w * 0.7, y + 260, 90); lamp.addColorStop(0, 'rgba(255,210,140,0.9)'); lamp.addColorStop(1, 'rgba(255,180,90,0)');
      c.fillStyle = lamp; c.fillRect(x, y + 160, w, 200);
      c.restore();
      c.strokeStyle = '#3a2012'; c.lineWidth = 14;
      c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.stroke();
      c.lineWidth = 6; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + 250); c.lineTo(x + w, y + 250); c.stroke();
      c.fillStyle = '#4a2a16'; c.fillRect(x - 20, y + h, w + 40, 20);
      // Blumenkasten
      c.fillStyle = '#6a3a1e'; c.fillRect(x + 10, y + h - 38, w - 20, 38);
      for (let k = 0; k < 9; k++) { c.fillStyle = k % 3 ? '#4f8a3c' : '#d6303a'; c.beginPath(); c.arc(x + 30 + k * (w - 60) / 8, y + h - 44 - (k % 2) * 8, 16, 0, 6.283); c.fill(); }
    }
    // Regal mit Weinflaschen
    c.fillStyle = '#4a2a16'; c.fillRect(620, 170, 680, 18); c.fillRect(620, 300, 680, 18);
    for (const y of [170, 300]) for (let k = 0; k < 13; k++) {
      const x = 650 + k * 50 + r() * 8, col = ['#1f4a2a', '#4a1020', '#2a2a1a', '#6a2a1a'][Math.floor(r() * 4)];
      c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 70); c.quadraticCurveTo(x, y - 88, x + 9, y - 92); c.lineTo(x + 9, y - 118); c.lineTo(x + 19, y - 118); c.lineTo(x + 19, y - 92); c.quadraticCurveTo(x + 28, y - 88, x + 28, y - 70); c.lineTo(x + 28, y); c.fill();
      c.fillStyle = 'rgba(255,230,200,0.85)'; c.fillRect(x + 4, y - 50, 20, 22);
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 3, y - 70, 3, 60);
    }
    // Bilder: Kolosseum-Skizze & Italien-Fahne
    c.fillStyle = '#c9a26b'; c.fillRect(640, 390, 220, 160); c.fillStyle = '#f4ead6'; c.fillRect(652, 402, 196, 136);
    c.strokeStyle = '#8a6a4a'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(680 + k * 28, 500, 12, Math.PI, 0); c.stroke(); } c.strokeRect(668, 450, 166, 64);
    c.fillStyle = '#c9a26b'; c.fillRect(1060, 390, 220, 160);
    [['#2f8a4a', 0], ['#f4f1ea', 1], ['#c92f3a', 2]].forEach(([col, i]) => { c.fillStyle = col; c.fillRect(1072 + i * 65.3, 402, 65.3, 136); });
    // Lambris
    gr = c.createLinearGradient(0, 640, 0, 900); gr.addColorStop(0, '#5a3218'); gr.addColorStop(1, '#3a1e0e');
    c.fillStyle = gr; c.fillRect(0, 640, 1920, 260);
    c.fillStyle = '#7a4a26'; c.fillRect(0, 632, 1920, 14);
    // Boden (Terrakotta)
    gr = c.createLinearGradient(0, 900, 0, 1080); gr.addColorStop(0, '#9a4a2a'); gr.addColorStop(1, '#6a2e18');
    c.fillStyle = gr; c.fillRect(0, 900, 1920, 180);
    c.strokeStyle = 'rgba(40,10,0,0.35)'; c.lineWidth = 2;
    for (let y = 900; y < 1080; y += 45) { c.beginPath(); c.moveTo(0, y); c.lineTo(1920, y); c.stroke(); }
    for (let x = -400; x < 2400; x += 110) { c.beginPath(); c.moveTo(960 + (x - 960) * 0.55, 900); c.lineTo(x, 1080); c.stroke(); }
    // Hintergrund-Gäste (unscharf)
    c.save(); c.filter = 'blur(3px)'; c.fillStyle = 'rgba(30,10,6,0.75)';
    for (const [x, y, s] of [[120, 760, 0.8], [250, 770, 0.75], [1690, 760, 0.8], [1810, 770, 0.75]]) { c.beginPath(); c.arc(x, y - 150 * s, 40 * s, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(x, y - 30 * s, 60 * s, 110 * s, 0, 0, 6.283); c.fill(); }
    c.fillStyle = 'rgba(200,60,60,0.6)'; c.fillRect(70, 760, 240, 30); c.fillRect(1640, 760, 240, 30);
    c.filter = 'none'; c.restore();
    cache.tr = cv;
    return cv;
  };
  // Lichterkette (dynamisch)
  D.stringLights = function (c, t, y0) {
    y0 = y0 || 70;
    for (const [x0, x1] of [[0, 960], [960, 1920]]) {
      c.strokeStyle = '#2a1a10'; c.lineWidth = 2; c.beginPath();
      for (let k = 0; k <= 30; k++) { const x = Z.lerp(x0, x1, k / 30), y = y0 + Math.sin(k / 30 * Math.PI) * 60; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      for (let k = 1; k < 30; k += 2) {
        const x = Z.lerp(x0, x1, k / 30), y = y0 + Math.sin(k / 30 * Math.PI) * 60 + 8, tw = 0.75 + 0.25 * Math.sin(t * 2 + k);
        c.save(); c.globalCompositeOperation = 'lighter';
        const gl = c.createRadialGradient(x, y, 1, x, y, 30); gl.addColorStop(0, 'rgba(255,210,130,' + 0.7 * tw + ')'); gl.addColorStop(1, 'rgba(255,170,80,0)');
        c.fillStyle = gl; c.fillRect(x - 30, y - 30, 60, 60); c.restore();
        c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(x, y, 5, 0, 6.283); c.fill();
      }
    }
  };
  // Tisch mit karierter Decke, Kerze in Chianti-Flasche, Tellern
  D.drawTable = function (c, t, plates, cx) {
    cx = cx || 960;
    const top = 790, x0 = cx - 420, x1 = cx + 420;
    c.save();
    c.fillStyle = '#3a1e0e'; c.fillRect(x0 + 60, top + 40, 26, 260); c.fillRect(x1 - 86, top + 40, 26, 260);
    // Decke
    c.beginPath(); c.moveTo(x0 - 30, top); c.lineTo(x1 + 30, top); c.lineTo(x1 + 50, top + 190); c.lineTo(x0 - 50, top + 190); c.closePath();
    c.save(); c.clip();
    c.fillStyle = '#f4ece0'; c.fillRect(x0 - 60, top, x1 - x0 + 120, 200);
    c.fillStyle = 'rgba(200,40,50,0.75)';
    for (let x = x0 - 60; x < x1 + 60; x += 56) c.fillRect(x, top, 28, 200);
    for (let y = top; y < top + 200; y += 56) c.fillRect(x0 - 60, y, x1 - x0 + 120, 28);
    c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(x0 - 60, top + 26, x1 - x0 + 120, 10);
    c.restore();
    c.fillStyle = '#efe4d2'; c.fillRect(x0 - 30, top - 8, x1 - x0 + 60, 12);
    // Teller
    (plates || [0.7, 0.7]).forEach((amt, i) => {
      const px = cx + (i ? 160 : -160), py = top - 6;
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(px, py + 6, 120, 20, 0, 0, 6.283); c.fill();
      c.fillStyle = '#fbfaf6'; c.beginPath(); c.ellipse(px, py, 118, 22, 0, 0, 6.283); c.fill();
      c.strokeStyle = '#d9cbb4'; c.lineWidth = 2; c.beginPath(); c.ellipse(px, py, 92, 15, 0, 0, 6.283); c.stroke();
      if (amt > 0.02) {
        const h = 10 + amt * 34, w = 34 + amt * 54;
        c.fillStyle = '#f2cf7a'; c.beginPath(); c.ellipse(px, py - 2, w, h * 0.55, 0, Math.PI, 0); c.fill();
        c.strokeStyle = '#e0b354'; c.lineWidth = 3;
        for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(px - w * 0.6 + k * w * 0.2, py - h * 0.25, 8 + (k % 3) * 3, Math.PI, 0); c.stroke(); }
        // Artischocken
        for (let k = 0; k < Math.round(amt * 4); k++) { const ax = px - w * 0.5 + k * w * 0.35, ay = py - h * 0.45 - (k % 2) * 6; c.fillStyle = '#7a9a4a'; c.beginPath(); c.ellipse(ax, ay, 12, 9, 0.3, 0, 6.283); c.fill(); c.strokeStyle = '#5a7a34'; c.lineWidth = 2; c.beginPath(); c.moveTo(ax - 8, ay); c.lineTo(ax + 8, ay); c.moveTo(ax - 4, ay - 6); c.lineTo(ax + 4, ay + 6); c.stroke(); }
        c.fillStyle = '#4f8a3c'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(px - 20 + k * 20, py - h * 0.6, 5, 3, k, 0, 6.283); c.fill(); }
        c.fillStyle = 'rgba(255,255,240,0.85)'; for (let k = 0; k < 8; k++) c.fillRect(px - w * 0.5 + k * w * 0.14, py - h * 0.5 + (k % 3) * 3, 4, 2);
      }
    });
    // Weingläser
    for (const gx of [cx - 70, cx + 70]) { c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, top - 4); c.lineTo(gx, top - 44); c.stroke(); c.beginPath(); c.moveTo(gx - 22, top - 4); c.lineTo(gx + 22, top - 4); c.stroke(); c.fillStyle = 'rgba(120,10,30,0.75)'; c.beginPath(); c.moveTo(gx - 22, top - 74); c.quadraticCurveTo(gx - 22, top - 44, gx, top - 44); c.quadraticCurveTo(gx + 22, top - 44, gx + 22, top - 74); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(gx - 24, top - 104); c.quadraticCurveTo(gx - 26, top - 44, gx, top - 44); c.quadraticCurveTo(gx + 26, top - 44, gx + 24, top - 104); c.stroke(); }
    // Chianti-Flasche mit Kerze
    const bx = cx, by = top - 6;
    c.fillStyle = '#c9a050'; c.beginPath(); c.ellipse(bx, by - 40, 40, 44, 0, 0, 6.283); c.fill();
    c.strokeStyle = '#8a6a2a'; c.lineWidth = 2; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(bx + k * 11, by - 80); c.lineTo(bx + k * 11, by); c.stroke(); }
    c.fillStyle = '#2a4a2a'; c.fillRect(bx - 10, by - 130, 20, 52);
    c.fillStyle = '#f6eedc'; c.fillRect(bx - 9, by - 190, 18, 62);
    c.fillStyle = 'rgba(240,230,210,0.9)'; c.beginPath(); c.ellipse(bx - 9, by - 150, 5, 18, 0, 0, 6.283); c.fill();
    const fl = 1 + Math.sin(t * 13) * 0.1 + Math.sin(t * 7.3) * 0.06;
    c.save(); c.globalCompositeOperation = 'lighter';
    const fg = c.createRadialGradient(bx, by - 205, 4, bx, by - 205, 260); fg.addColorStop(0, 'rgba(255,200,110,0.55)'); fg.addColorStop(1, 'rgba(255,150,60,0)');
    c.fillStyle = fg; c.fillRect(bx - 260, by - 465, 520, 520); c.restore();
    c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(bx + Math.sin(t * 5) * 1.5, by - 205, 6 * fl, 15 * fl, 0, 0, 6.283); c.fill();
    c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(bx, by - 201, 3, 7, 0, 0, 6.283); c.fill();
    c.restore();
  };
  D.chair = function (c, x, y, flip) {
    c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1);
    c.fillStyle = '#4a2a16';
    c.fillRect(-90, -250, 16, 300); c.fillRect(-90, -250, 60, 14); c.fillRect(-90, -200, 50, 10); c.fillRect(-90, -150, 50, 10);
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Killesberg bei Nacht – Killesbergturm (Seilnetzturm)
  // ---------------------------------------------------------------------------
  D.killesbergTurm = function (c, x, base, h, t, lit) {
    const top = base - h, r0 = h * 0.16, r1 = h * 0.05;
    c.save();
    c.strokeStyle = 'rgba(30,30,50,0.95)'; c.lineWidth = Math.max(2, h * 0.012);
    c.beginPath(); c.moveTo(x, base); c.lineTo(x, top - h * 0.06); c.stroke();
    // Seilnetz (Hyperboloid)
    c.lineWidth = Math.max(1, h * 0.003); c.strokeStyle = lit ? 'rgba(255,220,160,0.55)' : 'rgba(40,40,60,0.7)';
    for (let k = 0; k < 18; k++) {
      const a = k / 18 * Math.PI * 2;
      c.beginPath(); c.moveTo(x + Math.cos(a) * r0, base); c.lineTo(x + Math.cos(a + 1.6) * r1, top); c.stroke();
      c.beginPath(); c.moveTo(x + Math.cos(a) * r0, base); c.lineTo(x + Math.cos(a - 1.6) * r1, top); c.stroke();
    }
    // Plattformen
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) / 4.6, y = base - h * k, rr = Z.lerp(r0, r1, k) * 1.25;
      c.fillStyle = '#2a2a3c'; c.beginPath(); c.ellipse(x, y, rr, rr * 0.18, 0, 0, 6.283); c.fill();
      if (lit) for (let j = 0; j < 10; j++) { const a = j / 10 * 6.283 + t * 0.2; const lx = x + Math.cos(a) * rr * 0.95, ly = y + Math.sin(a) * rr * 0.17; c.fillStyle = 'rgba(255,214,140,' + (0.6 + 0.4 * Math.sin(t * 2 + j + i)) + ')'; c.beginPath(); c.arc(lx, ly, Math.max(1.5, h * 0.005), 0, 6.283); c.fill(); }
    }
    if (lit) {
      c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(x, base - h * 0.5, 10, x, base - h * 0.5, h * 0.7); gl.addColorStop(0, 'rgba(255,190,110,0.18)'); gl.addColorStop(1, 'rgba(255,160,80,0)');
      c.fillStyle = gl; c.fillRect(x - h, base - h * 1.2, h * 2, h * 1.4);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#ff3b3b'; if (Math.sin(t * 3) > 0) { c.beginPath(); c.arc(x, top - h * 0.06, Math.max(2, h * 0.008), 0, 6.283); c.fill(); }
    }
    c.restore();
  };
  // Parallax-Ebene Park (Silhouetten-Bäume, Hügel, Turm), Länge W
  D.buildPark = function () {
    if (cache.park) return cache.park;
    const W = 4200, H = 700, cv = Z.mkCanvas(W, H); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(8);
    const hy = x => 420 + Math.sin(x / 600) * 40 + Math.sin(x / 210) * 12;
    let gr = c.createLinearGradient(0, 380, 0, H); gr.addColorStop(0, '#1c2a3a'); gr.addColorStop(1, '#0f1824');
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, hy(x)); c.lineTo(W, H); c.fill();
    for (let i = 0; i < 70; i++) {
      const x = r() * W, y = hy(x) + 6, s = 0.6 + r() * 0.9;
      c.fillStyle = Z.mix('#13202c', '#1a2a36', r());
      if (r() < 0.4) { c.beginPath(); c.moveTo(x - 26 * s, y); c.lineTo(x, y - 140 * s); c.lineTo(x + 26 * s, y); c.fill(); }
      else { c.fillRect(x - 4 * s, y - 50 * s, 8 * s, 50 * s); c.beginPath(); c.arc(x, y - 80 * s, 44 * s, 0, 6.283); c.arc(x - 30 * s, y - 60 * s, 30 * s, 0, 6.283); c.arc(x + 30 * s, y - 60 * s, 30 * s, 0, 6.283); c.fill(); }
    }
    cache.park = { cv, w: W, h: H, hy };
    return cache.park;
  };
  D.lamp = function (c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#1a1e28'; c.fillRect(-5, -230, 10, 230); c.fillRect(-18, -8, 36, 8);
    c.beginPath(); c.moveTo(-22, -230); c.lineTo(22, -230); c.lineTo(14, -270); c.lineTo(-14, -270); c.closePath(); c.fill();
    c.fillStyle = '#ffe2a0'; c.fillRect(-12, -262, 24, 30);
    c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(0, -246, 4, 0, -246, 220); gl.addColorStop(0, 'rgba(255,210,140,0.28)'); gl.addColorStop(1, 'rgba(255,170,90,0)');
    c.fillStyle = gl; c.fillRect(-220, -466, 440, 440);
    const pg = c.createRadialGradient(0, 0, 4, 0, 0, 160); pg.addColorStop(0, 'rgba(255,200,120,0.3)'); pg.addColorStop(1, 'rgba(255,170,90,0)');
    c.fillStyle = pg; c.save(); c.scale(1, 0.25); c.beginPath(); c.arc(0, 0, 160, 0, 6.283); c.fill(); c.restore();
    c.restore();
  };
  D.moon = function (c, x, y, r) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const g2 = c.createRadialGradient(x, y, r * 0.5, x, y, r * 5); g2.addColorStop(0, 'rgba(220,230,255,0.35)'); g2.addColorStop(1, 'rgba(200,210,255,0)');
    c.fillStyle = g2; c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); c.restore();
    c.fillStyle = '#f4f2e6'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(190,190,180,0.5)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.22], [0.25, 0.2, 0.16], [0.1, -0.35, 0.1]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, 6.283); c.fill(); }
  };

  // ---------------------------------------------------------------------------
  // Mercedes-Benz W212 (E-Klasse, silber) – Frontansicht
  // ---------------------------------------------------------------------------
  D.drawW212 = function (c, cx, by, W, t, interior, opt) {
    opt = opt || {};
    const X = k => cx + k * W, Y = k => by - k * W;
    const nk = opt.night || 0, M = col => Z.mix(Z.mix(col, '#5a6170', 0.18), '#232a48', nk * 0.5);
    const silver = c.createLinearGradient(0, Y(0.52), 0, Y(0.02));
    silver.addColorStop(0, M('#dfe4ea')); silver.addColorStop(0.3, M('#9aa3ad')); silver.addColorStop(0.5, M('#c9d0d8')); silver.addColorStop(0.75, M('#8d959f')); silver.addColorStop(1, M('#4f565f'));
    c.save();
    // Schatten
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(cx, by + 4, W * 0.56, W * 0.035, 0, 0, 6.283); c.fill();
    // Reifen
    c.fillStyle = '#121216';
    for (const s of [-1, 1]) { F_round(c, X(s * 0.43) - W * 0.06, Y(0.13), W * 0.12, W * 0.13, W * 0.025); c.fill(); }
    // Dach + A-Säulen
    c.fillStyle = silver;
    c.beginPath();
    c.moveTo(X(-0.41), Y(0.33)); c.lineTo(X(-0.315), Y(0.53)); c.quadraticCurveTo(X(0), Y(0.555), X(0.315), Y(0.53)); c.lineTo(X(0.41), Y(0.33)); c.closePath(); c.fill();
    // Windschutzscheibe (Innenraum)
    const glass = () => { c.beginPath(); c.moveTo(X(-0.375), Y(0.335)); c.lineTo(X(-0.295), Y(0.515)); c.quadraticCurveTo(X(0), Y(0.535), X(0.295), Y(0.515)); c.lineTo(X(0.375), Y(0.335)); c.closePath(); };
    c.save(); glass(); c.clip();
    const ig = c.createLinearGradient(0, Y(0.53), 0, Y(0.33)); ig.addColorStop(0, '#0d0e14'); ig.addColorStop(1, '#1a1c26');
    c.fillStyle = ig; c.fillRect(X(-0.4), Y(0.56), W * 0.8, W * 0.25);
    // Kopfstützen / Sitze
    for (const s of [-1, 1]) { c.fillStyle = '#20222a'; F_round(c, X(s * 0.15) - W * 0.07, Y(0.475), W * 0.14, W * 0.13, W * 0.03); c.fill(); }
    if (interior) interior(c);
    // Armaturenbrett
    const dg = c.createLinearGradient(0, Y(0.385), 0, Y(0.33)); dg.addColorStop(0, '#24262e'); dg.addColorStop(1, '#0e0f13');
    c.fillStyle = dg; c.beginPath(); c.moveTo(X(-0.4), Y(0.33)); c.lineTo(X(-0.4), Y(0.37)); c.quadraticCurveTo(X(0), Y(0.395), X(0.4), Y(0.37)); c.lineTo(X(0.4), Y(0.33)); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,150,60,0.75)'; for (let k = -3; k <= 3; k++) c.fillRect(X(k * 0.03) - 3, Y(0.362), 6, 2);
    // Lenkrad (Fahrer = von vorne rechts)
    c.strokeStyle = '#0a0a0c'; c.lineWidth = W * 0.012; c.beginPath(); c.ellipse(X(0.15), Y(0.375), W * 0.075, W * 0.03, 0, Math.PI, 0); c.stroke();
    c.fillStyle = '#c0c6ce'; c.beginPath(); c.arc(X(0.15), Y(0.36), W * 0.008, 0, 6.283); c.fill();
    // Innenspiegel
    c.fillStyle = '#0c0d10'; c.fillRect(X(0) - 2, Y(0.535), 4, W * 0.02); F_round(c, X(-0.05), Y(0.515), W * 0.1, W * 0.025, 6); c.fill();
    // Spiegelungen
    const rg = c.createLinearGradient(X(-0.4), Y(0.53), X(0.4), Y(0.33));
    const sky = opt.sky || 'rgba(120,140,200,0.18)';
    rg.addColorStop(0, sky); rg.addColorStop(0.5, 'rgba(255,255,255,0)'); rg.addColorStop(1, sky);
    c.fillStyle = rg; c.fillRect(X(-0.4), Y(0.56), W * 0.8, W * 0.25);
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.beginPath(); c.moveTo(X(-0.26), Y(0.52)); c.lineTo(X(-0.16), Y(0.52)); c.lineTo(X(-0.3), Y(0.34)); c.lineTo(X(-0.38), Y(0.34)); c.fill();
    c.beginPath(); c.moveTo(X(0.1), Y(0.525)); c.lineTo(X(0.14), Y(0.525)); c.lineTo(X(0.04), Y(0.34)); c.lineTo(X(0), Y(0.34)); c.fill();
    c.restore();
    c.strokeStyle = '#1a1c22'; c.lineWidth = W * 0.008; glass(); c.stroke();
    // Spiegel
    for (const s of [-1, 1]) { c.fillStyle = silver; c.beginPath(); c.ellipse(X(s * 0.47), Y(0.36), W * 0.04, W * 0.025, s * 0.2, 0, 6.283); c.fill(); c.fillStyle = '#1a1c22'; c.fillRect(X(s * 0.43) - 4, Y(0.35), 8, 10); }
    // Motorhaube (Perspektive)
    c.fillStyle = silver;
    c.beginPath(); c.moveTo(X(-0.43), Y(0.27)); c.lineTo(X(-0.39), Y(0.335)); c.lineTo(X(0.39), Y(0.335)); c.lineTo(X(0.43), Y(0.27)); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * 0.12), Y(0.33)); c.lineTo(X(s * 0.16), Y(0.275)); c.stroke(); }
    // Haubenstern
    { const hx = cx, hy = Y(0.3); c.strokeStyle = '#eef2f6'; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy - W * 0.022, W * 0.016, 0, 6.283); c.stroke();
      for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * 2.094; c.beginPath(); c.moveTo(hx, hy - W * 0.022); c.lineTo(hx + Math.cos(a) * W * 0.016, hy - W * 0.022 + Math.sin(a) * W * 0.016); c.stroke(); }
      c.fillStyle = '#c9d0d8'; c.fillRect(hx - 3, hy - W * 0.006, 6, W * 0.008); }
    // Frontkörper
    c.fillStyle = silver;
    F_round(c, X(-0.5), Y(0.275), W, W * 0.225, W * 0.05); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(X(-0.46), Y(0.27), W * 0.92, 3);
    c.strokeStyle = 'rgba(40,45,55,0.35)'; c.lineWidth = 2;
    for (const s2 of [-1, 1]) { c.beginPath(); c.moveTo(X(s2 * 0.49), Y(0.15)); c.quadraticCurveTo(X(s2 * 0.42), Y(0.14), X(s2 * 0.3), Y(0.14)); c.stroke(); }
    // Scheinwerfer (W212 Vor-Mopf: Doppelscheinwerfer)
    for (const s of [-1, 1]) {
      c.save(); c.translate(X(s * 0.33), Y(0.215));
      c.fillStyle = '#1b1f26'; c.beginPath(); c.moveTo(-W * 0.12, -W * 0.035); c.lineTo(W * 0.12, -W * 0.03); c.lineTo(W * 0.1 * 1, W * 0.03); c.lineTo(-W * 0.1, W * 0.035); c.closePath(); c.fill();
      for (const k of [-1, 1]) {
        const lx = k * s * W * 0.055 * -1;
        const lg = c.createRadialGradient(lx, 0, 2, lx, 0, W * 0.04); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.5, opt.lights ? '#fff4d6' : '#c9d2dc'); lg.addColorStop(1, '#5a6470');
        c.fillStyle = lg; c.beginPath(); c.ellipse(lx, 0, W * 0.045, W * 0.026, 0, 0, 6.283); c.fill();
      }
      c.restore();
      if (opt.lights) {
        c.save(); c.globalCompositeOperation = 'lighter';
        const bg = c.createRadialGradient(X(s * 0.33), Y(0.215), 6, X(s * 0.33), Y(0.215), W * 0.35); bg.addColorStop(0, 'rgba(255,245,215,0.32)'); bg.addColorStop(1, 'rgba(255,240,200,0)');
        c.fillStyle = bg; c.fillRect(X(s * 0.33) - W * 0.35, Y(0.215) - W * 0.35, W * 0.7, W * 0.7); c.restore();
      }
    }
    // Kühlergrill mit Stern
    c.fillStyle = '#1a1d24'; c.beginPath(); c.moveTo(X(-0.13), Y(0.255)); c.lineTo(X(0.13), Y(0.255)); c.lineTo(X(0.12), Y(0.16)); c.lineTo(X(-0.12), Y(0.16)); c.closePath(); c.fill();
    c.strokeStyle = '#e6ebf0'; c.lineWidth = W * 0.007; c.stroke();
    for (let k = 1; k <= 3; k++) { const y = Z.lerp(Y(0.255), Y(0.16), k / 4); c.beginPath(); c.moveTo(X(-0.125) + k, y); c.lineTo(X(0.125) - k, y); c.stroke(); }
    const sx = cx, sy = Y(0.207), sr = W * 0.038;
    c.fillStyle = '#e8edf2'; c.beginPath(); c.arc(sx, sy, sr, 0, 6.283); c.fill();
    c.fillStyle = '#2a2e36'; c.beginPath(); c.arc(sx, sy, sr * 0.82, 0, 6.283); c.fill();
    c.fillStyle = '#f4f7fa';
    for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 3; c.beginPath(); c.moveTo(sx + Math.cos(a) * sr * 0.8, sy + Math.sin(a) * sr * 0.8); c.lineTo(sx + Math.cos(a + 1.2) * sr * 0.12, sy + Math.sin(a + 1.2) * sr * 0.12); c.lineTo(sx + Math.cos(a - 1.2) * sr * 0.12, sy + Math.sin(a - 1.2) * sr * 0.12); c.fill(); }
    // Stoßfänger, Lufteinlass, Nebel
    c.fillStyle = '#16181e'; c.beginPath(); c.moveTo(X(-0.3), Y(0.13)); c.lineTo(X(0.3), Y(0.13)); c.lineTo(X(0.26), Y(0.085)); c.lineTo(X(-0.26), Y(0.085)); c.closePath(); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = '#1a1d24'; c.beginPath(); c.ellipse(X(s * 0.4), Y(0.11), W * 0.035, W * 0.018, 0, 0, 6.283); c.fill(); c.fillStyle = opt.lights ? '#fff1c8' : '#9aa4ae'; c.beginPath(); c.ellipse(X(s * 0.4), Y(0.11), W * 0.02, W * 0.01, 0, 0, 6.283); c.fill(); }
    // Kennzeichen
    const pw = W * 0.2, ph = W * 0.045, px = cx - pw / 2, py = Y(0.075);
    c.fillStyle = '#f6f6f2'; F_round(c, px, py, pw, ph, 4); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#1d3f9a'; c.fillRect(px + 2, py + 2, ph * 0.55, ph - 4);
    c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(px + 2 + ph * 0.27, py + ph * 0.38, ph * 0.12, 0, 6.283); c.fill();
    c.fillStyle = '#111'; c.font = '700 ' + Math.round(ph * 0.72) + 'px "Arial Narrow", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('S·OP 212', px + pw / 2 + ph * 0.25, py + ph / 2 + 1);
    // Glanz
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = opt.glint || 'rgba(255,220,180,0.10)'; c.fillRect(X(-0.5), Y(0.275), W, W * 0.05);
    c.restore();
  };
  function F_round(c, x, y, w, h, r) { Z.fx.roundRect(c, x, y, w, h, r); }
})(typeof window !== 'undefined' ? window : globalThis);
