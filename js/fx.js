/* WIR ZWEI – Effekte: Partikel, schwebende Texte, Sprechblasen, Bloom, Vignette, Kinobalken */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).fx = 7;
  const F = Z.fx = {};
  Z.mkCanvas = function (w, h) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c;
  };

  // ---------------------------------------------------------------------------
  // Partikel. k: 0 Punkt, 1 Herz, 2 Konfetti, 3 Funkeln, 4 Ring, 5 Note, 6 Tropfen
  // ---------------------------------------------------------------------------
  const MAX = 1400, P = [];
  for (let i = 0; i < MAX; i++) P.push({ life: 0 });
  let head = 0;
  F.emit = function (o) {
    const p = P[head]; head = (head + 1) % MAX;
    p.x = o.x; p.y = o.y; p.vx = o.vx || 0; p.vy = o.vy || 0; p.g = o.g || 0;
    p.life = p.max = o.life || 0.8; p.s = o.s || 6; p.s1 = o.s1 === undefined ? p.s * 0.2 : o.s1;
    p.c = o.c || '#fff'; p.k = o.k || 0; p.rot = Math.random() * 6; p.vr = (Math.random() - 0.5) * (o.spinR || 10);
    p.drag = o.drag === undefined ? 1.2 : o.drag; p.a = o.a === undefined ? 1 : o.a; p.add = !!o.add; p.layer = o.layer || 0;
  };
  F.burst = function (x, y, n, o) {
    for (let i = 0; i < n; i++) {
      const a = (o.dir !== undefined ? o.dir + (Math.random() - 0.5) * (o.spread || 6.283) : Math.random() * 6.283);
      const sp = (o.sp || 200) * (0.35 + Math.random() * 0.65);
      F.emit(Object.assign({}, o, { x: x + (Math.random() - 0.5) * (o.jit || 0), y: y + (Math.random() - 0.5) * (o.jit || 0), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), life: (o.life || 0.8) * (0.6 + Math.random() * 0.6) }));
    }
  };
  F.clear = () => { for (const p of P) p.life = 0; };
  F.update = function (dt) {
    for (const p of P) {
      if (p.life <= 0) continue;
      p.life -= dt; p.vy += p.g * dt;
      const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
  };
  const CONF = ['#ff5d8f', '#ffd23f', '#5ee6c4', '#6fb6ff', '#c08cff', '#ffffff'];
  F.confetti = () => CONF[Math.floor(Math.random() * CONF.length)];
  F.draw = function (c, layer, additive) {
    for (const p of P) {
      if (p.life <= 0 || p.add !== additive || p.layer !== layer) continue;
      const t = p.life / p.max, s = p.s1 + (p.s - p.s1) * t;
      c.globalAlpha = Math.min(1, t * 2.5) * p.a;
      c.fillStyle = p.c;
      switch (p.k) {
        case 0: c.beginPath(); c.arc(p.x, p.y, s, 0, 6.283); c.fill(); break;
        case 1: Z.chars.heart(c, p.x, p.y, s); c.fill(); break;
        case 2: c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.rot * 1.7)); c.fillRect(-s, -s * 0.45, s * 2, s * 0.9); c.restore(); break;
        case 3: c.beginPath(); c.moveTo(p.x, p.y - s); c.lineTo(p.x + s * 0.22, p.y - s * 0.22); c.lineTo(p.x + s, p.y); c.lineTo(p.x + s * 0.22, p.y + s * 0.22); c.lineTo(p.x, p.y + s); c.lineTo(p.x - s * 0.22, p.y + s * 0.22); c.lineTo(p.x - s, p.y); c.lineTo(p.x - s * 0.22, p.y - s * 0.22); c.closePath(); c.fill(); break;
        case 4: c.strokeStyle = p.c; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, (1 - t) * p.s + 4, 0, 6.283); c.stroke(); break;
        case 5: c.font = '700 ' + (s * 2 | 0) + 'px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.rot > 3 ? '♪' : '♫', p.x, p.y); break;
        case 6: { const a = Math.atan2(p.vy, p.vx); c.save(); c.translate(p.x, p.y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, s * 1.6, s * 0.75, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(-s * 0.3, -s * 0.25, s * 0.25, 0, 6.283); c.fill(); c.restore(); break; }
      }
    }
    c.globalAlpha = 1;
  };

  const motes = [];
  for (let i = 0; i < 70; i++) motes.push({ x: Math.random() * 1920, y: Math.random() * 1000, s: 1 + Math.random() * 2.5, sp: 6 + Math.random() * 14, ph: Math.random() * 6 });
  F.drawMotes = function (c, t, k, col) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      const y = (m.y - t * m.sp) % 1000, yy = y < 0 ? y + 1000 : y;
      const x = m.x + Math.sin(t * 0.5 + m.ph) * 30;
      c.globalAlpha = (0.25 + 0.35 * Math.sin(t + m.ph) ** 2) * k;
      c.fillStyle = col || '#ffe2b0'; c.beginPath(); c.arc(x, yy, m.s, 0, 6.283); c.fill();
    }
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Schwebende Texte
  // ---------------------------------------------------------------------------
  const floats = [];
  F.float = function (x, y, text, color, size, dur) { floats.push({ x, y, text, color: color || '#fff', size: size || 44, t: 0, dur: dur || 0.9 }); };
  F.updateFloats = dt => { for (let i = floats.length - 1; i >= 0; i--) { floats[i].t += dt; if (floats[i].t > floats[i].dur) floats.splice(i, 1); } };
  F.clearFloats = () => { floats.length = 0; };
  F.drawFloats = function (c) {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const f of floats) {
      const k = f.t / f.dur;
      const sc = k < 0.15 ? Z.ease.outBack(k / 0.15) : 1;
      c.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      c.save(); c.translate(f.x, f.y - k * 50); c.scale(sc, sc);
      c.font = '900 ' + f.size + 'px "Segoe UI", system-ui, sans-serif';
      c.lineWidth = f.size * 0.18; c.strokeStyle = 'rgba(25,8,18,0.85)'; c.lineJoin = 'round';
      c.strokeText(f.text, 0, 0); c.fillStyle = f.color; c.fillText(f.text, 0, 0);
      c.restore();
    }
    c.globalAlpha = 1;
  };

  // ---------------------------------------------------------------------------
  // Sprechblase
  // ---------------------------------------------------------------------------
  F.wrap = function (c, text, maxW) {
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    return lines;
  };
  F.bubble = function (c, x, y, text, opt) {
    opt = opt || {};
    const k = opt.k === undefined ? 1 : opt.k, fs = opt.size || 34;
    c.save();
    c.font = '600 ' + fs + 'px "Segoe UI", system-ui, sans-serif';
    const lines = F.wrap(c, text, opt.maxW || 520);
    const lh = fs * 1.3, pad = fs * 0.76;
    const w = Math.max(...lines.map(l => c.measureText(l).width), opt.name ? 120 : 0) + pad * 2, h = lines.length * lh + pad * 1.4 + (opt.name ? fs * 0.78 : 0);
    const bx = Z.clamp(x - w / 2, 30, 1890 - w), by = Math.max(20, y - h - 34);
    const sc = Z.ease.outBack(Math.min(1, k));
    c.globalAlpha = opt.alpha === undefined ? 1 : opt.alpha;
    c.translate(x, y - 20); c.scale(sc, sc); c.translate(-x, -(y - 20));
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
    c.fillStyle = 'rgba(255,250,245,0.97)';
    roundRect(c, bx, by, w, h, fs * 0.76); c.fill();
    c.shadowColor = 'transparent';
    c.beginPath(); c.moveTo(Z.clamp(x - 18, bx + 30, bx + w - 50), by + h - 2); c.lineTo(Z.clamp(x, bx + 20, bx + w - 20), Math.min(y - 18, by + h + 30)); c.lineTo(Z.clamp(x + 18, bx + 50, bx + w - 30), by + h - 2); c.fill();
    if (opt.color) { c.fillStyle = opt.color; roundRect(c, bx, by, 10, h, 5); c.fill(); }
    let ty = by + pad * 0.7;
    if (opt.name) { c.font = '800 ' + Math.round(fs * 0.65) + 'px "Segoe UI", system-ui, sans-serif'; c.fillStyle = opt.color || '#a04060'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(opt.name.toUpperCase(), bx + pad, ty); ty += fs * 0.82; }
    c.font = '600 ' + fs + 'px "Segoe UI", system-ui, sans-serif'; c.fillStyle = '#2a1420'; c.textAlign = 'left'; c.textBaseline = 'top';
    let left = opt.chars === undefined ? Infinity : opt.chars;
    lines.forEach((l, i) => { if (left <= 0) return; c.fillText(l.slice(0, left), bx + pad, ty + i * lh); left -= l.length + 1; });
    if (opt.done) { const a = 0.5 + 0.5 * Math.sin((opt.time || 0) * 6); c.fillStyle = 'rgba(160,64,96,' + a + ')'; c.beginPath(); c.moveTo(bx + w - 34, by + h - 28); c.lineTo(bx + w - 20, by + h - 28); c.lineTo(bx + w - 27, by + h - 18); c.fill(); }
    c.restore();
  };
  function roundRect(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  F.roundRect = roundRect;

  F.caption = function (c, text, k, sub) {
    c.save();
    c.globalAlpha = Z.clamp(k, 0, 1);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'italic 46px Georgia, "Palatino Linotype", serif';
    const lines = F.wrap(c, text, 1300);
    lines.forEach((l, i) => {
      const y = 930 - (lines.length - 1 - i) * 58;
      c.lineWidth = 8; c.strokeStyle = 'rgba(10,2,8,0.75)'; c.lineJoin = 'round'; c.strokeText(l, 960, y);
      c.fillStyle = '#fff3e4'; c.fillText(l, 960, y);
    });
    if (sub) { c.font = '600 24px "Segoe UI", system-ui, sans-serif'; c.fillStyle = 'rgba(255,230,200,0.75)'; c.fillText(sub, 960, 1010); }
    c.restore();
  };

  F.titleCard = function (c, num, title, sub, k) {
    if (k <= 0) return;
    c.save();
    const a = k < 0.2 ? k / 0.2 : k > 0.8 ? (1 - k) / 0.2 : 1;
    c.globalAlpha = a;
    c.fillStyle = 'rgba(12,3,8,0.55)'; c.fillRect(0, 0, 1920, 1080);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 30px "Segoe UI", system-ui, sans-serif'; c.fillStyle = '#e8b86a';
    c.fillText(('KAPITEL ' + num).split('').join(' '), 960, 410);
    const spread = 1 + (1 - Z.ease.out3(Math.min(1, k * 2.2))) * 0.15;
    // Titel mit Glüh-Schatten nur einmal rendern (Text-Schatten sind pro Frame teuer)
    const spr = F.blurSprite('title:' + title, 1, 1, 0, null, () => {
      const cv = Z.mkCanvas(1800, 300), x = cv.getContext('2d');
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.translate(900, 150);
      x.font = 'italic 700 120px Georgia, "Palatino Linotype", serif';
      const gr = x.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(1, '#e8b86a');
      x.shadowColor = 'rgba(255,180,90,0.6)'; x.shadowBlur = 40;
      x.fillStyle = gr; x.fillText(title, 0, 0);
      return { cv, ox: 900, oy: 150 };
    });
    c.save(); c.translate(960, 510); c.scale(spread, spread); F.drawSprite(c, spr, 0, 0); c.restore();
    c.strokeStyle = '#e8b86a'; c.lineWidth = 2;
    const lw = 260 * Z.ease.out3(Math.min(1, k * 2));
    c.beginPath(); c.moveTo(960 - 40 - lw, 600); c.lineTo(960 - 40, 600); c.moveTo(960 + 40, 600); c.lineTo(960 + 40 + lw, 600); c.stroke();
    c.fillStyle = '#ff7aa8'; Z.chars.heart(c, 960, 606, 16); c.fill();
    c.font = 'italic 40px Georgia, serif'; c.fillStyle = '#fbe6d4';
    c.fillText(sub, 960, 670);
    c.restore();
  };

  F.letterbox = function (c, k) {
    if (k <= 0.001) return;
    const h = 110 * Z.ease.inOut(k);
    c.fillStyle = '#000'; c.fillRect(0, 0, 1920, h); c.fillRect(0, 1080 - h, 1920, h);
  };

  // Abblende (für Szenenwechsel), k 0..1
  F.fade = function (c, k, col) {
    if (k <= 0.001) return;
    c.save(); c.globalAlpha = Z.clamp(k, 0, 1); c.fillStyle = col || '#0a0206'; c.fillRect(-10, -10, 1940, 1100); c.restore();
  };

  // Info-Tafel vor Mini-Spielen (beide bestätigen)
  F.readyPanel = function (c, title, rows, ready, names, cols, keys) {
    c.save();
    c.fillStyle = 'rgba(14,4,10,0.55)'; c.fillRect(0, 0, 1920, 1080);
    const x = 440, y = 210, w = 1040, h = 620;
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 40;
    const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(48,14,32,0.96)'); gr.addColorStop(1, 'rgba(26,6,18,0.96)');
    c.fillStyle = gr; roundRect(c, x, y, w, h, 30); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = 'rgba(232,184,106,0.6)'; c.lineWidth = 2; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'italic 700 58px Georgia, serif'; c.fillStyle = '#ffe9c6'; c.fillText(title, 960, y + 80);
    rows.forEach(([name, col, text, k], i) => {
      const ry = y + 180 + i * 150;
      c.textAlign = 'left'; c.font = '800 30px "Segoe UI", sans-serif'; c.fillStyle = col; c.fillText(name, x + 70, ry);
      c.font = '500 26px "Segoe UI", sans-serif'; c.fillStyle = '#f6e6ea';
      F.wrap(c, text, 640).forEach((ln, j) => c.fillText(ln, x + 70, ry + 40 + j * 34));
      c.textAlign = 'right'; c.font = '800 32px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(k, x + w - 60, ry + 30);
    });
    const ry = y + h - 70;
    [0, 1].forEach(r => {
      const ok = ready[r], cx = 960 + (r === 0 ? -200 : 200);
      c.fillStyle = ok ? cols[r] : 'rgba(255,255,255,0.08)'; roundRect(c, cx - 180, ry - 32, 360, 64, 32); c.fill();
      c.textAlign = 'center'; c.font = '800 24px "Segoe UI", sans-serif'; c.fillStyle = ok ? '#1a0610' : '#fff';
      c.fillText(ok ? '✓ ' + names[r] + ' ist bereit' : names[r] + ': ' + keys[r] + ' drücken', cx, ry);
    });
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Nachbearbeitung
  // ---------------------------------------------------------------------------
  // Bloom ohne ctx.filter (der kostet pro Frame enorm viel): Verkleinern -> Helligkeit^4 per
  // "multiply" (weiche Schwelle) -> weiter verkleinern -> bilinear hochskaliert addieren.
  // Alles passiert auf winzigen Leinwänden; pro Frame nur zwei Vollbild-Zeichnungen.
  let bA = null, bB = null, bC = null, vigCv = null, vigKey = '';
  function fit(cv, w, h) { if (!cv || cv.width !== w || cv.height !== h) cv = Z.mkCanvas(w, h); return cv; }
  F.bloom = function (main, ctx, strength, q) {
    if (q < 1 || strength <= 0) return;
    const div = q >= 2 ? 6 : 8;
    const w1 = Math.max(4, main.width / div | 0), h1 = Math.max(4, main.height / div | 0);
    const w2 = Math.max(2, w1 >> 2), h2 = Math.max(2, h1 >> 2);
    bA = fit(bA, w1, h1); bB = fit(bB, w1, h1); bC = fit(bC, w2, h2);
    if (!bA || !bB || !bC) return;
    const a = bA.getContext('2d'), b = bB.getContext('2d'), cc = bC.getContext('2d');
    a.globalCompositeOperation = 'copy'; a.imageSmoothingEnabled = true; a.drawImage(main, 0, 0, w1, h1);
    // x^2
    b.globalCompositeOperation = 'copy'; b.drawImage(bA, 0, 0);
    a.globalCompositeOperation = 'multiply'; a.drawImage(bB, 0, 0);
    // x^4
    b.drawImage(bA, 0, 0);
    a.drawImage(bB, 0, 0);
    // weich: noch kleiner
    cc.globalCompositeOperation = 'copy'; cc.imageSmoothingEnabled = true; cc.drawImage(bA, 0, 0, w2, h2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = strength * 0.32; ctx.drawImage(bA, 0, 0, main.width, main.height);
    ctx.globalAlpha = strength * 0.9; ctx.drawImage(bC, 0, 0, main.width, main.height);
    ctx.restore();
  };

  // Einmal weichgezeichnete Sprites (statt ctx.filter in jedem Frame). draw(c) zeichnet um (0,0).
  const blurCache = new Map();
  let filterOK = null;
  F.blurSprite = function (key, w, h, blur, draw, build) {
    let e = blurCache.get(key);
    if (e) return e;
    if (build) { e = build(); blurCache.set(key, e); return e; }
    if (filterOK === null) { const t = Z.mkCanvas(2, 2), x = t && t.getContext('2d'); filterOK = !!x && ('filter' in x) && (x.filter = 'blur(1px)', x.filter === 'blur(1px)'); }
    const pad = Math.ceil(blur * 3), cv = Z.mkCanvas(w + pad * 2, h + pad * 2);
    if (!cv) return null;
    const c = cv.getContext('2d');
    c.translate(w / 2 + pad, h / 2 + pad);
    if (filterOK) {
      // erst scharf auf Hilfsleinwand, dann einmal mit Filter kopieren
      const tmp = Z.mkCanvas(cv.width, cv.height), tc = tmp.getContext('2d');
      tc.translate(w / 2 + pad, h / 2 + pad); draw(tc);
      c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'blur(' + blur + 'px)'; c.drawImage(tmp, 0, 0); c.filter = 'none';
    } else draw(c);
    e = { cv, ox: w / 2 + pad, oy: h / 2 + pad };
    blurCache.set(key, e);
    return e;
  };
  F.drawSprite = function (c, e, x, y) { if (e) c.drawImage(e.cv, x - e.ox, y - e.oy); };

  F.vignette = function (ctx, w, h, k) {
    const key = w + 'x' + h;
    if (vigKey !== key) {
      vigCv = Z.mkCanvas(w, h); vigKey = key;
      if (vigCv) {
        const v = vigCv.getContext('2d');
        const gr = v.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.62);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(8,0,6,0.75)');
        v.fillStyle = gr; v.fillRect(0, 0, w, h);
      }
    }
    if (!vigCv) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.drawImage(vigCv, 0, 0); ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
