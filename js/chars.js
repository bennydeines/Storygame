/* WIR ZWEI – Figuren: prozedurales Skelett, Kleidung (Ball / Freizeit), Frisuren, Mimik, Instrumente,
 * Sitzen, Rückenansicht, nasse Hose ;) */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).chars = 7;
  const C = Z.chars = {};

  C.SKIN = ['#fde3cf', '#f4caa9', '#e3ad86', '#c68a62', '#9a6443', '#6b4230'];
  C.HAIR = ['#1f1612', '#3b2417', '#5e3a22', '#8a5a2e', '#b9874a', '#e3c27e', '#a2412a', '#2c2c36'];
  C.EYES = ['#5a3a22', '#2f6496', '#3f7a4a', '#6f6f6f'];
  C.EYE_NAMES = ['Braun', 'Blau', 'Grün', 'Grau'];
  C.SUITS = [{ n: 'Dunkelgrün', c: '#1f3b2c' }, { n: 'Nachtblau', c: '#1f2b4a' }, { n: 'Schwarz', c: '#1c1c22' }, { n: 'Anthrazit', c: '#3d4049' }, { n: 'Bordeaux', c: '#5c1f2c' }];
  C.DRESSES = [{ n: 'Rubin', c: '#c92f4d' }, { n: 'Königsblau', c: '#2f58c4' }, { n: 'Smaragd', c: '#1e8a63' }, { n: 'Flieder', c: '#9b6fd3' }, { n: 'Champagner', c: '#e3c48a' }, { n: 'Rosé', c: '#ef98b4' }, { n: 'Nachtblau', c: '#262848' }, { n: 'Hellblau', c: '#7fb0ea' }];
  C.TOPS_HIM = [{ n: 'Waldgrün', c: '#2e5a43' }, { n: 'Jeansblau', c: '#3f6f8f' }, { n: 'Braun', c: '#7a4a2e' }, { n: 'Grau', c: '#55565f' }];
  C.TOPS_HER = [{ n: 'Creme', c: '#ead2b4' }, { n: 'Himmelblau', c: '#7aa7da' }, { n: 'Altrosa', c: '#cf7f95' }, { n: 'Senf', c: '#d9a344' }];
  C.HIS_STYLES = [['kurz', 'Kurz'], ['seitlich', 'Seitenscheitel'], ['locken', 'Locken'], ['wuschel', 'Wuschelig']];
  C.HER_STYLES = [['lockendutt', 'Locken hochgesteckt'], ['locken', 'Locken offen'], ['dutt', 'Dutt'], ['lang', 'Lang & glatt'], ['zopf', 'Pferdeschwanz'], ['bob', 'Bob']];
  C.INSTRUMENTS = [['bass', 'Bass'], ['gitarre', 'Gitarre'], ['keyboard', 'Keyboard']];

  const sh = Z.shade, OUT = 'rgba(52,26,30,0.78)', LW = 0.0072;

  const HS = 0.87; // Kopfgröße relativ zum Körper (früher 1 = sehr kindlich)
  const P0 = { lean: 0, bob: 0, head: 0, sit: 0, aL1: -0.14, aL2: -0.05, aR1: 0.14, aR2: 0.05, lL1: -0.05, lL2: -0.02, lR1: 0.05, lR2: 0.02 };
  const P = C.POSES = {
    idle: P0,
    wave: Object.assign({}, P0, { aR1: 2.3, aR2: 2.95, head: 0.06 }),
    clap: Object.assign({}, P0, { aL1: -0.55, aL2: 0.6, aR1: 0.55, aR2: -0.6 }),
    cheer: Object.assign({}, P0, { aL1: -2.6, aL2: -2.9, aR1: 2.6, aR2: 2.9, bob: -0.02 }),
    shy: Object.assign({}, P0, { aL1: -0.25, aL2: 0.55, aR1: 0.25, aR2: -0.55, head: 0.08 }),
    shock: Object.assign({}, P0, { aL1: -1.0, aL2: -2.2, aR1: 1.0, aR2: 2.2, lean: -0.05 }),
    point: Object.assign({}, P0, { aR1: 1.5, aR2: 1.6 }),
    laugh: Object.assign({}, P0, { aL1: -0.3, aL2: 0.75, aR1: 0.3, aR2: -0.75, head: -0.1, lean: -0.04 }),
    tray: Object.assign({}, P0, { aL1: -0.35, aL2: -0.5, aR1: 0.35, aR2: 0.5 }),
    fan: Object.assign({}, P0, { aR1: 0.9, aR2: 1.9 }),
    rub: Object.assign({}, P0, { aL1: -0.2, aL2: 0.45, aR1: 0.2, aR2: -0.45, head: 0.15 }),
    sit: Object.assign({}, P0, { sit: 1, aL1: -0.3, aL2: -0.1, aR1: 0.3, aR2: 0.1, lL1: -0.06, lL2: -0.03, lR1: 0.06, lR2: 0.03 }),
    holdHim: Object.assign({}, P0, { aR1: 1.15, aR2: 3.25, aL1: 0.3, aL2: 0.95 }),
    holdHer: Object.assign({}, P0, { aL1: -1.15, aL2: -3.25, aR1: 0.2, aR2: -0.75 }),
    dLeft: Object.assign({}, P0, { lean: -0.16, aL1: -1.65, aL2: -1.75, aR1: 0.55, aR2: 1.1, head: -0.08 }),
    dRight: Object.assign({}, P0, { lean: 0.16, aR1: 1.65, aR2: 1.75, aL1: -0.55, aL2: -1.1, head: 0.08 }),
    dUp: Object.assign({}, P0, { aL1: -2.65, aL2: -2.95, aR1: 2.65, aR2: 2.95, bob: -0.035 }),
    dDown: Object.assign({}, P0, { bob: 0.05, aL1: -0.6, aL2: -0.25, aR1: 0.6, aR2: 0.25, head: 0.1 }),
    gitarre: Object.assign({}, P0, { aL1: -0.75, aL2: -1.95, aR1: 0.55, aR2: -1.05 }),
    bass: Object.assign({}, P0, { aL1: -0.85, aL2: -2.15, aR1: 0.5, aR2: -0.95 }),
    keyboard: Object.assign({}, P0, { aL1: -0.25, aL2: 0.55, aR1: 0.25, aR2: -0.55 }),
    gesang: Object.assign({}, P0, { aR1: 0.35, aR2: 2.75, aL1: -0.7, aL2: -1.1 }),
    stepFwd: { lL1: 0.32, lL2: 0.2, lR1: -0.22, lR2: -0.34, lean: 0.05 },
    stepBack: { lL1: -0.32, lL2: -0.2, lR1: 0.22, lR2: 0.34, lean: -0.05 },
    stepSide: { lL1: -0.26, lL2: -0.16, lR1: 0.26, lR2: 0.16 },
    stepClose: { lL1: -0.03, lL2: -0.01, lR1: 0.03, lR2: 0.01 },
    stumble: { lean: 0.18, lL1: 0.45, lL2: 0.6, lR1: -0.1, lR2: 0.1, head: 0.15 },
    dipHim: { lean: 0.22, head: 0.12 },
    dipHer: { lean: 0.55, head: 0.35 }
  };
  const KEYS = Object.keys(P0);

  C.create = function (role, look, outfit) {
    return {
      role, look, outfit: outfit || 'formal', x: 0, y: 0, s: 1, turn: role === 'him' ? 0.45 : -0.45, alpha: 1,
      pose: Object.assign({}, P0), target: Object.assign({}, P0), poseK: 12,
      over: null, overT: 0, expr: 'smile', exprT: 0, blinkT: 1 + Math.random() * 3, blink: 0,
      px: 0, hairA: 0, hairV: 0, flare: 0, spin: 0, spinV: 0, talk: 0, inst: null, strum: 0, glow: 0, wet: 0, back: false, lookX: 0
    };
  };
  C.setPose = function (ch, name, extra) { ch.target = Object.assign({}, P0, typeof name === 'string' ? P[name] : name, extra || {}); };
  C.snap = function (ch) { ch.pose = Object.assign({}, ch.target); };
  C.overlay = function (ch, name, dur) { ch.over = typeof name === 'string' ? P[name] : name; ch.overT = dur || 0.3; ch.overMax = ch.overT; C.bounce(ch, 0.7); };
  // Federndes Squash & Stretch (k 0..1)
  C.bounce = function (ch, k) { ch.sqT = 0; ch.sqK = Math.max(ch.sqK || 0, k === undefined ? 1 : k); };
  C.express = function (ch, e, dur) { ch.expr = e; ch.exprT = dur || 0; };

  C.update = function (ch, dt) {
    const k = 1 - Math.exp(-ch.poseK * dt);
    let tgt = ch.target;
    if (ch.overT > 0) {
      ch.overT -= dt;
      const w = Math.min(1, ch.overT / Math.max(0.0001, ch.overMax) * 2.2);
      tgt = Object.assign({}, ch.target);
      for (const key in ch.over) tgt[key] = Z.lerp(ch.target[key], ch.over[key], w);
    }
    for (const key of KEYS) ch.pose[key] += (tgt[key] - ch.pose[key]) * k;
    if (ch.exprT > 0) { ch.exprT -= dt; if (ch.exprT <= 0) ch.expr = 'smile'; }
    ch.blinkT -= dt;
    if (ch.blinkT <= 0) { ch.blink = 0.13; ch.blinkT = 2 + Math.random() * 4; }
    ch.blink = Math.max(0, ch.blink - dt);
    ch.talk = Math.max(0, ch.talk - dt);
    const vx = (ch.x - ch.px) / Math.max(dt, 1e-4); ch.px = ch.x;
    ch.hairV += (-ch.hairA * 60 - ch.hairV * 7 - Z.clamp(vx, -900, 900) * 0.0045 - ch.spinV * 0.4) * dt;
    ch.hairA = Z.clamp(ch.hairA + ch.hairV * dt, -0.9, 0.9);
    ch.spin += ch.spinV * dt;
    ch.spinV *= Math.exp(-2.5 * dt);
    if (Math.abs(ch.spinV) < 0.05) { ch.spinV = 0; ch.spin = Z.damp(ch.spin, Math.round(ch.spin), 8, dt); }
    ch.flare = Z.damp(ch.flare, Math.min(1, Math.abs(ch.spinV) * 0.5), 6, dt);
    ch.strum = Math.max(0, ch.strum - dt * 6);
    ch.glow = Math.max(0, ch.glow - dt * 2);
    ch.breath = (ch.breath === undefined ? Math.random() * 6 : ch.breath) + dt * 1.9;
    if (ch.sqK) { ch.sqT += dt; if (ch.sqT > 0.6) ch.sqK = 0; }
  };

  // ---------------------------------------------------------------------------
  // Verjüngtes Glied (Breite w -> w1) mit runden Enden, weicher Kontur und Licht-/Schattenkante
  function taperPath(ctx, ax, ay, bx, by, r0, r1) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-4, a = Math.atan2(dy, dx);
    const ph = Math.acos(Z.clamp((r0 - r1) / L, -0.95, 0.95));
    ctx.beginPath();
    ctx.arc(ax, ay, r0, a + ph, a - ph + 6.283, false);
    ctx.arc(bx, by, r1, a - ph, a + ph, false);
    ctx.closePath();
  }
  // Zweigliedrige Kette (Ober-/Unterarm, Ober-/Unterschenkel): erst beide Konturen, dann Füllungen -> keine Naht am Gelenk
  function chain(ctx, ax, ay, bx, by, cx, cy, w0, w1, w2, c1, c2) {
    taperPath(ctx, ax, ay, bx, by, w0 / 2 + LW, w1 / 2 + LW); ctx.fillStyle = OUT; ctx.fill();
    taperPath(ctx, bx, by, cx, cy, w1 / 2 + LW, w2 / 2 + LW); ctx.fill();
    limb(ctx, ax, ay, bx, by, w0, c1, w1, true);
    limb(ctx, bx, by, cx, cy, w1, c2, w2, true);
  }
  function limb(ctx, ax, ay, bx, by, w, col, w1, noOut) {
    const r0 = w / 2, r1 = (w1 === undefined ? w * 0.86 : w1) / 2;
    if (!noOut) { taperPath(ctx, ax, ay, bx, by, r0 + LW, r1 + LW); ctx.fillStyle = OUT; ctx.fill(); }
    taperPath(ctx, ax, ay, bx, by, r0, r1); ctx.fillStyle = col; ctx.fill();
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-4, nx = -dy / L, ny = dx / L;
    const sg = nx > 0 ? 1 : -1, m = Math.min(r0, r1);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(30,10,20,0.17)'; ctx.lineWidth = m * 0.6;
    ctx.beginPath(); ctx.moveTo(ax + nx * sg * r0 * 0.6, ay + ny * sg * r0 * 0.6); ctx.lineTo(bx + nx * sg * r1 * 0.6, by + ny * sg * r1 * 0.6); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,240,0.12)'; ctx.lineWidth = m * 0.35;
    ctx.beginPath(); ctx.moveTo(ax - nx * sg * r0 * 0.55, ay - ny * sg * r0 * 0.55); ctx.lineTo(bx - nx * sg * r1 * 0.55, by - ny * sg * r1 * 0.55); ctx.stroke();
  }
  // Licht/Schatten auf der gerade gefüllten Form (aktueller Pfad), Licht von links oben
  function shadeForm(ctx, x0, x1, y0, y1) {
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(25,8,18,0.18)';
    ctx.beginPath(); ctx.moveTo(x1 * 0.3, y0); ctx.quadraticCurveTo(x1 * 0.55, (y0 + y1) / 2, x1 * 0.35, y1); ctx.lineTo(x1 + 0.05, y1); ctx.lineTo(x1 + 0.05, y0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,240,0.11)'; ctx.fillRect(x0, y0, (x1 - x0) * 0.15, y1 - y0);
    ctx.fillStyle = 'rgba(25,8,18,0.12)'; ctx.fillRect(x0, y0, x1 - x0, (y1 - y0) * 0.06);
    ctx.restore();
  }
  const dir = (a, l) => [Math.sin(a) * l, Math.cos(a) * l];
  function fillOut(ctx, fill) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = OUT; ctx.stroke(); }
  function lin(ctx, x0, y0, x1, y1, a, b) { const gr = ctx.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; }

  function arm(ctx, ch, side, sleeve, skin, w, cuff) {
    const p = ch.pose;
    let a1 = side < 0 ? p.aL1 : p.aR1, a2 = side < 0 ? p.aL2 : p.aR2;
    if ((ch.inst === 'gitarre' || ch.inst === 'bass') && side > 0) a2 += Math.sin(ch.strum * 9) * 0.35 * Math.min(1, ch.strum);
    if (ch.inst === 'keyboard') a1 += Math.sin((ch.strum + (side > 0 ? 0.3 : 0)) * 12) * 0.12 * Math.min(1, ch.strum);
    const sx = side * 0.085, sy = -0.765;
    const [ex, ey] = dir(a1, 0.155), [hx, hy] = dir(a2, 0.145);
    chain(ctx, sx, sy, sx + ex, sy + ey, sx + ex + hx * 0.92, sy + ey + hy * 0.92, w * 1.04, w * 0.88, w * 0.74, sleeve, sleeve);
    const hxp = sx + ex + hx, hyp = sy + ey + hy;
    if (cuff) { ctx.fillStyle = cuff; ctx.beginPath(); ctx.arc(sx + ex + hx * 0.88, sy + ey + hy * 0.88, w * 0.38, 0, 6.283); ctx.fill(); }
    // Hand: länglich entlang des Unterarms + Daumen
    ctx.save(); ctx.translate(hxp, hyp); ctx.rotate(Math.atan2(hy, hx));
    ctx.beginPath(); ctx.ellipse(0.002, 0, 0.031, 0.024, 0, 0, 6.283); fillOut(ctx, skin);
    ctx.beginPath(); ctx.ellipse(-0.006, side * 0.018, 0.014, 0.009, side * 0.5, 0, 6.283); fillOut(ctx, sh(skin, -0.03));
    ctx.fillStyle = 'rgba(120,50,40,0.16)'; ctx.beginPath(); ctx.ellipse(0.012, -side * 0.007, 0.013, 0.011, 0, 0, 6.283); ctx.fill();
    ctx.restore();
    return [hxp, hyp];
  }

  function legs(ctx, ch, col, w, shoe) {
    const p = ch.pose, th = 0.215 * (1 - 0.78 * p.sit);
    const L = [[-0.055, p.lL1, p.lL2], [0.055, p.lR1, p.lR2]];
    for (const [hx, a1, a2] of L) {
      const [kx, ky] = dir(a1, th), [fx2, fy2] = dir(a2, 0.21);
      chain(ctx, hx, -0.45, hx + kx, -0.45 + ky, hx + kx + fx2, -0.45 + ky + fy2, w * 1.1, w * 0.88, w * 0.68, sh(col, -0.05), sh(col, -0.12));
      ctx.strokeStyle = 'rgba(20,10,20,0.28)'; ctx.lineWidth = 0.005; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(hx + kx, -0.45 + ky - 0.01, w * 0.32, 0.7, 2.4); ctx.stroke();
      const sx = hx + kx + fx2, sy = -0.45 + ky + fy2;
      ctx.beginPath(); ctx.ellipse(sx + (ch.back ? 0 : ch.turn * 0.025), sy + 0.005, 0.055, 0.03, 0, 0, 6.283);
      if (shoe === 'sneaker') { fillOut(ctx, '#f1efe9'); ctx.fillStyle = '#c94b4b'; ctx.fillRect(sx - 0.04, sy + 0.012, 0.08, 0.012); }
      else {
        fillOut(ctx, lin(ctx, 0, sy - 0.03, 0, sy + 0.03, '#4a4a55', '#0c0c10'));
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(sx + ch.turn * 0.025 - 0.015, sy - 0.012, 0.018, 0.006, 0, 0, 6.283); ctx.fill();
      }
    }
    if (ch.wet > 0.01) {
      ctx.fillStyle = 'rgba(8,20,45,' + (0.42 * ch.wet) + ')';
      ctx.beginPath(); ctx.ellipse(0, -0.39 + 0.45 * p.sit * 0, 0.105, 0.085 * (1 - 0.5 * p.sit), 0, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-0.04, -0.31, 0.05, 0.06, 0.3, 0, 6.283); ctx.fill();
    }
  }

  function hairBack(ctx, ch, col) {
    const st = ch.style || ch.look.style, t = ch.back ? 0 : ch.turn, sw = ch.hairA;
    ctx.save();
    if (ch.role === 'her' && (st === 'lang' || st === 'locken')) {
      const len = st === 'lang' ? 0.43 : 0.38;
      ctx.beginPath();
      ctx.moveTo(-0.19, -0.98);
      ctx.bezierCurveTo(-0.25, -0.8, -0.22 + sw * 0.05, -0.98 + len * 0.6, -0.19 + sw * 0.12, -0.98 + len);
      ctx.quadraticCurveTo(0 + sw * 0.12, -0.98 + len + 0.05, 0.19 + sw * 0.12, -0.98 + len);
      ctx.bezierCurveTo(0.22 + sw * 0.05, -0.98 + len * 0.6, 0.25, -0.8, 0.19, -0.98);
      ctx.closePath();
      fillOut(ctx, lin(ctx, 0, -1.1, 0, -0.55, sh(col, 0.08), sh(col, -0.35)));
      if (st === 'locken') {
        for (let i = 0; i < 9; i++) { const y = -0.93 + i * 0.042; for (const s of [-1, 1]) curlBall(ctx, s * (0.205 + Math.sin(i * 2.1) * 0.014) + sw * 0.06 * (i / 9), y, 0.031, col, i + (s > 0 ? 1 : 0)); }
        for (let i = 0; i < 16; i++) {
          const a = i / 15, x = Z.lerp(-0.21, 0.21, a) + sw * 0.1 * a, y = -0.98 + len - 0.015 + Math.sin(i * 1.7) * 0.022 + (i % 2) * 0.014;
          curlBall(ctx, x, y, 0.032, col, i);
        }
        curlFlush(ctx, col);
      }
    } else if (ch.role === 'her' && st === 'zopf') {
      const bx = -t * 0.12, by = -1.07;
      for (let i = 0; i < 5; i++) {
        const k = i / 4, ang = 0.35 * Math.sign(-t || 1) + sw * 1.4 * k;
        const x = bx + Math.sin(ang) * (0.06 + k * 0.28) * Math.sign(-t || 1) * 0.8, y = by + k * 0.34;
        ctx.beginPath(); ctx.ellipse(x, y, 0.07 - k * 0.025, 0.09 - k * 0.02, ang * 0.5, 0, 6.283); fillOut(ctx, sh(col, -0.08 - k * 0.12));
      }
    } else if (ch.role === 'her' && st === 'bob') {
      ctx.beginPath(); ctx.ellipse(0, -0.95, 0.215, 0.2, 0, 0, 6.283); fillOut(ctx, sh(col, -0.25));
    } else if (ch.role === 'her' && st === 'dutt') {
      ctx.beginPath(); ctx.arc(-t * 0.07, -1.14, 0.085, 0, 6.283); fillOut(ctx, lin(ctx, 0, -1.22, 0, -1.06, sh(col, 0.15), sh(col, -0.2)));
      ctx.strokeStyle = sh(col, -0.35); ctx.lineWidth = 0.008; ctx.beginPath(); ctx.arc(-t * 0.07, -1.14, 0.055, 0.5, 4); ctx.stroke();
    } else if (ch.role === 'her' && st === 'lockendutt') {
      const bx = -t * 0.06, by = ch.back ? -1.06 : -1.15;
      const pts = [];
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; pts.push([Math.cos(a) * 0.062, Math.sin(a) * 0.05, 0.034]); }
      pts.push([-0.025, -0.015, 0.036], [0.028, 0.012, 0.036], [0, -0.06, 0.03]);
      pts.forEach(([dx, dy, r], i) => curlBall(ctx, bx + dx, by + dy, r, col, i)); curlFlush(ctx, col);
      if (!ch.back) { ctx.fillStyle = '#fff2c4'; for (const [dx, dy] of [[-0.07, 0.04], [0.065, -0.03]]) { ctx.beginPath(); ctx.arc(bx + dx, by + dy, 0.012, 0, 6.283); ctx.fill(); } }
    }
    ctx.restore();
  }

  // Einzelne Locke: Grundton, hellere Wölbung, Spiral-Glanz
  // Locken werden gesammelt und gebündelt gezeichnet (wenige Zeichenaufrufe statt hunderte)
  let curlQ = null;
  function curlBall(ctx, x, y, r, col, i) { (curlQ || (curlQ = [])).push(x, y, r, i); }
  function curlFlush(ctx, col) {
    const q = curlQ; curlQ = null; if (!q) return;
    const n = q.length;
    ctx.beginPath(); for (let j = 0; j < n; j += 4) { ctx.moveTo(q[j] + q[j + 2] + LW * 0.8, q[j + 1]); ctx.arc(q[j], q[j + 1], q[j + 2] + LW * 0.8, 0, 6.283); } ctx.fillStyle = OUT; ctx.fill();
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); for (let j = 0; j < n; j += 4) if (q[j + 3] % 3 === k) { ctx.moveTo(q[j] + q[j + 2], q[j + 1]); ctx.arc(q[j], q[j + 1], q[j + 2], 0, 6.283); }
      ctx.fillStyle = sh(col, -0.14 - k * 0.05); ctx.fill();
    }
    for (let k = 0; k < 2; k++) {
      ctx.beginPath(); for (let j = 0; j < n; j += 4) if (q[j + 3] % 2 === k) { const r = q[j + 2], x = q[j] - r * 0.22, y = q[j + 1] - r * 0.22; ctx.moveTo(x + r * 0.62, y); ctx.arc(x, y, r * 0.62, 0, 6.283); }
      ctx.fillStyle = sh(col, 0.04 - k * 0.05); ctx.fill();
    }
    ctx.beginPath(); for (let j = 0; j < n; j += 4) { const r = q[j + 2], a0 = 3.4 + (q[j + 3] % 4) * 0.3; ctx.moveTo(q[j] + Math.cos(a0) * r * 0.55, q[j + 1] + Math.sin(a0) * r * 0.55); ctx.arc(q[j], q[j + 1], r * 0.55, a0, a0 + 1.5); }
    ctx.strokeStyle = 'rgba(255,235,210,0.3)'; ctx.lineWidth = 0.005; ctx.lineCap = 'round'; ctx.stroke();
  }
  function curl(ctx, x0, y0, len, swing, col, w) {
    ctx.strokeStyle = col; ctx.lineWidth = w || 0.02; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0);
    const n = 6;
    for (let i = 1; i <= n; i++) { const k = i / n; ctx.lineTo(x0 + Math.sin(k * 9) * 0.018 + swing * k * 0.06, y0 + k * len); }
    ctx.stroke();
  }

  // Strähnen innerhalb der aktuellen Haarform
  function hairStrands(ctx, col, fx) {
    ctx.save(); ctx.clip();
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x1 = -0.16 + i * 0.04 + fx;
      ctx.strokeStyle = i % 2 ? 'rgba(20,8,6,0.22)' : 'rgba(255,230,200,0.12)'; ctx.lineWidth = i % 2 ? 0.006 : 0.008;
      ctx.beginPath(); ctx.moveTo(fx * 0.5 + (i - 4) * 0.012, -1.17); ctx.quadraticCurveTo(x1 * 0.8, -1.1, x1, -0.98); ctx.stroke();
    }
    ctx.restore();
  }
  function hairFront(ctx, ch, col) {
    const st = ch.style || ch.look.style, t = ch.turn, fx = t * 0.03;
    const gr = lin(ctx, -0.1, -1.16, 0.1, -0.95, sh(col, 0.18), sh(col, -0.18));
    ctx.save();
    if (ch.role === 'him') {
      if (st === 'locken') {
        for (let i = 0; i < 11; i++) {
          const a = Math.PI * (1.05 + i * 0.09);
          ctx.beginPath(); ctx.arc(Math.cos(a) * 0.17 + fx, -0.985 + Math.sin(a) * 0.16, 0.058, 0, 6.283); fillOut(ctx, i % 2 ? gr : sh(col, -0.05));
        }
        ctx.beginPath(); ctx.ellipse(fx, -1.08, 0.15, 0.08, 0, 0, 6.283); ctx.fillStyle = gr; ctx.fill();
      } else {
        if (st === 'wuschel') for (let i = 0; i < 6; i++) { const x = -0.14 + i * 0.055; ctx.beginPath(); ctx.moveTo(x - 0.035, -1.1); ctx.lineTo(x + 0.02, -1.19 + (i % 2) * 0.035); ctx.lineTo(x + 0.05, -1.1); ctx.closePath(); ctx.fillStyle = gr; ctx.fill(); }
        ctx.beginPath();
        ctx.moveTo(-0.185, -0.94);
        ctx.bezierCurveTo(-0.21, -1.17, 0.2, -1.2, 0.188, -0.94);
        if (st === 'kurz') {
          ctx.lineTo(0.165, -1.0); ctx.lineTo(0.12 + fx, -1.02); ctx.lineTo(0.08 + fx, -0.99); ctx.lineTo(0.03 + fx, -1.03);
          ctx.lineTo(-0.02 + fx, -0.995); ctx.lineTo(-0.07 + fx, -1.03); ctx.lineTo(-0.12 + fx, -1.0); ctx.lineTo(-0.165, -1.0);
        } else if (st === 'seitlich') {
          ctx.lineTo(0.17, -1.0); ctx.quadraticCurveTo(0.02 + fx, -1.06, -0.12 + fx, -0.985); ctx.quadraticCurveTo(-0.15, -1.0, -0.17, -0.98);
        } else {
          for (let i = 0; i <= 8; i++) { const x = Z.lerp(0.17, -0.17, i / 8) + fx * 0.5; ctx.lineTo(x, i % 2 ? -0.985 : -1.04); }
        }
        ctx.closePath();
        fillOut(ctx, gr);
        hairStrands(ctx, col, fx);
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.arc(fx - 0.02, -1.0, 0.13, 3.7, 4.6); ctx.stroke();
      }
    } else {
      const curly = st === 'locken' || st === 'lockendutt';
      ctx.beginPath();
      ctx.moveTo(-0.19, -0.9);
      ctx.bezierCurveTo(-0.22, -1.19, 0.22, -1.19, 0.19, -0.9);
      if (st === 'bob' || st === 'locken') {
        ctx.lineTo(0.16, -0.99); ctx.quadraticCurveTo(0.05 + fx, -1.0, fx - 0.02, -1.05); ctx.quadraticCurveTo(-0.08 + fx, -0.99, -0.16, -0.99);
      } else {
        ctx.quadraticCurveTo(0.14, -1.02, 0.05 + fx, -1.07); ctx.quadraticCurveTo(-0.06 + fx, -1.01, -0.15, -0.98);
      }
      ctx.closePath();
      fillOut(ctx, gr);
      if (curly) {
        // lockige Kontur oben
        for (let i = 0; i < 13; i++) { const a = Math.PI * (1.06 + i * 0.07); const x = Math.cos(a) * 0.186 + fx * 0.3, y = -0.975 + Math.sin(a) * 0.178; ctx.beginPath(); ctx.arc(x, y, 0.027, 0, 6.283); ctx.fillStyle = i % 2 ? sh(col, 0.06) : sh(col, -0.08); ctx.fill(); ctx.strokeStyle = 'rgba(255,235,210,0.22)'; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.arc(x, y, 0.015, 3.5, 5); ctx.stroke(); }
        curl(ctx, -0.17, -0.97, 0.18, -ch.hairA, sh(col, -0.05), 0.024);
        curl(ctx, 0.17, -0.97, 0.18, -ch.hairA, sh(col, -0.05), 0.024);
        if (st === 'lockendutt') { curl(ctx, -0.12, -1.0, 0.1, -ch.hairA, sh(col, 0.1), 0.016); }
      } else if (st !== 'bob') {
        ctx.strokeStyle = sh(col, -0.15); ctx.lineWidth = 0.022; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-0.17, -0.97); ctx.quadraticCurveTo(-0.2 - ch.hairA * 0.04, -0.88, -0.17 - ch.hairA * 0.05, -0.8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.17, -0.97); ctx.quadraticCurveTo(0.2 - ch.hairA * 0.04, -0.88, 0.17 - ch.hairA * 0.05, -0.8); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 0.013;
      ctx.beginPath(); ctx.arc(fx - 0.01, -0.99, 0.14, 3.65, 4.7); ctx.stroke();
      if (st === 'dutt') { ctx.fillStyle = '#ffe39a'; ctx.beginPath(); ctx.arc(0.12 + fx * 0.3, -1.08, 0.016, 0, 6.283); ctx.fill(); }
    }
    ctx.restore();
  }

  // Gesicht mit Wangen und schmalerem Kinn (statt Kreis)
  function facePath(ctx, x, t, her) {
    const w = 0.172, cw = her ? 0.085 : 0.095, chinY = her ? -0.792 : -0.787, sx = t * 0.012;
    ctx.beginPath();
    ctx.moveTo(x, -1.126);
    ctx.bezierCurveTo(x + 0.1, -1.126, x + w, -1.075, x + w, -0.975);
    ctx.bezierCurveTo(x + w, -0.89, x + cw + 0.04 + sx, -0.82, x + sx + 0.02, chinY);
    ctx.quadraticCurveTo(x + sx, chinY - 0.003, x + sx - 0.02, chinY);
    ctx.bezierCurveTo(x - cw - 0.04 + sx, -0.82, x - w, -0.89, x - w, -0.975);
    ctx.bezierCurveTo(x - w, -1.075, x - 0.1, -1.126, x, -1.126);
    ctx.closePath();
  }
  function face(ctx, ch, look) {
    const t = ch.turn, fx = t * 0.045, e = ch.expr;
    const eyeCol = C.EYES[look.eyes || 0];
    const her = ch.role === 'her';
    const eyeY = -0.955;
    for (const s of [-1, 1]) {
      const ex = fx + s * 0.068 * (1 - Math.abs(t) * 0.12) + (s * t > 0 ? -0.004 : 0.004);
      const sz = 1 + s * t * 0.08;
      if (e === 'ouch') {
        ctx.strokeStyle = '#3a1d1d'; ctx.lineWidth = 0.013; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 0.03 * s, eyeY - 0.025); ctx.lineTo(ex + 0.02 * s, eyeY); ctx.lineTo(ex - 0.03 * s, eyeY + 0.025); ctx.stroke();
      } else if (e === 'happy' || e === 'laugh') {
        ctx.strokeStyle = '#3a1d1d'; ctx.lineWidth = 0.013; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ex, eyeY + 0.012, 0.033 * sz, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      } else if (ch.blink > 0 || e === 'calm') {
        ctx.strokeStyle = '#3a1d1d'; ctx.lineWidth = 0.012; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ex, eyeY - 0.01, 0.034, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else {
        const big = e === 'surprised' || e === 'shock' ? 1.14 : 1;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.ellipse(ex, eyeY, 0.035 * sz * big, 0.042 * big, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(120,70,80,0.16)'; ctx.beginPath(); ctx.ellipse(ex, eyeY - 0.022, 0.034 * sz, 0.02, 0, 0, 6.283); ctx.fill();
        if (e === 'love') {
          ctx.fillStyle = '#ff3f7f'; heart(ctx, ex, eyeY + 0.01, 0.03); ctx.fill();
        } else {
          const ix = ex + t * 0.012 + (ch.lookX || 0) * 0.012;
          const ig = ctx.createLinearGradient(0, eyeY - 0.04, 0, eyeY + 0.03);
          ig.addColorStop(0, sh(eyeCol, -0.45)); ig.addColorStop(1, sh(eyeCol, 0.25));
          const ir = e === 'shock' ? 0.017 : 0.024;
          ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(ix, eyeY + 0.004, ir * sz, ir * 1.23, 0, 0, 6.283); ctx.fill();
          ctx.fillStyle = '#140c0c'; ctx.beginPath(); ctx.arc(ix, eyeY + 0.006, ir * 0.54, 0, 6.283); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - 0.01, eyeY - 0.012, 0.009, 0, 6.283); ctx.fill();
          ctx.beginPath(); ctx.arc(ix + 0.009, eyeY + 0.016, 0.004, 0, 6.283); ctx.fill();
        }
        ctx.strokeStyle = '#2b1414'; ctx.lineWidth = her ? 0.014 : 0.011; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(ex, eyeY, 0.037 * sz * big, 0.044 * big, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
        ctx.strokeStyle = 'rgba(80,40,40,0.35)'; ctx.lineWidth = 0.006;
        ctx.beginPath(); ctx.ellipse(ex, eyeY, 0.033 * sz * big, 0.042 * big, 0, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(ex, eyeY - 0.006, 0.04 * sz, 0.052, 0, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
        if (her) { ctx.lineWidth = 0.009; ctx.beginPath(); ctx.moveTo(ex + s * 0.033, eyeY - 0.03); ctx.lineTo(ex + s * 0.05, eyeY - 0.045); ctx.moveTo(ex + s * 0.037, eyeY - 0.02); ctx.lineTo(ex + s * 0.056, eyeY - 0.028); ctx.stroke(); }
      }
      ctx.strokeStyle = sh(look.hairCol, -0.3); ctx.lineWidth = her ? 0.011 : 0.016; ctx.lineCap = 'round';
      ctx.beginPath();
      const by = -1.022;
      if (e === 'worried' || e === 'ouch' || e === 'nervous') { ctx.moveTo(ex - s * 0.03, by + 0.005); ctx.lineTo(ex + s * 0.03, by + 0.02); }
      else if (e === 'focus') { ctx.moveTo(ex - s * 0.03, by + 0.018); ctx.lineTo(ex + s * 0.03, by + 0.004); }
      else if (e === 'surprised' || e === 'shock') { ctx.arc(ex, by - 0.002, 0.03, Math.PI * 1.15, Math.PI * 1.85); }
      else { ctx.arc(ex, by + 0.03, 0.034, Math.PI * 1.25, Math.PI * 1.75); }
      ctx.stroke();
    }
    const blush = { shy: 0.7, love: 0.6, laugh: 0.45, happy: 0.4, nervous: 0.55 }[e] || 0.25;
    ctx.fillStyle = 'rgba(255,92,120,' + blush + ')';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + s * 0.1, -0.912, 0.032, 0.017, 0, 0, 6.283); ctx.fill(); }
    if (e === 'nervous') { ctx.fillStyle = 'rgba(150,210,255,0.85)'; ctx.beginPath(); ctx.ellipse(fx + 0.14, -1.03, 0.012, 0.02, 0, 0, 6.283); ctx.fill(); }
    ctx.strokeStyle = 'rgba(120,60,50,0.55)'; ctx.lineWidth = 0.009;
    ctx.beginPath(); ctx.moveTo(fx + t * 0.015, -0.937); ctx.quadraticCurveTo(fx + t * 0.03, -0.922, fx + t * 0.008, -0.918); ctx.stroke();
    const mx = fx + t * 0.012, my = -0.892;
    ctx.lineCap = 'round'; ctx.strokeStyle = '#4a1b22'; ctx.lineWidth = 0.011;
    const talking = ch.talk > 0 && Math.sin(ch.talk * 40) > -0.2;
    if (e === 'ouch') {
      ctx.beginPath(); ctx.moveTo(mx - 0.035, my + 0.004); for (let i = 1; i <= 4; i++) ctx.lineTo(mx - 0.035 + i * 0.0175, my + (i % 2 ? -0.008 : 0.006)); ctx.stroke();
    } else if (e === 'surprised' || e === 'shock' || talking) {
      ctx.fillStyle = '#7a2030'; ctx.beginPath(); ctx.ellipse(mx, my + 0.004, talking ? 0.022 : 0.018, talking ? 0.018 : (e === 'shock' ? 0.03 : 0.022), 0, 0, 6.283); ctx.fill(); ctx.stroke();
    } else if (e === 'laugh' || e === 'grin' || e === 'love') {
      ctx.fillStyle = '#7a2030';
      ctx.beginPath(); ctx.moveTo(mx - 0.042, my - 0.006); ctx.quadraticCurveTo(mx, my + 0.055, mx + 0.042, my - 0.006); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8a9a'; ctx.beginPath(); ctx.ellipse(mx, my + 0.02, 0.018, 0.009, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(mx - 0.028, my - 0.004, 0.056, 0.008);
    } else if (e === 'focus' || e === 'worried' || e === 'nervous') {
      ctx.beginPath(); ctx.moveTo(mx - 0.022, my + 0.004);
      if (e === 'nervous') { for (let i = 1; i <= 4; i++) ctx.lineTo(mx - 0.022 + i * 0.011, my + (i % 2 ? -0.004 : 0.004)); }
      else ctx.quadraticCurveTo(mx, my + (e === 'worried' ? -0.008 : 0.002), mx + 0.022, my + 0.004);
      ctx.stroke();
    } else if (e === 'shy' || e === 'calm') {
      ctx.beginPath(); ctx.arc(mx, my - 0.01, 0.02, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(mx, my - 0.022, 0.036, 0.22 * Math.PI, 0.78 * Math.PI); ctx.stroke();
    }
    if (her) { ctx.fillStyle = 'rgba(220,60,90,0.25)'; ctx.beginPath(); ctx.ellipse(mx, my + 0.006, 0.022, 0.007, 0, 0, 6.283); ctx.fill(); }
  }
  function heart(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x - s * 1.1, y - s * 0.45, x - s * 0.45, y - s * 1.15, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.45, y - s * 1.15, x + s * 1.1, y - s * 0.45, x, y + s * 0.35);
    ctx.closePath();
  }
  C.heart = heart;

  function stringInst(ctx, bass) {
    ctx.save();
    ctx.translate(0.02, -0.58); ctx.rotate(bass ? -0.62 : -0.55);
    const neckL = bass ? 0.46 : 0.36;
    ctx.fillStyle = bass ? '#3a2412' : '#5a3418'; ctx.fillRect(-0.016, -neckL, 0.032, neckL - 0.06);
    ctx.strokeStyle = OUT; ctx.lineWidth = LW; ctx.strokeRect(-0.016, -neckL, 0.032, neckL - 0.06);
    ctx.fillStyle = '#1e140c'; ctx.fillRect(-0.028, -neckL - 0.07, 0.056, 0.08);
    if (bass) { ctx.fillStyle = '#d9d9de'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(i < 2 ? -0.036 : 0.036, -neckL - 0.05 + (i % 2) * 0.04, 0.009, 0, 6.283); ctx.fill(); } }
    ctx.strokeStyle = 'rgba(255,235,190,0.75)'; ctx.lineWidth = bass ? 0.004 : 0.003;
    const ns = bass ? [-1.5, -0.5, 0.5, 1.5] : [-1, 0, 1];
    for (const i of ns) { ctx.beginPath(); ctx.moveTo(i * 0.007, -neckL); ctx.lineTo(i * 0.007, 0.08); ctx.stroke(); }
    ctx.beginPath();
    if (bass) {
      ctx.moveTo(-0.07, -0.06); ctx.quadraticCurveTo(-0.12, -0.12, -0.11, -0.03); ctx.quadraticCurveTo(-0.15, 0.08, -0.1, 0.17); ctx.quadraticCurveTo(0, 0.24, 0.1, 0.16);
      ctx.quadraticCurveTo(0.14, 0.06, 0.1, 0.0); ctx.quadraticCurveTo(0.13, -0.14, 0.06, -0.08); ctx.closePath();
    } else {
      ctx.ellipse(0, -0.02, 0.085, 0.075, 0, 0, 6.283);
      ctx.ellipse(0, 0.09, 0.11, 0.095, 0, 0, 6.283);
    }
    const gr = ctx.createRadialGradient(0, 0.06, 0.01, 0, 0.06, 0.16);
    if (bass) { gr.addColorStop(0, '#f0b347'); gr.addColorStop(0.5, '#a8381c'); gr.addColorStop(1, '#1d0905'); }
    else { gr.addColorStop(0, '#ffcf6a'); gr.addColorStop(0.55, '#d1702a'); gr.addColorStop(1, '#3d1608'); }
    ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = LW; ctx.stroke();
    if (bass) {
      ctx.fillStyle = '#f2ede2'; ctx.beginPath(); ctx.ellipse(0.04, 0.05, 0.04, 0.07, 0.3, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#151515'; ctx.fillRect(-0.03, 0.02, 0.06, 0.018); ctx.fillRect(-0.03, 0.09, 0.06, 0.012);
    } else {
      ctx.fillStyle = '#1c0e08'; ctx.beginPath(); ctx.arc(0, 0.03, 0.03, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#2a1a10'; ctx.fillRect(-0.04, 0.12, 0.08, 0.015);
    }
    ctx.restore();
  }
  function mic(ctx, hand) {
    ctx.fillStyle = '#5a5a64';
    ctx.beginPath(); ctx.ellipse(hand[0] + 0.01, hand[1] - 0.04, 0.022, 0.035, -0.4, 0, 6.283); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = LW; ctx.stroke();
    ctx.fillStyle = '#1d1d22'; ctx.fillRect(hand[0] - 0.006, hand[1] - 0.01, 0.014, 0.06);
  }
  C.drawKeyboard = function (ctx, x, y, u) {
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
    ctx.strokeStyle = '#26262c'; ctx.lineWidth = 0.018;
    ctx.beginPath(); ctx.moveTo(-0.2, 0); ctx.lineTo(0.15, -0.42); ctx.moveTo(0.2, 0); ctx.lineTo(-0.15, -0.42); ctx.stroke();
    ctx.fillStyle = '#1b1b20'; ctx.fillRect(-0.34, -0.5, 0.68, 0.08);
    ctx.strokeStyle = OUT; ctx.lineWidth = LW; ctx.strokeRect(-0.34, -0.5, 0.68, 0.08);
    ctx.fillStyle = '#f3f1ea'; ctx.fillRect(-0.32, -0.465, 0.64, 0.04);
    ctx.fillStyle = '#18181c';
    for (let i = 0; i < 22; i++) { if ([2, 6, 9, 13, 16, 20].includes(i)) continue; ctx.fillRect(-0.32 + i * 0.029 + 0.02, -0.465, 0.012, 0.024); }
    ctx.restore();
  };

  // ---------------------------------------------------------------------------
  // Oberkörper-Varianten
  // ---------------------------------------------------------------------------
  function torsoSuit(ctx, suit, bow) {
    ctx.beginPath();
    ctx.moveTo(-0.112, -0.775); ctx.lineTo(0.112, -0.775);
    ctx.lineTo(0.104, -0.5); ctx.quadraticCurveTo(0.1, -0.42, 0.06, -0.4); ctx.lineTo(-0.06, -0.4); ctx.quadraticCurveTo(-0.1, -0.42, -0.104, -0.5);
    ctx.closePath();
    fillOut(ctx, lin(ctx, -0.12, -0.78, 0.12, -0.42, sh(suit, 0.25), sh(suit, -0.35))); shadeForm(ctx, -0.115, 0.115, -0.78, -0.4);
    ctx.beginPath(); ctx.moveTo(-0.045, -0.775); ctx.lineTo(0.045, -0.775); ctx.lineTo(0, -0.6); ctx.closePath(); fillOut(ctx, '#f6f3ec');
    ctx.strokeStyle = sh(suit, -0.5); ctx.lineWidth = 0.009;
    ctx.beginPath(); ctx.moveTo(-0.05, -0.775); ctx.lineTo(-0.002, -0.6); ctx.lineTo(-0.035, -0.55); ctx.moveTo(0.05, -0.775); ctx.lineTo(0.002, -0.6); ctx.lineTo(0.035, -0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -0.765); ctx.lineTo(-0.04, -0.785); ctx.lineTo(-0.04, -0.745); ctx.closePath(); ctx.moveTo(0, -0.765); ctx.lineTo(0.04, -0.785); ctx.lineTo(0.04, -0.745); ctx.closePath(); fillOut(ctx, bow);
    ctx.beginPath(); ctx.arc(0, -0.765, 0.011, 0, 6.283); fillOut(ctx, sh(bow, 0.2));
    ctx.fillStyle = sh(suit, -0.55); for (const y of [-0.55, -0.49]) { ctx.beginPath(); ctx.arc(0.012, y, 0.007, 0, 6.283); ctx.fill(); }
    ctx.fillStyle = '#f6f3ec'; ctx.beginPath(); ctx.moveTo(0.055, -0.69); ctx.lineTo(0.085, -0.69); ctx.lineTo(0.08, -0.675); ctx.lineTo(0.06, -0.675); ctx.fill();
  }
  function torsoJacket(ctx, col, back) {
    ctx.beginPath();
    ctx.moveTo(-0.115, -0.775); ctx.lineTo(0.115, -0.775);
    ctx.lineTo(0.11, -0.47); ctx.quadraticCurveTo(0.105, -0.41, 0.07, -0.405); ctx.lineTo(-0.07, -0.405); ctx.quadraticCurveTo(-0.105, -0.41, -0.11, -0.47);
    ctx.closePath();
    fillOut(ctx, lin(ctx, -0.12, -0.78, 0.12, -0.42, sh(col, 0.22), sh(col, -0.3))); shadeForm(ctx, -0.115, 0.115, -0.78, -0.4);
    if (back) { ctx.strokeStyle = sh(col, -0.35); ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(0, -0.76); ctx.lineTo(0, -0.42); ctx.stroke(); return; }
    ctx.beginPath(); ctx.moveTo(-0.04, -0.775); ctx.lineTo(0.04, -0.775); ctx.lineTo(0.035, -0.41); ctx.lineTo(-0.035, -0.41); ctx.closePath(); fillOut(ctx, '#f1eee6');
    ctx.strokeStyle = sh(col, -0.4); ctx.lineWidth = 0.01;
    ctx.beginPath(); ctx.moveTo(-0.045, -0.77); ctx.lineTo(-0.04, -0.41); ctx.moveTo(0.045, -0.77); ctx.lineTo(0.04, -0.41); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(-0.09, -0.62); ctx.lineTo(-0.06, -0.62); ctx.moveTo(0.06, -0.62); ctx.lineTo(0.09, -0.62); ctx.stroke();
  }
  function torsoSweater(ctx, col) {
    ctx.beginPath();
    ctx.moveTo(-0.098, -0.765); ctx.quadraticCurveTo(0, -0.792, 0.098, -0.765);
    ctx.quadraticCurveTo(0.118, -0.67, 0.088, -0.565); ctx.quadraticCurveTo(0.08, -0.5, 0.104, -0.43);
    ctx.lineTo(-0.104, -0.43); ctx.quadraticCurveTo(-0.08, -0.5, -0.088, -0.565); ctx.quadraticCurveTo(-0.118, -0.67, -0.098, -0.765); ctx.closePath();
    fillOut(ctx, lin(ctx, -0.1, -0.78, 0.1, -0.43, sh(col, 0.2), sh(col, -0.25))); shadeForm(ctx, -0.12, 0.12, -0.79, -0.43);
    ctx.strokeStyle = sh(col, -0.3); ctx.lineWidth = 0.005; ctx.globalAlpha *= 0.6;
    ctx.beginPath(); ctx.moveTo(-0.06, -0.57); ctx.quadraticCurveTo(-0.02, -0.545, 0.01, -0.575); ctx.moveTo(0.03, -0.6); ctx.quadraticCurveTo(0.06, -0.58, 0.075, -0.6); ctx.stroke();
    ctx.globalAlpha /= 0.6;
    ctx.strokeStyle = sh(col, -0.25); ctx.lineWidth = 0.006;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 0.026, -0.46); ctx.lineTo(i * 0.026, -0.43); ctx.stroke(); }
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-0.08, -0.7 + i * 0.07); ctx.quadraticCurveTo(0, -0.69 + i * 0.07, 0.08, -0.7 + i * 0.07); ctx.globalAlpha *= 0.5; ctx.stroke(); ctx.globalAlpha /= 0.5; }
  }

  // ---------------------------------------------------------------------------
  C.draw = function (ctx, ch, opt) {
    opt = opt || {};
    const look = ch.look, p = ch.pose;
    const skin = C.SKIN[look.skin], hairCol = look.hairHex || C.HAIR[look.hair];
    look.hairCol = hairCol;
    const her = ch.role === 'her', casual = ch.outfit === 'casual';
    ch.style = casual && her && look.casual ? look.casual : look.style;
    const u = 300 * ch.s;
    ctx.save();
    ctx.globalAlpha = ch.alpha * (opt.alpha === undefined ? 1 : opt.alpha);
    ctx.translate(ch.x, ch.y);
    ctx.scale(u, u);
    const sc = Math.cos(ch.spin * Math.PI * 2);
    if (ch.spin) ctx.scale(0.25 + 0.75 * Math.abs(sc), 1);
    // Atmen + Squash & Stretch (Fußpunkt bleibt stehen)
    let sq = Math.sin(ch.breath || 0) * 0.007;
    if (ch.sqK) sq += Math.sin(ch.sqT * 26) * Math.exp(-ch.sqT * 9) * 0.07 * ch.sqK;
    if (sq) ctx.scale(1 - sq * 0.6, 1 + sq);
    ctx.translate(0, p.bob + 0.45 * p.sit);
    if (!opt.noShadow && p.sit < 0.5) {
      const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.3);
      sg.addColorStop(0, 'rgba(10,4,6,0.45)'); sg.addColorStop(1, 'rgba(10,4,6,0)');
      ctx.fillStyle = sg; ctx.save(); ctx.scale(1, 0.22); ctx.beginPath(); ctx.arc(0, -p.bob / 0.22, 0.3, 0, 6.283); ctx.fill(); ctx.restore();
    }
    const dress = her ? C.DRESSES[look.dress || 0].c : null;
    const suit = !her ? C.SUITS[look.suit || 0].c : null;
    const top = look.topHex || (her ? C.TOPS_HER[look.top || 0].c : C.TOPS_HIM[look.top || 0].c);
    const jeans = look.pants || (her ? '#3d5078' : '#2d3a52');
    const headTf = () => { ctx.translate(0, -0.45); ctx.rotate(p.lean); ctx.translate(0, 0.45); ctx.translate(0, -0.8); ctx.rotate(p.head); ctx.scale(HS, HS); ctx.translate(0, 0.8); };
    if (!ch.back) { ctx.save(); headTf(); hairBack(ctx, ch, hairCol); ctx.restore(); }
    // Beine
    if (!her || casual) legs(ctx, ch, casual ? jeans : sh(suit, 0.04), her ? 0.07 : (casual ? 0.08 : 0.085), casual ? 'sneaker' : 'shoe');
    ctx.save();
    ctx.translate(0, -0.45); ctx.rotate(p.lean); ctx.translate(0, 0.45);
    let sleeve = skin, cuff = null, aw = her ? 0.045 : 0.068;
    if (her && !casual) {
      const fl = ch.flare, ph = (opt.time || 0) * 3;
      const hw = 0.22 + fl * 0.2 + Math.abs(p.lean) * 0.05;
      ctx.beginPath();
      ctx.moveTo(-0.075, -0.56);
      ctx.bezierCurveTo(-0.11, -0.35, -hw * 0.9, -0.15, -hw, -0.01 - fl * 0.05);
      const n = 9;
      for (let i = 1; i <= n; i++) {
        const k = i / n, x = Z.lerp(-hw, hw, k), y = 0.005 - fl * 0.05 + Math.sin(ph + k * 9) * (0.008 + fl * 0.03) + Math.sin(k * Math.PI) * 0.025;
        ctx.quadraticCurveTo(Z.lerp(-hw, hw, k - 0.5 / n), y + 0.025, x, y);
      }
      ctx.bezierCurveTo(hw * 0.9, -0.15, 0.11, -0.35, 0.075, -0.56);
      ctx.closePath();
      const dg = ctx.createLinearGradient(-hw, -0.5, hw, 0);
      dg.addColorStop(0, sh(dress, 0.28)); dg.addColorStop(0.45, dress); dg.addColorStop(1, sh(dress, -0.45));
      fillOut(ctx, dg);
      ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(20,5,20,0.16)'; ctx.beginPath(); ctx.moveTo(0.03, -0.56); ctx.quadraticCurveTo(hw * 0.5, -0.3, hw * 0.45, 0.05); ctx.lineTo(hw + 0.1, 0.05); ctx.lineTo(hw, -0.6); ctx.fill();
      ctx.strokeStyle = sh(dress, -0.35); ctx.lineWidth = 0.01; ctx.globalAlpha *= 0.6;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 0.018, -0.52); ctx.quadraticCurveTo(i * 0.05, -0.25, i * (hw / 3.3) + Math.sin(ph + i) * 0.01, 0.03); ctx.stroke(); }
      ctx.globalAlpha /= 0.6;
      const rnd = Z.rng(7);
      for (let i = 0; i < 18; i++) {
        const x = (rnd() - 0.5) * hw * 1.7, y = -0.45 + rnd() * 0.45, tw = Math.sin((opt.time || 0) * 4 + i * 2.3);
        if (tw > 0.6) { ctx.fillStyle = 'rgba(255,255,240,' + (tw - 0.6) * 2 + ')'; ctx.beginPath(); ctx.arc(x, y, 0.006, 0, 6.283); ctx.fill(); }
      }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(-0.1, -0.71); ctx.quadraticCurveTo(-0.1, -0.79, -0.03, -0.8); ctx.lineTo(0.03, -0.8); ctx.quadraticCurveTo(0.1, -0.79, 0.1, -0.71); ctx.closePath();
      fillOut(ctx, lin(ctx, 0, -0.8, 0, -0.7, sh(skin, 0.1), sh(skin, -0.08)));
      ctx.beginPath();
      ctx.moveTo(-0.08, -0.55); ctx.lineTo(-0.098, -0.72);
      ctx.quadraticCurveTo(-0.05, -0.765, 0, -0.73); ctx.quadraticCurveTo(0.05, -0.765, 0.098, -0.72);
      ctx.lineTo(0.08, -0.55); ctx.closePath();
      fillOut(ctx, lin(ctx, -0.1, -0.75, 0.1, -0.55, sh(dress, 0.3), sh(dress, -0.3))); shadeForm(ctx, -0.1, 0.1, -0.77, -0.55);
      ctx.strokeStyle = sh(dress, 0.45); ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(-0.08, -0.56); ctx.lineTo(0.08, -0.56); ctx.stroke();
      if (!ch.back) { ctx.strokeStyle = '#ffe7a6'; ctx.lineWidth = 0.005; ctx.beginPath(); ctx.arc(0, -0.83, 0.05, 0.3 * Math.PI, 0.7 * Math.PI); ctx.stroke(); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(0, -0.782, 0.01, 0, 6.283); ctx.fill(); }
    } else if (her) {
      torsoSweater(ctx, top); sleeve = top; aw = 0.05;
    } else if (casual) {
      torsoJacket(ctx, top, ch.back); sleeve = top;
    } else {
      torsoSuit(ctx, suit, opt.bowColor || '#1a1a1e'); sleeve = suit; cuff = '#f4f1ea';
    }
    if (!ch.back && (ch.inst === 'gitarre' || ch.inst === 'bass')) stringInst(ctx, ch.inst === 'bass');
    const hL = arm(ctx, ch, -1, sleeve, skin, aw, cuff);
    const hR = arm(ctx, ch, 1, sleeve, skin, aw, cuff);
    if (ch.inst === 'gesang') mic(ctx, hR);
    ch.hands = [hL, hR];
    ctx.translate(0, -0.8); ctx.rotate(p.head); ctx.translate(0, 0.8);
    // Hals (leicht verjüngt) + Schatten unter dem Kinn
    ctx.beginPath(); ctx.moveTo(-0.032, -0.84); ctx.lineTo(0.032, -0.84); ctx.lineTo(0.036, -0.772); ctx.lineTo(-0.036, -0.772); ctx.closePath(); fillOut(ctx, sh(skin, -0.1));
    ctx.fillStyle = 'rgba(90,40,40,0.22)'; ctx.beginPath(); ctx.ellipse(0.004, -0.818, 0.034, 0.016, 0, 0, 6.283); ctx.fill();
    ctx.translate(0, -0.8); ctx.scale(HS, HS); ctx.translate(0, 0.8);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.168 + (ch.back ? 0 : ch.turn * 0.01), -0.945, 0.026, 0.036, 0, 0, 6.283); fillOut(ctx, sh(skin, -0.05)); }
    if (her && !ch.back && !casual) for (const s of [-1, 1]) { const tw = 0.6 + Math.sin((opt.time || 0) * 5 + s) * 0.4; ctx.fillStyle = 'rgba(255,248,215,' + tw + ')'; ctx.beginPath(); ctx.arc(s * 0.17 + ch.turn * 0.01, -0.9, 0.011, 0, 6.283); ctx.fill(); }
    const fcx = ch.back ? 0 : ch.turn * 0.008;
    if (ch.back) { ctx.beginPath(); ctx.ellipse(fcx, -0.958, 0.172, 0.166, 0, 0, 6.283); }
    else facePath(ctx, fcx, ch.turn, her);
    const fg = ctx.createRadialGradient(-0.06, -1.03, 0.02, 0, -0.96, 0.21);
    fg.addColorStop(0, sh(skin, 0.2)); fg.addColorStop(0.7, skin); fg.addColorStop(1, sh(skin, -0.1));
    fillOut(ctx, fg);
    if (!ch.back) {
      // weiche Schattenseite + Kinnschatten
      ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(140,60,50,0.13)';
      ctx.beginPath(); ctx.ellipse(fcx + 0.16 - ch.turn * 0.05, -0.93, 0.08, 0.17, -0.1, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,225,0.18)';
      ctx.beginPath(); ctx.ellipse(fcx - 0.08, -1.0, 0.06, 0.05, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    if (ch.back) {
      // Hinterkopf voller Haare
      ctx.beginPath();
      const low = her && (ch.style === 'locken' || ch.style === 'lang') ? -0.6 : -0.86;
      ctx.moveTo(-0.178, -0.95); ctx.bezierCurveTo(-0.2, -1.2, 0.2, -1.2, 0.178, -0.95);
      ctx.quadraticCurveTo(0.17, (low - 0.95) / 2 - 0.4, 0.12, low); ctx.quadraticCurveTo(0, low + 0.03, -0.12, low); ctx.quadraticCurveTo(-0.17, (low - 0.95) / 2 - 0.4, -0.178, -0.95);
      ctx.closePath();
      fillOut(ctx, lin(ctx, 0, -1.15, 0, low, sh(hairCol, 0.12), sh(hairCol, -0.3)));
      if (her && (ch.style === 'locken' || ch.style === 'lockendutt')) {
        for (let i = 0; i < 30; i++) { const a = (i % 6) / 5; curlBall(ctx, Z.lerp(-0.15, 0.15, a) + ch.hairA * 0.03 + ((i / 6 | 0) % 2) * 0.02, Z.lerp(-1.08, low - 0.02, (i / 6 | 0) / 4), 0.03, hairCol, i); }
        curlFlush(ctx, hairCol);
      }
      if (her) hairBack(ctx, ch, hairCol);
    } else {
      face(ctx, ch, look);
      hairFront(ctx, ch, hairCol);
    }
    ctx.restore();
    if (ch.glow > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(0, -0.6, 0.05, 0, -0.6, 0.6);
      gg.addColorStop(0, 'rgba(255,220,150,' + 0.35 * ch.glow + ')'); gg.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = gg; ctx.fillRect(-0.6, -1.2, 1.2, 1.2);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    return ch.hands;
  };

  // Hand in Weltkoordinaten (ohne Drehung des Kopfes)
  C.handWorld = function (ch, side) {
    const p = ch.pose, u = 300 * ch.s;
    const a1 = side < 0 ? p.aL1 : p.aR1, a2 = side < 0 ? p.aL2 : p.aR2;
    const x = side * 0.085 + Math.sin(a1) * 0.155 + Math.sin(a2) * 0.145;
    const y = -0.765 + Math.cos(a1) * 0.155 + Math.cos(a2) * 0.145 + 0.45;
    const cl = Math.cos(p.lean), sl = Math.sin(p.lean);
    const rx = x * cl - y * sl, ry = x * sl + y * cl;
    return [ch.x + rx * u, ch.y + (ry - 0.45 + p.bob + 0.45 * p.sit) * u];
  };
  // Kopfmitte in Weltkoordinaten (für Sprechblasen)
  C.headWorld = function (ch) { const u = 300 * ch.s; return [ch.x, ch.y + (-1.05 + ch.pose.bob + 0.45 * ch.pose.sit) * u]; };
})(typeof window !== 'undefined' ? window : globalThis);
