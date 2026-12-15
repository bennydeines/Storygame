/* WIR ZWEI – Kapitel 2 Kulissen: ihre Wohnung (Kaffee & Kuchen), Weg auf die Uhlandshöhe,
 * Panorama über Stuttgart mit Fernsehturm, Gipfel mit Sternwarte. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_hill = 6;
  const H = Z.hill = {};
  const sh = Z.shade;

  // ---------------------------------------------------------------------------
  // Himmel (Nachmittag -> Sonnenuntergang -> Dämmerung), p: 0..1.4
  // ---------------------------------------------------------------------------
  const SKY = [
    [0, '#4f8fd6', '#9cc7ec', '#ffe2b0'],
    [0.6, '#5671c0', '#d79ab0', '#ffc27a'],
    [1.0, '#3b3d8f', '#c8668a', '#ffa456'],
    [1.4, '#151a46', '#5a3a78', '#e0785a']
  ];
  H.skyCols = function (p) {
    let i = 0; while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
    const a = SKY[i], b = SKY[i + 1], k = Z.clamp((p - a[0]) / (b[0] - a[0]), 0, 1);
    return [Z.mix(a[1], b[1], k), Z.mix(a[2], b[2], k), Z.mix(a[3], b[3], k)];
  };
  H.drawSky = function (c, p, sunX, sunY, t, w, h) {
    w = w || 1920; h = h || 1080;
    const [a, b, d] = H.skyCols(p);
    const gr = c.createLinearGradient(0, 0, 0, h * 0.7);
    gr.addColorStop(0, a); gr.addColorStop(0.55, b); gr.addColorStop(1, d);
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    // Sonne
    c.save(); c.globalCompositeOperation = 'lighter';
    const sg = c.createRadialGradient(sunX, sunY, 10, sunX, sunY, 520);
    sg.addColorStop(0, 'rgba(255,230,170,0.85)'); sg.addColorStop(0.12, 'rgba(255,190,110,0.45)'); sg.addColorStop(0.45, 'rgba(255,140,90,0.12)'); sg.addColorStop(1, 'rgba(255,120,80,0)');
    c.fillStyle = sg; c.fillRect(sunX - 520, sunY - 520, 1040, 1040);
    c.restore();
    c.fillStyle = p > 0.9 ? '#ffd28a' : '#fff4d6'; c.beginPath(); c.arc(sunX, sunY, 46, 0, 6.283); c.fill();
    // Wolkenbänder
    const rnd = Z.rng(17);
    for (let k = 0; k < 9; k++) {
      const y = 120 + rnd() * h * 0.38, len = 220 + rnd() * 380, sp = 4 + rnd() * 6;
      const x = ((rnd() * (w + 800) + t * sp) % (w + 800)) - 400;
      const lit = Z.mix('#ffffff', '#ffb0a0', Z.clamp(p, 0, 1));
      c.fillStyle = Z.rgba(lit, 0.55 - Math.abs(y - sunY) / h * 0.3);
      c.beginPath(); c.ellipse(x, y, len / 2, 14 + rnd() * 12, 0, 0, 6.283); c.fill();
      c.fillStyle = Z.rgba(lit, 0.35); c.beginPath(); c.ellipse(x + len * 0.15, y - 10, len / 3, 12, 0, 0, 6.283); c.fill();
    }
    if (p > 1.05) { // Sterne
      const k = Z.clamp((p - 1.05) / 0.3, 0, 1);
      const r2 = Z.rng(5);
      for (let i = 0; i < 90; i++) { const x = r2() * w, y = r2() * h * 0.45, tw = 0.5 + 0.5 * Math.sin(t * 2 + i); c.fillStyle = 'rgba(255,255,255,' + (k * tw * 0.8) + ')'; c.fillRect(x, y, 2, 2); }
    }
  };

  // ---------------------------------------------------------------------------
  // Fernsehturm Stuttgart
  // ---------------------------------------------------------------------------
  H.tvTower = function (c, x, base, h, col, light) {
    c.save();
    c.fillStyle = col;
    const w0 = h * 0.06, w1 = h * 0.032, basket = base - h * 0.72;
    c.beginPath(); c.moveTo(x - w0 / 2, base); c.lineTo(x - w1 / 2, basket); c.lineTo(x + w1 / 2, basket); c.lineTo(x + w0 / 2, base); c.fill();
    c.fillRect(x - h * 0.055, basket - h * 0.085, h * 0.11, h * 0.085);
    c.fillRect(x - h * 0.065, basket - h * 0.07, h * 0.13, h * 0.012);
    c.fillRect(x - h * 0.02, basket - h * 0.11, h * 0.04, h * 0.03);
    c.fillRect(x - h * 0.006, base - h, h * 0.012, h * 0.17);
    if (light) {
      c.fillStyle = light; c.fillRect(x - h * 0.05, basket - h * 0.06, h * 0.1, h * 0.008); c.fillRect(x - h * 0.05, basket - h * 0.035, h * 0.1, h * 0.008);
    }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Fernes Panorama (Stadt im Kessel) – Tag- und Lichter-Version
  // ---------------------------------------------------------------------------
  const cache = {};
  H.buildPanorama = function () {
    if (cache.pan) return cache.pan;
    const W = 4200, Hh = 640;
    const day = Z.mkCanvas(W, Hh), night = Z.mkCanvas(W, Hh);
    if (!day) return null;
    const c = day.getContext('2d'), n = night.getContext('2d');
    const rnd = Z.rng(42);
    // ferne Hügel (3 Lagen)
    const ridge = (y0, amp, col, seed) => {
      const r = Z.rng(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, Hh);
      let y = y0; for (let x = 0; x <= W; x += 40) { y += (r() - 0.5) * amp; y = Z.clamp(y, y0 - amp * 3, y0 + amp * 2); c.lineTo(x, y + Math.sin(x / 600) * amp * 2); }
      c.lineTo(W, Hh); c.fill();
    };
    ridge(260, 14, 'rgba(120,110,170,0.55)', 1);
    ridge(320, 16, 'rgba(95,90,150,0.75)', 2);
    // Fernsehturm auf dem Hügel rechts
    ridge(370, 12, '#5d5a8e', 3);
    H.tvTower(c, 3180, 372, 300, '#4c4778');
    H.tvTower(n, 3180, 372, 300, 'rgba(0,0,0,0)', 'rgba(255,240,200,0.9)');
    n.fillStyle = '#ff3b3b'; n.beginPath(); n.arc(3180, 72, 5, 0, 6.283); n.fill();
    // Stadt im Talkessel
    for (let i = 0; i < 520; i++) {
      const x = rnd() * W, y = 430 + rnd() * 140, bw = 10 + rnd() * 26, bh = 12 + rnd() * 46 * (1 - Math.abs(x - 2000) / 2600);
      c.fillStyle = Z.mix('#6f6496', '#8f7aa6', rnd());
      c.fillRect(x, y - bh, bw, bh + 80);
      c.fillStyle = Z.mix('#9a6c80', '#c98a7a', rnd()); c.beginPath(); c.moveTo(x - 2, y - bh); c.lineTo(x + bw / 2, y - bh - bw * 0.4); c.lineTo(x + bw + 2, y - bh); c.fill();
      for (let k = 0; k < 4; k++) if (rnd() < 0.6) { n.fillStyle = rnd() < 0.8 ? 'rgba(255,214,140,0.95)' : 'rgba(255,250,230,0.95)'; n.fillRect(x + 2 + rnd() * (bw - 4), y - bh + 3 + rnd() * bh, 2.5, 3); }
    }
    // Kirchtürme
    for (const x of [1750, 1790, 2400]) { c.fillStyle = '#5e5488'; c.fillRect(x, 330, 16, 150); c.beginPath(); c.moveTo(x - 3, 330); c.lineTo(x + 8, 280); c.lineTo(x + 19, 330); c.fill(); }
    // Dunst
    const hz = c.createLinearGradient(0, 380, 0, Hh); hz.addColorStop(0, 'rgba(255,200,170,0)'); hz.addColorStop(1, 'rgba(255,200,170,0.35)');
    c.fillStyle = hz; c.fillRect(0, 380, W, Hh - 380);
    // Straßenlichter
    for (let i = 0; i < 260; i++) { n.fillStyle = 'rgba(255,200,120,0.85)'; n.fillRect(rnd() * W, 470 + rnd() * 160, 2, 2); }
    cache.pan = { day, night, w: W, h: Hh };
    return cache.pan;
  };

  // Mittlere Ebene: Weinberge, Häuser, Bäume
  H.buildMid = function () {
    if (cache.mid) return cache.mid;
    const W = 5200, Hh = 700, cv = Z.mkCanvas(W, Hh);
    if (!cv) return null;
    const c = cv.getContext('2d'), rnd = Z.rng(77);
    const hy = x => 330 + Math.sin(x / 700) * 70 + Math.sin(x / 260) * 22;
    const gr = c.createLinearGradient(0, 240, 0, Hh); gr.addColorStop(0, '#7a8d4a'); gr.addColorStop(1, '#3e5a34');
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, Hh); for (let x = 0; x <= W; x += 20) c.lineTo(x, hy(x)); c.lineTo(W, Hh); c.fill();
    // Weinreben-Zeilen
    c.strokeStyle = 'rgba(40,70,30,0.55)'; c.lineWidth = 3;
    for (let x = 0; x < W; x += 900) {
      const x0 = x + rnd() * 300, w = 300 + rnd() * 250;
      for (let r = 0; r < 14; r++) { c.beginPath(); for (let k = 0; k <= 20; k++) { const xx = x0 + k / 20 * w; c.lineTo(xx, hy(xx) + 20 + r * 16); } c.stroke(); }
    }
    // Häuschen
    for (let i = 0; i < 40; i++) {
      const x = rnd() * W, y = hy(x) + 30 + rnd() * 140, s = 0.6 + rnd() * 0.6;
      c.fillStyle = Z.mix('#e8d6bb', '#d9b996', rnd()); c.fillRect(x, y - 30 * s, 44 * s, 30 * s);
      c.fillStyle = Z.mix('#b5503a', '#8f3a2c', rnd()); c.beginPath(); c.moveTo(x - 5 * s, y - 30 * s); c.lineTo(x + 22 * s, y - 52 * s); c.lineTo(x + 49 * s, y - 30 * s); c.fill();
      c.fillStyle = 'rgba(60,40,30,0.6)'; c.fillRect(x + 8 * s, y - 22 * s, 8 * s, 8 * s); c.fillRect(x + 26 * s, y - 22 * s, 8 * s, 8 * s);
    }
    // Baumgruppen
    for (let i = 0; i < 140; i++) {
      const x = rnd() * W, y = hy(x) + 10 + rnd() * 60, r = 16 + rnd() * 24;
      c.fillStyle = Z.mix('#3d6b34', '#56803c', rnd()); c.beginPath(); c.arc(x, y - r, r, 0, 6.283); c.arc(x + r * 0.7, y - r * 0.7, r * 0.8, 0, 6.283); c.arc(x - r * 0.7, y - r * 0.6, r * 0.7, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,200,120,0.25)'; c.beginPath(); c.arc(x + r * 0.4, y - r * 1.3, r * 0.5, 0, 6.283); c.fill();
    }
    cache.mid = { cv, w: W, h: Hh };
    return cache.mid;
  };

  // Baum (dynamisch, Weltkoordinaten), Randlicht von rechts (Sonne)
  H.tree = function (c, x, y, s, seed, warm) {
    const r = Z.rng(seed);
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#4a3222';
    c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-8, -90, -5, -170); c.lineTo(6, -170); c.quadraticCurveTo(10, -90, 14, 0); c.fill();
    c.strokeStyle = '#4a3222'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -120); c.lineTo(-40, -170); c.moveTo(2, -140); c.lineTo(42, -185); c.stroke();
    const blobs = [];
    for (let i = 0; i < 9; i++) blobs.push([(r() - 0.5) * 150, -190 - r() * 120, 40 + r() * 40]);
    blobs.sort((a, b) => a[1] - b[1]);
    for (const [bx, by, br] of blobs) {
      const gr = c.createRadialGradient(bx + br * 0.4, by - br * 0.4, br * 0.1, bx, by, br);
      gr.addColorStop(0, warm ? '#a8b84a' : '#6f9a45'); gr.addColorStop(0.6, warm ? '#4d7a35' : '#3f6a34'); gr.addColorStop(1, '#2a4a28');
      c.fillStyle = gr; c.beginPath(); c.arc(bx, by, br, 0, 6.283); c.fill();
    }
    c.globalCompositeOperation = 'lighter';
    for (const [bx, by, br] of blobs) { c.fillStyle = 'rgba(255,170,80,' + (warm ? 0.16 : 0.08) + ')'; c.beginPath(); c.arc(bx + br * 0.35, by - br * 0.2, br * 0.6, 0, 6.283); c.fill(); }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Ihre Wohnung (1920x1080)
  // ---------------------------------------------------------------------------
  H.buildRoom = function () {
    if (cache.room) return cache.room;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), rnd = Z.rng(3);
    let gr = c.createLinearGradient(0, 0, 0, 860); gr.addColorStop(0, '#f2e4cf'); gr.addColorStop(1, '#e6cdaa');
    c.fillStyle = gr; c.fillRect(0, 0, 1920, 860);
    // Tapete (feine Streifen)
    c.fillStyle = 'rgba(200,160,120,0.12)'; for (let x = 0; x < 1920; x += 36) c.fillRect(x, 0, 12, 640);
    // Lambris
    gr = c.createLinearGradient(0, 640, 0, 860); gr.addColorStop(0, '#d8b98f'); gr.addColorStop(1, '#c9a678');
    c.fillStyle = gr; c.fillRect(0, 640, 1920, 220);
    c.fillStyle = '#b48d5e'; c.fillRect(0, 632, 1920, 12);
    c.strokeStyle = 'rgba(120,80,40,0.35)'; c.lineWidth = 3; for (let x = 20; x < 1920; x += 150) c.strokeRect(x, 665, 120, 170);
    // Fenster
    const wx = 600, wy = 130, ww = 360, wh = 430;
    gr = c.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#9ccbf0'); gr.addColorStop(1, '#e8f2f6');
    c.fillStyle = gr; c.fillRect(wx, wy, ww, wh);
    for (let i = 0; i < 9; i++) { const r = 40 + rnd() * 50; c.fillStyle = Z.mix('#6f9a45', '#8ab45a', rnd()); c.beginPath(); c.arc(wx + rnd() * ww, wy + wh - 40 + rnd() * 50 - r * 0.3, r, 0, 6.283); c.fill(); }
    c.fillStyle = '#c9b8a8'; c.fillRect(wx + 30, wy + 180, 120, 160); c.fillStyle = '#b5503a'; c.beginPath(); c.moveTo(wx + 20, wy + 180); c.lineTo(wx + 90, wy + 130); c.lineTo(wx + 160, wy + 180); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(wx - 16, wy - 16, ww + 32, 16); c.fillRect(wx - 16, wy + wh, ww + 32, 22); c.fillRect(wx - 16, wy, 16, wh); c.fillRect(wx + ww, wy, 16, wh); c.fillRect(wx + ww / 2 - 6, wy, 12, wh); c.fillRect(wx, wy + wh * 0.45, ww, 10);
    // Vorhänge
    for (const [x, d] of [[wx - 70, 1], [wx + ww + 70, -1]]) {
      gr = c.createLinearGradient(x - 50, 0, x + 50, 0); for (let k = 0; k <= 5; k++) gr.addColorStop(k / 5, k % 2 ? '#e7b9a2' : '#d79a83');
      c.fillStyle = gr; c.beginPath(); c.moveTo(x - 55, wy - 40); c.lineTo(x + 55, wy - 40); c.quadraticCurveTo(x + 40 * d, wy + 260, x + 30 * d + 25, wy + wh + 120); c.lineTo(x - 30 * d - 25, wy + wh + 130); c.quadraticCurveTo(x - 50 * d, wy + 250, x - 55, wy - 40); c.fill();
    }
    c.fillStyle = '#8a6a4a'; c.fillRect(wx - 140, wy - 50, ww + 280, 10);
    // Pflanze auf Fensterbank
    c.fillStyle = '#c97a4a'; c.fillRect(wx + 250, wy + wh - 52, 54, 52);
    for (let k = 0; k < 9; k++) { c.fillStyle = '#4f8a3c'; c.beginPath(); c.ellipse(wx + 277 + Math.cos(k) * 30, wy + wh - 70 - Math.abs(Math.sin(k * 1.3)) * 50, 12, 30, Math.cos(k) * 0.8, 0, 6.283); c.fill(); }
    // Küche links
    c.fillStyle = '#7fa08c'; c.fillRect(0, 170, 440, 200);
    c.strokeStyle = '#5e7c6a'; c.lineWidth = 4; for (let x = 0; x < 440; x += 110) c.strokeRect(x + 6, 176, 98, 188);
    c.fillStyle = '#d9c08a'; for (let x = 0; x < 440; x += 110) c.fillRect(x + 48, 300, 14, 6);
    c.fillStyle = '#f2ede3'; c.fillRect(0, 370, 440, 230);
    c.fillStyle = 'rgba(0,0,0,0.04)'; for (let y = 370; y < 600; y += 30) for (let x = (y / 30 % 2) * 15; x < 440; x += 30) c.fillRect(x, y, 28, 28);
    c.fillStyle = '#7fa08c'; c.fillRect(0, 610, 460, 250);
    c.strokeStyle = '#5e7c6a'; for (let x = 0; x < 460; x += 115) c.strokeRect(x + 6, 640, 103, 210);
    c.fillStyle = '#5b4a3c'; c.fillRect(0, 596, 470, 22);
    // Kaffeemaschine, Kessel, Obstschale
    c.fillStyle = '#2d2d33'; c.fillRect(70, 470, 90, 126); c.fillStyle = '#4a4a52'; c.fillRect(80, 480, 70, 40); c.fillStyle = '#c8c8d0'; c.fillRect(98, 548, 34, 30);
    c.fillStyle = '#d95b4a'; c.beginPath(); c.ellipse(260, 560, 42, 38, 0, 0, 6.283); c.fill(); c.fillRect(244, 512, 32, 10);
    c.fillStyle = '#d9c3a0'; c.beginPath(); c.ellipse(380, 586, 48, 14, 0, 0, Math.PI); c.fill();
    for (const [dx, col] of [[-20, '#f2c13a'], [5, '#e64a3c'], [28, '#9ac24a']]) { c.fillStyle = col; c.beginPath(); c.arc(380 + dx, 574, 14, 0, 6.283); c.fill(); }
    // Regal rechts mit Büchern & Bildern
    c.fillStyle = '#9a7048'; c.fillRect(1240, 250, 520, 14); c.fillRect(1240, 400, 520, 14);
    for (const y of [250, 400]) { let x = 1252; while (x < 1700) { const w = 14 + rnd() * 18, h = 60 + rnd() * 50; c.fillStyle = Z.mix('#6a5acd', '#d9824a', rnd()); c.fillRect(x, y - h, w, h); x += w + 2; if (rnd() < 0.12) x += 40; } }
    c.fillStyle = '#4f8a3c'; for (let k = 0; k < 8; k++) { c.beginPath(); c.ellipse(1720 + Math.cos(k) * 22, 210 - Math.abs(Math.sin(k)) * 30, 9, 24, Math.cos(k), 0, 6.283); c.fill(); }
    // Bilderrahmen (kleines Herz-Foto)
    c.fillStyle = '#8a6a4a'; c.fillRect(1030, 210, 150, 120); c.fillStyle = '#fbf2e2'; c.fillRect(1042, 222, 126, 96);
    c.fillStyle = '#ff7aa8'; Z.chars.heart(c, 1105, 278, 28); c.fill();
    // Hängelampe
    c.strokeStyle = '#3a3a40'; c.lineWidth = 3; c.beginPath(); c.moveTo(1490, 0); c.lineTo(1490, 150); c.stroke();
    c.fillStyle = '#e3b04a'; c.beginPath(); c.moveTo(1430, 210); c.lineTo(1470, 150); c.lineTo(1510, 150); c.lineTo(1550, 210); c.fill();
    // Boden
    gr = c.createLinearGradient(0, 860, 0, 1080); gr.addColorStop(0, '#b07a48'); gr.addColorStop(1, '#8a5a32');
    c.fillStyle = gr; c.fillRect(0, 860, 1920, 220);
    for (let y = 860; y < 1080; y += 36) { c.fillStyle = 'rgba(60,30,10,0.25)'; c.fillRect(0, y, 1920, 2); for (let x = (y / 36 % 3) * 140; x < 1920; x += 420) c.fillRect(x, y, 2, 36); }
    // Teppich
    c.fillStyle = 'rgba(200,90,80,0.55)'; c.beginPath(); c.ellipse(1460, 960, 560, 80, 0, 0, 6.283); c.fill();
    c.strokeStyle = 'rgba(255,230,200,0.4)'; c.lineWidth = 4; c.beginPath(); c.ellipse(1460, 960, 520, 66, 0, 0, 6.283); c.stroke();
    // Stuhllehnen hinter dem Tisch
    for (const x of [1300, 1480, 1660]) { c.fillStyle = '#7a5532'; c.fillRect(x - 60, 520, 12, 300); c.fillRect(x + 48, 520, 12, 300); c.fillRect(x - 60, 520, 120, 16); c.fillRect(x - 60, 570, 120, 10); }
    cache.room = cv;
    return cv;
  };
  // Lichtstrahlen durchs Fenster (dynamisch)
  H.roomRays = function (c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createLinearGradient(700, 200, 1100, 1000);
    gr.addColorStop(0, 'rgba(255,220,150,0.22)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = gr;
    for (const o of [0, 120, 230]) { c.beginPath(); c.moveTo(620 + o, 140); c.lineTo(700 + o, 140); c.lineTo(1150 + o * 1.4, 1080); c.lineTo(980 + o * 1.4, 1080); c.fill(); }
    c.restore();
  };
  // Tisch im Vordergrund (Kuchen: Blech mit Schnitten)
  H.drawTable = function (c, cake, t) {
    const x0 = 1150, x1 = 1830, top = 740;
    c.save();
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse((x0 + x1) / 2, 1040, 380, 30, 0, 0, 6.283); c.fill();
    c.fillStyle = '#6a4628'; c.fillRect(x0 + 40, top + 40, 20, 300); c.fillRect(x1 - 60, top + 40, 20, 300);
    // Tischdecke
    const gr = c.createLinearGradient(0, top, 0, top + 170); gr.addColorStop(0, '#fbf6ef'); gr.addColorStop(1, '#e8ddd0');
    c.fillStyle = gr; c.beginPath(); c.moveTo(x0, top); c.lineTo(x1, top);
    for (let k = 0; k <= 12; k++) { const x = Z.lerp(x1, x0, k / 12); c.quadraticCurveTo(x + 28, top + 175, x, top + 160 + (k % 2) * 8); }
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(200,120,110,0.35)'; c.lineWidth = 3; for (let x = x0 + 25; x < x1; x += 55) { c.beginPath(); c.moveTo(x, top + 4); c.lineTo(x, top + 150); c.stroke(); }
    c.fillStyle = '#e9dccb'; c.fillRect(x0, top - 10, x1 - x0, 14);
    // Kuchenblech
    if (cake) {
      const bx = 1300, by = top - 34, bw = 300, bh = 34;
      c.fillStyle = '#9aa0a8'; c.fillRect(bx - 8, by + bh - 6, bw + 16, 12);
      const cg = c.createLinearGradient(0, by, 0, by + bh); cg.addColorStop(0, '#e8b85a'); cg.addColorStop(1, '#c7853a');
      c.fillStyle = cg; c.fillRect(bx, by, bw, bh);
      const r = Z.rng(4);
      for (let k = 0; k < 18; k++) { const sx = bx + 10 + r() * (bw - 20), sy = by + 4 + r() * 8; c.fillStyle = '#d6303a'; c.beginPath(); c.ellipse(sx, sy, 9, 7, 0, 0, 6.283); c.fill(); c.fillStyle = '#4f8a3c'; c.fillRect(sx - 2, sy - 9, 4, 4); }
      c.strokeStyle = '#7a4a1a'; c.lineWidth = 3;
      for (const cut of cake.cuts) { const x = bx + cut * bw; c.beginPath(); c.moveTo(x, by); c.lineTo(x, by + bh); c.stroke(); }
    }
    // Tassen
    for (const x of [1220, 1690, 1770]) { c.fillStyle = '#f4f0ea'; c.fillRect(x - 18, top - 34, 36, 32); c.strokeStyle = '#f4f0ea'; c.lineWidth = 5; c.beginPath(); c.arc(x + 22, top - 18, 8, -1.4, 1.4); c.stroke(); c.fillStyle = '#6a3a1e'; c.fillRect(x - 15, top - 32, 30, 5); }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Gipfel – Vordergrund-Kulisse (Sicht von vorne: Wiese, Bäume, Sternwarte)
  // ---------------------------------------------------------------------------
  H.buildSummitBack = function () {
    if (cache.sumBack) return cache.sumBack;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d');
    // Hügelkuppe
    let gr = c.createLinearGradient(0, 560, 0, 1080); gr.addColorStop(0, '#7f9a48'); gr.addColorStop(1, '#4a6a34');
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 650); c.quadraticCurveTo(700, 560, 1300, 600); c.quadraticCurveTo(1700, 625, 1920, 660); c.lineTo(1920, 1080); c.fill();
    // Sternwarte Uhlandshöhe
    const sx = 360, sy = 620;
    c.fillStyle = '#e9e1d2'; c.fillRect(sx - 120, sy - 150, 240, 150);
    c.fillStyle = '#d2c7b4'; c.fillRect(sx - 120, sy - 150, 240, 14);
    c.fillStyle = '#c9c2b8'; c.beginPath(); c.arc(sx, sy - 150, 92, Math.PI, 0); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(sx - 25, sy - 175, 60, Math.PI * 1.1, Math.PI * 1.5); c.lineTo(sx - 25, sy - 175); c.fill();
    c.fillStyle = '#5a5a66'; c.fillRect(sx - 10, sy - 240, 20, 90);
    c.fillStyle = '#6a5a48'; for (const x of [-80, 40]) c.fillRect(sx + x, sy - 100, 40, 60);
    c.fillStyle = '#5a4838'; c.fillRect(sx - 20, sy - 70, 40, 70);
    // Bäume am Rand
    const trees = [[80, 700, 1.3], [620, 640, 1.0], [1500, 640, 1.1], [1750, 690, 1.35], [1060, 620, 0.8]];
    trees.forEach(([x, y, s], i) => H.tree(c, x, y, s, 50 + i, true));
    // Bank
    c.fillStyle = '#6a4628'; c.fillRect(1180, 600, 190, 14); c.fillRect(1180, 570, 190, 10); c.fillRect(1190, 614, 10, 36); c.fillRect(1350, 614, 10, 36);
    cache.sumBack = cv;
    return cv;
  };
  // Sandsteinmauer
  H.wall = function (c, top, x0, x1, light) {
    const gr = c.createLinearGradient(0, top, 0, 1080); gr.addColorStop(0, '#d9b98a'); gr.addColorStop(1, '#8a6a4a');
    c.fillStyle = gr; c.fillRect(x0, top, x1 - x0, 1080 - top);
    c.fillStyle = '#e8cfa2'; c.fillRect(x0, top - 16, x1 - x0, 24);
    c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x0, top + 8, x1 - x0, 6);
    c.strokeStyle = 'rgba(90,60,30,0.45)'; c.lineWidth = 3;
    for (let y = top + 14, r = 0; y < 1080; y += 70, r++) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); for (let x = x0 + (r % 2) * 90; x < x1; x += 180) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 70); c.stroke(); } }
    if (light) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = Z.rgba('#ff9a50', 0.18 * light); c.fillRect(x0, top - 16, x1 - x0, 40); c.restore(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
