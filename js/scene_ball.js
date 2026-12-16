/* WIR ZWEI – Ballsaal: vorgezeichneter Raum, Kronleuchter, Lichtkegel, Spiegelparkett, Bühne, Tanzpaare */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_ball = 7;
  const S = Z.ball = {};
  const VW = 1920, VH = 1080, FLOOR = 612;

  S.floor = function (fx, fz) {
    const y = FLOOR + fz * fz * 300 + fz * 190;
    const s = 0.4 + fz * 0.82;
    return { x: VW / 2 + fx * (360 + fz * 820), y, s };
  };

  S.build = function () {
    const cv = Z.mkCanvas(VW, VH); if (!cv) return null;
    const c = cv.getContext('2d');
    const rnd = Z.rng(1234);
    let gr = c.createLinearGradient(0, 0, 0, FLOOR);
    gr.addColorStop(0, '#1a0812'); gr.addColorStop(0.55, '#3c1024'); gr.addColorStop(1, '#2a0a18');
    c.fillStyle = gr; c.fillRect(0, 0, VW, FLOOR);
    c.save(); c.globalAlpha = 0.07; c.fillStyle = '#f2c46a';
    for (let y = 120; y < FLOOR - 120; y += 70) for (let x = (y / 70 % 2) * 45; x < VW; x += 90) {
      c.beginPath(); c.ellipse(x, y, 10, 22, 0, 0, 6.283); c.fill();
      c.beginPath(); c.ellipse(x, y, 22, 6, 0, 0, 6.283); c.fill();
    }
    c.restore();
    gr = c.createLinearGradient(0, 0, 0, 120);
    gr.addColorStop(0, '#0d0408'); gr.addColorStop(1, '#2a0d18');
    c.fillStyle = gr; c.fillRect(0, 0, VW, 110);
    goldBand(c, 0, 104, VW, 14);
    for (let x = 0; x < VW; x += 48) { c.fillStyle = 'rgba(240,190,90,0.35)'; c.fillRect(x + 8, 118, 30, 8); }
    [110, 370, 1430, 1690].forEach((x, i) => window_(c, x, 170, 150, 360, i, rnd));
    [0, 270, 530, 1370, 1630, 1890].forEach(x => pilaster(c, x, 118, FLOOR - 118));
    goldBand(c, 0, FLOOR - 70, VW, 6);
    gr = c.createLinearGradient(0, FLOOR - 64, 0, FLOOR);
    gr.addColorStop(0, '#3a1220'); gr.addColorStop(1, '#22070f');
    c.fillStyle = gr; c.fillRect(0, FLOOR - 64, VW, 64);
    for (let x = 30; x < VW; x += 160) { c.strokeStyle = 'rgba(240,190,90,0.35)'; c.lineWidth = 2; c.strokeRect(x, FLOOR - 56, 120, 46); }
    stage(c);
    floor(c, rnd);
    return cv;
  };
  function goldBand(c, x, y, w, h) {
    const gr = c.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#fff1b8'); gr.addColorStop(0.4, '#d9a441'); gr.addColorStop(1, '#6b4412');
    c.fillStyle = gr; c.fillRect(x, y, w, h);
  }
  S.goldBand = goldBand;
  function pilaster(c, x, y, h) {
    const gr = c.createLinearGradient(x - 22, 0, x + 22, 0);
    gr.addColorStop(0, '#2a0a16'); gr.addColorStop(0.3, '#5a1a30'); gr.addColorStop(0.7, '#4a1426'); gr.addColorStop(1, '#1f0710');
    c.fillStyle = gr; c.fillRect(x - 22, y, 44, h);
    c.strokeStyle = 'rgba(240,190,90,0.55)'; c.lineWidth = 2; c.strokeRect(x - 14, y + 30, 28, h - 60);
    goldBand(c, x - 30, y, 60, 18); goldBand(c, x - 30, y + h - 14, 60, 14);
  }
  function window_(c, x, y, w, h, i, rnd) {
    const curtain = (cx, dir) => {
      const gr = c.createLinearGradient(cx - 40, 0, cx + 40, 0);
      for (let k = 0; k <= 6; k++) gr.addColorStop(k / 6, k % 2 ? '#7a1028' : '#4a0816');
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(cx - 34, y - 40); c.lineTo(cx + 34, y - 40);
      c.quadraticCurveTo(cx + 26 * dir + 10, y + h * 0.55, cx + 30 * dir, y + h + 30); c.lineTo(cx - 30 * dir, y + h + 40);
      c.quadraticCurveTo(cx - 34 * dir, y + h * 0.5, cx - 34, y - 40); c.fill();
      goldBand(c, cx - 34, y + h * 0.48, 68, 8);
    };
    c.save();
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath();
    const gl = c.createLinearGradient(0, y, 0, y + h);
    gl.addColorStop(0, '#0b1a3a'); gl.addColorStop(0.6, '#1d3466'); gl.addColorStop(1, '#3a4f86');
    c.fillStyle = gl; c.fill(); c.clip();
    for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + rnd() * 0.6) + ')'; c.beginPath(); c.arc(x + rnd() * w, y + rnd() * h * 0.7, 0.6 + rnd() * 1.3, 0, 6.283); c.fill(); }
    if (i === 1) {
      const mg = c.createRadialGradient(x + 95, y + 80, 4, x + 95, y + 80, 70);
      mg.addColorStop(0, 'rgba(255,248,220,0.9)'); mg.addColorStop(0.25, 'rgba(255,240,200,0.35)'); mg.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = mg; c.fillRect(x, y, w, 200);
      c.fillStyle = '#fff6da'; c.beginPath(); c.arc(x + 95, y + 80, 18, 0, 6.283); c.fill();
    }
    c.fillStyle = '#0a1020';
    for (let k = 0; k < 7; k++) { const bw = 14 + rnd() * 26, bh = 20 + rnd() * 60; c.fillRect(x + k * 24 - 6, y + h - bh, bw, bh); }
    c.fillStyle = 'rgba(255,210,120,0.8)';
    for (let k = 0; k < 14; k++) c.fillRect(x + rnd() * w, y + h - rnd() * 50, 2, 3);
    c.restore();
    c.strokeStyle = '#d9a441'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.stroke();
    c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h);
    for (let k = 1; k < 4; k++) { c.moveTo(x, y + w / 2 + k * (h - w / 2) / 4); c.lineTo(x + w, y + w / 2 + k * (h - w / 2) / 4); }
    c.stroke();
    goldBand(c, x - 10, y + h, w + 20, 10);
    curtain(x - 12, 1); curtain(x + w + 12, -1);
  }
  function stage(c) {
    const x0 = 590, x1 = 1330, top = 160, base = 520;
    let gr = c.createLinearGradient(x0, 0, x1, 0);
    for (let k = 0; k <= 22; k++) gr.addColorStop(k / 22, k % 2 ? '#5a0c1e' : '#2e0610');
    c.fillStyle = gr; c.fillRect(x0, top, x1 - x0, base - top);
    const vg = c.createLinearGradient(0, top, 0, base); vg.addColorStop(0, 'rgba(0,0,0,0.55)'); vg.addColorStop(0.4, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)');
    c.fillStyle = vg; c.fillRect(x0, top, x1 - x0, base - top);
    c.fillStyle = '#7a1028';
    c.beginPath(); c.moveTo(x0 - 20, top - 10);
    for (let k = 0; k <= 8; k++) { const x = x0 - 20 + k * (x1 - x0 + 40) / 8; c.quadraticCurveTo(x - (x1 - x0 + 40) / 16, top + 70, x, top + 20); }
    c.lineTo(x1 + 20, top - 10); c.fill();
    goldBand(c, x0 - 24, top - 20, x1 - x0 + 48, 14);
    for (let k = 0; k <= 8; k++) { const x = x0 - 20 + k * (x1 - x0 + 40) / 8; c.fillStyle = '#f2c46a'; c.beginPath(); c.arc(x, top + 24, 6, 0, 6.283); c.fill(); }
    goldBand(c, x0 - 30, top - 20, 18, base - top + 40); goldBand(c, x1 + 12, top - 20, 18, base - top + 40);
    gr = c.createLinearGradient(0, base - 6, 0, base + 22);
    gr.addColorStop(0, '#6a3a1c'); gr.addColorStop(1, '#2a1208');
    c.fillStyle = gr; c.beginPath(); c.moveTo(x0 - 30, base + 22); c.lineTo(x0, base - 6); c.lineTo(x1, base - 6); c.lineTo(x1 + 30, base + 22); c.fill();
    gr = c.createLinearGradient(0, base + 22, 0, FLOOR);
    gr.addColorStop(0, '#3a0f1e'); gr.addColorStop(1, '#1a050c');
    c.fillStyle = gr; c.fillRect(x0 - 30, base + 22, x1 - x0 + 60, FLOOR - base - 22);
    goldBand(c, x0 - 30, base + 20, x1 - x0 + 60, 6);
    c.strokeStyle = 'rgba(240,190,90,0.4)'; c.lineWidth = 2;
    for (let x = x0; x < x1; x += 92) c.strokeRect(x, base + 36, 72, FLOOR - base - 50);
  }
  function floor(c, rnd) {
    const gr = c.createLinearGradient(0, FLOOR, 0, VH);
    gr.addColorStop(0, '#5a2e16'); gr.addColorStop(0.3, '#7a4422'); gr.addColorStop(1, '#3a1a0a');
    c.fillStyle = gr; c.fillRect(0, FLOOR, VW, VH - FLOOR);
    c.save(); c.beginPath(); c.rect(0, FLOOR, VW, VH - FLOOR); c.clip();
    const vx = VW / 2, vy = FLOOR - 520;
    for (let k = -40; k <= 40; k++) {
      const bx = VW / 2 + k * 70;
      c.strokeStyle = k % 2 ? 'rgba(20,8,2,0.35)' : 'rgba(20,8,2,0.22)'; c.lineWidth = 1.5;
      const t0 = (FLOOR - vy) / (VH - vy);
      c.beginPath(); c.moveTo(vx + (bx - vx) * t0, FLOOR); c.lineTo(bx, VH); c.stroke();
    }
    for (let i = 1; i < 40; i++) {
      const fz = i / 40, y = FLOOR + fz * fz * 300 + fz * 190;
      if (y > VH) break;
      c.strokeStyle = 'rgba(20,8,2,0.18)'; c.lineWidth = 1;
      c.beginPath();
      for (let x = (i % 2) * 35; x < VW; x += 140) { c.moveTo(x, y); c.lineTo(x + 70, y); }
      c.stroke();
    }
    for (let k = 0; k < 900; k++) {
      const y = FLOOR + Math.pow(rnd(), 0.8) * (VH - FLOOR), x = rnd() * VW;
      c.fillStyle = rnd() < 0.5 ? 'rgba(255,200,140,0.05)' : 'rgba(30,10,0,0.07)';
      c.fillRect(x, y, 20 + rnd() * 60, 1.2);
    }
    c.globalCompositeOperation = 'lighter';
    [480, 960, 1440].forEach((x, i) => {
      const y = FLOOR + 120 + (i === 1 ? 40 : 0);
      const rg = c.createRadialGradient(x, y, 5, x, y, 260);
      rg.addColorStop(0, 'rgba(255,200,120,0.35)'); rg.addColorStop(1, 'rgba(255,170,80,0)');
      c.fillStyle = rg; c.save(); c.translate(x, y); c.scale(1.6, 0.5); c.translate(-x, -y); c.beginPath(); c.arc(x, y, 260, 0, 6.283); c.fill(); c.restore();
    });
    [185, 445, 1505, 1765].forEach(x => {
      const lg = c.createLinearGradient(0, FLOOR, 0, FLOOR + 260);
      lg.addColorStop(0, 'rgba(120,150,230,0.18)'); lg.addColorStop(1, 'rgba(120,150,230,0)');
      c.fillStyle = lg; c.beginPath(); c.moveTo(x - 60, FLOOR); c.lineTo(x + 60, FLOOR); c.lineTo(x + 120 + (x - 960) * 0.25, FLOOR + 260); c.lineTo(x - 120 + (x - 960) * 0.25, FLOOR + 260); c.fill();
    });
    c.globalCompositeOperation = 'source-over';
    c.restore();
    const sh = c.createLinearGradient(0, FLOOR, 0, FLOOR + 40); sh.addColorStop(0, 'rgba(0,0,0,0.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sh; c.fillRect(0, FLOOR, VW, 40);
  }

  const CHANDS = [{ x: 470, y: 150, s: 0.8 }, { x: 960, y: 175, s: 1.0 }, { x: 1450, y: 150, s: 0.8 }];
  S.drawChandeliers = function (c, t, bright) {
    for (const ch of CHANDS) {
      const { x, y, s } = ch;
      c.save(); c.translate(x, y); c.scale(s, s);
      c.strokeStyle = '#b8862e'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -200); c.lineTo(0, -40); c.stroke();
      for (const ring of [{ r: 120, y: 0, n: 10 }, { r: 75, y: -38, n: 7 }]) {
        c.strokeStyle = '#d9a441'; c.lineWidth = 4;
        c.beginPath(); c.ellipse(0, ring.y, ring.r, ring.r * 0.22, 0, 0, 6.283); c.stroke();
        for (let k = 0; k < ring.n; k++) {
          const a = k / ring.n * 6.283 + t * 0.05, cx = Math.cos(a) * ring.r, cy = ring.y + Math.sin(a) * ring.r * 0.22;
          for (let d = 0; d < 3; d++) {
            const tw = Math.sin(t * 3 + k * 1.7 + d + ring.r) * 0.5 + 0.5;
            c.fillStyle = 'rgba(255,' + (230 + tw * 25 | 0) + ',230,' + (0.45 + tw * 0.5) + ')';
            c.beginPath(); c.moveTo(cx, cy + 10 + d * 16); c.lineTo(cx + 4, cy + 18 + d * 16); c.lineTo(cx, cy + 26 + d * 16); c.lineTo(cx - 4, cy + 18 + d * 16); c.fill();
          }
          c.fillStyle = '#fff4e0'; c.fillRect(cx - 3, cy - 18, 6, 16);
          const fl = 1 + Math.sin(t * 13 + k * 3.1) * 0.12;
          c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(cx, cy - 24, 3.5 * fl, 7 * fl, 0, 0, 6.283); c.fill();
        }
      }
      c.fillStyle = '#d9a441'; c.beginPath(); c.arc(0, 10, 14, 0, 6.283); c.fill();
      c.restore();
      c.save(); c.globalCompositeOperation = 'lighter';
      const rg = c.createRadialGradient(x, y - 10 * s, 10, x, y - 10 * s, 230 * s);
      rg.addColorStop(0, 'rgba(255,220,150,' + (0.55 * bright) + ')'); rg.addColorStop(0.35, 'rgba(255,180,90,' + (0.2 * bright) + ')'); rg.addColorStop(1, 'rgba(255,150,60,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(x, y - 10 * s, 230 * s, 0, 6.283); c.fill();
      c.restore();
    }
  };
  S.drawRays = function (c, t, mood) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const ch of CHANDS) {
      const gr = c.createLinearGradient(0, ch.y, 0, 1000);
      gr.addColorStop(0, 'rgba(255,210,140,0.16)'); gr.addColorStop(1, 'rgba(255,190,110,0)');
      c.fillStyle = gr;
      const sw = Math.sin(t * 0.4 + ch.x) * 20;
      c.beginPath(); c.moveTo(ch.x - 60, ch.y); c.lineTo(ch.x + 60, ch.y); c.lineTo(ch.x + 320 + sw, 1000); c.lineTo(ch.x - 320 + sw, 1000); c.fill();
    }
    if (mood > 0.05) {
      const cols = ['255,80,160', '80,180,255', '255,200,80', '160,100,255'];
      for (let k = 0; k < 4; k++) {
        const sx = 300 + k * 440, ang = Math.sin(t * (0.6 + k * 0.13) + k * 2) * 0.55;
        const tx = sx + Math.sin(ang) * 900, ty = 1000;
        const gr = c.createLinearGradient(sx, 0, tx, ty);
        gr.addColorStop(0, 'rgba(' + cols[k] + ',' + 0.32 * mood + ')'); gr.addColorStop(1, 'rgba(' + cols[k] + ',0)');
        c.fillStyle = gr;
        const nx = Math.cos(ang) * 120;
        c.beginPath(); c.moveTo(sx - 12, 40); c.lineTo(sx + 12, 40); c.lineTo(tx + nx, ty); c.lineTo(tx - nx, ty); c.fill();
        const pg = c.createRadialGradient(tx, 900, 10, tx, 900, 200);
        pg.addColorStop(0, 'rgba(' + cols[k] + ',' + 0.25 * mood + ')'); pg.addColorStop(1, 'rgba(' + cols[k] + ',0)');
        c.fillStyle = pg; c.save(); c.translate(tx, 900); c.scale(1.5, 0.4); c.beginPath(); c.arc(0, 0, 200, 0, 6.283); c.fill(); c.restore();
      }
    }
    c.restore();
  };
  S.drawStageLights = function (c, t) {
    for (let k = 0; k < 24; k++) {
      const x = 600 + k * 31, y = 205 + Math.sin(k / 23 * Math.PI) * 26;
      c.fillStyle = ['#ffd27a', '#ff8ab3', '#8ad7ff'][k % 3]; c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2 + k); c.beginPath(); c.arc(x, y, 4, 0, 6.283); c.fill();
    }
    c.globalAlpha = 1;
  };

  // ---------------------------------------------------------------------------
  // Tanzpaare (Silhouetten), weichen den Hauptfiguren aus
  // ---------------------------------------------------------------------------
  S.makeDancers = function (n, seed) {
    const r = Z.rng(seed || 5), out = [];
    const dresses = ['#b8344f', '#3b5bb8', '#2f8a66', '#8c5ac9', '#d6a64a', '#d97a9e', '#4a4a7a'];
    for (let i = 0; i < n; i++) out.push({ cx: (r() - 0.5) * 1.2, cz: 0.12 + r() * 0.5, rx: 0.12 + r() * 0.2, rz: 0.06 + r() * 0.12, a: r() * 6.283, sp: (0.18 + r() * 0.15) * (r() < 0.5 ? 1 : -1), dress: dresses[i % dresses.length], ph: r() * 6, push: 0 });
    return out;
  };
  S.updateDancers = function (list, dt, speed) { for (const d of list) d.a += d.sp * dt * speed; };
  S.dancerPos = function (d) {
    const fx = Z.clamp(d.cx + Math.cos(d.a) * d.rx + (d.push || 0), -0.98, 0.98), fz = Z.clamp(d.cz + Math.sin(d.a) * d.rz, 0.02, 0.75);
    return S.floor(fx, fz);
  };
  S.clearDancers = function (list, clear, dt) {
    for (const d of list) {
      let target = 0;
      if (clear) {
        const fx0 = d.cx + Math.cos(d.a) * d.rx, fz = d.cz + Math.sin(d.a) * d.rz;
        const p = S.floor(fx0, fz);
        if (p.y > clear.y - 40) {
          const dx = p.x - clear.x;
          if (Math.abs(dx) < clear.w) target = (dx >= 0 ? 1 : -1) * (clear.w - Math.abs(dx)) / (360 + fz * 820) * 1.5;
        }
      }
      d.push = Z.damp(d.push || 0, target, 5, dt);
    }
  };
  S.drawDancer = function (c, d, t, beatK, reflect) {
    const p = S.dancerPos(d), u = 260 * p.s;
    const bob = Math.sin(t * 3 + d.ph) * 0.012 - beatK * 0.012;
    const turn = Math.sin(d.a * 2 + d.ph);
    const sil = '#1a0a12', rim = 'rgba(255,200,130,0.55)';
    c.save(); c.translate(p.x, p.y); c.scale(u, reflect ? -u : u); c.translate(0, bob);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const sx = -0.1 * turn, hx = 0.1 * turn;
    c.fillStyle = sil;
    c.beginPath();
    c.moveTo(sx - 0.07, 0); c.lineTo(sx - 0.06, -0.44); c.lineTo(sx - 0.095, -0.5); c.lineTo(sx - 0.1, -0.77);
    c.quadraticCurveTo(sx, -0.82, sx + 0.1, -0.77); c.lineTo(sx + 0.095, -0.5); c.lineTo(sx + 0.06, -0.44); c.lineTo(sx + 0.07, 0);
    c.lineTo(sx + 0.01, 0); c.lineTo(sx, -0.38); c.lineTo(sx - 0.01, 0); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(sx, -0.92, 0.1, 0.11, 0, 0, 6.283); c.fill();
    const gr = c.createLinearGradient(0, -0.6, 0, 0);
    gr.addColorStop(0, Z.shade(d.dress, -0.45)); gr.addColorStop(1, Z.shade(d.dress, -0.72));
    c.fillStyle = gr;
    const sw = Math.sin(t * 2.2 + d.ph) * 0.025;
    c.beginPath(); c.moveTo(hx - 0.05, -0.56); c.lineTo(hx + 0.05, -0.56); c.quadraticCurveTo(hx + 0.12, -0.3, hx + 0.21 + sw, 0); c.lineTo(hx - 0.21 + sw, 0); c.quadraticCurveTo(hx - 0.12, -0.3, hx - 0.05, -0.56); c.fill();
    c.fillStyle = sil;
    c.beginPath(); c.moveTo(hx - 0.06, -0.56); c.lineTo(hx - 0.075, -0.74); c.quadraticCurveTo(hx, -0.79, hx + 0.075, -0.74); c.lineTo(hx + 0.06, -0.56); c.fill();
    c.beginPath(); c.ellipse(hx, -0.88, 0.09, 0.1, 0, 0, 6.283); c.fill();
    c.beginPath(); c.arc(hx - 0.05 * Math.sign(turn || 1), -0.97, 0.05, 0, 6.283); c.fill();
    c.strokeStyle = sil; c.lineWidth = 0.04;
    c.beginPath(); c.moveTo(sx + 0.08, -0.74); c.lineTo((sx + hx) / 2 + 0.01, -0.86); c.lineTo(hx - 0.06, -0.72); c.stroke();
    if (!reflect) {
      c.strokeStyle = rim; c.lineWidth = 0.012;
      c.beginPath(); c.ellipse(sx, -0.92, 0.1, 0.11, 0, 3.6, 5.2); c.stroke();
      c.beginPath(); c.ellipse(hx, -0.88, 0.09, 0.1, 0, 3.6, 5.2); c.stroke();
      c.beginPath(); c.moveTo(sx - 0.1, -0.76); c.lineTo(sx - 0.095, -0.5); c.stroke();
      c.strokeStyle = Z.rgba(d.dress, 0.6); c.beginPath(); c.moveTo(hx - 0.05, -0.55); c.quadraticCurveTo(hx - 0.12, -0.3, hx - 0.21 + sw, 0); c.stroke();
    }
    c.restore();
  };

  // Band (Schlagzeug + zweite Silhouette mit Gitarre)
  S.drawBand = function (c, t, beatK, playing) {
    for (const m of [{ x: 700, kind: 'drums' }, { x: 1210, kind: 'guitar' }]) {
      c.save(); c.translate(m.x, 532); c.scale(150, 150);
      c.translate(0, playing ? -beatK * 0.03 : 0);
      if (m.kind === 'drums') {
        c.fillStyle = '#c8c8d0'; c.beginPath(); c.ellipse(-0.28, -0.5, 0.15, 0.03, -0.2, 0, 6.283); c.fill();
        c.fillStyle = '#7a1a2e'; c.beginPath(); c.ellipse(0, -0.22, 0.24, 0.22, 0, 0, 6.283); c.fill();
        c.fillStyle = '#e8e2d6'; c.beginPath(); c.ellipse(0, -0.22, 0.17, 0.16, 0, 0, 6.283); c.fill();
        c.fillStyle = '#7a1a2e'; c.fillRect(0.18, -0.5, 0.18, 0.12); c.fillRect(-0.36, -0.42, 0.16, 0.1);
        c.fillStyle = '#d9c26a'; c.beginPath(); c.ellipse(0.38, -0.65, 0.16, 0.03, 0.15, 0, 6.283); c.fill();
        c.fillStyle = '#20121a'; c.beginPath(); c.arc(0, -0.86, 0.11, 0, 6.283); c.fill(); c.fillRect(-0.09, -0.75, 0.18, 0.3);
        c.strokeStyle = '#20121a'; c.lineWidth = 0.035; c.lineCap = 'round';
        const hit = playing ? Math.sin(t * 12) * 0.15 : 0;
        c.beginPath(); c.moveTo(-0.08, -0.68); c.lineTo(-0.25, -0.55 + hit); c.moveTo(0.08, -0.68); c.lineTo(0.28, -0.58 - hit); c.stroke();
      } else {
        c.fillStyle = '#22121a';
        c.fillRect(-0.05, -0.45, 0.04, 0.45); c.fillRect(0.01, -0.45, 0.04, 0.45);
        c.beginPath(); c.moveTo(-0.08, -0.78); c.lineTo(0.08, -0.78); c.lineTo(0.07, -0.44); c.lineTo(-0.07, -0.44); c.fill();
        c.beginPath(); c.arc(0, -0.9, 0.11, 0, 6.283); c.fill();
        c.save(); c.translate(0, -0.55); c.rotate(-0.5); c.fillStyle = '#3a1a10'; c.beginPath(); c.ellipse(0, 0.05, 0.1, 0.14, 0, 0, 6.283); c.fill(); c.fillRect(-0.015, -0.45, 0.03, 0.4); c.restore();
      }
      c.restore();
    }
    c.fillStyle = '#141018'; c.fillRect(820, 470, 60, 50); c.fillRect(1040, 465, 70, 55);
    c.strokeStyle = 'rgba(255,255,255,0.15)'; c.strokeRect(826, 476, 48, 38); c.strokeRect(1046, 471, 58, 43);
  };
  S.drawMicStand = function (c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(300 * s, 300 * s);
    c.strokeStyle = '#2a2a32'; c.lineWidth = 0.014; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -0.82); c.lineTo(-0.06, -0.88); c.stroke();
    c.beginPath(); c.moveTo(-0.09, 0); c.lineTo(0, -0.05); c.lineTo(0.09, 0); c.stroke();
    c.fillStyle = '#4a4a54'; c.beginPath(); c.ellipse(-0.075, -0.9, 0.025, 0.04, 0.6, 0, 6.283); c.fill();
    c.restore();
  };
  S.drawSpot = function (c, x, y, strength) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createLinearGradient(0, 110, 0, y);
    gr.addColorStop(0, 'rgba(255,240,210,0)'); gr.addColorStop(1, 'rgba(255,235,200,' + 0.22 * strength + ')');
    c.fillStyle = gr; c.beginPath(); c.moveTo(x - 20, 110); c.lineTo(x + 20, 110); c.lineTo(x + 130, y); c.lineTo(x - 130, y); c.fill();
    const pg = c.createRadialGradient(x, y, 5, x, y, 150);
    pg.addColorStop(0, 'rgba(255,240,210,' + 0.35 * strength + ')'); pg.addColorStop(1, 'rgba(255,240,210,0)');
    c.fillStyle = pg; c.save(); c.translate(x, y); c.scale(1, 0.3); c.beginPath(); c.arc(0, 0, 150, 0, 6.283); c.fill(); c.restore();
    c.restore();
  };
  S.drawForeground = function (c, t) {
    const F = Z.fx;
    for (const [x, y, s] of [[60, 1080, 1.4], [230, 1100, 1.2], [1700, 1090, 1.35], [1860, 1070, 1.5]]) {
      const head = F.blurSprite('fgHead' + s, 140 * s, 140 * s, 6, cc => { cc.fillStyle = 'rgba(8,2,6,0.85)'; cc.beginPath(); cc.arc(0, 0, 70 * s, 0, 6.283); cc.fill(); });
      const body = F.blurSprite('fgBody' + s, 240 * s, 480 * s, 6, cc => { cc.fillStyle = 'rgba(8,2,6,0.85)'; cc.beginPath(); cc.ellipse(0, 0, 120 * s, 240 * s, 0, 0, 6.283); cc.fill(); });
      F.drawSprite(c, head, x + Math.sin(t * 0.7 + x) * 6, y - 330 * s);
      F.drawSprite(c, body, x, y - 80 * s);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
