/* WIR ZWEI – Kapitel 10 Kulissen: Kappelberg (Fellbach). Weinberge in der goldenen Stunde,
 * Panorama über das Neckartal bis zum Fernsehturm, Aussichtspunkt in der Dämmerung,
 * Weinstube am Abend, Feuerwerk, Ringschachtel. Alles Statische wird einmal vorgerendert. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_kappel = 7;
  const KP = Z.kappel = {};
  const cache = {};

  // ---------------------------------------------------------------------------
  // Himmel: p 0 = Nachmittag, 1 = goldene Stunde, 1.5 = Dämmerung, 2 = Nacht
  // ---------------------------------------------------------------------------
  const SKY = [
    [0.0, '#5d93d0', '#a9cdec', '#fde3b6'],
    [0.7, '#5c79c2', '#e2a8a6', '#ffc37a'],
    [1.0, '#4a4f9e', '#d9798a', '#ffa45a'],
    [1.5, '#1d2259', '#6b3f7e', '#ee7b58'],
    [2.0, '#0b0f2e', '#22204a', '#5a3550']
  ];
  KP.skyCols = function (p) {
    let i = 0; while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
    const a = SKY[i], b = SKY[i + 1], k = Z.clamp((p - a[0]) / (b[0] - a[0]), 0, 1);
    return [Z.mix(a[1], b[1], k), Z.mix(a[2], b[2], k), Z.mix(a[3], b[3], k)];
  };
  function cloudSprite(seed, w, h) {
    return Z.fx.blurSprite('kpCloud' + seed, w, h, 0, null, () => {
      const cv = Z.mkCanvas(w + 40, h + 40), c = cv.getContext('2d'), r = Z.rng(seed);
      c.translate(20, 20);
      for (let i = 0; i < 26; i++) {
        const x = w * (0.1 + r() * 0.8), y = h * (0.35 + r() * 0.4), rx = w * (0.08 + r() * 0.14), ry = h * (0.18 + r() * 0.22);
        const gr = c.createRadialGradient(x, y - ry * 0.3, 1, x, y, rx);
        gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283); c.fill();
      }
      return { cv, ox: (w + 40) / 2, oy: (h + 40) / 2 };
    });
  }
  const STARS = (() => { const r = Z.rng(99), s = []; for (let i = 0; i < 160; i++) s.push([r() * 1920, r() * 560, 0.6 + r() * 1.6, r() * 6]); return s; })();
  // Himmel + Sonnenhalo ändern sich langsam: in eigenen Canvas, nur bei Änderung neu rendern
  const skyC = { cv: null, key: '' };
  // Wolken ziehen nur wenige px/s: mit eingebacken, Neuaufbau alle 0,2 s
  function skyBase(p, sunX, sunY, t) {
    const qp = Math.round(p * 80) / 80, qx = Math.round(sunX / 6) * 6, qy = Math.round(sunY / 6) * 6, qt = Math.floor(t * 5) / 5, key = qp + '|' + qx + '|' + qy + '|' + qt;
    if (skyC.key === key && skyC.cv) return skyC.cv;
    if (!skyC.cv) skyC.cv = Z.mkCanvas(1920, 760);
    if (!skyC.cv) return null;
    const c = skyC.cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    const [a, b, d] = KP.skyCols(qp);
    const gr = c.createLinearGradient(0, 0, 0, 760);
    gr.addColorStop(0, a); gr.addColorStop(0.55, b); gr.addColorStop(1, d);
    c.fillStyle = gr; c.fillRect(0, 0, 1920, 760);
    if (qy < 1000) {
      c.globalCompositeOperation = 'lighter';
      const sg = c.createRadialGradient(qx, qy, 8, qx, qy, 620);
      const warm = Z.clamp(qp, 0, 1.5) / 1.5;
      sg.addColorStop(0, 'rgba(255,236,180,' + (0.9 - warm * 0.3) + ')'); sg.addColorStop(0.1, 'rgba(255,190,110,0.5)');
      sg.addColorStop(0.4, 'rgba(255,130,80,0.14)'); sg.addColorStop(1, 'rgba(255,110,70,0)');
      c.fillStyle = sg; c.fillRect(qx - 620, qy - 620, 1240, 1240);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = qp > 1 ? '#ffc98a' : '#fff2cf'; c.beginPath(); c.arc(qx, qy, 40, 0, 6.283); c.fill();
    }
    const dark = qp > 1.4 ? Z.clamp((qp - 1.4) / 0.6, 0, 1) : 0;
    const r = Z.rng(17);
    for (let k = 0; k < 7; k++) {
      const w = 420 + r() * 520, h = 70 + r() * 50, y = 110 + r() * 330, sp = 3 + r() * 5;
      const x = ((r() * 2600 + qt * sp) % 2600) - 340;
      const spr = cloudSprite(k + 1, w | 0, h | 0);
      c.globalAlpha = (0.55 - y / 1400) * (1 - dark * 0.6);
      F().drawSprite(c, spr, x, y);
    }
    c.globalAlpha = 1;
    skyC.key = key;
    return skyC.cv;
  }
  KP.drawSky = function (c, p, sunX, sunY, t, maxY) {
    maxY = maxY || 1080;
    const base = skyBase(p, sunX, sunY, t);
    if (base) { const h = Math.min(760, maxY); c.drawImage(base, 0, 0, 1920, h, 0, 0, 1920, h); if (maxY > 760) { c.fillStyle = KP.skyCols(p)[2]; c.fillRect(0, 760, 1920, maxY - 760); } }
    else { c.fillStyle = KP.skyCols(p)[1]; c.fillRect(0, 0, 1920, maxY); }
    // Sterne
    if (p > 1.2) {
      const k = Z.clamp((p - 1.2) / 0.5, 0, 1);
      c.fillStyle = '#fff';
      for (const [x, y, s, ph] of STARS) { c.globalAlpha = k * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + ph))) * (1 - y / 700); c.fillRect(x, y, s, s); }
      c.globalAlpha = 1;
    }
  };
  const F = () => Z.fx;

  // ---------------------------------------------------------------------------
  // Fernes Panorama: Neckartal, Stuttgart, Fernsehturm, Neckar. Tag + Lichter
  // ---------------------------------------------------------------------------
  function tvTower(c, x, base, h, col, lights) {
    c.save(); c.fillStyle = col;
    const w0 = h * 0.06, w1 = h * 0.03, basket = base - h * 0.72;
    c.beginPath(); c.moveTo(x - w0 / 2, base); c.lineTo(x - w1 / 2, basket); c.lineTo(x + w1 / 2, basket); c.lineTo(x + w0 / 2, base); c.fill();
    c.fillRect(x - h * 0.055, basket - h * 0.085, h * 0.11, h * 0.085);
    c.fillRect(x - h * 0.068, basket - h * 0.07, h * 0.136, h * 0.012);
    c.fillRect(x - h * 0.02, basket - h * 0.115, h * 0.04, h * 0.03);
    c.fillRect(x - h * 0.006, base - h, h * 0.012, h * 0.17);
    if (lights) { c.fillStyle = lights; c.fillRect(x - h * 0.05, basket - h * 0.062, h * 0.1, h * 0.007); c.fillRect(x - h * 0.05, basket - h * 0.036, h * 0.1, h * 0.007); c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x, base - h, 3.5, 0, 6.283); c.fill(); }
    c.restore();
  }
  KP.buildPanorama = function () {
    if (cache.pan) return cache.pan;
    const W = 3400, H = 620;
    const day = Z.mkCanvas(W, H), night = Z.mkCanvas(W, H);
    if (!day) return null;
    const c = day.getContext('2d'), n = night.getContext('2d'), r = Z.rng(310);
    const ridge = (y0, amp, freq, col, seed, ctx) => {
      const rr = Z.rng(seed); ctx = ctx || c; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
      let y = y0; for (let x = 0; x <= W; x += 24) { y += (rr() - 0.5) * amp * 0.6; y = Z.clamp(y, y0 - amp * 2.5, y0 + amp * 1.5); ctx.lineTo(x, y + Math.sin(x / freq) * amp * 2.4 + Math.sin(x / (freq * 0.37)) * amp * 0.6); }
      ctx.lineTo(W, H); ctx.fill();
    };
    // Schwäbische Alb ganz hinten (dunstig), dann Schurwald / Filder
    ridge(230, 10, 700, 'rgba(150,140,190,0.45)', 1);
    ridge(275, 13, 520, 'rgba(126,116,170,0.6)', 2);
    ridge(320, 14, 430, 'rgba(104,96,150,0.8)', 3);
    // Fernsehturm auf den Fildern
    tvTower(c, 2380, 318, 240, '#544c82');
    tvTower(n, 2380, 318, 240, 'rgba(0,0,0,0)', 'rgba(255,240,200,0.95)');
    // Waldkante
    c.fillStyle = '#5c5a8a';
    for (let x = 0; x < W; x += 7) { const y = 345 + Math.sin(x / 300) * 12 + Math.sin(x / 47) * 3; c.beginPath(); c.arc(x, y, 6 + r() * 6, 0, 6.283); c.fill(); }
    // Talboden mit Stadt
    let gr = c.createLinearGradient(0, 350, 0, H); gr.addColorStop(0, '#7b6f9e'); gr.addColorStop(1, '#8a7c98');
    c.fillStyle = gr; c.fillRect(0, 352, W, H - 352);
    for (let i = 0; i < 900; i++) {
      const x = r() * W, y = 380 + Math.pow(r(), 0.8) * 200, s = 0.5 + (y - 380) / 200 * 0.9;
      const bw = (8 + r() * 22) * s, bh = (8 + r() * 30) * s * (1 - Math.abs(x - 1700) / 2600);
      c.fillStyle = Z.mix('#8a7ca6', '#b49aa6', r()); c.fillRect(x, y - bh, bw, bh + 10);
      c.fillStyle = Z.mix('#a8707a', '#c88a7a', r()); c.beginPath(); c.moveTo(x - 1, y - bh); c.lineTo(x + bw / 2, y - bh - bw * 0.35); c.lineTo(x + bw + 1, y - bh); c.fill();
      // Lichter
      const nl = (bw * bh) / 60;
      for (let k = 0; k < nl; k++) if (r() < 0.55) { n.fillStyle = r() < 0.75 ? 'rgba(255,206,130,0.95)' : 'rgba(255,248,226,0.95)'; n.fillRect(x + 1 + r() * (bw - 2), y - bh + 2 + r() * bh, 1.6 * s, 2 * s); }
    }
    // Kirchtürme
    for (const x of [1500, 1540, 2010, 860]) { c.fillStyle = '#8a7aa0'; c.fillRect(x, 330, 12, 70); c.beginPath(); c.moveTo(x - 3, 330); c.lineTo(x + 6, 292); c.lineTo(x + 15, 330); c.fill(); }
    // Neckar – glänzendes Band durchs Tal
    c.save();
    c.beginPath(); c.moveTo(0, 520);
    for (let x = 0; x <= W; x += 20) c.lineTo(x, 520 + Math.sin(x / 380) * 26 + Math.sin(x / 140) * 6);
    for (let x = W; x >= 0; x -= 20) c.lineTo(x, 532 + Math.sin(x / 380) * 26 + Math.sin(x / 140) * 6);
    c.closePath();
    gr = c.createLinearGradient(0, 500, 0, 560); gr.addColorStop(0, '#f6c79a'); gr.addColorStop(1, '#b38aa0');
    c.fillStyle = gr; c.fill();
    c.restore();
    n.strokeStyle = 'rgba(255,190,120,0.25)'; n.lineWidth = 6; n.beginPath();
    for (let x = 0; x <= W; x += 20) n.lineTo(x, 526 + Math.sin(x / 380) * 26 + Math.sin(x / 140) * 6); n.stroke();
    // Straßenlichter-Ketten
    for (let k = 0; k < 14; k++) { const y0 = 400 + r() * 200, x0 = r() * W, len = 200 + r() * 500, sl = (r() - 0.5) * 0.3; for (let i = 0; i < len; i += 9) { n.fillStyle = 'rgba(255,196,120,0.9)'; n.fillRect(x0 + i, y0 + i * sl, 2, 2); } }
    // Dunst
    gr = c.createLinearGradient(0, 300, 0, H); gr.addColorStop(0, 'rgba(255,210,180,0)'); gr.addColorStop(1, 'rgba(255,200,170,0.3)');
    c.fillStyle = gr; c.fillRect(0, 300, W, H - 300);
    cache.pan = { day, night, w: W, h: H };
    return cache.pan;
  };

  // ---------------------------------------------------------------------------
  // Mittlere Ebene: Weinberghänge mit Rebzeilen, Mauern, Häuschen, Nussbäumen
  // ---------------------------------------------------------------------------
  KP.buildVineyard = function () {
    if (cache.vine) return cache.vine;
    const W = 4200, H = 640, cv = Z.mkCanvas(W, H);
    if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(55);
    const hy = x => 210 + Math.sin(x / 640) * 70 + Math.sin(x / 230) * 18;
    let gr = c.createLinearGradient(0, 160, 0, H); gr.addColorStop(0, '#93a254'); gr.addColorStop(0.5, '#6f8a40'); gr.addColorStop(1, '#4a6432');
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 16) c.lineTo(x, hy(x)); c.lineTo(W, H); c.fill();
    // Parzellen mit Rebzeilen (schräg dem Hang folgend)
    for (let x0 = 0; x0 < W; x0 += 260 + r() * 160) {
      const w = 180 + r() * 220, top = 20 + r() * 40, rows = 10 + (r() * 8 | 0), slope = (r() - 0.5) * 0.25;
      const tint = Z.mix('#4c6e2e', '#6b8a38', r());
      for (let k = 0; k < rows; k++) {
        c.strokeStyle = Z.rgba(tint, 0.85); c.lineWidth = 3.2;
        c.beginPath();
        for (let i = 0; i <= 12; i++) { const xx = x0 + (i / 12) * w; c.lineTo(xx, hy(xx) + top + k * 22 + (xx - x0) * slope); }
        c.stroke();
        c.strokeStyle = 'rgba(255,214,140,0.22)'; c.lineWidth = 1.2;
        c.beginPath();
        for (let i = 0; i <= 12; i++) { const xx = x0 + (i / 12) * w; c.lineTo(xx, hy(xx) + top + k * 22 - 2 + (xx - x0) * slope); }
        c.stroke();
      }
      // Weinbergmauer unterhalb der Parzelle
      const my = hy(x0 + w / 2) + top + rows * 22 + 6;
      c.fillStyle = '#c9ae86'; c.fillRect(x0 - 4, my, w + 8, 10);
      c.fillStyle = 'rgba(80,60,40,0.35)'; for (let s = x0; s < x0 + w; s += 9) c.fillRect(s, my + 2, 1, 8);
    }
    // Weinberghäuschen (Wengerterhäusle)
    for (let i = 0; i < 9; i++) {
      const x = 200 + r() * (W - 400), y = hy(x) + 40 + r() * 160, s = 0.8 + r() * 0.5;
      c.fillStyle = '#e8d6b6'; c.fillRect(x, y - 34 * s, 40 * s, 34 * s);
      c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 28 * s, y - 34 * s, 12 * s, 34 * s);
      c.fillStyle = '#a8483a'; c.beginPath(); c.moveTo(x - 5 * s, y - 34 * s); c.lineTo(x + 20 * s, y - 56 * s); c.lineTo(x + 45 * s, y - 34 * s); c.fill();
      c.fillStyle = '#5a3a2a'; c.fillRect(x + 14 * s, y - 20 * s, 10 * s, 20 * s);
    }
    // Nussbäume & Obstbäume
    for (let i = 0; i < 70; i++) {
      const x = r() * W, y = hy(x) + 6 + r() * 40, rr = 14 + r() * 22;
      c.fillStyle = '#4a3a2a'; c.fillRect(x - 2, y - rr * 0.6, 4, rr * 0.7);
      c.fillStyle = Z.mix('#3e5f2e', '#5a7a36', r());
      c.beginPath(); c.arc(x, y - rr, rr, 0, 6.283); c.arc(x + rr * 0.7, y - rr * 0.7, rr * 0.75, 0, 6.283); c.arc(x - rr * 0.7, y - rr * 0.65, rr * 0.7, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,196,110,0.3)'; c.beginPath(); c.arc(x + rr * 0.45, y - rr * 1.25, rr * 0.55, 0, 6.283); c.fill();
    }
    // warmes Streiflicht auf den Kuppen
    c.globalCompositeOperation = 'source-atop';
    gr = c.createLinearGradient(0, 150, 0, 360); gr.addColorStop(0, 'rgba(255,190,110,0.35)'); gr.addColorStop(1, 'rgba(255,190,110,0)');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    cache.vine = { cv, w: W, h: H };
    return cache.vine;
  };

  // ---------------------------------------------------------------------------
  // Nahe Rebzeile (Kachel), mit Pfählen, Blättern, Trauben – für Weg & Vordergrund
  // ---------------------------------------------------------------------------
  KP.buildVineRow = function (dark) {
    const key = dark ? 'rowD' : 'row';
    if (cache[key]) return cache[key];
    const W = 1400, H = 300, cv = Z.mkCanvas(W, H);
    if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(dark ? 7 : 8);
    const base = H - 10;
    // Drahtrahmen
    c.strokeStyle = dark ? 'rgba(20,24,16,0.9)' : 'rgba(90,80,70,0.8)'; c.lineWidth = 1.5;
    for (const y of [base - 110, base - 170]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (let x = 30; x < W; x += 140) {
      // Pfahl
      c.fillStyle = dark ? '#1a1c14' : '#7a5a3a'; c.fillRect(x - 4, base - 210, 8, 210);
      if (!dark) { c.fillStyle = 'rgba(255,210,150,0.35)'; c.fillRect(x + 1, base - 210, 2, 210); }
      // Rebstock
      c.strokeStyle = dark ? '#151810' : '#5a3e26'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 40, base); c.quadraticCurveTo(x + 30, base - 60, x + 48, base - 108); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(x + 48, base - 108); c.lineTo(x - 20, base - 112); c.moveTo(x + 48, base - 108); c.lineTo(x + 120, base - 104); c.stroke();
    }
    // Laubwand
    for (let i = 0; i < 520; i++) {
      const x = r() * W, y = base - 105 - r() * 115, s = 7 + r() * 9;
      const col = dark ? Z.mix('#0f150c', '#1c2614', r()) : Z.mix('#3d6a2a', '#7a9a3a', r());
      c.fillStyle = col; c.save(); c.translate(x, y); c.rotate(r() * 6.283);
      c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s, -s * 0.6, s * 0.9, 0); c.quadraticCurveTo(s * 0.6, s * 0.8, 0, s); c.quadraticCurveTo(-s * 0.6, s * 0.8, -s * 0.9, 0); c.quadraticCurveTo(-s, -s * 0.6, 0, -s); c.fill();
      if (!dark && r() < 0.4) { c.fillStyle = 'rgba(255,214,120,0.35)'; c.beginPath(); c.arc(s * 0.3, -s * 0.3, s * 0.4, 0, 6.283); c.fill(); }
      c.restore();
    }
    // Trauben
    for (let x = 60; x < W; x += 60 + r() * 50) {
      const y = base - 96 - r() * 20;
      for (let k = 0; k < 14; k++) {
        const row = Math.floor(Math.sqrt(k * 2)), gx = x + (k % 4 - 1.5) * 5 + row * 0.5, gy = y + row * 6;
        c.fillStyle = dark ? '#1a1020' : Z.mix('#4a1f4a', '#6e2f62', r()); c.beginPath(); c.arc(gx, gy, 4, 0, 6.283); c.fill();
        if (!dark) { c.fillStyle = 'rgba(255,220,240,0.45)'; c.beginPath(); c.arc(gx - 1.2, gy - 1.2, 1.2, 0, 6.283); c.fill(); }
      }
    }
    cache[key] = { cv, w: W, h: H };
    return cache[key];
  };

  // ---------------------------------------------------------------------------
  // Aussichtspunkt oben (Vordergrund-Kulisse, Himmel+Panorama kommen dahinter)
  // ---------------------------------------------------------------------------
  KP.buildTop = function () {
    if (cache.top) return cache.top;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(404);
    // Hangkante mit Rebzeilen nach unten
    let gr = c.createLinearGradient(0, 740, 0, 1080); gr.addColorStop(0, '#6d7a3c'); gr.addColorStop(1, '#2e3a22');
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 850); c.quadraticCurveTo(600, 835, 1100, 848); c.quadraticCurveTo(1600, 860, 1920, 845); c.lineTo(1920, 1080); c.fill();
    // Sandsteinmauer (Brüstung)
    const wy = 880;
    gr = c.createLinearGradient(0, wy, 0, 1080); gr.addColorStop(0, '#d8b88a'); gr.addColorStop(1, '#7a5c40');
    c.fillStyle = gr; c.fillRect(0, wy, 1920, 200);
    c.fillStyle = '#ead1a6'; c.fillRect(0, wy - 18, 1920, 26);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, wy + 8, 1920, 7);
    c.strokeStyle = 'rgba(80,55,30,0.45)'; c.lineWidth = 2;
    for (let y = wy + 15, row = 0; y < 1080; y += 46, row++) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(1920, y); c.stroke();
      for (let x = (row % 2) * 60 + r() * 20; x < 1920; x += 110 + r() * 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 46); c.stroke(); }
    }
    // Moos & Gräser auf der Mauer
    for (let x = 0; x < 1920; x += 6) { if (r() < 0.5) continue; c.strokeStyle = Z.mix('#5f7a34', '#9aa64a', r()); c.lineWidth = 2; c.beginPath(); c.moveTo(x, wy - 16); c.lineTo(x + (r() - 0.5) * 8, wy - 22 - r() * 16); c.stroke(); }
    // Bank rechts
    const bx = 1440, by = wy - 18;
    c.fillStyle = '#4a3020'; c.fillRect(bx, by - 52, 14, 52); c.fillRect(bx + 236, by - 52, 14, 52);
    c.fillStyle = '#7a4e2c'; for (let k = 0; k < 3; k++) c.fillRect(bx - 10, by - 56 + k * 0 - k * 30 - 6, 270, 12);
    c.fillStyle = 'rgba(255,200,140,0.3)'; c.fillRect(bx - 10, by - 62, 270, 3);
    // großer Nussbaum links (Silhouette mit warmem Rand)
    c.fillStyle = '#2a2016';
    c.beginPath(); c.moveTo(150, wy); c.quadraticCurveTo(170, 600, 140, 380); c.lineTo(200, 380); c.quadraticCurveTo(220, 620, 230, wy); c.fill();
    c.strokeStyle = '#2a2016'; c.lineCap = 'round';
    for (const [x0, y0, x1, y1, w] of [[170, 480, 40, 330, 18], [185, 430, 340, 280, 16], [175, 400, 120, 220, 14], [190, 520, 330, 440, 12]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 - 40, x1, y1); c.stroke(); }
    for (let i = 0; i < 70; i++) {
      const x = -40 + r() * 480, y = 120 + r() * 320, rr = 30 + r() * 50;
      c.fillStyle = Z.mix('#1e2a16', '#2c3a1e', r()); c.beginPath(); c.arc(x, y, rr, 0, 6.283); c.fill();
    }
    c.globalCompositeOperation = 'source-atop';
    gr = c.createLinearGradient(0, 0, 520, 0); gr.addColorStop(0, 'rgba(255,150,80,0)'); gr.addColorStop(0.65, 'rgba(255,150,80,0.3)'); gr.addColorStop(1, 'rgba(255,150,80,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 520, wy - 30);
    c.globalCompositeOperation = 'source-over';
    // Wildblumen vorne
    for (let i = 0; i < 90; i++) { const x = r() * 1920, y = 1000 + r() * 80; c.fillStyle = ['#f5e3a8', '#e7a1c2', '#c9b4f0', '#ffffff'][i % 4]; c.beginPath(); c.arc(x, y, 3 + r() * 3, 0, 6.283); c.fill(); }
    cache.top = { cv, wallY: wy };
    return cache.top;
  };

  // ---------------------------------------------------------------------------
  // Weinstube am Abend (1920x1080): Holzbalken, Lichterkette, Fenster mit Stadtlichtern
  // ---------------------------------------------------------------------------
  KP.buildDinner = function () {
    if (cache.din) return cache.din;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(808);
    let gr = c.createLinearGradient(0, 0, 0, 760); gr.addColorStop(0, '#3a2418'); gr.addColorStop(1, '#6a4428');
    c.fillStyle = gr; c.fillRect(0, 0, 1920, 1080);
    // Holzvertäfelung
    for (let x = 0; x < 1920; x += 72) { c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(x, 0, 3, 760); c.fillStyle = 'rgba(255,200,140,0.05)'; c.fillRect(x + 3, 0, 2, 760); }
    // Fenster mit Nachtpanorama
    const pan = KP.buildPanorama();
    for (const [wx, ww] of [[220, 520], [1180, 520]]) {
      const wy = 150, wh = 380;
      c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
      const sk = c.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#0d1236'); sk.addColorStop(1, '#3a2a58');
      c.fillStyle = sk; c.fillRect(wx, wy, ww, wh);
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.6) + ')'; c.fillRect(wx + r() * ww, wy + r() * 140, 1.5, 1.5); }
      if (pan) { c.globalAlpha = 0.55; c.drawImage(pan.day, wx * 1.4, 160, ww * 1.6, 620, wx, wy + 90, ww, 360); c.globalAlpha = 1; c.drawImage(pan.night, wx * 1.4, 160, ww * 1.6, 620, wx, wy + 90, ww, 360); }
      c.fillStyle = 'rgba(20,10,30,0.25)'; c.fillRect(wx, wy, ww, wh);
      c.restore();
      c.fillStyle = '#2a170c'; c.fillRect(wx - 16, wy - 16, ww + 32, 16); c.fillRect(wx - 16, wy + wh, ww + 32, 22); c.fillRect(wx - 16, wy, 16, wh); c.fillRect(wx + ww, wy, 16, wh); c.fillRect(wx + ww / 2 - 6, wy, 12, wh); c.fillRect(wx, wy + 130, ww, 10);
      c.fillStyle = 'rgba(255,220,170,0.08)'; c.beginPath(); c.moveTo(wx + 40, wy); c.lineTo(wx + 140, wy); c.lineTo(wx + 40, wy + 220); c.fill();
    }
    // Deckenbalken
    c.fillStyle = '#24140a'; c.fillRect(0, 0, 1920, 46);
    for (let x = 100; x < 1920; x += 420) { c.fillStyle = '#2e1a0e'; c.fillRect(x, 0, 60, 110); c.fillStyle = 'rgba(255,190,120,0.08)'; c.fillRect(x + 50, 0, 6, 110); }
    // Regal mit Weinflaschen in der Mitte
    c.fillStyle = '#3a2212'; c.fillRect(800, 160, 320, 360);
    for (let row = 0; row < 5; row++) for (let k = 0; k < 9; k++) { const x = 820 + k * 33, y = 190 + row * 66; c.fillStyle = ['#2a4a22', '#4a1620', '#1e2e1a', '#5a2a18'][(row + k) % 4]; c.beginPath(); c.arc(x + 10, y + 20, 12, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,220,170,0.4)'; c.beginPath(); c.arc(x + 6, y + 15, 3, 0, 6.283); c.fill(); }
    for (let row = 0; row <= 5; row++) { c.fillStyle = '#5a3a1e'; c.fillRect(800, 176 + row * 66, 320, 8); }
    // Lambris + Boden
    gr = c.createLinearGradient(0, 600, 0, 760); gr.addColorStop(0, '#4a2a16'); gr.addColorStop(1, '#2e1a0c');
    c.fillStyle = gr; c.fillRect(0, 600, 1920, 480);
    c.fillStyle = '#6a4222'; c.fillRect(0, 594, 1920, 12);
    cache.din = cv;
    return cv;
  };
  // Lichterkette (dynamisch funkelnd)
  KP.stringLights = function (c, t, y0) {
    c.save();
    c.strokeStyle = 'rgba(30,20,12,0.9)'; c.lineWidth = 2;
    const pts = [];
    for (let s = 0; s < 4; s++) {
      const x0 = s * 480, x1 = x0 + 480;
      c.beginPath();
      for (let i = 0; i <= 24; i++) { const k = i / 24, x = Z.lerp(x0, x1, k), y = y0 + Math.sin(k * Math.PI) * 60; c.lineTo(x, y); if (i % 3 === 1) pts.push([x, y + 8]); }
      c.stroke();
    }
    c.globalCompositeOperation = 'lighter';
    pts.forEach(([x, y], i) => {
      const a = 0.65 + 0.35 * Math.sin(t * 2.3 + i * 1.7);
      const gl = c.createRadialGradient(x, y, 1, x, y, 34);
      gl.addColorStop(0, 'rgba(255,214,150,' + 0.55 * a + ')'); gl.addColorStop(1, 'rgba(255,190,120,0)');
      c.fillStyle = gl; c.fillRect(x - 34, y - 34, 68, 68);
      c.fillStyle = 'rgba(255,240,200,' + a + ')'; c.beginPath(); c.arc(x, y, 4, 0, 6.283); c.fill();
    });
    c.restore();
  };
  // Tisch (Vorderseite deckt Beine), Kerzen, Teller, Gläser
  KP.drawTable = function (c, t, x0, x1, top) {
    c.save();
    // Tischplatte
    let gr = c.createLinearGradient(0, top, 0, top + 40); gr.addColorStop(0, '#f3ebe0'); gr.addColorStop(1, '#d8cbb8');
    c.fillStyle = gr; c.beginPath(); c.moveTo(x0 + 30, top); c.lineTo(x1 - 30, top); c.lineTo(x1, top + 40); c.lineTo(x0, top + 40); c.fill();
    // Tischdecke vorne
    gr = c.createLinearGradient(0, top + 40, 0, 1080); gr.addColorStop(0, '#efe5d6'); gr.addColorStop(1, '#b8a68e');
    c.fillStyle = gr; c.fillRect(x0, top + 40, x1 - x0, 1080 - top - 40);
    c.strokeStyle = 'rgba(120,90,60,0.18)'; c.lineWidth = 2;
    for (let x = x0 + 40; x < x1; x += 80) { c.beginPath(); c.moveTo(x, top + 44); c.quadraticCurveTo(x + 8, 900, x - 6, 1080); c.stroke(); }
    c.fillStyle = 'rgba(160,40,50,0.85)'; c.fillRect((x0 + x1) / 2 - 220, top + 2, 440, 34);
    // Teller
    for (let k = 0; k < 4; k++) { const x = Z.lerp(x0 + 140, x1 - 140, k / 3); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, top + 18, 58, 12, 0, 0, 6.283); c.fill(); c.fillStyle = '#e9e0d2'; c.beginPath(); c.ellipse(x, top + 18, 38, 7, 0, 0, 6.283); c.fill(); c.fillStyle = ['#c86a3a', '#8a5a2a', '#d8a050', '#a8502e'][k]; c.beginPath(); c.ellipse(x, top + 16, 24, 5, 0, 0, 6.283); c.fill(); }
    // Kerzen
    for (const x of [(x0 + x1) / 2 - 90, (x0 + x1) / 2 + 90]) {
      c.fillStyle = '#f6ecd8'; c.fillRect(x - 7, top - 46, 14, 50);
      const fl = Math.sin(t * 13 + x) * 1.5;
      c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(x + fl * 0.4, top - 56, 5, 10 + fl, 0, 0, 6.283); c.fill();
      c.save(); c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(x, top - 56, 2, x, top - 56, 130); gl.addColorStop(0, 'rgba(255,200,120,0.45)'); gl.addColorStop(1, 'rgba(255,170,90,0)');
      c.fillStyle = gl; c.fillRect(x - 130, top - 186, 260, 260); c.restore();
    }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Weinglas (für das Anstoßen), s = Skalierung, wine = Farbe
  // ---------------------------------------------------------------------------
  KP.glass = function (c, x, y, s, rot, wine, shine) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = 'rgba(230,240,255,0.18)'; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-34, -120); c.bezierCurveTo(-40, -40, -20, -10, 0, -8); c.bezierCurveTo(20, -10, 40, -40, 34, -120); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = wine; c.beginPath(); c.moveTo(-36, -70); c.bezierCurveTo(-32, -30, -16, -12, 0, -11); c.bezierCurveTo(16, -12, 32, -30, 36, -70); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(0, -70, 36, 5, 0, 0, 6.283); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 60); c.stroke();
    c.beginPath(); c.ellipse(0, 62, 26, 6, 0, 0, 6.283); c.stroke();
    c.fillStyle = 'rgba(255,255,255,' + (0.4 + (shine || 0) * 0.6) + ')'; c.beginPath(); c.ellipse(-20, -90, 4, 18, 0.15, 0, 6.283); c.fill();
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Ringschachtel (offen/zu) mit Funkeln
  // ---------------------------------------------------------------------------
  KP.ringBox = function (c, x, y, s, open, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    // Unterteil
    let gr = c.createLinearGradient(0, -10, 0, 22); gr.addColorStop(0, '#8a1c3a'); gr.addColorStop(1, '#4a0a1e');
    c.fillStyle = gr; F().roundRect(c, -24, -6, 48, 28, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(-22, -4, 44, 3);
    if (open > 0.05) {
      // Deckel aufgeklappt
      c.save(); c.translate(0, -6); c.scale(1, -open);
      gr = c.createLinearGradient(0, 0, 0, 26); gr.addColorStop(0, '#9a2244'); gr.addColorStop(1, '#5a0e26');
      c.fillStyle = gr; F().roundRect(c, -24, 0, 48, 26, 6); c.fill();
      c.fillStyle = '#f4e6ea'; F().roundRect(c, -19, 3, 38, 19, 4); c.fill();
      c.restore();
      // Polster + Ring
      c.fillStyle = '#f2e3e8'; F().roundRect(c, -19, -6, 38, 12, 4); c.fill();
      c.strokeStyle = '#f2c96a'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, -10, 9, 8, 0, 0, 6.283); c.stroke();
      c.strokeStyle = 'rgba(255,250,220,0.8)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(-2, -12, 7, 6, 0, 3.4, 5.2); c.stroke();
      // Stein
      c.fillStyle = '#e9f6ff'; c.beginPath(); c.moveTo(0, -26); c.lineTo(6, -20); c.lineTo(0, -15); c.lineTo(-6, -20); c.closePath(); c.fill();
      c.fillStyle = '#9fd0ff'; c.beginPath(); c.moveTo(0, -26); c.lineTo(6, -20); c.lineTo(0, -20); c.closePath(); c.fill();
      // Funkeln
      const k = (Math.sin(t * 5) * 0.5 + 0.5) * open;
      c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,' + (0.5 + k * 0.5) + ')';
      const L = 7 + k * 14;
      c.beginPath(); c.moveTo(0, -21 - L); c.lineTo(1.6, -21); c.lineTo(0, -21 + L); c.lineTo(-1.6, -21); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-L, -21); c.lineTo(0, -19.4); c.lineTo(L, -21); c.lineTo(0, -22.6); c.closePath(); c.fill();
    } else {
      gr = c.createLinearGradient(0, -20, 0, -4); gr.addColorStop(0, '#a6284c'); gr.addColorStop(1, '#6a1430');
      c.fillStyle = gr; F().roundRect(c, -25, -20, 50, 16, 7); c.fill();
      c.fillStyle = '#e8b86a'; c.fillRect(-4, -8, 8, 4);
    }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Feuerwerk: Raketen mit Schweif, Bursts als Kugel, Ring oder Herz
  // ---------------------------------------------------------------------------
  KP.makeFireworks = function () { return { rockets: [], sparks: [], flash: 0 }; };
  const FW_COLS = [['#ffd36b', '#fff1c8'], ['#ff7aa8', '#ffd0e0'], ['#8ad7ff', '#e6f6ff'], ['#c79bff', '#f0e2ff'], ['#7ff0b8', '#e2fff0'], ['#ff9a5a', '#ffe0c8']];
  KP.launch = function (fw, x, y, tx, ty, shape) {
    const dur = 1.0 + Math.random() * 0.4;
    fw.rockets.push({ x, y, sx: x, sy: y, tx, ty, t: 0, dur, shape: shape || (Math.random() < 0.3 ? 'heart' : Math.random() < 0.5 ? 'ring' : 'ball'), col: FW_COLS[(Math.random() * FW_COLS.length) | 0], trail: [] });
  };
  KP.updateFireworks = function (fw, dt, onBurst) {
    fw.flash = Math.max(0, fw.flash - dt * 2.5);
    for (let i = fw.rockets.length - 1; i >= 0; i--) {
      const r = fw.rockets[i];
      r.t += dt;
      const k = Math.min(1, r.t / r.dur), e = 1 - Math.pow(1 - k, 2.2);
      r.x = Z.lerp(r.sx, r.tx, e) + Math.sin(r.t * 20) * 1.5; r.y = Z.lerp(r.sy, r.ty, e);
      r.trail.push([r.x, r.y]); if (r.trail.length > 14) r.trail.shift();
      if (k >= 1) {
        fw.rockets.splice(i, 1); fw.flash = Math.min(1, fw.flash + 0.35);
        const n = r.shape === 'heart' ? 64 : r.shape === 'ring' ? 48 : 70;
        for (let j = 0; j < n; j++) {
          let vx, vy;
          if (r.shape === 'heart') { const a = j / n * 6.283, hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); vx = hx * 13; vy = hy * 13; }
          else if (r.shape === 'ring') { const a = j / n * 6.283; vx = Math.cos(a) * 230; vy = Math.sin(a) * 230 * 0.8; }
          else { const a = Math.random() * 6.283, sp = 60 + Math.random() * 240; vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; }
          fw.sparks.push({ x: r.x, y: r.y, vx, vy, life: 1.5 + Math.random() * 0.6, max: 2.1, c: j % 3 ? r.col[0] : r.col[1], tw: Math.random() * 6 });
        }
        if (onBurst) onBurst(r);
      }
    }
    for (let i = fw.sparks.length - 1; i >= 0; i--) {
      const s = fw.sparks[i];
      s.life -= dt; if (s.life <= 0) { fw.sparks.splice(i, 1); continue; }
      const d = Math.exp(-1.6 * dt); s.vx *= d; s.vy = s.vy * d + 70 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    }
  };
  KP.drawFireworks = function (c, fw, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const r of fw.rockets) {
      for (let i = 0; i < r.trail.length; i++) { const [x, y] = r.trail[i]; c.globalAlpha = i / r.trail.length * 0.8; c.fillStyle = '#ffe2b0'; c.fillRect(x - 1.5, y - 1.5, 3, 3); }
    }
    for (const s of fw.sparks) {
      const k = s.life / s.max;
      c.globalAlpha = Math.min(1, k * 1.6) * (0.6 + 0.4 * Math.sin(t * 25 + s.tw));
      c.fillStyle = s.c;
      const sz = 1.5 + k * 3;
      c.fillRect(s.x - sz / 2, s.y - sz / 2, sz, sz);
    }
    c.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
