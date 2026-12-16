/* WIR ZWEI – Szenen für Kapitel 7: Luganer See (Promenade Tag/Abend, Seeblick fürs Tretboot) und Aquapark Mailand.
 * Alle großen Flächen werden einmal vorgerendert; pro Frame kommen nur bewegte Details dazu. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).scene_lake = 7;
  const L = Z.lake = {};
  const cache = {};

  // ---------------------------------------------------------------------------
  // Helfer
  // ---------------------------------------------------------------------------
  function lin(c, x0, y0, x1, y1, stops) { const gr = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; }
  // Bergkamm per Mittelpunkt-Verschiebung (natürliche Silhouette)
  function ridge(r, x0, x1, pts, rough) {
    let arr = pts.slice();
    for (let it = 0; it < 6; it++) {
      const n = [];
      for (let i = 0; i < arr.length - 1; i++) {
        const [ax, ay] = arr[i], [bx, by] = arr[i + 1];
        n.push(arr[i], [(ax + bx) / 2, (ay + by) / 2 + (r() - 0.5) * rough * (bx - ax)]);
      }
      n.push(arr[arr.length - 1]); arr = n;
    }
    return arr;
  }
  function fillRidge(c, arr, bottom, fill) {
    c.beginPath(); c.moveTo(arr[0][0], bottom);
    for (const [x, y] of arr) c.lineTo(x, y);
    c.lineTo(arr[arr.length - 1][0], bottom); c.closePath(); c.fillStyle = fill; c.fill();
  }
  // Waldtupfer auf Berghängen
  function forest(c, r, arr, bottom, col, dens) {
    for (let i = 0; i < arr.length; i += 1) {
      const [x, y] = arr[i];
      const n = Math.floor(dens * (0.5 + r()));
      for (let k = 0; k < n; k++) {
        const yy = y + 6 + r() * (bottom - y) * 0.9, xx = x + (r() - 0.5) * 14;
        c.fillStyle = Z.rgba(col, 0.25 + r() * 0.35);
        c.beginPath(); c.arc(xx, yy, 2 + r() * 4, 0, 6.283); c.fill();
      }
    }
  }
  // Häuserzeile am Ufer (italienische Fassaden)
  const FACADES = ['#e8c58e', '#e0a47a', '#f0d8b0', '#d98c6a', '#f3e2c8', '#c97b5a', '#e9b6a0', '#f1cf8a', '#bfa58a'];
  function town(c, r, x0, x1, base, hMin, hMax, sc, evening) {
    let x = x0;
    while (x < x1) {
      const w = (40 + r() * 70) * sc, h = (hMin + r() * (hMax - hMin)) * sc, col = FACADES[Math.floor(r() * FACADES.length)];
      const y = base - h;
      c.fillStyle = evening ? Z.mix(col, '#7a4a5a', 0.45) : col; c.fillRect(x, y, w, h);
      c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + w * 0.82, y, w * 0.18, h);           // Schattenkante
      c.fillStyle = evening ? '#6a3a36' : Z.shade('#b0583e', -0.1 + r() * 0.2);              // Dach
      c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + w / 2, y - h * 0.16 - 3 * sc); c.lineTo(x + w + 2, y); c.fill();
      const rows = Math.max(1, Math.floor(h / (16 * sc))), cols = Math.max(1, Math.floor(w / (13 * sc)));
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
        if (r() < 0.15) continue;
        const wx = x + (j + 0.3) * (w / cols), wy = y + 5 * sc + i * (h / rows);
        const lit = evening && r() < 0.55;
        c.fillStyle = lit ? 'rgba(255,214,140,0.95)' : 'rgba(60,40,40,0.55)';
        c.fillRect(wx, wy, 4 * sc, 6 * sc);
        if (!lit && sc > 0.8) { c.fillStyle = 'rgba(70,110,80,0.6)'; c.fillRect(wx - 1.5 * sc, wy, 1.5 * sc, 6 * sc); c.fillRect(wx + 4 * sc, wy, 1.5 * sc, 6 * sc); } // Fensterläden
      }
      if (r() < 0.08) { // Campanile
        const tw = 16 * sc, th = h * 1.9;
        c.fillStyle = evening ? '#7d5a5a' : '#e6d0a6'; c.fillRect(x + w * 0.3, base - th, tw, th);
        c.fillStyle = 'rgba(60,40,40,0.6)'; c.fillRect(x + w * 0.3 + tw * 0.3, base - th + 8 * sc, tw * 0.4, 10 * sc);
        c.fillStyle = evening ? '#5a3a3a' : '#a4583e'; c.beginPath(); c.moveTo(x + w * 0.3 - 2, base - th); c.lineTo(x + w * 0.3 + tw / 2, base - th - 18 * sc); c.lineTo(x + w * 0.3 + tw + 2, base - th); c.fill();
      }
      x += w + r() * 4 * sc;
    }
  }
  // Palme
  L.palm = function (c, x, y, s, sway, dark) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const trunk = dark ? '#3a2a24' : '#8a6a48';
    c.strokeStyle = trunk; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { // segmentierter Stamm
      const k0 = i / 12, k1 = (i + 1) / 12;
      const xa = Math.sin(k0 * 1.6) * 40 + sway * k0 * k0 * 30, xb = Math.sin(k1 * 1.6) * 40 + sway * k1 * k1 * 30;
      c.lineWidth = 26 - i * 1.3; c.strokeStyle = i % 2 ? trunk : Z.shade(trunk, -0.15);
      c.beginPath(); c.moveTo(xa, -k0 * 380); c.lineTo(xb, -k1 * 380); c.stroke();
    }
    const tx = Math.sin(1.6) * 40 + sway * 30, ty = -380;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + (i / 8) * Math.PI + Math.sin(i * 2.3) * 0.15 + sway * 0.12, len = 170 + (i % 3) * 30;
      const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.55 + 60;
      const mx = tx + Math.cos(a) * len * 0.5, my = ty + Math.sin(a) * len * 0.5 - 30;
      c.strokeStyle = dark ? '#1e2a20' : (i % 2 ? '#3f7a3a' : '#2f6a32'); c.lineWidth = 7;
      c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.lineWidth = 2.5;
      for (let k = 1; k < 10; k++) { // Fiedern
        const q = k / 10, px = (1 - q) * (1 - q) * tx + 2 * (1 - q) * q * mx + q * q * ex, py = (1 - q) * (1 - q) * ty + 2 * (1 - q) * q * my + q * q * ey;
        const fl = 46 * (1 - q * 0.6);
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a + 1.1) * fl * 0.4, py + fl * 0.8); c.moveTo(px, py); c.lineTo(px + Math.cos(a - 1.1) * fl * 0.4, py + fl * 0.7); c.stroke();
      }
    }
    c.fillStyle = dark ? '#2a201c' : '#6a4a30'; c.beginPath(); c.arc(tx, ty + 6, 14, 0, 6.283); c.fill();
    c.restore();
  };
  // Laterne
  function lamp(c, x, y, evening) {
    c.fillStyle = '#2a2a30'; c.fillRect(x - 4, y - 190, 8, 190); c.fillRect(x - 12, y - 8, 24, 8);
    c.beginPath(); c.moveTo(x - 16, y - 190); c.lineTo(x + 16, y - 190); c.lineTo(x + 10, y - 222); c.lineTo(x - 10, y - 222); c.fill();
    c.fillStyle = evening ? '#ffe2a0' : 'rgba(230,240,240,0.8)'; c.fillRect(x - 9, y - 216, 18, 22);
    if (evening) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(x, y - 205, 4, x, y - 205, 140); gl.addColorStop(0, 'rgba(255,210,140,0.55)'); gl.addColorStop(1, 'rgba(255,180,110,0)');
      c.fillStyle = gl; c.fillRect(x - 140, y - 345, 280, 280); c.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // Berg-Panorama des Luganer Sees (San Salvatore links, Monte Brè rechts)
  // p: 0 = Tag, 1 = Abendrot. Liefert Canvas der Breite w, Höhe h mit Horizont bei hy.
  // ---------------------------------------------------------------------------
  function sky(c, w, h, p) {
    const top = Z.mix('#5f9ee0', '#3a3f78', p), mid = Z.mix('#a8d2f4', '#e48a7a', p), low = Z.mix('#e8f3fb', '#ffcf8a', p);
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, top], [0.6, mid], [1, low]]); c.fillRect(0, 0, w, h);
    const r = Z.rng(33);
    for (let k = 0; k < 14; k++) { // Schleierwolken
      const y = 40 + r() * h * 0.55, x = r() * w, len = 200 + r() * 420;
      c.fillStyle = Z.rgba(Z.mix('#ffffff', '#ffb59a', p), 0.18 + r() * 0.25);
      c.beginPath(); c.ellipse(x, y, len / 2, 10 + r() * 14, 0, 0, 6.283); c.fill();
      c.beginPath(); c.ellipse(x + len * 0.2, y - 9, len / 3, 9 + r() * 8, 0, 0, 6.283); c.fill();
    }
  }
  function mountains(c, w, hy, p, scale) {
    const r = Z.rng(71), S = scale || 1;
    const haze = Z.mix('#c6dcef', '#e7a68f', p);
    // ferne Alpen
    let arr = ridge(r, 0, w, [[0, hy - 150 * S], [w * 0.3, hy - 220 * S], [w * 0.55, hy - 170 * S], [w * 0.8, hy - 240 * S], [w, hy - 160 * S]], 0.18);
    fillRidge(c, arr, hy, Z.mix('#9fb6cf', '#b98a9a', p));
    c.save(); c.beginPath(); c.rect(0, 0, w, hy - 196 * S); c.clip();
    fillRidge(c, arr, hy, Z.rgba(Z.mix('#ffffff', '#ffd0c0', p), 0.75)); c.restore();
    c.fillStyle = Z.rgba(haze, 0.45); c.fillRect(0, hy - 260 * S, w, 260 * S);
    // mittlere Kette
    arr = ridge(r, 0, w, [[0, hy - 90 * S], [w * 0.2, hy - 130 * S], [w * 0.45, hy - 100 * S], [w * 0.7, hy - 150 * S], [w, hy - 110 * S]], 0.25);
    fillRidge(c, arr, hy, Z.mix('#5f7f88', '#7a5868', p));
    c.fillStyle = Z.rgba(haze, 0.3); c.fillRect(0, hy - 160 * S, w, 160 * S);
    // San Salvatore (Kegel) links
    const sx = w * 0.18;
    arr = ridge(r, 0, w * 0.42, [[-20, hy - 40 * S], [sx - 160 * S, hy - 150 * S], [sx, hy - 300 * S], [sx + 150 * S, hy - 140 * S], [w * 0.42, hy - 30 * S]], 0.12);
    fillRidge(c, arr, hy, Z.mix('#3f6448', '#4a3a4a', p));
    forest(c, r, arr, hy, Z.mix('#2a4a30', '#2a2030', p), 2);
    c.fillStyle = Z.rgba(p > 0.5 ? '#ffb070' : '#fff6d8', 0.12 + p * 0.1);  // Lichtkante
    c.beginPath(); c.moveTo(sx, hy - 300 * S); c.lineTo(sx + 150 * S, hy - 140 * S); c.lineTo(sx + 90 * S, hy - 140 * S); c.closePath(); c.fill();
    // Monte Brè rechts (breiter Rücken)
    arr = ridge(r, w * 0.55, w, [[w * 0.55, hy - 30 * S], [w * 0.68, hy - 190 * S], [w * 0.8, hy - 230 * S], [w * 0.92, hy - 200 * S], [w + 20, hy - 120 * S]], 0.14);
    fillRidge(c, arr, hy, Z.mix('#456a4a', '#4a3a50', p));
    forest(c, r, arr, hy, Z.mix('#2a4a30', '#2a2030', p), 2);
    // Dörfer am Hang
    for (let k = 0; k < 40; k++) {
      const x = w * (0.6 + r() * 0.38), y = hy - r() * 120 * S;
      c.fillStyle = p > 0.6 && r() < 0.6 ? 'rgba(255,214,140,0.9)' : Z.rgba(FACADES[k % FACADES.length], 0.8);
      c.fillRect(x, y, 4 * S, 3 * S);
    }
  }

  // Promenade (Tag/Abend), 1920x1080. Figuren stehen bei y ≈ 990.
  L.buildShore = function (p) {
    const key = 'shore' + p; if (cache[key]) return cache[key];
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(9), ev = p > 0.5;
    const HY = 600;
    sky(c, 1920, HY, p);
    // Sonne
    const sunX = ev ? 1180 : 1500, sunY = ev ? 470 : 150;
    c.save(); c.globalCompositeOperation = 'lighter';
    const sg = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 460);
    sg.addColorStop(0, ev ? 'rgba(255,190,110,0.9)' : 'rgba(255,250,220,0.8)'); sg.addColorStop(0.15, ev ? 'rgba(255,140,90,0.4)' : 'rgba(255,240,200,0.3)'); sg.addColorStop(1, 'rgba(255,140,90,0)');
    c.fillStyle = sg; c.fillRect(sunX - 460, sunY - 460, 920, 920); c.restore();
    c.fillStyle = ev ? '#ffcf86' : '#fffbe8'; c.beginPath(); c.arc(sunX, sunY, ev ? 40 : 34, 0, 6.283); c.fill();
    mountains(c, 1920, HY, p, 1);
    town(c, r, -20, 1940, HY + 4, 18, 46, 0.7, ev);
    // See mit Spiegelung
    const lakeTop = HY + 4, lakeBot = 840;
    c.fillStyle = lin(c, 0, lakeTop, 0, lakeBot, [[0, Z.mix('#7fb2d0', '#c98a8a', p)], [1, Z.mix('#2f6a8a', '#3a3050', p)]]);
    c.fillRect(0, lakeTop, 1920, lakeBot - lakeTop);
    c.save(); c.globalAlpha = 0.33; c.translate(0, lakeTop * 2 + 8); c.scale(1, -1);
    c.drawImage(cv, 0, lakeTop - 260, 1920, 260, 0, lakeTop - 260, 1920, 260); c.restore();
    for (let y = lakeTop + 4; y < lakeBot; y += 3 + (y - lakeTop) * 0.04) { // Kräusel-Linien
      c.fillStyle = Z.rgba(ev ? '#ffd0a0' : '#e8f6ff', 0.08 + r() * 0.12);
      for (let k = 0; k < 6; k++) c.fillRect(r() * 1920, y, 20 + r() * 120 * (y / 700), 1.5);
    }
    // Sonnenglitzer-Bahn
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let y = lakeTop + 2; y < lakeBot; y += 4) { const sp = 20 + (y - lakeTop) * 0.9; c.fillStyle = Z.rgba(ev ? '#ffb070' : '#fff8e0', 0.18 * r()); c.fillRect(sunX - sp / 2 + (r() - 0.5) * sp, y, sp * 0.3 * r(), 2); }
    c.restore();
    // vertäute Tretboote
    for (const [bx, by, col] of [[300, 770, '#f2f2f2'], [420, 790, '#ffd25a'], [560, 776, '#f2f2f2'], [1460, 790, '#ff8a6a']]) L.pedalBoatSide(c, bx, by, 0.55, col, ev);
    // Steg
    c.fillStyle = ev ? '#4a3430' : '#8a6a4a'; c.fillRect(200, 800, 460, 14);
    for (let x = 210; x < 660; x += 50) c.fillRect(x, 810, 8, 34);
    // Balustrade
    const wallTop = 840;
    c.fillStyle = lin(c, 0, wallTop, 0, 900, [[0, ev ? '#8a6a6a' : '#e6dccb'], [1, ev ? '#5a4448' : '#b8a993']]); c.fillRect(0, wallTop, 1920, 60);
    c.fillStyle = ev ? '#a07c78' : '#f2eadc'; c.fillRect(0, wallTop - 10, 1920, 14);
    for (let x = 12; x < 1920; x += 36) { c.fillStyle = ev ? '#6a5054' : '#cfc2ab'; c.beginPath(); c.ellipse(x, wallTop + 26, 9, 20, 0, 0, 6.283); c.fill(); }
    // Pflaster
    c.fillStyle = lin(c, 0, 900, 0, 1080, [[0, ev ? '#5a4448' : '#c9b8a0'], [1, ev ? '#3a2c30' : '#9a8a74']]); c.fillRect(0, 900, 1920, 180);
    c.strokeStyle = ev ? 'rgba(0,0,0,0.25)' : 'rgba(90,70,50,0.22)'; c.lineWidth = 1.5;
    for (let y = 910; y < 1080; y += 18 + (y - 900) * 0.08) { c.beginPath(); c.moveTo(0, y); c.lineTo(1920, y); c.stroke(); const off = r() * 40; for (let x = off; x < 1920; x += 40 + (y - 900) * 0.2) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14 + (y - 900) * 0.07); c.stroke(); } }
    // Palmen & Laternen
    for (const [x, s] of [[80, 1.25], [1840, 1.35], [1120, 0.95]]) L.palm(c, x, 920, s, 0, ev);
    for (const x of [430, 800, 1480]) lamp(c, x, 925, ev);
    // Blumenkübel
    for (const x of [620, 1300, 1700]) {
      c.fillStyle = ev ? '#5a3a30' : '#b4683e'; c.beginPath(); c.moveTo(x - 34, 880); c.lineTo(x + 34, 880); c.lineTo(x + 26, 930); c.lineTo(x - 26, 930); c.fill();
      for (let k = 0; k < 14; k++) { c.fillStyle = ['#e2466a', '#ff8ab0', '#ffd25a', '#3f7a3a'][k % 4]; c.beginPath(); c.arc(x + (r() - 0.5) * 60, 870 - r() * 24, 7, 0, 6.283); c.fill(); }
    }
    if (ev) { c.fillStyle = 'rgba(70,30,60,0.18)'; c.fillRect(0, 0, 1920, 1080); }
    cache[key] = cv;
    return cv;
  };

  // Tretboot von der Seite (Deko)
  L.pedalBoatSide = function (c, x, y, s, col, ev) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = ev ? Z.mix(col, '#5a4060', 0.5) : col;
    c.beginPath(); c.moveTo(-90, -20); c.lineTo(90, -20); c.quadraticCurveTo(110, -10, 100, 10); c.lineTo(-100, 10); c.quadraticCurveTo(-110, -8, -90, -20); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(-100, 2, 200, 8);
    c.fillStyle = ev ? '#3a3a50' : '#2f6fb0'; c.fillRect(-40, -44, 18, 26); c.fillRect(10, -44, 18, 26);
    c.strokeStyle = ev ? '#6a6a80' : '#d0d8e0'; c.lineWidth = 4; c.beginPath(); c.arc(70, -8, 18, 0, 6.283); c.stroke();
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Seeblick fürs Tretboot: breiter Horizont (2600 x 420), Horizont-Linie unten
  // ---------------------------------------------------------------------------
  L.HOR = 330;
  L.buildLakeView = function () {
    if (cache.view) return cache.view;
    const W = 2800, H = 420, cv = Z.mkCanvas(W, H); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(4);
    sky(c, W, H, 0.12);
    c.save(); c.globalCompositeOperation = 'lighter';
    const sg = c.createRadialGradient(1900, 80, 8, 1900, 80, 400); sg.addColorStop(0, 'rgba(255,250,220,0.8)'); sg.addColorStop(1, 'rgba(255,240,200,0)');
    c.fillStyle = sg; c.fillRect(1500, 0, 800, 480); c.restore();
    c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(1900, 80, 30, 0, 6.283); c.fill();
    mountains(c, W, H - 6, 0.1, 1.15);
    town(c, r, 0, W, H - 2, 14, 30, 0.55, false);
    cache.view = { cv, w: W, h: H };
    return cache.view;
  };
  // Wasserfläche unterhalb des Horizonts (einmal), inkl. gespiegeltem Berg-Schimmer
  L.buildLakeWater = function () {
    if (cache.water) return cache.water;
    const cv = Z.mkCanvas(1920, 1080 - L.HOR); if (!cv) return null;
    const c = cv.getContext('2d'), h = cv.height;
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#86b8d4'], [0.25, '#3f86a8'], [1, '#1c5a78']]); c.fillRect(0, 0, 1920, h);
    const v = L.buildLakeView();
    const rf = Z.mkCanvas(1920, Math.ceil(v.h * 0.6)), rc = rf.getContext('2d');
    rc.save(); rc.scale(1, -0.6); rc.drawImage(v.cv, 440, 0, 1920, v.h, 0, -v.h, 1920, v.h); rc.restore();
    rc.globalCompositeOperation = 'destination-out';
    rc.fillStyle = lin(rc, 0, 0, 0, rf.height, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); rc.fillRect(0, 0, 1920, rf.height);
    c.save(); c.globalAlpha = 0.32; c.drawImage(rf, 0, 0); c.restore();
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, 'rgba(120,180,210,0)'], [0.4, 'rgba(40,110,150,0.55)'], [1, 'rgba(20,70,100,0.6)']]); c.fillRect(0, 0, 1920, h);
    cache.water = cv;
    return cv;
  };

  // Tretboot von hinten (Spieler-Boot). rL/rR: Schaufelrad-Winkel. Kein Personen-Zeichnen hier.
  L.pedalBoatBack = function (c, x, y, s, rL, rR, rock, seatsCb) {
    c.save(); c.translate(x, y); c.rotate(rock); c.scale(s, s);
    // Schatten / Wasserlinie
    c.fillStyle = 'rgba(10,40,60,0.35)'; c.beginPath(); c.ellipse(0, 18, 250, 34, 0, 0, 6.283); c.fill();
    // Rumpf
    c.fillStyle = lin(c, 0, -120, 0, 20, [[0, '#ffffff'], [1, '#c9d4de']]);
    c.beginPath(); c.moveTo(-210, -40); c.quadraticCurveTo(-230, 10, -150, 22); c.lineTo(150, 22); c.quadraticCurveTo(230, 10, 210, -40); c.quadraticCurveTo(0, -70, -210, -40); c.fill();
    c.strokeStyle = 'rgba(40,60,80,0.5)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#2f6fb0'; c.fillRect(-205, -22, 410, 12);
    // Sitzwanne
    c.fillStyle = '#e9eef3'; c.beginPath(); c.ellipse(0, -52, 170, 30, 0, 0, 6.283); c.fill();
    if (seatsCb) { c.save(); c.scale(1 / s, 1 / s); seatsCb(); c.restore(); }
    // Rückenlehnen-Kante vor den Figuren
    c.fillStyle = lin(c, 0, -40, 0, -10, [[0, '#ffffff'], [1, '#dbe3ea']]);
    c.beginPath(); c.moveTo(-180, -38); c.quadraticCurveTo(0, -60, 180, -38); c.lineTo(190, -14); c.quadraticCurveTo(0, -30, -190, -14); c.fill();
    // Schaufelräder
    for (const [sx, a] of [[-235, rL], [235, rR]]) {
      c.save(); c.translate(sx, -6);
      c.fillStyle = '#d8dee6'; c.beginPath(); c.ellipse(0, 0, 26, 56, 0, 0, 6.283); c.fill();
      c.strokeStyle = '#ff7a4a'; c.lineWidth = 7;
      for (let k = 0; k < 6; k++) { const aa = a + k * Math.PI / 3, yy = Math.sin(aa) * 50; if (Math.cos(aa) < 0) continue; c.beginPath(); c.moveTo(-22, yy); c.lineTo(22, yy); c.stroke(); }
      c.fillStyle = '#3a4a5a'; c.beginPath(); c.arc(0, 0, 8, 0, 6.283); c.fill();
      c.restore();
    }
    c.restore();
  };

  // Hindernisse / Objekte (perspektivisch skaliert über s)
  L.buoy = function (c, x, y, s, t) {
    c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 3 * s); c.scale(s, s);
    c.fillStyle = 'rgba(10,40,60,0.3)'; c.beginPath(); c.ellipse(0, 4, 46, 12, 0, 0, 6.283); c.fill();
    c.fillStyle = '#e8442e'; c.beginPath(); c.moveTo(-30, 0); c.lineTo(-18, -70); c.lineTo(18, -70); c.lineTo(30, 0); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-24, -44, 48, 16);
    c.fillStyle = '#2a2a2a'; c.fillRect(-3, -100, 6, 32); c.fillStyle = '#ffd25a'; c.beginPath(); c.arc(0, -104, 8, 0, 6.283); c.fill();
    c.restore();
  };
  L.swan = function (c, x, y, s, t, dir) {
    c.save(); c.translate(x, y + Math.sin(t * 1.6 + x) * 2 * s); c.scale(s * (dir || 1), s);
    c.fillStyle = 'rgba(10,40,60,0.25)'; c.beginPath(); c.ellipse(0, 6, 70, 14, 0, 0, 6.283); c.fill();
    c.fillStyle = '#fbfbf6';
    c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(-70, -40, -20, -42); c.quadraticCurveTo(40, -44, 60, -10); c.quadraticCurveTo(50, 4, -60, 0); c.fill();
    c.strokeStyle = '#fbfbf6'; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(40, -20); c.quadraticCurveTo(70, -60, 52, -100); c.quadraticCurveTo(44, -118, 62, -120); c.stroke();
    c.fillStyle = '#f08a2a'; c.beginPath(); c.moveTo(66, -126); c.lineTo(88, -116); c.lineTo(64, -112); c.fill();
    c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(60, -122, 3, 0, 6.283); c.fill();
    c.strokeStyle = 'rgba(180,180,170,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-40, -20); c.quadraticCurveTo(0, -30, 30, -14); c.stroke();
    c.restore();
  };
  L.bottle = function (c, x, y, s, t) {
    c.save(); c.translate(x, y + Math.sin(t * 3 + x) * 4 * s); c.rotate(Math.sin(t * 1.5 + x) * 0.25 - 0.4); c.scale(s, s);
    c.fillStyle = 'rgba(120,200,170,0.75)'; F_round(c, -38, -14, 64, 28, 12); c.fill();
    c.fillRect(24, -7, 18, 14); c.fillStyle = '#8a5a30'; c.fillRect(40, -8, 10, 16);
    c.fillStyle = '#fff3d6'; c.fillRect(-26, -7, 38, 14);
    c.fillStyle = '#ff5d8f'; c.beginPath(); c.arc(-7, 0, 4, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-30, -11, 40, 3);
    c.restore();
  };
  function F_round(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  L.ferry = function (c, x, y, s, dir) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    c.fillStyle = 'rgba(10,40,60,0.3)'; c.beginPath(); c.ellipse(0, 10, 420, 30, 0, 0, 6.283); c.fill();
    c.fillStyle = '#f4f4f0'; c.beginPath(); c.moveTo(-380, -10); c.lineTo(400, -10); c.lineTo(360, 20); c.lineTo(-360, 20); c.fill();
    c.fillStyle = '#1f4f8a'; c.fillRect(-370, 0, 750, 10);
    c.fillStyle = '#ffffff'; c.fillRect(-300, -80, 560, 70);
    c.fillStyle = '#2a3a4a'; for (let k = 0; k < 11; k++) c.fillRect(-285 + k * 50, -66, 34, 24);
    c.fillStyle = '#f4f4f0'; c.fillRect(-180, -130, 320, 50);
    c.fillStyle = '#2a3a4a'; for (let k = 0; k < 6; k++) c.fillRect(-165 + k * 50, -118, 34, 22);
    c.fillStyle = '#d8312e'; c.fillRect(40, -176, 46, 46); c.fillStyle = '#fff'; c.fillRect(56, -168, 14, 30); c.fillRect(48, -160, 30, 14);
    c.restore();
  };

  // ---------------------------------------------------------------------------
  // Aquapark Mailand (1920x1080): Rutschenturm, Palmen, Becken ab y ≈ 820
  // ---------------------------------------------------------------------------
  L.POOL = 820;
  L.buildPark = function () {
    if (cache.park) return cache.park;
    const cv = Z.mkCanvas(1920, 1080); if (!cv) return null;
    const c = cv.getContext('2d'), r = Z.rng(21);
    c.fillStyle = lin(c, 0, 0, 0, 820, [[0, '#3f8fe6'], [0.6, '#8cc8f4'], [1, '#d8f0fb']]); c.fillRect(0, 0, 1920, 820);
    for (let k = 0; k < 7; k++) { // Kumuluswolken: weich, flache Unterseite, schattiert
      const x = r() * 1920, y = 70 + r() * 240, w = 160 + r() * 220;
      for (let j = 0; j < 9; j++) {
        const bx = x + (r() - 0.5) * w, by = y - r() * w * 0.22, br = w * (0.12 + r() * 0.12);
        const gr = c.createRadialGradient(bx - br * 0.3, by - br * 0.4, br * 0.1, bx, by, br);
        gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.7, 'rgba(240,248,255,0.85)'); gr.addColorStop(1, 'rgba(215,232,248,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(bx, by, br, 0, 6.283); c.fill();
      }
      c.fillStyle = 'rgba(205,225,245,0.5)'; c.beginPath(); c.ellipse(x, y + w * 0.04, w * 0.55, w * 0.06, 0, 0, 6.283); c.fill();
    }
    // Mailänder Skyline (dunstig)
    c.fillStyle = 'rgba(120,150,180,0.55)';
    let x = 0; while (x < 1920) { const w = 30 + r() * 60, h = 30 + r() * 110; c.fillRect(x, 640 - h, w, h + 40); x += w + 4; }
    c.fillRect(1280, 470, 34, 210); c.fillRect(1500, 520, 50, 160); // Hochhäuser
    // Domspitzen-Andeutung
    c.fillStyle = 'rgba(140,165,190,0.6)'; c.fillRect(380, 560, 200, 100); for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(385 + k * 24, 560); c.lineTo(392 + k * 24, 520 - (k === 4 ? 40 : 0)); c.lineTo(399 + k * 24, 560); c.fill(); }
    // Hecke + Rasen
    c.fillStyle = '#4f8a3e'; c.fillRect(0, 660, 1920, 90);
    for (let k = 0; k < 90; k++) { c.fillStyle = k % 2 ? '#5f9a46' : '#447a36'; c.beginPath(); c.arc(k * 22, 664, 18, 0, 6.283); c.fill(); }
    // Rutschenturm
    const tx = 1380;
    c.strokeStyle = '#6a7a8a'; c.lineWidth = 10;
    for (const dx of [-70, 70]) { c.beginPath(); c.moveTo(tx + dx, 790); c.lineTo(tx + dx, 230); c.stroke(); }
    c.lineWidth = 5; for (let y = 260; y < 790; y += 70) { c.beginPath(); c.moveTo(tx - 70, y); c.lineTo(tx + 70, y + 70); c.moveTo(tx + 70, y); c.lineTo(tx - 70, y + 70); c.stroke(); }
    c.fillStyle = '#2f6fb0'; c.fillRect(tx - 110, 210, 220, 26); c.fillStyle = '#ff7a4a'; c.beginPath(); c.moveTo(tx - 120, 210); c.lineTo(tx, 140); c.lineTo(tx + 120, 210); c.fill();
    // Rutschen (dicke Bänder mit Glanz)
    const tube = (pts, col, w) => {
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = Z.shade(col, -0.35); c.lineWidth = w + 8; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 3) c.bezierCurveTo(...pts[i], ...pts[i + 1], ...pts[i + 2]); c.stroke();
      c.strokeStyle = col; c.lineWidth = w; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = w * 0.2; c.stroke();
    };
    tube([[tx - 90, 230], [tx - 420, 260], [tx - 520, 420], [tx - 300, 470], [tx - 60, 520], [tx - 60, 640], [tx - 360, 690], [tx - 560, 730], [tx - 640, 790], [tx - 700, 830]], '#ffcf3a', 46);
    tube([[tx + 90, 230], [tx + 420, 300], [tx + 420, 470], [tx + 220, 520], [tx + 40, 570], [tx + 160, 720], [tx + 360, 760], [tx + 420, 790], [tx + 460, 820], [tx + 480, 830]], '#3aa0ff', 40);
    tube([[tx, 236], [tx - 120, 360], [tx + 160, 420], [tx + 40, 540], [tx - 80, 660], [tx - 200, 740], [tx - 220, 800], [tx - 230, 820], [tx - 240, 830], [tx - 250, 836]], '#ff5d8f', 36);
    // Palmen & Sonnenschirme
    for (const [px, s] of [[90, 1.3], [300, 1.0], [1830, 1.25]]) L.palm(c, px, 800, s, 0, false);
    for (const [ux, col] of [[560, '#ff5d5d'], [760, '#ffd25a'], [960, '#5ec8ff']]) {
      c.fillStyle = '#d8d0c0'; c.fillRect(ux - 3, 690, 6, 110);
      c.fillStyle = col; c.beginPath(); c.moveTo(ux - 110, 700); c.quadraticCurveTo(ux, 600, ux + 110, 700); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = -2; k <= 2; k += 2) { c.beginPath(); c.moveTo(ux, 640); c.lineTo(ux + k * 40, 700); c.lineTo(ux + (k + 1) * 40, 700); c.fill(); }
      c.fillStyle = '#ffffff'; c.fillRect(ux - 70, 780, 140, 12); c.fillRect(ux - 70, 768, 40, 14);
    }
    // Beckenrand
    c.fillStyle = '#e9e4d8'; c.fillRect(0, 790, 1920, 34);
    c.fillStyle = '#c9c1b0'; for (let k = 0; k < 1920; k += 48) c.fillRect(k, 790, 2, 34);
    // Becken (Grundfarbe; Wellen kommen dynamisch)
    c.fillStyle = lin(c, 0, 824, 0, 1080, [[0, '#4fd0e8'], [1, '#1d8fc0']]); c.fillRect(0, 824, 1920, 256);
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 2; for (let k = 0; k < 1920; k += 80) { c.beginPath(); c.moveTo(k, 830); c.lineTo(k - 160, 1080); c.stroke(); }
    cache.park = cv;
    return cv;
  };
  // Vorderes Wasser (über den Figuren): durchscheinend mit Wellenkante
  L.drawPoolFront = function (c, t, y0) {
    c.save();
    c.beginPath(); c.moveTo(0, 1080);
    for (let x = 0; x <= 1920; x += 40) c.lineTo(x, y0 + Math.sin(x * 0.012 + t * 2.2) * 8 + Math.sin(x * 0.031 - t * 3) * 4);
    c.lineTo(1920, 1080); c.closePath();
    c.fillStyle = 'rgba(38,160,210,0.98)'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4; c.stroke();
    c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 18; k++) { const x = (k * 137 + t * 30) % 1920, y = y0 + 40 + (k * 53) % 180; c.fillStyle = 'rgba(200,255,255,0.12)'; c.beginPath(); c.ellipse(x, y, 60, 6, 0, 0, 6.283); c.fill(); }
    c.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
