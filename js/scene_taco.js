/* WIR ZWEI – Kapitel 5 Kulissen: WG-Küche, Arbeitsplatte mit Zutaten, Nachtweg, Aussichtspunkt */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_taco = 7;
  const T = Z.taco = {};
  const cache = {};
  T.TOP = 760; T.FLOOR = 950;

  // ---------------------------------------------------------------------------
  // WG-Küche (Abend)
  // ---------------------------------------------------------------------------
  T.buildKitchen = function () {
    if (cache.k) return cache.k;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(55);
    let gr = c.createLinearGradient(0, 0, 0, 760); gr.addColorStop(0, '#b8a68c'); gr.addColorStop(1, '#a8926e');
    c.fillStyle = gr; c.fillRect(0, 0, 1920, 760);
    // Fliesenspiegel
    c.fillStyle = '#cfc6b6'; c.fillRect(0, 420, 1920, 340);
    c.strokeStyle = 'rgba(150,130,110,0.25)'; c.lineWidth = 2;
    for (let y = 420; y < 760; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(1920, y); c.stroke(); }
    for (let y = 420, row = 0; y < 760; y += 40, row++) for (let x = (row % 2) * 30; x < 1920; x += 60) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 40); c.stroke(); }
    // Hängeschränke
    for (let x = 0; x < 1920; x += 240) {
      if (x >= 720 && x < 1200) continue;
      c.fillStyle = '#7fa08c'; c.fillRect(x + 8, 60, 224, 260);
      c.strokeStyle = '#5e7c6a'; c.lineWidth = 5; c.strokeRect(x + 20, 72, 200, 236);
      c.fillStyle = '#d9c08a'; c.fillRect(x + 110, 270, 20, 8);
    }
    // Fenster (Abenddämmerung) mit Lichterkette
    const wx = 740, wy = 70, ww = 440, wh = 300;
    gr = c.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#2a2f6a'); gr.addColorStop(0.6, '#a85a7a'); gr.addColorStop(1, '#f0a070');
    c.fillStyle = gr; c.fillRect(wx, wy, ww, wh);
    c.fillStyle = '#2a2236';
    for (let k = 0; k < 9; k++) { const bw = 30 + r() * 40, bh = 40 + r() * 90; c.fillRect(wx + k * 52, wy + wh - bh, bw, bh); }
    c.fillStyle = 'rgba(255,214,140,0.9)'; for (let k = 0; k < 26; k++) c.fillRect(wx + r() * ww, wy + wh - r() * 100, 4, 5);
    c.fillStyle = '#ffffff'; c.fillRect(wx - 14, wy - 14, ww + 28, 14); c.fillRect(wx - 14, wy + wh, ww + 28, 18); c.fillRect(wx - 14, wy, 14, wh); c.fillRect(wx + ww, wy, 14, wh); c.fillRect(wx + ww / 2 - 6, wy, 12, wh);
    // Kräutertöpfe auf der Fensterbank
    for (let k = 0; k < 3; k++) { const x = wx + 60 + k * 150; c.fillStyle = '#c96a4a'; c.fillRect(x, wy + wh - 40, 50, 40); for (let j = 0; j < 8; j++) { c.fillStyle = '#4f8a3c'; c.beginPath(); c.ellipse(x + 25 + Math.cos(j) * 20, wy + wh - 54 - Math.abs(Math.sin(j * 1.4)) * 28, 7, 16, Math.cos(j), 0, 6.283); c.fill(); } }
    // Kühlschrank mit Magneten & Fotos (WG!)
    c.fillStyle = '#c4cad0'; Z.fx.roundRect(c, 1640, 80, 250, 680, 18); c.fill();
    c.fillStyle = '#cfd6dc'; c.fillRect(1640, 330, 250, 6);
    c.fillStyle = '#9aa4ae'; c.fillRect(1660, 200, 10, 90); c.fillRect(1660, 380, 10, 120);
    const notes = [['#ffe27a', 1700, 120, 'Putzplan'], ['#9ad7ff', 1780, 150, ''], ['#ffb3c8', 1720, 400, ''], ['#c8f0a8', 1800, 450, '']];
    for (const [col, x, y, t] of notes) { c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.25); c.fillStyle = col; c.fillRect(-36, -30, 72, 64); c.fillStyle = '#e04a4a'; c.beginPath(); c.arc(0, -26, 5, 0, 6.283); c.fill(); if (t) { c.fillStyle = '#3a2a2a'; c.font = '700 14px "Segoe Print", "Comic Sans MS", cursive'; c.textAlign = 'center'; c.fillText(t, 0, 4); } c.restore(); }
    // Gewürzregal
    c.fillStyle = '#8a6040'; c.fillRect(260, 360, 360, 12);
    const sp = ['#c9442a', '#e0a12a', '#5a8a3a', '#8a4a2a', '#d96a2a', '#6a3a2a'];
    for (let k = 0; k < 9; k++) { c.fillStyle = '#f4f0ea'; c.fillRect(272 + k * 38, 318, 26, 42); c.fillStyle = sp[k % sp.length]; c.fillRect(274 + k * 38, 330, 22, 28); c.fillStyle = '#2a2a2a'; c.fillRect(272 + k * 38, 314, 26, 8); }
    // Herd (rechts) mit Topf
    c.fillStyle = '#2d2d33'; c.fillRect(1340, 440, 240, 30);
    c.fillStyle = '#a8adb4'; c.fillRect(1350, 360, 220, 80); c.fillStyle = '#5a5e66'; c.fillRect(1380, 380, 160, 40);
    // Poster
    c.save(); c.translate(140, 200); c.rotate(-0.04); c.fillStyle = '#2a3a6a'; c.fillRect(-80, -110, 160, 220); c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(0, -20, 44, 0, 6.283); c.fill(); c.fillStyle = '#fff'; c.font = '800 20px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillText('TACO', 0, 70); c.fillText('TUESDAY', 0, 94); c.restore();
    // Boden (Holz)
    gr = c.createLinearGradient(0, 760, 0, 1080); gr.addColorStop(0, '#b88a5a'); gr.addColorStop(1, '#8a6038');
    c.fillStyle = gr; c.fillRect(0, 760, 1920, 320);
    for (let y = 760; y < 1080; y += 34) { c.fillStyle = 'rgba(60,30,10,0.2)'; c.fillRect(0, y, 1920, 2); for (let x = (y / 34 % 3) * 170; x < 1920; x += 510) c.fillRect(x, y, 2, 34); }
    cache.k = cv;
    return cv;
  };
  // Lichterkette über dem Fenster
  T.fairyLights = function (c, t) {
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 2; c.beginPath();
    for (let k = 0; k <= 24; k++) { const x = 700 + k * 22, y = 50 + Math.sin(k / 24 * Math.PI) * 34; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    for (let k = 1; k < 24; k += 2) {
      const x = 700 + k * 22, y = 58 + Math.sin(k / 24 * Math.PI) * 34, tw = 0.7 + 0.3 * Math.sin(t * 2.2 + k);
      const col = ['255,210,130', '255,150,190', '150,210,255'][k % 3];
      c.save(); c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(x, y, 1, x, y, 26); gl.addColorStop(0, 'rgba(' + col + ',' + 0.7 * tw + ')'); gl.addColorStop(1, 'rgba(' + col + ',0)');
      c.fillStyle = gl; c.fillRect(x - 26, y - 26, 52, 52); c.restore();
      c.fillStyle = 'rgb(' + col + ')'; c.beginPath(); c.arc(x, y, 4, 0, 6.283); c.fill();
    }
  };
  // Warmes Deckenlicht
  T.kitchenLight = function (c) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(960, 120, 40, 960, 120, 1100); gl.addColorStop(0, 'rgba(255,200,140,0.12)'); gl.addColorStop(1, 'rgba(255,180,110,0)');
    c.fillStyle = gl; c.fillRect(0, 0, 1920, 1080); c.restore();
  };

  // ---------------------------------------------------------------------------
  // Arbeitsplatte (vor den Figuren) + Zutaten
  // st: { dough, doughShape, veg, cuts, salsa, guac, flourBag, tacos }
  // ---------------------------------------------------------------------------
  T.drawCounter = function (c, st, t) {
    const top = T.TOP;
    c.save();
    // Platte
    let gr = c.createLinearGradient(0, top - 14, 0, top + 16); gr.addColorStop(0, '#e8dcc8'); gr.addColorStop(1, '#c9b89a');
    c.fillStyle = gr; c.fillRect(220, top - 14, 1480, 30);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(220, top - 14, 1480, 4);
    // Front mit Schubladen
    gr = c.createLinearGradient(0, top + 16, 0, T.FLOOR); gr.addColorStop(0, '#6f9080'); gr.addColorStop(1, '#4e6a5c');
    c.fillStyle = gr; c.fillRect(230, top + 16, 1460, T.FLOOR - top - 16);
    c.strokeStyle = '#3e5a4c'; c.lineWidth = 4;
    for (let x = 230; x < 1690; x += 243) { c.strokeRect(x + 10, top + 30, 223, 60); c.strokeRect(x + 10, top + 100, 223, T.FLOOR - top - 112); c.fillStyle = '#d9c08a'; c.fillRect(x + 101, top + 56, 40, 7); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(230, T.FLOOR - 10, 1460, 10);
    // Schneidebrett + Teig (er, links)
    c.fillStyle = '#c9965e'; Z.fx.roundRect(c, 470, top - 30, 330, 22, 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(480, top - 28, 310, 3);
    if (st.dough !== undefined) {
      const k = st.dough, squish = st.doughSquish || 0;
      const str = st.stretch || 0, w = 70 + k * 70 + squish * 20 + str * 150, h = 46 - k * 24 - squish * 8 - str * 14;
      c.fillStyle = '#f2e2c0'; c.beginPath(); c.ellipse(560, top - 30 - h * 0.5, w / 2, Math.max(8, h / 2), 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(548, top - 36 - h * 0.6, w / 5, 4, -0.2, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 10; i++) c.fillRect(500 + i * 13, top - 32, 3, 2);
    }
    // Gemüse: Tomate, Zwiebel, Paprika (werden geschnitten)
    const cut = st.cuts || 0;
    const veg = [['#d6303a', 690], ['#efe6c8', 735], ['#3f9a3a', 778]];
    veg.forEach(([col, x], i) => {
      const done = cut >= (i + 1) * 3;
      if (!done) { c.fillStyle = col; c.beginPath(); c.ellipse(x, top - 50, 20, 18, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.arc(x - 6, top - 56, 5, 0, 6.283); c.fill(); }
      else for (let j = 0; j < 6; j++) { c.fillStyle = col; c.fillRect(x - 22 + (j % 3) * 15, top - 44 - Math.floor(j / 3) * 10, 12, 9); }
    });
    // Mehltüte
    if (st.flourBag === 'up') {
      c.fillStyle = '#f4efe4'; c.fillRect(840, top - 110, 66, 96);
      c.fillStyle = '#c94a3a'; c.fillRect(840, top - 80, 66, 26); c.fillStyle = '#fff'; c.font = '800 16px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillText('MEHL', 873, top - 61);
      c.fillStyle = '#e8e0d0'; c.beginPath(); c.moveTo(840, top - 110); c.lineTo(873, top - 126); c.lineTo(906, top - 110); c.fill();
    }
    // Salsa-Schüssel + Guacamole (sie, rechts)
    const bowl = (x, fill, col, label) => {
      c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(x, top - 12, 80, 12, 0, 0, 6.283); c.fill();
      c.fillStyle = '#f4f0ea'; c.beginPath(); c.moveTo(x - 80, top - 60); c.quadraticCurveTo(x - 76, top - 10, x, top - 10); c.quadraticCurveTo(x + 76, top - 10, x + 80, top - 60); c.closePath(); c.fill();
      c.strokeStyle = '#d9cfbf'; c.lineWidth = 3; c.stroke();
      c.fillStyle = col; c.beginPath(); c.ellipse(x, top - 60, 74, 12, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(x - 20, top - 63, 22, 3, 0, 0, 6.283); c.fill();
      void fill; void label;
    };
    const sk = st.salsa || 0, gk = st.guac || 0;
    bowl(1170, sk, Z.mix('#e8a090', '#c8301e', sk));
    if (sk > 0.2) { c.fillStyle = '#4f8a3c'; for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(1140 + j * 15, top - 62 + (j % 2) * 3, 4, 2, j, 0, 6.283); c.fill(); } c.fillStyle = '#f0e6c8'; for (let j = 0; j < 4; j++) c.fillRect(1150 + j * 14, top - 64 + (j % 2) * 4, 5, 4); }
    bowl(1390, gk, Z.mix('#4a7a2a', '#a8c870', gk));
    if (gk < 0.6) { const n = Math.ceil((1 - gk) * 4); for (let j = 0; j < n; j++) { c.fillStyle = '#3a6a2a'; c.beginPath(); c.ellipse(1360 + j * 22, top - 66, 14, 9, 0.3, 0, 6.283); c.fill(); c.fillStyle = '#c8e090'; c.beginPath(); c.ellipse(1360 + j * 22, top - 68, 9, 5, 0.3, 0, 6.283); c.fill(); } }
    // Avocado-Schalen & Limette
    c.fillStyle = '#2a4a1a'; c.beginPath(); c.ellipse(1520, top - 20, 26, 12, 0.3, 0, 3.14); c.fill();
    c.fillStyle = '#8ac83a'; c.beginPath(); c.arc(1580, top - 26, 14, 0, 6.283); c.fill(); c.fillStyle = '#d8f0a0'; c.beginPath(); c.arc(1580, top - 26, 9, 0, 6.283); c.fill();
    // Fertige Tacos
    if (st.tacos) {
      for (let i = 0; i < 4; i++) {
        const x = 880 + i * 70, y = top - 22;
        c.fillStyle = '#e8c070'; c.beginPath(); c.arc(x, y, 30, Math.PI, 0); c.fill();
        c.fillStyle = '#4f8a3c'; c.fillRect(x - 24, y - 22, 48, 8);
        c.fillStyle = '#d6303a'; for (let j = 0; j < 4; j++) c.fillRect(x - 18 + j * 10, y - 28, 6, 6);
        c.fillStyle = '#a8c870'; c.beginPath(); c.ellipse(x, y - 18, 16, 5, 0, 0, 6.283); c.fill();
        c.strokeStyle = '#c89040'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 30, Math.PI, 0); c.stroke();
      }
    }
    c.restore();
  };

  // Mehl auf dem Boden
  T.drawFlour = function (c, piles) {
    for (const p of piles) {
      if (p.amt <= 0.02) continue;
      const a = Math.sqrt(p.amt);
      c.fillStyle = 'rgba(250,248,240,0.92)';
      c.beginPath(); c.ellipse(p.x, p.y, 70 * a * p.s, 16 * a * p.s, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.ellipse(p.x - 8, p.y - 6 * a, 34 * a * p.s, 10 * a * p.s, 0, 0, 6.283); c.fill();
    }
  };
  // Mehl-Tupfer im Gesicht
  T.flourFace = function (c, ch, n) {
    if (!n) return;
    const [hx, hy] = Z.chars.headWorld(ch), u = 300 * ch.s;
    const r = Z.rng(ch.role === 'her' ? 5 : 9);
    c.save();
    for (let i = 0; i < Math.min(9, n * 2); i++) {
      const x = hx + (r() - 0.5) * 0.24 * u, y = hy + (0.02 + r() * 0.16) * u;
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(x, y, (0.014 + r() * 0.02) * u, (0.01 + r() * 0.014) * u, r() * 3, 0, 6.283); c.fill();
    }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Aussichtspunkt (Vordergrund-Rahmen) bei Nacht
  // ---------------------------------------------------------------------------
  T.drawLookoutFrame = function (c, t) {
    c.save();
    const wood = '#1c140f';
    // Dach / Plattform darüber
    c.fillStyle = wood; c.fillRect(0, 0, 1920, 70);
    c.fillStyle = '#2a1e16'; for (let x = 0; x < 1920; x += 90) c.fillRect(x, 70, 70, 30);
    c.fillStyle = wood; c.fillRect(0, 96, 1920, 18);
    // Pfosten
    for (const x of [140, 1780]) {
      c.fillStyle = wood; c.fillRect(x - 34, 0, 68, 1080);
      c.fillStyle = 'rgba(255,200,140,0.08)'; c.fillRect(x - 30, 0, 8, 1080);
      // Streben
      c.strokeStyle = wood; c.lineWidth = 22; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + (x < 960 ? 260 : -260), 104); c.stroke();
    }
    // Laterne am Pfosten
    const lx = 1720, ly = 330;
    c.fillStyle = '#0e0a08'; c.fillRect(lx - 18, ly - 40, 36, 52);
    c.fillStyle = '#ffd890'; c.fillRect(lx - 12, ly - 32, 24, 36);
    c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(lx, ly - 14, 4, lx, ly - 14, 420); gl.addColorStop(0, 'rgba(255,200,130,' + (0.32 + Math.sin(t * 3) * 0.02) + ')'); gl.addColorStop(1, 'rgba(255,170,90,0)');
    c.fillStyle = gl; c.fillRect(lx - 420, ly - 434, 840, 840);
    c.restore();
  };
  T.drawRailing = function (c, top) {
    c.save();
    const wood = '#2a1e16';
    c.fillStyle = wood; c.fillRect(0, top, 1920, 22);
    c.fillStyle = 'rgba(255,210,160,0.12)'; c.fillRect(0, top, 1920, 4);
    c.fillRect(0, top + 120, 1920, 0);
    c.fillStyle = wood; c.fillRect(0, top + 110, 1920, 16);
    for (let x = 40; x < 1920; x += 120) c.fillRect(x, top, 14, 1080 - top);
    c.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
