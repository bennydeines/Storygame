/* WIR ZWEI – Szenen für Kapitel 9 (Teenscamp): Camp-Gelände bei Tag, Theaterbühne im großen Zelt,
 * Publikum (gecachte Silhouetten), Bühnenlicht, Prom-Deko mit Discokugel, Lagerfeuer bei Nacht. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_camp = 7;
  const K = Z.camp = {};
  const cache = {};

  // ---------------------------------------------------------------------------
  // Kleine Zeichenhelfer
  // ---------------------------------------------------------------------------
  function lin(c, x0, y0, x1, y1, stops) { const gr = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; }
  function pine(c, x, y, h, col, col2) {
    c.fillStyle = col2 || col; c.fillRect(x - h * 0.025, y - h * 0.14, h * 0.05, h * 0.14);
    for (let i = 0; i < 4; i++) {
      const ty = y - h + i * h * 0.2, bw = h * (0.12 + i * 0.075);
      c.fillStyle = i % 2 ? col : (col2 || col);
      c.beginPath(); c.moveTo(x, ty); c.quadraticCurveTo(x + bw * 0.5, ty + h * 0.2, x + bw, ty + h * 0.32); c.lineTo(x - bw, ty + h * 0.32); c.quadraticCurveTo(x - bw * 0.5, ty + h * 0.2, x, ty); c.fill();
    }
  }
  function forest(c, y, n, hMin, hMax, col, col2, seed) {
    const r = Z.rng(seed);
    for (let i = 0; i < n; i++) pine(c, r() * 2000 - 40, y + r() * 30, hMin + r() * (hMax - hMin), col, col2);
  }
  function cloud(c, x, y, s, a) {
    c.fillStyle = 'rgba(255,255,255,' + a + ')';
    for (const [dx, dy, r] of [[0, 0, 40], [38, -14, 46], [80, 0, 38], [42, 12, 40], [-30, 8, 28]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 6.283); c.fill(); }
  }
  function domeTent(c, x, y, w, col, night) {
    const h = w * 0.55;
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(x, y + 4, w * 0.62, w * 0.08, 0, 0, 6.283); c.fill();
    c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, [[0, Z.shade(col, night ? -0.55 : 0.12)], [0.55, Z.shade(col, night ? -0.62 : -0.05)], [1, Z.shade(col, night ? -0.75 : -0.35)]]);
    c.beginPath(); c.moveTo(x - w / 2, y); c.bezierCurveTo(x - w / 2, y - h * 0.9, x - w * 0.18, y - h * 1.1, x, y - h); c.bezierCurveTo(x + w * 0.18, y - h * 1.1, x + w / 2, y - h * 0.9, x + w / 2, y); c.closePath(); c.fill();
    c.strokeStyle = Z.shade(col, night ? -0.8 : -0.45); c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - w * 0.22, y); c.quadraticCurveTo(x - w * 0.24, y - h * 0.7, x, y - h); c.quadraticCurveTo(x + w * 0.24, y - h * 0.7, x + w * 0.22, y); c.stroke();
    c.fillStyle = night ? 'rgba(10,8,14,0.85)' : Z.shade(col, -0.55);
    c.beginPath(); c.moveTo(x - w * 0.14, y); c.quadraticCurveTo(x, y - h * 0.95, x + w * 0.14, y); c.fill();
    c.strokeStyle = 'rgba(255,255,255,' + (night ? 0.08 : 0.35) + ')'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - h * 0.82); c.lineTo(x, y - 4); c.stroke();
  }
  function bigTent(c, x, gy, w, h, night) {
    const wallH = h * 0.42, top = gy - wallH, peak = gy - h;
    const red = night ? '#4a1620' : '#c8323e', cream = night ? '#5a4c48' : '#f4ead8';
    // Dach
    const n = 14;
    for (let i = 0; i < n; i++) {
      const x0 = x - w / 2 + (w / n) * i, x1 = x0 + w / n;
      c.fillStyle = i % 2 ? red : cream;
      c.beginPath(); c.moveTo(x, peak); c.lineTo(x0, top); c.lineTo(x1, top); c.closePath(); c.fill();
    }
    c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, [[0, 'rgba(0,0,0,0.25)'], [0.45, 'rgba(255,255,255,0.08)'], [1, 'rgba(0,0,0,0.35)']]);
    c.beginPath(); c.moveTo(x, peak); c.lineTo(x - w / 2, top); c.lineTo(x + w / 2, top); c.closePath(); c.fill();
    // Wände
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? cream : red; c.fillRect(x - w / 2 + (w / n) * i, top, w / n + 1, wallH); }
    c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, [[0, 'rgba(0,0,0,0.35)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.4)']]); c.fillRect(x - w / 2, top, w, wallH);
    // Wimpelkante
    for (let i = 0; i < n * 2; i++) { const sx = x - w / 2 + (w / (n * 2)) * i; c.fillStyle = i % 2 ? red : '#e8b33a'; c.beginPath(); c.moveTo(sx, top); c.lineTo(sx + w / (n * 2), top); c.lineTo(sx + w / (n * 4), top + 26); c.fill(); }
    // Eingang
    c.fillStyle = night ? '#120608' : '#2a0c10';
    c.beginPath(); c.moveTo(x - 70, gy); c.lineTo(x - 50, top + 40); c.lineTo(x + 50, top + 40); c.lineTo(x + 70, gy); c.fill();
    if (night) { c.fillStyle = 'rgba(255,170,90,0.25)'; c.fillRect(x - 46, top + 50, 92, gy - top - 50); }
    c.fillStyle = red; c.beginPath(); c.moveTo(x - 72, top + 34); c.quadraticCurveTo(x - 30, top + 120, x - 74, gy); c.lineTo(x - 90, gy); c.lineTo(x - 90, top + 34); c.fill();
    c.beginPath(); c.moveTo(x + 72, top + 34); c.quadraticCurveTo(x + 30, top + 120, x + 74, gy); c.lineTo(x + 90, gy); c.lineTo(x + 90, top + 34); c.fill();
    // Fahne
    c.strokeStyle = '#3a2a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, peak); c.lineTo(x, peak - 70); c.stroke();
    c.fillStyle = '#ffcf3a'; c.beginPath(); c.moveTo(x, peak - 70); c.lineTo(x + 56, peak - 56); c.lineTo(x, peak - 42); c.fill();
  }

  // ---------------------------------------------------------------------------
  // Camp-Gelände bei Tag
  // ---------------------------------------------------------------------------
  K.buildCampDay = function () {
    if (cache.day) return cache.day;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d');
    c.fillStyle = lin(c, 0, 0, 0, 760, [[0, '#5aa2e6'], [0.6, '#a6d3f2'], [1, '#f3e7c8']]); c.fillRect(0, 0, 1920, 1080);
    const sg = c.createRadialGradient(1560, 170, 10, 1560, 170, 320); sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(0.12, 'rgba(255,240,190,0.9)'); sg.addColorStop(1, 'rgba(255,240,190,0)');
    c.fillStyle = sg; c.fillRect(1200, 0, 720, 520);
    cloud(c, 260, 140, 1.3, 0.85); cloud(c, 760, 90, 0.9, 0.7); cloud(c, 1180, 200, 1.1, 0.6); cloud(c, 1780, 330, 0.7, 0.5);
    // Hügel
    c.fillStyle = '#8fb6c8'; c.beginPath(); c.moveTo(0, 620); c.quadraticCurveTo(420, 470, 860, 590); c.quadraticCurveTo(1300, 470, 1920, 600); c.lineTo(1920, 760); c.lineTo(0, 760); c.fill();
    forest(c, 640, 70, 90, 150, '#4f7f6a', '#5a8c72', 3);
    forest(c, 700, 60, 130, 210, '#2f5a43', '#3a6a4f', 7);
    // Wiese
    c.fillStyle = lin(c, 0, 690, 0, 1080, [[0, '#7fb04e'], [0.5, '#6a9c3e'], [1, '#4f7c2c']]);
    c.beginPath(); c.moveTo(0, 720); c.quadraticCurveTo(960, 680, 1920, 720); c.lineTo(1920, 1080); c.lineTo(0, 1080); c.fill();
    // Grashalme
    const r = Z.rng(4);
    for (let i = 0; i < 380; i++) { const x = r() * 1920, y = 760 + r() * 320, h = 8 + r() * 18 * (y / 1080); c.strokeStyle = r() < 0.5 ? '#5f8f36' : '#86ba56'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 8, y - h); c.stroke(); }
    bigTent(c, 1320, 790, 620, 430, false);
    domeTent(c, 300, 800, 190, '#e07a2e'); domeTent(c, 520, 815, 160, '#3f7fc8'); domeTent(c, 1820, 820, 180, '#3aa070'); domeTent(c, 120, 850, 220, '#7a4ac8');
    // Lichterkette zwischen Pfosten
    c.strokeStyle = '#4a3324'; c.lineWidth = 6;
    for (const px of [640, 980]) { c.beginPath(); c.moveTo(px, 880); c.lineTo(px, 640); c.stroke(); }
    c.strokeStyle = 'rgba(40,30,20,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(640, 650); c.quadraticCurveTo(810, 720, 980, 650); c.stroke();
    for (let i = 0; i < 9; i++) { const k = i / 8, bx = 640 + 340 * k, by = 650 + Math.sin(k * Math.PI) * 35; c.fillStyle = ['#ff6b6b', '#ffd93a', '#6bd0ff', '#9aff8a'][i % 4]; c.fillRect(bx - 9, by + 2, 18, 12); }
    // Holzschild
    c.fillStyle = '#5a3a22'; c.fillRect(1556, 760, 12, 200); c.fillRect(1772, 760, 12, 200);
    c.fillStyle = lin(c, 0, 750, 0, 850, [[0, '#a8743e'], [1, '#7a4f2a']]); Z.fx.roundRect(c, 1520, 750, 300, 96, 10); c.fill();
    c.strokeStyle = '#4a2e18'; c.lineWidth = 3; c.stroke();
    c.font = '900 48px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff1d0'; c.fillText('TEENSCAMP', 1670, 800);
    c.font = '700 20px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,241,208,0.8)'; c.fillText('Mitarbeiter-Eingang →', 1670, 870);
    // Weg
    c.fillStyle = 'rgba(214,190,140,0.75)'; c.beginPath(); c.moveTo(860, 1080); c.quadraticCurveTo(900, 900, 1240, 800); c.lineTo(1400, 800); c.quadraticCurveTo(1100, 900, 1200, 1080); c.fill();
    cache.day = cv; return cv;
  };

  // ---------------------------------------------------------------------------
  // Bühne im großen Zelt
  // ---------------------------------------------------------------------------
  K.STAGE_Y = 800;
  K.buildStage = function () {
    if (cache.stage) return cache.stage;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d');
    // Zeltplane innen: Streifen laufen zur Spitze
    c.fillStyle = '#1a0710'; c.fillRect(0, 0, 1920, 1080);
    const n = 22, px = 960, py = -420;
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI * 0.12 + (Math.PI * 0.76 / n) * i, a1 = a0 + Math.PI * 0.76 / n;
      c.fillStyle = i % 2 ? '#3a0f1c' : '#2a1a1e';
      c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a0) * 2600, py + Math.sin(a0) * 2600); c.lineTo(px + Math.cos(a1) * 2600, py + Math.sin(a1) * 2600); c.closePath(); c.fill();
    }
    const dg = c.createRadialGradient(960, 520, 100, 960, 520, 1200); dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(6,0,4,0.75)');
    c.fillStyle = dg; c.fillRect(0, 0, 1920, 1080);
    // Kulisse: Schulflur der "Westside High"
    const bx = 330, by = 210, bw = 1260, bh = 440;
    c.fillStyle = lin(c, 0, by, 0, by + bh, [[0, '#d9d2b8'], [1, '#b8ae90']]); c.fillRect(bx, by, bw, bh);
    c.fillStyle = '#8a7e64'; c.fillRect(bx, by + bh - 60, bw, 60);
    c.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = bx; x < bx + bw; x += 90) c.fillRect(x, by + bh - 60, 2, 60);
    // Spinde
    const lockCol = ['#3f6f9a', '#4a7aa5'];
    for (let i = 0; i < 16; i++) {
      if (i >= 6 && i <= 9) continue;
      const lx = bx + 30 + i * 75, ly = by + 140, lw = 70, lh = 240;
      c.fillStyle = lin(c, lx, 0, lx + lw, 0, [[0, Z.shade(lockCol[i % 2], 0.08)], [1, Z.shade(lockCol[i % 2], -0.2)]]); c.fillRect(lx, ly, lw, lh);
      c.strokeStyle = 'rgba(15,25,40,0.6)'; c.lineWidth = 2; c.strokeRect(lx + 1, ly + 1, lw - 2, lh - 2);
      c.fillStyle = 'rgba(15,25,40,0.55)'; for (let v = 0; v < 4; v++) c.fillRect(lx + 16, ly + 18 + v * 9, lw - 32, 4);
      c.fillStyle = '#c8ccd4'; c.fillRect(lx + lw - 16, ly + 110, 6, 26);
      if (i === 3) { c.fillStyle = '#ff7aa8'; c.font = '700 22px "Segoe UI"'; c.textAlign = 'center'; c.fillText('♥', lx + lw / 2, ly + 80); }
    }
    // Pokalvitrine in der Mitte
    const tx = bx + 30 + 6 * 75, tw = 4 * 75 - 5;
    c.fillStyle = '#6a4626'; c.fillRect(tx, by + 120, tw, 260);
    c.fillStyle = 'rgba(190,220,240,0.35)'; c.fillRect(tx + 12, by + 132, tw - 24, 236);
    c.fillStyle = '#6a4626'; c.fillRect(tx + 12, by + 250, tw - 24, 8);
    for (let k = 0; k < 4; k++) { const cx = tx + 50 + k * 64; c.fillStyle = '#e8b33a'; c.beginPath(); c.moveTo(cx - 14, by + 190); c.lineTo(cx + 14, by + 190); c.lineTo(cx + 6, by + 226); c.lineTo(cx - 6, by + 226); c.fill(); c.fillRect(cx - 3, by + 226, 6, 14); c.fillRect(cx - 12, by + 240, 24, 8); }
    c.fillStyle = '#c0c4cc'; c.beginPath(); c.arc(tx + 80, by + 310, 22, 0, 6.283); c.fill(); c.fillStyle = '#8a5a2a'; c.beginPath(); c.ellipse(tx + 190, by + 312, 34, 20, 0.3, 0, 6.283); c.fill();
    // Banner
    c.fillStyle = '#7a1a2e'; c.fillRect(bx + 360, by + 30, 540, 70);
    c.font = '900 46px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe9a8'; c.fillText('WESTSIDE HIGH', bx + 630, by + 66);
    c.fillStyle = '#e8b33a'; c.beginPath(); c.moveTo(bx + 360, by + 100); c.lineTo(bx + 390, by + 100); c.lineTo(bx + 360, by + 120); c.fill(); c.beginPath(); c.moveTo(bx + 900, by + 100); c.lineTo(bx + 870, by + 100); c.lineTo(bx + 900, by + 120); c.fill();
    // Uhr
    c.fillStyle = '#f8f4ea'; c.beginPath(); c.arc(bx + 120, by + 70, 38, 0, 6.283); c.fill(); c.strokeStyle = '#3a3a3a'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(bx + 120, by + 70); c.lineTo(bx + 120, by + 46); c.moveTo(bx + 120, by + 70); c.lineTo(bx + 138, by + 76); c.stroke();
    // Pappkulisse-Kante & Schatten
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(bx + bw, by + 12, 14, bh); c.strokeStyle = 'rgba(80,60,40,0.8)'; c.lineWidth = 3; c.strokeRect(bx, by, bw, bh);
    // Bühnenboden (Perspektive)
    const fy0 = 640, fy1 = 840;
    c.fillStyle = lin(c, 0, fy0, 0, fy1, [[0, '#5a3a22'], [1, '#8a5a32']]);
    c.beginPath(); c.moveTo(300, fy0); c.lineTo(1620, fy0); c.lineTo(1800, fy1); c.lineTo(120, fy1); c.fill();
    c.strokeStyle = 'rgba(30,14,6,0.45)'; c.lineWidth = 2;
    for (let i = 0; i <= 26; i++) { const k = i / 26; c.beginPath(); c.moveTo(300 + 1320 * k, fy0); c.lineTo(120 + 1680 * k, fy1); c.stroke(); }
    for (const y of [670, 710, 760, 815]) { const k = (y - fy0) / (fy1 - fy0); c.beginPath(); c.moveTo(300 - 180 * k, y); c.lineTo(1620 + 180 * k, y); c.stroke(); }
    c.fillStyle = 'rgba(255,220,170,0.08)'; c.beginPath(); c.ellipse(960, 740, 600, 60, 0, 0, 6.283); c.fill();
    // Bühnenkante
    c.fillStyle = lin(c, 0, fy1, 0, fy1 + 80, [[0, '#2a140c'], [1, '#120806']]); c.fillRect(100, fy1, 1720, 80);
    c.fillStyle = '#c89a4a'; c.fillRect(100, fy1, 1720, 5);
    for (let x = 160; x < 1800; x += 180) { c.fillStyle = '#3a2214'; c.beginPath(); c.arc(x, fy1 + 30, 9, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,200,120,0.6)'; c.beginPath(); c.arc(x, fy1 + 30, 4, 0, 6.283); c.fill(); }
    // Vorhänge
    const curtain = (x0, x1, dir) => {
      const w = x1 - x0;
      c.fillStyle = '#5a0c1a'; c.fillRect(x0, 0, w, fy1);
      for (let i = 0; i < 9; i++) {
        const fx = x0 + (w / 9) * i;
        c.fillStyle = lin(c, fx, 0, fx + w / 9, 0, [[0, '#4a0814'], [0.5, '#9a1a30'], [1, '#4a0814']]);
        c.beginPath(); c.moveTo(fx, 0); c.lineTo(fx + w / 9, 0); c.lineTo(fx + w / 9 + dir * (i * 4), fy1); c.lineTo(fx + dir * (i * 4), fy1); c.fill();
      }
      c.fillStyle = '#e8b33a'; c.fillRect(dir > 0 ? x1 - 20 : x0 + 6, 520, 14, 40);
    };
    curtain(0, 300, -1); curtain(1620, 1920, 1);
    // Volant oben
    c.fillStyle = lin(c, 0, 0, 0, 170, [[0, '#4a0814'], [1, '#8a1426']]); c.fillRect(0, 0, 1920, 150);
    for (let i = 0; i < 16; i++) { const sx = i * 120; c.fillStyle = '#7a1022'; c.beginPath(); c.moveTo(sx, 150); c.quadraticCurveTo(sx + 60, 220, sx + 120, 150); c.fill(); }
    c.fillStyle = '#e8b33a'; c.fillRect(0, 146, 1920, 6);
    for (let i = 0; i < 16; i++) { c.fillStyle = '#e8b33a'; c.beginPath(); c.arc(i * 120 + 60, 188, 6, 0, 6.283); c.fill(); }
    // Traverse mit Scheinwerfern
    c.fillStyle = '#26262c'; c.fillRect(140, 60, 1640, 14); c.fillRect(140, 92, 1640, 6);
    c.strokeStyle = '#3a3a44'; c.lineWidth = 3; for (let x = 140; x < 1780; x += 40) { c.beginPath(); c.moveTo(x, 66); c.lineTo(x + 20, 96); c.lineTo(x + 40, 66); c.stroke(); }
    for (let i = 0; i < 8; i++) { const lx = 260 + i * 200; c.fillStyle = '#111116'; Z.fx.roundRect(c, lx - 22, 96, 44, 50, 8); c.fill(); c.fillStyle = 'rgba(255,240,210,0.9)'; c.beginPath(); c.ellipse(lx, 144, 16, 6, 0, 0, 6.283); c.fill(); }
    // Zuschauerbereich (dunkel)
    c.fillStyle = lin(c, 0, 920, 0, 1080, [[0, '#120610'], [1, '#07020a']]); c.fillRect(0, 920, 1920, 160);
    cache.stage = cv; return cv;
  };

  // Lichtkegel von der Traverse (additiv)
  K.drawBeams = function (c, t, mood, cols) {
    if (mood <= 0.02) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) {
      const sx = 260 + k * 280, ang = Math.sin(t * (0.5 + k * 0.11) + k * 1.7) * 0.42;
      const tx = sx + Math.sin(ang) * 760, ty = 860;
      const col = cols[k % cols.length];
      const gr = c.createLinearGradient(sx, 140, tx, ty);
      gr.addColorStop(0, 'rgba(' + col + ',' + (0.3 * mood) + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
      c.fillStyle = gr;
      const nx = Math.cos(ang) * 110;
      c.beginPath(); c.moveTo(sx - 12, 140); c.lineTo(sx + 12, 140); c.lineTo(tx + nx, ty); c.lineTo(tx - nx, ty); c.fill();
    }
    c.restore();
  };
  // Verfolger-Spot auf eine Figur
  K.drawSpot = function (c, x, y, k, col) {
    if (k <= 0.01) return;
    col = col || '255,240,215';
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createLinearGradient(0, 120, 0, y);
    gr.addColorStop(0, 'rgba(' + col + ',0)'); gr.addColorStop(1, 'rgba(' + col + ',' + 0.22 * k + ')');
    c.fillStyle = gr; c.beginPath(); c.moveTo(x - 24, 120); c.lineTo(x + 24, 120); c.lineTo(x + 150, y); c.lineTo(x - 150, y); c.fill();
    const spr = Z.fx.blurSprite('campPool', 0, 0, 0, null, () => {
      const cv = Z.mkCanvas(400, 400), x2 = cv.getContext('2d');
      const pg = x2.createRadialGradient(200, 200, 4, 200, 200, 200); pg.addColorStop(0, 'rgba(255,240,215,0.5)'); pg.addColorStop(1, 'rgba(255,240,215,0)');
      x2.fillStyle = pg; x2.fillRect(0, 0, 400, 400); return { cv, ox: 200, oy: 200 };
    });
    c.globalAlpha = k; c.translate(x, y); c.scale(0.9, 0.24); Z.fx.drawSprite(c, spr, 0, 0);
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Publikum: Rücken von Teenagern (Sprites), wippt mit der Stimmung
  // ---------------------------------------------------------------------------
  const HOOD = ['#2a2440', '#3a1a2a', '#1e2e3a', '#2e2a22', '#3a2a40', '#1a2a24'];
  K.makeAudience = function (seed) {
    const r = Z.rng(seed || 9), out = [];
    const rows = [[11, 940, 0.62], [13, 1000, 0.8], [12, 1072, 1.0]];
    rows.forEach(([n, y, s], ri) => {
      for (let i = 0; i < n; i++) out.push({ x: (i + 0.5) * (1920 / n) + (r() - 0.5) * 70, y: y + (r() - 0.5) * 14, s: s * (0.92 + r() * 0.16), v: Math.floor(r() * 6), col: Math.floor(r() * HOOD.length), ph: r() * 6.283, phone: r() < 0.25, row: ri, up: 0, upT: r() * 3 });
    });
    return out;
  };
  function audSprite(v, col, up) {
    const key = 'aud' + v + col + (up ? 'u' : '');
    return Z.fx.blurSprite(key, 0, 0, 0, null, () => {
      const cv = Z.mkCanvas(220, 300), c = cv.getContext('2d');
      c.translate(110, 290);
      const body = '#120810', hood = HOOD[col];
      if (up) {
        c.strokeStyle = hood; c.lineCap = 'round'; c.lineWidth = 22;
        c.beginPath(); c.moveTo(-50, -120); c.quadraticCurveTo(-80, -190, -70, -250); c.moveTo(50, -120); c.quadraticCurveTo(80, -190, 70, -250); c.stroke();
        c.fillStyle = body; c.beginPath(); c.arc(-70, -256, 13, 0, 6.283); c.arc(70, -256, 13, 0, 6.283); c.fill();
      }
      c.fillStyle = hood; c.beginPath(); c.moveTo(-80, 0); c.quadraticCurveTo(-84, -110, -40, -128); c.lineTo(40, -128); c.quadraticCurveTo(84, -110, 80, 0); c.fill();
      c.fillStyle = Z.shade(hood, -0.3); c.beginPath(); c.ellipse(0, -126, 36, 12, 0, 0, 6.283); c.fill();
      c.fillStyle = body; c.beginPath(); c.ellipse(0, -170, 40, 46, 0, 0, 6.283); c.fill();
      // Frisuren
      if (v === 1) { c.beginPath(); c.ellipse(0, -150, 46, 60, 0, 0, 6.283); c.fill(); }
      if (v === 2) { c.beginPath(); c.arc(0, -214, 20, 0, 6.283); c.fill(); }
      if (v === 3) { c.beginPath(); c.ellipse(0, -196, 46, 22, 0, Math.PI, 6.283); c.fill(); c.fillRect(-48, -198, 96, 8); }
      if (v === 4) { for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; c.beginPath(); c.arc(Math.cos(a) * 40, -175 + Math.sin(a) * 44, 15, 0, 6.283); c.fill(); } }
      if (v === 5) { c.beginPath(); c.moveTo(-20, -200); c.quadraticCurveTo(10, -150, 4, -110); c.lineTo(20, -110); c.quadraticCurveTo(30, -160, 20, -200); c.fill(); }
      // Randlicht von der Bühne
      c.strokeStyle = 'rgba(255,190,210,0.45)'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(0, -170, 40, 46, 0, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      c.strokeStyle = 'rgba(255,190,210,0.25)'; c.beginPath(); c.moveTo(-74, -60); c.quadraticCurveTo(-80, -110, -40, -126); c.stroke();
      return { cv, ox: 110, oy: 290 };
    });
  }
  K.prewarmAudience = function (list) { for (const p of list) { audSprite(p.v, p.col, false); audSprite(p.v, p.col, true); } };
  K.drawAudience = function (c, list, t, hype, beatK, cheer) {
    const glowSpr = Z.fx.blurSprite('phoneGlow', 0, 0, 0, null, () => {
      const cv = Z.mkCanvas(120, 120), x = cv.getContext('2d');
      const gr = x.createRadialGradient(60, 60, 2, 60, 60, 60); gr.addColorStop(0, 'rgba(220,235,255,0.9)'); gr.addColorStop(1, 'rgba(200,220,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 120, 120); return { cv, ox: 60, oy: 60 };
    });
    for (const p of list) {
      const amp = 0.5 + hype * 6 + cheer * 10;
      const bob = -Math.abs(Math.sin(t * (3 + hype * 3) + p.ph)) * amp - beatK * (4 + hype * 10);
      const up = cheer > 0.35 && Math.sin(p.ph * 3 + Math.floor(t * 1.3)) > -0.3;
      const spr = audSprite(p.v, p.col, up);
      c.save(); c.translate(p.x + Math.sin(t * 0.8 + p.ph) * 3, p.y + bob); c.scale(p.s, p.s);
      Z.fx.drawSprite(c, spr, 0, 0);
      if (p.phone && hype > 0.35) {
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, (hype - 0.35) * 3);
        Z.fx.drawSprite(c, glowSpr, 30, -250); c.restore();
        c.fillStyle = '#0a0a10'; c.fillRect(20, -268, 22, 36); c.fillStyle = 'rgba(210,230,255,0.95)'; c.fillRect(23, -265, 16, 28);
      }
      c.restore();
    }
  };

  // ---------------------------------------------------------------------------
  // Prom-Deko: Wimpelkette mit Schriftzug + Discokugel
  // ---------------------------------------------------------------------------
  K.drawProm = function (c, t, k) {
    if (k <= 0) return;
    const drop = (1 - Z.ease.outBack(Math.min(1, k))) * -320;
    c.save(); c.translate(0, drop);
    // Girlande
    c.strokeStyle = 'rgba(255,230,200,0.8)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(380, 240); c.quadraticCurveTo(960, 330, 1540, 240); c.stroke();
    const word = 'PROM NIGHT ♥';
    for (let i = 0; i < word.length; i++) {
      const u = (i + 0.5) / word.length, x = 380 + 1160 * u, y = 240 + Math.sin(u * Math.PI) * 45 + Math.sin(t * 2 + i) * 3;
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.6 + i * 0.7) * 0.06);
      c.fillStyle = ['#ff5d8f', '#c08cff', '#6fb6ff', '#ffd23f'][i % 4];
      c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.lineTo(0, 86); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.font = '900 34px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word[i], 0, 28);
      c.restore();
    }
    // Discokugel
    const bx = 960, by = 120;
    c.strokeStyle = '#888'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx, by - 40); c.stroke();
    const spr = Z.fx.blurSprite('discoBall', 0, 0, 0, null, () => {
      const cv = Z.mkCanvas(100, 100), x = cv.getContext('2d');
      x.save(); x.beginPath(); x.arc(50, 50, 42, 0, 6.283); x.clip();
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const v = 120 + ((i * 7 + j * 13) % 9) * 15; x.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 20) + ')'; x.fillRect(8 + i * 7, 8 + j * 7, 6, 6); }
      const sh = x.createRadialGradient(36, 34, 4, 50, 50, 46); sh.addColorStop(0, 'rgba(255,255,255,0.5)'); sh.addColorStop(1, 'rgba(0,0,0,0.45)');
      x.fillStyle = sh; x.fillRect(0, 0, 100, 100); x.restore();
      return { cv, ox: 50, oy: 50 };
    });
    Z.fx.drawSprite(c, spr, bx, by);
    c.restore();
    // Lichtpunkte der Kugel wandern über alles
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const a = i * 2.399 + t * 0.35, rr = 200 + (i * 97) % 900;
      const x = 960 + Math.cos(a) * rr * 1.3, y = 520 + Math.sin(a) * rr * 0.45;
      c.globalAlpha = k * (0.35 + 0.35 * Math.sin(t * 3 + i));
      c.fillStyle = ['#ffffff', '#ffd6ea', '#d6ecff'][i % 3];
      c.beginPath(); c.arc(x, y, 4 + (i % 3), 0, 6.283); c.fill();
    }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Lagerfeuer bei Nacht
  // ---------------------------------------------------------------------------
  K.FIRE_X = 1290; K.FIRE_Y = 930;
  K.buildCampNight = function () {
    if (cache.night) return cache.night;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d');
    c.fillStyle = lin(c, 0, 0, 0, 800, [[0, '#060816'], [0.6, '#141a3a'], [1, '#2a2440']]); c.fillRect(0, 0, 1920, 1080);
    const r = Z.rng(31);
    for (let i = 0; i < 260; i++) { const x = r() * 1920, y = r() * 640, s = r() * 1.8 + 0.3; c.fillStyle = 'rgba(255,255,240,' + (0.3 + r() * 0.7) + ')'; c.beginPath(); c.arc(x, y, s, 0, 6.283); c.fill(); }
    // Milchstraße
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) { const k = r(), x = 200 + k * 1500, y = 80 + k * 360 + (r() - 0.5) * 120; const gr = c.createRadialGradient(x, y, 0, x, y, 60); gr.addColorStop(0, 'rgba(170,160,220,0.05)'); gr.addColorStop(1, 'rgba(170,160,220,0)'); c.fillStyle = gr; c.fillRect(x - 60, y - 60, 120, 120); }
    c.restore();
    c.fillStyle = '#f4f0dc'; c.beginPath(); c.arc(1650, 150, 44, 0, 6.283); c.fill();
    c.fillStyle = '#141a3a'; c.beginPath(); c.arc(1668, 140, 40, 0, 6.283); c.fill();
    forest(c, 700, 60, 120, 220, '#0c1220', '#101828', 5);
    c.fillStyle = '#0e1410'; c.beginPath(); c.moveTo(0, 760); c.quadraticCurveTo(960, 720, 1920, 760); c.lineTo(1920, 1080); c.lineTo(0, 1080); c.fill();
    bigTent(c, 380, 790, 460, 330, true);
    domeTent(c, 1700, 800, 180, '#3f7fc8', true); domeTent(c, 1880, 820, 160, '#e07a2e', true);
    // Laterne im Zelt
    c.fillStyle = 'rgba(255,190,110,0.35)'; c.beginPath(); c.arc(1700, 760, 30, 0, 6.283); c.fill();
    // Baumstamm-Bank
    c.fillStyle = lin(c, 0, 900, 0, 960, [[0, '#5a3a22'], [1, '#2a1a10']]); Z.fx.roundRect(c, 640, 902, 400, 50, 24); c.fill();
    c.fillStyle = '#7a5a3a'; c.beginPath(); c.ellipse(1040, 927, 14, 24, 0, 0, 6.283); c.fill(); c.strokeStyle = '#4a3220'; c.lineWidth = 2; c.beginPath(); c.ellipse(1040, 927, 7, 13, 0, 0, 6.283); c.stroke();
    // Steinkreis
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283; c.fillStyle = i % 2 ? '#3a3a40' : '#4a4a52'; c.beginPath(); c.ellipse(K.FIRE_X + Math.cos(a) * 110, K.FIRE_Y + Math.sin(a) * 26, 26, 16, 0, 0, 6.283); c.fill(); }
    cache.night = cv; return cv;
  };
  K.drawFire = function (c, t, k) {
    const x = K.FIRE_X, y = K.FIRE_Y;
    const glow = Z.fx.blurSprite('fireGlow', 0, 0, 0, null, () => {
      const cv = Z.mkCanvas(900, 900), g2 = cv.getContext('2d');
      const gr = g2.createRadialGradient(450, 450, 10, 450, 450, 450); gr.addColorStop(0, 'rgba(255,170,80,0.55)'); gr.addColorStop(0.3, 'rgba(255,120,40,0.2)'); gr.addColorStop(1, 'rgba(255,90,20,0)');
      g2.fillStyle = gr; g2.fillRect(0, 0, 900, 900); return { cv, ox: 450, oy: 450 };
    });
    c.save();
    // Holz
    c.fillStyle = '#3a2416';
    for (const a of [-0.4, 0.4, 0]) { c.save(); c.translate(x, y); c.rotate(a); Z.fx.roundRect(c, -80, -10, 160, 20, 10); c.fill(); c.restore(); }
    c.globalCompositeOperation = 'lighter';
    const fl = 0.85 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
    c.globalAlpha = k * fl; Z.fx.drawSprite(c, glow, x, y - 60);
    const layers = [['#ff6a1a', 1, 0.9], ['#ffb040', 0.7, 0.85], ['#fff0a0', 0.38, 0.9]];
    for (const [col, sc, a] of layers) {
      c.globalAlpha = a * k; c.fillStyle = col;
      for (let i = 0; i < 5; i++) {
        const ox = (i - 2) * 26 * sc, h = (150 + Math.sin(t * 7 + i * 1.9) * 30) * sc * (i === 2 ? 1.3 : 1), sw = Math.sin(t * 5 + i) * 16 * sc;
        c.beginPath(); c.moveTo(x + ox - 30 * sc, y);
        c.quadraticCurveTo(x + ox - 26 * sc + sw * 0.4, y - h * 0.5, x + ox + sw, y - h);
        c.quadraticCurveTo(x + ox + 26 * sc + sw * 0.4, y - h * 0.5, x + ox + 30 * sc, y);
        c.fill();
      }
    }
    c.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
