/* WIR ZWEI – Rhythmus-Kern: Bewertung + Notenbahnen */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).rhythm = 7;
  const R = Z.rhythm = {};
  R.LANES = ['left', 'down', 'up', 'right'];
  R.WIN = [{ p: 0.1, g: 0.2 }, { p: 0.075, g: 0.155 }, { p: 0.055, g: 0.12 }];

  R.judge = function (notesByRole, diff, onJudge) {
    const W = R.WIN[diff];
    const J = { notes: notesByRole, stats: [{ p: 0, g: 0, m: 0, combo: 0, max: 0 }, { p: 0, g: 0, m: 0, combo: 0, max: 0 }] };
    const ptr = [0, 0];
    J.input = function (role, act, t) {
      const list = notesByRole[role]; if (!list) return null;
      let best = null, bd = 9;
      for (let i = ptr[role]; i < list.length; i++) {
        const n = list[i];
        if (n.t - t > W.g) break;
        if (n.res || n.act !== act) continue;
        const d = Math.abs(n.t - t);
        if (d <= W.g && d < bd) { best = n; bd = d; }
      }
      if (!best) return null;
      best.res = bd <= W.p ? 'perfect' : 'good';
      best.dt = t - best.t;
      const s = J.stats[role];
      s[best.res[0]]++; s.combo++; s.max = Math.max(s.max, s.combo);
      onJudge(role, best, best.res, best.dt);
      return best;
    };
    J.update = function (t) {
      for (let role = 0; role < 2; role++) {
        const list = notesByRole[role]; if (!list) continue;
        while (ptr[role] < list.length && (list[ptr[role]].res || list[ptr[role]].t < t - W.g)) {
          const n = list[ptr[role]];
          if (!n.res) { n.res = 'miss'; const s = J.stats[role]; s.m++; s.combo = 0; onJudge(role, n, 'miss', 0); }
          ptr[role]++;
        }
      }
    };
    J.acc = role => { const s = J.stats[role], n = s.p + s.g + s.m; return n ? (s.p + s.g * 0.6) / n : 1; };
    return J;
  };

  R.arrow = function (c, x, y, s, act, fill, stroke, glow) {
    c.save(); c.translate(x, y);
    if (act === 'act') {
      c.beginPath(); c.arc(0, 0, s * 0.62, 0, 6.283);
      if (glow) { c.shadowColor = glow; c.shadowBlur = s * 0.6; }
      c.fillStyle = fill; c.fill(); c.shadowBlur = 0;
      c.lineWidth = s * 0.1; c.strokeStyle = stroke; c.stroke();
      c.fillStyle = stroke;
      for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * s * 0.16, s * 0.04, s * 0.12, s * 0.24, sx * 0.15, 0, 6.283); c.fill(); }
      c.restore(); return;
    }
    if (act === 'spin') {
      c.beginPath(); c.arc(0, 0, s * 0.62, 0, 6.283); c.fillStyle = fill; c.fill(); c.lineWidth = s * 0.1; c.strokeStyle = stroke; c.stroke();
      c.lineWidth = s * 0.12; c.beginPath(); c.arc(0, 0, s * 0.32, 0.4, 5.4); c.stroke();
      c.fillStyle = stroke; c.beginPath(); c.moveTo(s * 0.28, -s * 0.38); c.lineTo(s * 0.5, -s * 0.12); c.lineTo(s * 0.18, -s * 0.06); c.fill();
      c.restore(); return;
    }
    c.rotate({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[act] || 0);
    c.beginPath();
    c.moveTo(0, -s * 0.62); c.lineTo(s * 0.58, -s * 0.02); c.lineTo(s * 0.24, -s * 0.02); c.lineTo(s * 0.24, s * 0.56);
    c.lineTo(-s * 0.24, s * 0.56); c.lineTo(-s * 0.24, -s * 0.02); c.lineTo(-s * 0.58, -s * 0.02); c.closePath();
    if (glow) { c.shadowColor = glow; c.shadowBlur = s * 0.6; }
    c.fillStyle = fill; c.fill(); c.shadowBlur = 0;
    c.lineJoin = 'round'; c.lineWidth = s * 0.1; c.strokeStyle = stroke; c.stroke();
    c.restore();
  };

  // Notenpfeile mit Glühen einmal vorrendern und danach nur noch kopieren
  R.arrowFast = function (c, x, y, s, act, fill, stroke, glow) {
    const key = 'arr:' + act + s + fill + stroke + glow;
    const spr = Z.fx.blurSprite(key, 0, 0, 0, null, () => {
      const half = Math.ceil(s * 1.4), cv = Z.mkCanvas(half * 2, half * 2);
      R.arrow(cv.getContext('2d'), half, half, s, act, fill, stroke, glow);
      return { cv, ox: half, oy: half };
    });
    Z.fx.drawSprite(c, spr, x, y);
  };

  R.drawHighway = function (c, o) {
    const { x, w, top, hit, notes, now, speed, color, flash, keys, title, combo, alpha } = o;
    const lw = w / 4, bottom = hit + 80;
    c.save();
    c.globalAlpha = alpha === undefined ? 1 : alpha;
    const pg = c.createLinearGradient(0, top, 0, bottom);
    pg.addColorStop(0, 'rgba(20,6,16,0)'); pg.addColorStop(0.18, 'rgba(20,6,16,0.55)'); pg.addColorStop(1, 'rgba(20,6,16,0.75)');
    c.fillStyle = pg; Z.fx.roundRect(c, x, top, w, bottom - top, 24); c.fill();
    c.strokeStyle = Z.rgba(color, 0.35); c.lineWidth = 2; c.stroke();
    for (let i = 1; i < 4; i++) { c.strokeStyle = 'rgba(255,255,255,0.06)'; c.beginPath(); c.moveTo(x + i * lw, top + 40); c.lineTo(x + i * lw, bottom - 10); c.stroke(); }
    const lg = c.createLinearGradient(x, 0, x + w, 0);
    lg.addColorStop(0, Z.rgba(color, 0)); lg.addColorStop(0.5, Z.rgba(color, 0.9)); lg.addColorStop(1, Z.rgba(color, 0));
    c.fillStyle = lg; c.fillRect(x, hit - 2, w, 4);
    // Lichtstrahl bei Treffern
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const f = flash[i] || 0; if (f < 0.4) continue;
      const k = (f - 0.4) / 0.6, bx = x + lw * (i + 0.5);
      const bg = c.createLinearGradient(0, hit, 0, top + 40);
      bg.addColorStop(0, Z.rgba(color, 0.55 * k)); bg.addColorStop(1, Z.rgba(color, 0));
      c.fillStyle = bg; c.fillRect(bx - lw * 0.42 * (0.6 + 0.4 * k), top + 40, lw * 0.84 * (0.6 + 0.4 * k), hit - top - 40);
      c.globalAlpha = k; c.strokeStyle = '#fff'; c.lineWidth = 4 * k;
      c.beginPath(); c.arc(bx, hit, 40 + (1 - k) * 50, 0, 6.283); c.stroke(); c.globalAlpha = 1;
    }
    c.restore();
    for (let i = 0; i < 4; i++) {
      const cx = x + lw * (i + 0.5), f = flash[i] || 0;
      R.arrow(c, cx, hit, 58 + f * 14, R.LANES[i], f > 0 ? Z.rgba(color, 0.5 + f * 0.5) : 'rgba(255,255,255,0.06)', f > 0 ? '#fff' : 'rgba(255,255,255,0.45)', f > 0 ? color : null);
      if (keys) { c.font = '700 20px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,255,255,0.55)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(keys[R.LANES[i]], cx, hit + 56); }
    }
    c.save(); c.beginPath(); c.rect(x, top + 10, w, hit + 40 - top); c.clip();
    for (const n of notes) {
      const dy = (n.t - now) * speed;
      if (dy > hit - top + 60) break;
      if (dy < -60) continue;
      if (n.res && n.res !== 'miss') continue;
      const y = hit - dy, cx = x + lw * (n.lane + 0.5);
      const miss = n.res === 'miss';
      const fade = Z.clamp((hit - top - dy) / 120, 0, 1);
      const col = n.sing ? '#ffd36b' : color;
      c.globalAlpha = (alpha === undefined ? 1 : alpha) * fade * (miss ? 0.3 : 1);
      const tg = c.createLinearGradient(0, y - 70, 0, y);
      tg.addColorStop(0, Z.rgba(col, 0)); tg.addColorStop(1, Z.rgba(col, 0.35));
      c.fillStyle = tg; c.fillRect(cx - 14, y - 70, 28, 70);
      R.arrowFast(c, cx, y, 56, R.LANES[n.lane], miss ? '#555' : col, miss ? '#333' : '#fff', miss ? null : col);
    }
    c.restore();
    c.globalAlpha = alpha === undefined ? 1 : alpha;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 30px "Segoe UI", sans-serif'; c.fillStyle = color;
    c.fillText(title, x + w / 2, top + 32);
    if (combo > 2) { c.font = '900 44px "Segoe UI", sans-serif'; c.fillStyle = '#fff'; c.fillText(combo + '×', x + w / 2, top + 82); c.font = '700 16px "Segoe UI", sans-serif'; c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillText('KOMBO', x + w / 2, top + 112); }
    c.restore();
  };

  R.drawTape = function (c, o) {
    const { y, now, speed, rows, hitX, beat, beatsPerBar } = o;
    const x0 = 160, x1 = 1760, rowH = 92;
    const h = rows.length * rowH + 30;
    c.save();
    const bg = c.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, 'rgba(18,5,14,0.78)'); bg.addColorStop(1, 'rgba(18,5,14,0.88)');
    c.fillStyle = bg; Z.fx.roundRect(c, x0, y, x1 - x0, h, 26); c.fill();
    c.strokeStyle = 'rgba(232,184,106,0.45)'; c.lineWidth = 2; c.stroke();
    c.save(); c.beginPath(); c.rect(x0 + 2, y, x1 - x0 - 4, h); c.clip();
    const bt = now / beat;
    for (let b = Math.floor(bt - 4); b < bt + 30; b++) {
      const bx = hitX + (b * beat - now) * speed;
      if (bx < x0 || bx > x1) continue;
      const isBar = b % beatsPerBar === 0;
      c.strokeStyle = isBar ? 'rgba(232,184,106,0.45)' : 'rgba(255,255,255,0.08)'; c.lineWidth = isBar ? 3 : 1.5;
      c.beginPath(); c.moveTo(bx, y + 12); c.lineTo(bx, y + h - 12); c.stroke();
    }
    rows.forEach((row, ri) => {
      const ry = y + 15 + ri * rowH + rowH / 2;
      c.fillStyle = Z.rgba(row.color, 0.08); c.fillRect(x0, ry - rowH / 2 + 6, x1 - x0, rowH - 12);
      for (const n of row.notes) {
        const nx = hitX + (n.t - now) * speed;
        if (nx > x1 + 60) break;
        if (nx < x0 - 60) continue;
        if (n.res && n.res !== 'miss') continue;
        const miss = n.res === 'miss';
        const icon = n.kind === 'spin' ? 'spin' : n.kind === 'dip' ? 'act' : n.act;
        c.globalAlpha = miss ? 0.3 : 1;
        R.arrowFast(c, nx, ry, n.kind === 'step' ? 60 : 72, icon, miss ? '#555' : row.color, '#fff', miss ? null : row.color);
        c.globalAlpha = 1;
      }
    });
    c.restore();
    const pulse = 1 - ((now / beat) % 1 + 1) % 1;
    for (let ri = 0; ri < rows.length; ri++) {
      const ry = y + 15 + ri * rowH + rowH / 2, f = rows[ri].flash || 0;
      c.strokeStyle = f > 0 ? '#fff' : Z.rgba(rows[ri].color, 0.6 + pulse * 0.3); c.lineWidth = 4 + f * 4;
      c.beginPath(); c.arc(hitX, ry, 42 + f * 8 + pulse * 3, 0, 6.283); c.stroke();
      c.font = '800 22px "Segoe UI", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillStyle = rows[ri].color; c.fillText(rows[ri].label, hitX - 62, ry);
      if (rows[ri].dim) { c.fillStyle = 'rgba(10,2,8,0.55)'; c.fillRect(x0 + 2, ry - rowH / 2 + 6, x1 - x0 - 4, rowH - 12); }
    }
    c.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
