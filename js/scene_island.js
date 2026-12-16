/* WIR ZWEI – Kapitel 8 Kulissen: kroatische Insel. Terrasse mit Steingrill, Pergola, Lavendel,
 * Lichterkette und Meerblick; Abendmeer im flachen Wasser mit Sonnenglitzern.
 * Alles Statische wird einmal vorgerendert, pro Frame laufen nur leichte Effekte. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_island = 7;
  const I = Z.island = {};
  const sh = Z.shade;
  const cache = {};

  // ---------------------------------------------------------------------------
  // Hilfen
  // ---------------------------------------------------------------------------
  function lin(c, x0, y0, x1, y1, stops) { const gr = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, col]) => gr.addColorStop(k, col)); return gr; }
  function canBlur(c) { try { c.filter = 'blur(2px)'; const ok = c.filter === 'blur(2px)'; c.filter = 'none'; return ok; } catch (e) { return false; } }
  function softCloud(c, x, y, w, h, col, blur) {
    c.save(); if (blur && canBlur(c)) c.filter = 'blur(' + blur + 'px)';
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 6.283); c.fill();
    c.beginPath(); c.ellipse(x - w * 0.45, y + h * 0.2, w * 0.55, h * 0.8, 0, 0, 6.283); c.fill();
    c.beginPath(); c.ellipse(x + w * 0.5, y + h * 0.25, w * 0.5, h * 0.7, 0, 0, 6.283); c.fill();
    c.restore();
  }
  function island(c, x0, x1, base, hgt, col, seed) {
    const r = Z.rng(seed);
    c.fillStyle = col; c.beginPath(); c.moveTo(x0, base);
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = Z.lerp(x0, x1, k);
      const env = Math.sin(k * Math.PI) ** 0.7;
      c.lineTo(x, base - hgt * env * (0.75 + r() * 0.25));
    }
    c.lineTo(x1, base); c.closePath(); c.fill();
  }
  // weicher Lichtpunkt (Additiv), einmal gerendert
  I.glow = function (col, r) {
    const key = 'glow' + col + r;
    if (cache[key]) return cache[key];
    const cv = Z.mkCanvas(r * 2, r * 2); if (!cv) return null;
    const c = cv.getContext('2d'), gr = c.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, col); gr.addColorStop(0.25, Z.rgba(col, 0.45)); gr.addColorStop(1, Z.rgba(col, 0));
    c.fillStyle = gr; c.fillRect(0, 0, r * 2, r * 2);
    return (cache[key] = cv);
  };

  // Abendhimmel + Meer (gemeinsam für beide Szenen), sunX/sunY, Horizont hz
  function sunsetSky(c, w, hz, sunX, sunY, warm) {
    c.fillStyle = lin(c, 0, 0, 0, hz, [[0, warm ? '#2d3b7e' : '#1c2560'], [0.32, warm ? '#6d5aa4' : '#4e3a88'], [0.62, warm ? '#e6857e' : '#c25a7c'], [0.86, '#ffae78'], [1, '#ffd59a']]);
    c.fillRect(0, 0, w, hz);
    // große Sonnenaura
    c.save(); c.globalCompositeOperation = 'lighter';
    let gr = c.createRadialGradient(sunX, sunY, 10, sunX, sunY, 700);
    gr.addColorStop(0, 'rgba(255,225,160,0.9)'); gr.addColorStop(0.1, 'rgba(255,190,120,0.5)'); gr.addColorStop(0.4, 'rgba(255,130,100,0.16)'); gr.addColorStop(1, 'rgba(255,110,90,0)');
    c.fillStyle = gr; c.fillRect(sunX - 700, sunY - 700, 1400, 1400);
    c.restore();
    // Wolkenbänder, von unten angestrahlt
    const r = Z.rng(warm ? 31 : 88);
    for (let k = 0; k < 11; k++) {
      const y = 70 + r() * (hz - 200), x = r() * w, len = 160 + r() * 320, th = 10 + r() * 16;
      const near = 1 - Math.min(1, Math.abs(y - sunY) / 420);
      softCloud(c, x, y, len, th, Z.mix('#9a6aa8', '#ffb38a', 0.25 + near * 0.6), 6);
      c.fillStyle = Z.rgba('#ffe0b0', 0.25 + near * 0.35); c.beginPath(); c.ellipse(x, y + th * 0.6, len * 0.8, th * 0.25, 0, 0, 6.283); c.fill();
    }
    // Sonne
    c.fillStyle = lin(c, 0, sunY - 70, 0, sunY + 70, [[0, '#fff6d8'], [1, '#ffbe6e']]);
    c.beginPath(); c.arc(sunX, sunY, 64, 0, 6.283); c.fill();
  }
  function seaBody(c, w, hz, y1, sunX, shallow) {
    c.fillStyle = lin(c, 0, hz, 0, y1, shallow
      ? [[0, '#f0a07e'], [0.05, '#b8708e'], [0.2, '#5d5a92'], [0.5, '#2c5c8c'], [0.78, '#22788e'], [1, '#2f9a98']]
      : [[0, '#f2a684'], [0.12, '#a86e92'], [0.5, '#46578c'], [1, '#31507e']]);
    c.fillRect(0, hz, w, y1 - hz);
    // Sonnenstraße (weich)
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createLinearGradient(0, hz, 0, y1);
    gr.addColorStop(0, 'rgba(255,210,150,0.55)'); gr.addColorStop(0.5, 'rgba(255,170,120,0.18)'); gr.addColorStop(1, 'rgba(255,160,120,0)');
    c.fillStyle = gr;
    c.beginPath(); c.moveTo(sunX - 30, hz); c.lineTo(sunX + 30, hz); c.lineTo(sunX + 340, y1); c.lineTo(sunX - 340, y1); c.fill();
    c.restore();
    // feine Wellenlinien
    const r = Z.rng(5);
    for (let i = 0; i < 90; i++) {
      const k = Math.pow(r(), 1.6), y = hz + 4 + k * (y1 - hz - 4), len = 20 + k * 140;
      c.strokeStyle = 'rgba(255,230,210,' + (0.05 + (1 - k) * 0.12) + ')'; c.lineWidth = 1 + k * 2;
      const x = r() * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
    }
    // Horizont-Dunst
    c.fillStyle = lin(c, 0, hz - 30, 0, hz + 18, [[0, 'rgba(255,200,170,0)'], [0.6, 'rgba(255,200,170,0.35)'], [1, 'rgba(255,200,170,0)']]);
    c.fillRect(0, hz - 30, w, 48);
  }

  // ---------------------------------------------------------------------------
  // Terrasse
  // ---------------------------------------------------------------------------
  I.SLOT_Y = 682;
  I.slotX = i => 560 + 800 * (i + 0.5) / 6;
  I.PLATE = { x: 1655, y: 846 };

  function stoneBlocks(c, x0, y0, x1, y1, base, seed, bh) {
    const r = Z.rng(seed);
    c.fillStyle = base; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    bh = bh || 46;
    for (let y = y0, row = 0; y < y1; y += bh, row++) {
      let x = x0 - (row % 2) * 40 - r() * 30;
      while (x < x1) {
        const w = 70 + r() * 80, h = bh - 4;
        c.fillStyle = sh(base, (r() - 0.5) * 0.22);
        c.beginPath(); c.moveTo(x + 6, y + 2); c.lineTo(x + w - 4, y + 3); c.quadraticCurveTo(x + w, y + h / 2, x + w - 5, y + h); c.lineTo(x + 4, y + h - 1); c.quadraticCurveTo(x - 1, y + h / 2, x + 6, y + 2); c.fill();
        c.fillStyle = 'rgba(255,240,215,0.12)'; c.fillRect(x + 8, y + 4, w - 16, 3);
        c.fillStyle = 'rgba(40,25,10,0.12)'; c.fillRect(x + 6, y + h - 4, w - 10, 3);
        for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(60,40,20,' + (0.05 + r() * 0.08) + ')'; c.beginPath(); c.arc(x + r() * w, y + r() * h, 1 + r() * 2.5, 0, 6.283); c.fill(); }
        x += w + 3;
      }
    }
  }
  function grapeLeaf(c, x, y, s, rot, col) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = col; c.beginPath();
    c.moveTo(0, 0); c.bezierCurveTo(-14, -4, -22, 8, -16, 16); c.bezierCurveTo(-20, 24, -8, 30, 0, 26); c.bezierCurveTo(8, 30, 20, 24, 16, 16); c.bezierCurveTo(22, 8, 14, -4, 0, 0); c.fill();
    c.strokeStyle = 'rgba(20,40,10,0.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 24); c.moveTo(0, 10); c.lineTo(-10, 16); c.moveTo(0, 10); c.lineTo(10, 16); c.stroke();
    c.restore();
  }
  function lavender(c, x, y, s, seed) {
    const r = Z.rng(seed);
    // Topf (Terrakotta)
    c.fillStyle = lin(c, x - 50 * s, 0, x + 50 * s, 0, [[0, '#9a4a2a'], [0.5, '#c8683c'], [1, '#8a3e22']]);
    c.beginPath(); c.moveTo(x - 48 * s, y - 90 * s); c.lineTo(x + 48 * s, y - 90 * s); c.lineTo(x + 36 * s, y); c.lineTo(x - 36 * s, y); c.fill();
    c.fillStyle = '#b05a32'; c.fillRect(x - 54 * s, y - 100 * s, 108 * s, 16 * s);
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * 1.3, len = (70 + r() * 70) * s;
      const ex = x + Math.cos(a) * len * 0.8, ey = y - 98 * s + Math.sin(a) * len;
      c.strokeStyle = '#6a8a5a'; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x + (r() - 0.5) * 40 * s, y - 98 * s); c.lineTo(ex, ey); c.stroke();
      for (let k = 0; k < 6; k++) { c.fillStyle = Z.mix('#7a5ab8', '#b89ae0', r()); c.beginPath(); c.ellipse(ex + (r() - 0.5) * 4 * s, ey + k * 5 * s, 3.4 * s, 4.6 * s, 0, 0, 6.283); c.fill(); }
    }
  }

  I.buildTerrace = function () {
    if (cache.terrace) return cache.terrace;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d');
    const HZ = 560, SUN = { x: 1360, y: 470 };
    sunsetSky(c, 1920, HZ, SUN.x, SUN.y, true);
    // Inseln am Horizont
    island(c, -40, 760, HZ, 70, '#7a5a8e', 3); island(c, 120, 520, HZ, 120, '#5e4678', 4);
    island(c, 1560, 1980, HZ, 60, '#7a5a8e', 9);
    seaBody(c, 1920, HZ, 720, SUN.x, false);
    // kleines Segelboot
    c.fillStyle = '#3a2c4e'; c.beginPath(); c.moveTo(980, 602); c.lineTo(1040, 602); c.lineTo(1030, 612); c.lineTo(990, 612); c.fill();
    c.beginPath(); c.moveTo(1008, 600); c.lineTo(1008, 540); c.lineTo(1036, 598); c.fill();
    // Brüstung (Naturstein)
    stoneBlocks(c, 0, 640, 1920, 742, '#cdb48c', 12, 34);
    c.fillStyle = lin(c, 0, 630, 0, 650, [[0, '#ead6b0'], [1, '#b89a70']]); c.fillRect(0, 630, 1920, 18);
    // Boden: Steinplatten, perspektivisch
    c.fillStyle = lin(c, 0, 742, 0, 1080, [[0, '#b89c78'], [1, '#8e7254']]); c.fillRect(0, 742, 1920, 338);
    c.strokeStyle = 'rgba(60,40,20,0.25)'; c.lineWidth = 2;
    for (let y = 760, k = 0; y < 1080; y += 26 + k * 9, k++) { c.beginPath(); c.moveTo(0, y); c.lineTo(1920, y); c.stroke(); }
    for (let x = -1200; x < 3200; x += 150) { c.beginPath(); c.moveTo(960 + (x - 960) * 0.42, 742); c.lineTo(x, 1080); c.stroke(); }
    // warmer Lichtschein auf dem Boden
    c.save(); c.globalCompositeOperation = 'lighter';
    let gr = c.createRadialGradient(1300, 760, 20, 1300, 760, 900); gr.addColorStop(0, 'rgba(255,170,100,0.28)'); gr.addColorStop(1, 'rgba(255,140,80,0)');
    c.fillStyle = gr; c.fillRect(0, 600, 1920, 480); c.restore();
    // Steinhaus links
    stoneBlocks(c, 0, 0, 390, 1080, '#d7c19a', 21, 48);
    c.fillStyle = lin(c, 300, 0, 390, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(40,20,10,0.35)']]); c.fillRect(300, 0, 90, 1080);
    // Fenster mit Klappläden und warmem Licht
    const wx = 110, wy = 300, ww = 170, wh = 230;
    c.fillStyle = '#e8d6b4'; c.fillRect(wx - 16, wy - 16, ww + 32, wh + 40);
    c.fillStyle = lin(c, 0, wy, 0, wy + wh, [[0, '#ffd890'], [1, '#e89a50']]); c.fillRect(wx, wy, ww, wh);
    c.fillStyle = 'rgba(120,60,20,0.45)'; c.fillRect(wx + ww / 2 - 3, wy, 6, wh); c.fillRect(wx, wy + wh * 0.45, ww, 6);
    c.fillStyle = 'rgba(90,40,10,0.35)'; c.beginPath(); c.ellipse(wx + 50, wy + wh - 40, 26, 40, 0, 0, 6.283); c.fill(); // Vase im Fenster
    for (const sx of [wx - 70, wx + ww + 6]) {
      c.fillStyle = '#3e7a78'; c.fillRect(sx, wy - 10, 64, wh + 20);
      c.fillStyle = '#2e5e5c'; for (let y = wy; y < wy + wh; y += 14) c.fillRect(sx + 6, y, 52, 5);
    }
    c.fillStyle = '#c9b48e'; c.fillRect(wx - 26, wy + wh + 16, ww + 52, 14);
    // Wandlampe
    c.fillStyle = '#2a2018'; c.fillRect(330, 200, 10, 40); c.fillStyle = '#3a2c20'; c.beginPath(); c.moveTo(316, 238); c.lineTo(354, 238); c.lineTo(346, 268); c.lineTo(324, 268); c.fill();
    c.fillStyle = '#ffe2a0'; c.fillRect(326, 262, 18, 10);
    // Dachkante (Terrakotta-Ziegel)
    for (let x = -10; x < 420; x += 34) { c.fillStyle = lin(c, x, 0, x + 34, 0, [[0, '#9a4426'], [0.5, '#c8643a'], [1, '#8a3a20']]); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 32, 0); c.lineTo(x + 30, 46); c.quadraticCurveTo(x + 16, 56, x + 2, 46); c.fill(); }
    // Pergola: Pfosten und Balken
    const wood = (x, y, w, h) => { c.fillStyle = lin(c, x, 0, x + w, 0, [[0, '#5a3a22'], [0.5, '#7a5232'], [1, '#4a2e1a']]); c.fillRect(x, y, w, h); };
    wood(430, 70, 26, 700); wood(1840, 70, 26, 700);
    c.fillStyle = lin(c, 0, 46, 0, 84, [[0, '#7a5232'], [1, '#4a2e1a']]); c.fillRect(380, 50, 1540, 34);
    for (let x = 470; x < 1920; x += 150) { c.fillStyle = '#5a3a22'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 24, 0); c.lineTo(x + 18, 60); c.lineTo(x + 6, 60); c.fill(); }
    // Weinlaub mit Trauben
    const r = Z.rng(44);
    for (let i = 0; i < 170; i++) {
      const x = 380 + r() * 1540, y = 30 + Math.pow(r(), 2) * 120 + Math.sin(x / 90) * 18;
      grapeLeaf(c, x, y, 0.9 + r() * 0.9, (r() - 0.5) * 1.6, Z.mix('#2e5a22', '#6a9a3a', r() * 0.8));
    }
    for (let i = 0; i < 10; i++) {
      const x = 520 + r() * 1300, y = 120 + r() * 60;
      for (let k = 0; k < 14; k++) { c.fillStyle = Z.mix('#3a2050', '#6a3a7a', r()); c.beginPath(); c.arc(x + (r() - 0.5) * (18 - k), y + k * 4, 6, 0, 6.283); c.fill(); }
    }
    // Olivenbaum im Topf rechts hinten
    c.strokeStyle = '#5a4a3a'; c.lineWidth = 14; c.lineCap = 'round';
    c.beginPath(); c.moveTo(1760, 760); c.quadraticCurveTo(1740, 640, 1780, 560); c.moveTo(1768, 640); c.quadraticCurveTo(1820, 600, 1830, 540); c.stroke();
    for (let i = 0; i < 60; i++) { c.fillStyle = Z.mix('#5a7a5a', '#9ab08a', r()); c.beginPath(); c.ellipse(1700 + r() * 190, 470 + r() * 140, 14, 5, r() * 3, 0, 6.283); c.fill(); }
    c.fillStyle = '#b05a32'; c.beginPath(); c.moveTo(1715, 740); c.lineTo(1815, 740); c.lineTo(1800, 790); c.lineTo(1730, 790); c.fill();
    lavender(c, 520, 800, 0.9, 3);
    cache.terrace = cv;
    return cv;
  };

  // Steingrill (Vordergrund), mit Rost-Fläche
  I.buildGrill = function () {
    if (cache.grill) return cache.grill;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d');
    // Korpus
    c.save(); c.beginPath(); c.moveTo(470, 720); c.lineTo(1450, 720); c.lineTo(1450, 1080); c.lineTo(470, 1080); c.clip();
    stoneBlocks(c, 470, 720, 1450, 1080, '#c2a682', 77, 52);
    c.restore();
    c.fillStyle = lin(c, 470, 0, 1450, 0, [[0, 'rgba(30,15,5,0.35)'], [0.15, 'rgba(0,0,0,0)'], [0.85, 'rgba(0,0,0,0)'], [1, 'rgba(30,15,5,0.4)']]); c.fillRect(470, 720, 980, 360);
    // Feueröffnung
    c.fillStyle = '#1a0e08'; F_round(c, 800, 830, 320, 120, 50); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter';
    const fg = c.createRadialGradient(960, 930, 10, 960, 930, 200); fg.addColorStop(0, 'rgba(255,120,40,0.7)'); fg.addColorStop(1, 'rgba(255,60,20,0)');
    c.fillStyle = fg; c.fillRect(760, 800, 400, 160); c.restore();
    // Deckplatte (perspektivisch)
    c.fillStyle = lin(c, 0, 630, 0, 728, [[0, '#d9c6a2'], [1, '#b39a74']]);
    c.beginPath(); c.moveTo(500, 630); c.lineTo(1420, 630); c.lineTo(1460, 724); c.lineTo(460, 724); c.closePath(); c.fill();
    c.fillStyle = '#9a805c'; c.fillRect(460, 722, 1000, 12);
    // Glutbett
    c.fillStyle = '#1a0c06'; c.beginPath(); c.moveTo(555, 646); c.lineTo(1365, 646); c.lineTo(1385, 716); c.lineTo(535, 716); c.closePath(); c.fill();
    const r = Z.rng(8);
    for (let i = 0; i < 260; i++) {
      const k = r(), x = Z.lerp(560 - k * 20, 1360 + k * 20, r()), y = 650 + k * 62;
      c.fillStyle = Z.mix('#3a1a0c', '#ff7a2a', Math.pow(r(), 2.2)); c.beginPath(); c.ellipse(x, y, 7 + r() * 8, 4 + r() * 4, r() * 3, 0, 6.283); c.fill();
    }
    // Rost
    c.strokeStyle = '#2a2a2e'; c.lineWidth = 4;
    for (let i = 0; i <= 40; i++) { const k = i / 40; c.beginPath(); c.moveTo(Z.lerp(560, 1360, k), 648); c.lineTo(Z.lerp(540, 1380, k), 714); c.stroke(); }
    c.strokeStyle = '#4a4a52'; c.lineWidth = 2;
    for (let i = 0; i <= 40; i++) { const k = i / 40; c.beginPath(); c.moveTo(Z.lerp(560, 1360, k) + 1, 647); c.lineTo(Z.lerp(540, 1380, k) + 1, 712); c.stroke(); }
    c.strokeStyle = '#3a3a40'; c.lineWidth = 5; c.beginPath(); c.moveTo(560, 648); c.lineTo(1360, 648); c.moveTo(540, 714); c.lineTo(1380, 714); c.stroke();
    // Beistelltisch mit Tischtuch rechts
    const tx = 1520, ty = 840;
    c.fillStyle = '#5a3a22'; c.fillRect(tx + 20, ty, 16, 240); c.fillRect(tx + 270, ty, 16, 240);
    c.fillStyle = lin(c, 0, ty - 20, 0, ty + 70, [[0, '#f6efe4'], [1, '#d8cbb8']]);
    c.beginPath(); c.moveTo(tx - 10, ty - 20); c.lineTo(tx + 316, ty - 20); c.lineTo(tx + 330, ty + 60); c.quadraticCurveTo(tx + 160, ty + 76, tx - 24, ty + 60); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,120,160,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx - 20, ty + 48); c.quadraticCurveTo(tx + 160, ty + 64, tx + 326, ty + 48); c.stroke();
    // Weinflasche + Gläser (Wasser & Saft ;)
    c.fillStyle = '#2e5a3a'; F_round(c, tx + 250, ty - 120, 30, 100, 10); c.fill(); c.fillRect(tx + 258, ty - 150, 14, 34);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(tx + 254, ty - 110, 5, 70);
    c.fillStyle = 'rgba(220,235,255,0.45)'; c.fillRect(tx + 30, ty - 70, 26, 50); c.fillStyle = 'rgba(255,170,60,0.7)'; c.fillRect(tx + 30, ty - 48, 26, 28);
    // Teller (leer)
    const p = I.PLATE;
    c.fillStyle = 'rgba(40,20,10,0.25)'; c.beginPath(); c.ellipse(p.x + 6, p.y + 8, 118, 34, 0, 0, 6.283); c.fill();
    c.fillStyle = '#fbf8f2'; c.beginPath(); c.ellipse(p.x, p.y, 118, 34, 0, 0, 6.283); c.fill();
    c.strokeStyle = '#3a6a9a'; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, p.y, 104, 28, 0, 0, 6.283); c.stroke();
    c.fillStyle = '#efe8dc'; c.beginPath(); c.ellipse(p.x, p.y + 2, 80, 20, 0, 0, 6.283); c.fill();
    // Lavendel vorne rechts (unscharf wirkt durch Größe)
    lavender(c, 1820, 1100, 1.5, 17);
    cache.grill = cv;
    return cv;
  };
  function F_round(c, x, y, w, h, r) { Z.fx.roundRect(c, x, y, w, h, r); }

  // Lichterkette zwischen den Pergola-Pfosten
  const BULBS = [];
  (function () { for (let i = 0; i <= 26; i++) { const k = i / 26, x = Z.lerp(456, 1840, k); BULBS.push({ x, y: 96 + Math.sin(k * Math.PI * 3) ** 2 * 70 + 20, ph: i * 1.7 }); } })();
  I.drawLights = function (c, t) {
    c.strokeStyle = '#2a2018'; c.lineWidth = 2; c.beginPath();
    BULBS.forEach((b, i) => i ? c.lineTo(b.x, b.y - 8) : c.moveTo(b.x, b.y - 8)); c.stroke();
    const gl = I.glow('#ffc878', 46);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const b of BULBS) {
      const f = 0.8 + 0.2 * Math.sin(t * 2.3 + b.ph) * Math.sin(t * 0.7 + b.ph * 2);
      c.globalAlpha = f; if (gl) c.drawImage(gl, b.x - 46, b.y - 46);
    }
    c.restore();
    c.fillStyle = '#fff0c0';
    for (const b of BULBS) { c.beginPath(); c.ellipse(b.x, b.y, 5, 7, 0, 0, 6.283); c.fill(); }
  };
  // Glitzern auf dem Meer + leichte Glut über dem Grill
  I.drawTerraceFx = function (c, t, heat) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const r = Z.rng(9);
    for (let i = 0; i < 60; i++) {
      const k = r(), y = 566 + k * 70, spread = 30 + k * 260, x = 1360 + (r() - 0.5) * 2 * spread;
      const a = Math.max(0, Math.sin(t * (2 + r() * 3) + r() * 20));
      c.fillStyle = 'rgba(255,225,170,' + (a * 0.7) + ')'; c.fillRect(x, y, 6 + k * 18, 1.5 + k * 1.5);
    }
    // Glut-Flimmern
    const gl = I.glow('#ff7a30', 120);
    if (gl) for (let i = 0; i < 5; i++) { c.globalAlpha = (0.18 + 0.1 * Math.sin(t * 5 + i * 2)) * heat; c.drawImage(gl, 600 + i * 170 - 120, 680 - 120); }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Grillgut
  // ---------------------------------------------------------------------------
  I.FOOD = {
    cevapi: { name: 'Ćevapčići', raw: '#d8908a', done: '#8a4a28', speed: 0.2 },
    paprika: { name: 'Paprika', raw: '#e8463a', done: '#b8361e', speed: 0.17 },
    fisch: { name: 'Fisch', raw: '#c8d2da', done: '#c99a5e', speed: 0.13 },
    mais: { name: 'Maiskolben', raw: '#f7de6a', done: '#e6ae3c', speed: 0.15 }
  };
  I.cookCol = function (kind, k) {
    const f = I.FOOD[kind];
    if (k < 0.75) return Z.mix(f.raw, f.done, Z.clamp(k / 0.75, 0, 1));
    return Z.mix(f.done, '#24160e', Z.clamp((k - 0.75) / 0.5, 0, 1));
  };
  function marks(c, w, h, k) {
    if (k < 0.35) return;
    c.save(); c.globalAlpha = Z.clamp((k - 0.35) * 2, 0, 0.75); c.strokeStyle = '#2a140a'; c.lineWidth = 4;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * w * 0.35 - w * 0.2, -h); c.lineTo(i * w * 0.35 + w * 0.2, h); c.stroke(); }
    c.restore();
  }
  // Zeichnet ein Grillgut zentriert (x,y), k = Garstufe der Oberseite
  I.drawFood = function (c, kind, x, y, s, k, rot) {
    const col = I.cookCol(kind, k);
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(4, 14, 50, 12, 0, 0, 6.283); c.fill();
    if (kind === 'cevapi') {
      for (let i = 0; i < 4; i++) {
        const ox = (i - 1.5) * 20;
        c.fillStyle = sh(col, i % 2 ? -0.05 : 0.03); Z.fx.roundRect(c, ox - 9, -26, 18, 52, 9); c.fill();
        c.fillStyle = 'rgba(255,240,220,0.25)'; c.fillRect(ox - 5, -20, 4, 34);
        c.save(); c.beginPath(); Z.fx.roundRect(c, ox - 9, -26, 18, 52, 9); c.clip(); marks(c, 30, 30, k); c.restore();
      }
    } else if (kind === 'paprika') {
      c.fillStyle = col; c.beginPath();
      c.moveTo(-42, -4); c.bezierCurveTo(-46, -30, -14, -34, 0, -24); c.bezierCurveTo(14, -34, 46, -30, 42, -4); c.bezierCurveTo(46, 22, 20, 30, 0, 24); c.bezierCurveTo(-20, 30, -46, 22, -42, -4); c.fill();
      c.save(); c.clip(); marks(c, 90, 30, k); c.restore();
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(-16, -12, 12, 5, -0.3, 0, 6.283); c.fill();
      c.fillStyle = '#4a7a2a'; c.fillRect(-4, -34, 8, 12);
    } else if (kind === 'fisch') {
      c.fillStyle = col; c.beginPath();
      c.moveTo(-50, 0); c.quadraticCurveTo(-10, -26, 34, -6); c.lineTo(54, -20); c.lineTo(50, 0); c.lineTo(54, 20); c.lineTo(34, 6); c.quadraticCurveTo(-10, 26, -50, 0); c.fill();
      c.save(); c.clip(); marks(c, 100, 26, k); c.restore();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(-8, -8, 26, 4, 0, 0, 6.283); c.fill();
      c.fillStyle = k > 0.5 ? '#f4f0e0' : '#1a1a1a'; c.beginPath(); c.arc(-36, -4, 4.5, 0, 6.283); c.fill();
      c.strokeStyle = sh(col, -0.3); c.lineWidth = 2; c.beginPath(); c.arc(-26, 0, 10, -1, 1); c.stroke();
    } else {
      c.fillStyle = col; Z.fx.roundRect(c, -48, -15, 96, 30, 15); c.fill();
      c.save(); c.beginPath(); Z.fx.roundRect(c, -48, -15, 96, 30, 15); c.clip();
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { c.fillStyle = sh(col, (i + j) % 2 ? 0.08 : -0.06); c.beginPath(); c.arc(-40 + i * 10, -8 + j * 8, 3.6, 0, 6.283); c.fill(); }
      marks(c, 90, 20, k); c.restore();
      c.fillStyle = '#c8d8a0'; c.beginPath(); c.moveTo(46, -12); c.lineTo(62, -4); c.lineTo(62, 4); c.lineTo(46, 12); c.fill();
    }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Abendmeer (flaches Wasser)
  // ---------------------------------------------------------------------------
  I.HZ = 470; I.SUN = { x: 1240, y: 420 };
  I.buildSea = function () {
    if (cache.sea) return cache.sea;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), HZ = I.HZ, SUN = I.SUN;
    sunsetSky(c, 1920, HZ, SUN.x, SUN.y, false);
    island(c, -60, 640, HZ, 90, '#4e3a6e', 7); island(c, 220, 470, HZ, 150, '#3e2c5c', 8);
    island(c, 1640, 2000, HZ, 70, '#4e3a6e', 2);
    // kleine Kapelle auf der Insel (Licht)
    c.fillStyle = '#2e2048'; c.fillRect(330, HZ - 160, 26, 30); c.beginPath(); c.moveTo(326, HZ - 160); c.lineTo(343, HZ - 182); c.lineTo(360, HZ - 160); c.fill();
    c.fillStyle = '#ffd890'; c.fillRect(339, HZ - 150, 6, 8);
    seaBody(c, 1920, HZ, 1080, SUN.x, true);
    // Sand unter Wasser durchscheinend (unten)
    c.fillStyle = lin(c, 0, 900, 0, 1080, [[0, 'rgba(230,200,150,0)'], [1, 'rgba(230,200,150,0.28)']]); c.fillRect(0, 900, 1920, 180);
    cache.sea = cv;
    return cv;
  };
  I.drawSeaFx = function (c, t) {
    const HZ = I.HZ, SUN = I.SUN;
    c.save(); c.globalCompositeOperation = 'lighter';
    // Glitzern auf der Sonnenstraße
    const r = Z.rng(3);
    for (let i = 0; i < 150; i++) {
      const k = Math.pow(r(), 1.3), y = HZ + 3 + k * 520, spread = 20 + k * 330;
      const x = SUN.x + (r() - 0.5) * 2 * spread + Math.sin(t * 0.8 + i) * 6;
      const a = Math.max(0, Math.sin(t * (1.5 + r() * 3.5) + r() * 30));
      c.fillStyle = 'rgba(255,220,170,' + (a * (0.85 - k * 0.4)) + ')'; c.fillRect(x, y, 5 + k * 28, 1.5 + k * 2.5);
    }
    c.restore();
    // heranlaufende Wellenkämme
    for (let i = 0; i < 9; i++) {
      const p = ((t * 0.06 + i / 9) % 1), k = p * p, y = HZ + 8 + k * 560;
      c.strokeStyle = 'rgba(255,240,225,' + (0.06 + k * 0.14) * Math.sin(p * Math.PI) + ')'; c.lineWidth = 1 + k * 3;
      c.beginPath();
      for (let x = 0; x <= 1920; x += 60) { const yy = y + Math.sin(x / (80 + k * 200) + t + i) * (2 + k * 6); x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
      c.stroke();
    }
  };
  // Wasser vor den Figuren (bis Brust), mit Glanzlinie und Schaum
  I.drawWaterFront = function (c, t, top, x0, x1, swell) {
    swell = swell || 0;
    const y = x => top + Math.sin(x / 70 + t * 1.6) * 5 + Math.sin(x / 31 - t * 2.3) * 2.5 - swell * Math.exp(-((x - 960) ** 2) / 260000) * 0;
    c.save();
    c.beginPath(); c.moveTo(x0, 1080); for (let x = x0; x <= x1; x += 20) c.lineTo(x, y(x) - swell); c.lineTo(x1, 1080); c.closePath();
    c.fillStyle = lin(c, 0, top - 10, 0, 1080, [[0, 'rgba(60,130,150,0.72)'], [0.25, 'rgba(36,110,130,0.88)'], [0.6, 'rgba(34,108,120,0.96)'], [1, 'rgba(40,120,120,0.98)']]);
    c.fill();
    // Kaustiken
    c.clip();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const cx = x0 + ((i * 137 + t * 20) % (x1 - x0)), cy = top + 40 + (i * 53) % 160;
      c.strokeStyle = 'rgba(160,230,230,0.12)'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, cy, 30 + (i % 4) * 8, 8, Math.sin(t + i) * 0.3, 0, 6.283); c.stroke();
    }
    c.restore();
    // Oberflächen-Glanzlinie (Sonnenfarbe) + Schaum
    c.strokeStyle = 'rgba(255,215,170,0.85)'; c.lineWidth = 3; c.beginPath();
    for (let x = x0; x <= x1; x += 20) x === x0 ? c.moveTo(x, y(x) - swell) : c.lineTo(x, y(x) - swell); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)';
    for (let x = x0 + 10; x < x1; x += 46) { const w = 10 + 8 * Math.sin(x + t * 3); if (w > 6) { c.beginPath(); c.ellipse(x, y(x) - swell + 3, w, 2.5, 0, 0, 6.283); c.fill(); } }
  };
  // Flaschenpost
  I.drawBottle = function (c, x, y, s, t, glow) {
    c.save(); c.translate(x, y); c.rotate(-0.45 + Math.sin(t * 2.2) * 0.12); c.scale(s, s);
    if (glow) { const gl = I.glow('#ffe0a0', 90); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = glow; if (gl) c.drawImage(gl, -90, -90); c.restore(); }
    c.fillStyle = 'rgba(120,200,170,0.75)'; Z.fx.roundRect(c, -18, -40, 36, 70, 12); c.fill();
    c.fillRect(-7, -62, 14, 26);
    c.fillStyle = '#8a5a30'; c.fillRect(-8, -70, 16, 12);
    c.fillStyle = '#f2e6c8'; c.save(); c.rotate(0.1); Z.fx.roundRect(c, -10, -28, 20, 44, 6); c.fill(); c.strokeStyle = '#c84a4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -6); c.lineTo(10, -6); c.stroke(); c.restore();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-13, -34, 5, 50);
    c.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
