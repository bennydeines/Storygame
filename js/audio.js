/* WIR ZWEI – Klang: synthetische Instrumente, Hall, Sequencer, Effekte. Keine Dateien nötig. */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).audio = 7;
  const A = Z.audio = { ctx: null };
  let ctx = null, master, music, sfx, revSend, noise;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  A.init = function () {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = g.AudioContext || g.webkitAudioContext;
    if (!AC) return;
    try { ctx = A.ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = A.ctx = new AC(); }
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; comp.attack.value = 0.005; comp.release.value = 0.2;
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp); comp.connect(ctx.destination);
    music = ctx.createGain(); music.connect(master);
    sfx = ctx.createGain(); sfx.connect(master);
    const rev = ctx.createConvolver();
    const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev.buffer = ir;
    revSend = ctx.createGain(); revSend.gain.value = 0.32; revSend.connect(rev); rev.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    A.applyVolume();
  };
  A.applyVolume = function () { if (!ctx) return; const s = Z.save.get(); music.gain.value = s.music; sfx.gain.value = s.sfx; };
  A.running = () => !!(ctx && ctx.state === 'running');
  A.map = () => ctx ? ctx.currentTime - performance.now() / 1000 : 0;
  A.outLatency = () => ctx ? ((ctx.outputLatency || 0) + (ctx.baseLatency || 0)) : 0;
  A.suspend = () => { if (ctx && ctx.state === 'running') ctx.suspend(); };
  A.resume = () => { if (ctx && ctx.state === 'suspended') ctx.resume(); };

  function out(node, bus, wet) {
    node.connect(bus || music);
    if (wet) { const s = ctx.createGain(); s.gain.value = wet; node.connect(s); s.connect(revSend); }
  }
  function env(gn, t, a, peak, d, sus, rel, end) {
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(peak, t + a);
    gn.gain.setTargetAtTime(peak * sus, t + a, d);
    gn.gain.setTargetAtTime(0.0001, end, rel);
  }
  const I = A.inst = {};
  I.piano = function (t, m, dur, v, bus) {
    const f = mtof(m), gn = ctx.createGain();
    env(gn, t, 0.006, 0.22 * v, 0.35, 0.25, 0.25, t + dur);
    for (const [h, a] of [[1, 1], [2, 0.42], [3, 0.18], [4, 0.08]]) {
      const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f * h * (1 + (h - 1) * 0.0007); og.gain.value = a;
      o.connect(og); og.connect(gn); o.start(t); o.stop(t + dur + 1.5);
    }
    out(gn, bus, 0.35);
  };
  I.epiano = function (t, m, dur, v, bus) {
    const f = mtof(m), gn = ctx.createGain();
    env(gn, t, 0.004, 0.3 * v, 0.6, 0.35, 0.3, t + dur);
    const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
    car.frequency.value = f; mod.frequency.value = f * 2; mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * 0.3, t + 0.6);
    mod.connect(mg); mg.connect(car.frequency); car.connect(gn);
    car.start(t); mod.start(t); car.stop(t + dur + 1.2); mod.stop(t + dur + 1.2);
    out(gn, bus, 0.3);
  };
  I.guitar = function (t, m, dur, v, bus) {
    const f = mtof(m), gn = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 0.5);
    env(gn, t, 0.003, 0.22 * v, 0.4, 0.3, 0.2, t + dur);
    for (const d of [-6, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + 1); }
    lp.connect(gn); out(gn, bus, 0.28);
  };
  I.pluck = function (t, m, dur, v, bus) {   // Akustikgitarre (gezupft)
    const f = mtof(m), gn = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(500, t + 0.9);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(0.2 * v, t + 0.004); gn.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.6, dur + 0.8));
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f * 1.002; const g2 = ctx.createGain(); g2.gain.value = 0.35;
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(gn);
    o.start(t); o2.start(t); o.stop(t + dur + 1.6); o2.stop(t + dur + 1.6);
    out(gn, bus, 0.3);
  };
  I.voice = function (t, m, dur, v, bus) {
    const f = mtof(m), gn = ctx.createGain();
    env(gn, t, 0.06, 0.32 * v, 0.3, 0.8, 0.15, t + dur);
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.2; vg.gain.value = f * 0.012; vib.connect(vg); vg.connect(o.frequency);
    for (const [ff, q, a] of [[700, 8, 1], [1100, 9, 0.7], [2700, 12, 0.25]]) { const bp = ctx.createBiquadFilter(), bg = ctx.createGain(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; bg.gain.value = a; o.connect(bp); bp.connect(bg); bg.connect(gn); }
    o.start(t); vib.start(t); o.stop(t + dur + 0.6); vib.stop(t + dur + 0.6);
    out(gn, bus, 0.4);
  };
  I.strings = function (t, m, dur, v, bus) {
    const f = mtof(m), gn = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1800;
    env(gn, t, 0.35, 0.08 * v, 0.5, 0.9, 0.5, t + dur);
    for (const d of [-9, 0, 8]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + 2.5); }
    lp.connect(gn); out(gn, bus, 0.6);
  };
  I.flute = function (t, m, dur, v, bus) {
    const f = mtof(m), gn = ctx.createGain();
    env(gn, t, 0.05, 0.2 * v, 0.3, 0.75, 0.12, t + dur);
    const o = ctx.createOscillator(); o.frequency.value = f;
    const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = 0.12;
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.01, t + 0.35); vib.connect(vg); vg.connect(o.frequency);
    o.connect(gn); o2.connect(g2); g2.connect(gn);
    o.start(t); o2.start(t); vib.start(t); o.stop(t + dur + 0.6); o2.stop(t + dur + 0.6); vib.stop(t + dur + 0.6);
    out(gn, bus, 0.45);
  };
  I.bass = function (t, m, dur, v, bus) {
    const f = mtof(m), gn = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(1100, t); lp.frequency.exponentialRampToValueAtTime(280, t + 0.25);
    env(gn, t, 0.005, 0.45 * v, 0.25, 0.55, 0.08, t + dur);
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f; const g2 = ctx.createGain(); g2.gain.value = 0.3;
    const o3 = ctx.createOscillator(); o3.type = 'sine'; o3.frequency.value = f * 2; const g3 = ctx.createGain(); g3.gain.value = 0.15;
    o.connect(lp); o2.connect(g2); g2.connect(lp); o3.connect(g3); g3.connect(lp); lp.connect(gn);
    o.start(t); o2.start(t); o3.start(t); o.stop(t + dur + 0.5); o2.stop(t + dur + 0.5); o3.stop(t + dur + 0.5);
    out(gn, bus, 0.05);
  };
  I.glock = function (t, m, dur, v, bus) {
    const f = mtof(m), gn = ctx.createGain();
    gn.gain.setValueAtTime(0.16 * v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    for (const [h, a] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f * h; og.gain.value = a; o.connect(og); og.connect(gn); o.start(t); o.stop(t + 1.5); }
    out(gn, bus, 0.5);
  };
  function noiseHit(t, dur, type, f, q, vol, bus, wet, f2) {
    const s = ctx.createBufferSource(); s.buffer = noise;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q || 1;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const gn = ctx.createGain(); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(gn); out(gn, bus, wet);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  I.kick = function (t, v) {
    const o = ctx.createOscillator(), gn = ctx.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    gn.gain.setValueAtTime(0.75 * v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(gn); out(gn, music, 0.03); o.start(t); o.stop(t + 0.35);
  };
  I.snare = (t, v) => { noiseHit(t, 0.18, 'bandpass', 1900, 0.8, 0.32 * v, music, 0.25); const o = ctx.createOscillator(), gn = ctx.createGain(); o.frequency.value = 190; gn.gain.setValueAtTime(0.15 * v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); o.connect(gn); out(gn); o.start(t); o.stop(t + 0.12); };
  I.hat = (t, v, open) => noiseHit(t, open ? 0.22 : 0.05, 'highpass', 8000, 0.7, 0.08 * v, music, 0.05);
  I.crash = (t, v) => noiseHit(t, 1.4, 'highpass', 5000, 0.5, 0.14 * v, music, 0.4);
  I.brush = (t, v) => noiseHit(t, 0.12, 'bandpass', 3200, 0.6, 0.06 * v, music, 0.2);
  I.shaker = (t, v) => noiseHit(t, 0.07, 'highpass', 6000, 0.5, 0.05 * v, music, 0.1);
  const PERC = { kick: 1, snare: 1, hat: 1, crash: 1, brush: 1, shaker: 1 };

  // Sequencer
  let seq = null, timer = null;
  A.play = function (song, startPerf, opts) {
    A.stop();
    if (!ctx) return;
    seq = { song, start: startPerf, idx: 0, mute: (opts && opts.mute) || null, loop: !!(opts && opts.loop) };
    timer = setInterval(pump, 25);
    pump();
  };
  A.stop = function () { if (timer) clearInterval(timer); timer = null; seq = null; if (rainGain && ctx) rainGain.gain.setTargetAtTime(0, ctx.currentTime, 0.3); };
  A.shift = function (dt) { if (seq) seq.start += dt; };
  A.current = () => seq;
  function pump() {
    if (!seq || !ctx || ctx.state !== 'running') return;
    const now = performance.now() / 1000, ev = seq.song.events, map = A.map();
    for (let guard = 0; guard < 4000; guard++) {
      if (seq.idx >= ev.length) {
        if (seq.loop) { seq.start += seq.song.length; seq.idx = 0; continue; }
        break;
      }
      const e = ev[seq.idx];
      const tp = seq.start + e.t;
      if (tp > now + 0.3) break;
      seq.idx++;
      if (tp < now - 0.05) continue;
      if (seq.mute && seq.mute(e)) continue;
      const ta = tp + map;
      try { if (PERC[e.i]) I[e.i](ta, e.v || 1, e.o); else I[e.i](ta, e.m, e.d, e.v || 1); } catch (err) { /* */ }
    }
  }
  // Dauerregen (0..1)
  let rainSrc = null, rainGain = null;
  A.rain = function (level) {
    if (!ctx || ctx.state !== 'running') return;
    if (!rainSrc) {
      rainSrc = ctx.createBufferSource(); rainSrc.buffer = noise; rainSrc.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 2600; hp.Q.value = 0.4;
      rainGain = ctx.createGain(); rainGain.gain.value = 0;
      rainSrc.connect(hp); hp.connect(rainGain); rainGain.connect(sfx); rainSrc.start();
    }
    rainGain.gain.setTargetAtTime(0.16 * Z.clamp(level, 0, 1.4), ctx.currentTime, 0.4);
  };
  A.note = function (inst, m, dur, v) { if (!ctx || ctx.state !== 'running') return; I[inst](ctx.currentTime + 0.002, m, dur, v || 1, sfx); };

  // Effekte
  const tone = (f, dur, type, vol, f2, delay) => {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), gn = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); out(gn, sfx, 0.25); o.start(t); o.stop(t + dur + 0.05);
  };
  const live = () => ctx && ctx.state === 'running';
  A.sfx = {
    click() { tone(1100, 0.05, 'sine', 0.06); },
    hover() { tone(1600, 0.03, 'sine', 0.025); },
    miss() { tone(220, 0.18, 'triangle', 0.08, 160); },
    ouch() { tone(520, 0.25, 'square', 0.06, 180); if (live()) noiseHit(ctx.currentTime, 0.12, 'lowpass', 900, 1, 0.2, sfx, 0.1); },
    whoosh() { if (live()) noiseHit(ctx.currentTime, 0.5, 'bandpass', 500, 1.5, 0.22, sfx, 0.3, 3000); },
    sparkle() { [2093, 2637, 3136, 4186].forEach((f, i) => tone(f, 0.25, 'sine', 0.035, null, i * 0.05)); },
    heart() { [784, 988, 1175].forEach((f, i) => tone(f, 0.4, 'sine', 0.06, null, i * 0.07)); },
    page() { if (live()) noiseHit(ctx.currentTime, 0.25, 'bandpass', 2500, 0.8, 0.12, sfx, 0.1, 1200); },
    blip(i) { tone(600 + (i || 0) * 40, 0.035, 'sine', 0.025); },
    count(hi) { tone(hi ? 1320 : 880, 0.12, 'sine', 0.09); },
    cheer(k) {
      if (!live()) return;
      const t0 = ctx.currentTime, n = Math.round(60 * (k || 1));
      for (let i = 0; i < n; i++) { const t = t0 + Math.random() * 2.2 * (k || 1); noiseHit(t, 0.05 + Math.random() * 0.03, 'bandpass', 1200 + Math.random() * 1800, 1.2, 0.05 + Math.random() * 0.06, sfx, 0.35); }
      noiseHit(t0, 2.5, 'bandpass', 700, 0.5, 0.07 * (k || 1), sfx, 0.5);
    },
    splash() { if (!live()) return; const t = ctx.currentTime; noiseHit(t, 0.5, 'lowpass', 2400, 1, 0.5, sfx, 0.2, 300); for (let i = 0; i < 8; i++) tone(900 + Math.random() * 900, 0.08, 'sine', 0.05, 400, 0.05 + Math.random() * 0.3); },
    glug() { [400, 330, 290].forEach((f, i) => tone(f, 0.09, 'sine', 0.07, f * 0.7, i * 0.08)); },
    slurp() { tone(300, 0.3, 'sine', 0.06, 700); },
    knife() { if (live()) noiseHit(ctx.currentTime, 0.12, 'highpass', 3000, 1, 0.12, sfx, 0.05); tone(200, 0.06, 'triangle', 0.06); },
    laugh(n) {
      if (!live()) return;
      const t0 = ctx.currentTime;
      for (let p = 0; p < (n || 3); p++) {
        const base = 180 + Math.random() * 160;
        for (let i = 0; i < 4; i++) {
          const t = t0 + p * 0.07 + i * 0.13 + Math.random() * 0.03;
          const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(base * (1.1 - i * 0.04), t);
          const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 3;
          const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(0.07, t + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
          o.connect(bp); bp.connect(gn); out(gn, sfx, 0.3); o.start(t); o.stop(t + 0.12);
        }
      }
    },
    thump(v) { tone(70, 0.16, 'sine', 0.35 * (v || 1), 45); tone(58, 0.14, 'sine', 0.25 * (v || 1), 40, 0.16); },
    step() { if (live()) noiseHit(ctx.currentTime, 0.06, 'lowpass', 700, 1, 0.06, sfx, 0); },
    jump() { tone(330, 0.14, 'sine', 0.05, 520); },
    stumble() { tone(300, 0.2, 'triangle', 0.07, 150); if (live()) noiseHit(ctx.currentTime, 0.15, 'lowpass', 600, 1, 0.12, sfx, 0); },
    pickup() { [1320, 1760].forEach((f, i) => tone(f, 0.15, 'sine', 0.05, null, i * 0.06)); },
    puddle() { if (live()) noiseHit(ctx.currentTime, 0.25, 'bandpass', 1400, 1, 0.2, sfx, 0.1, 400); },
    thunder() { if (!live()) return; const t = ctx.currentTime; noiseHit(t, 2.8, 'lowpass', 900, 0.7, 0.55, sfx, 0.5, 60); noiseHit(t + 0.05, 0.3, 'lowpass', 2500, 0.5, 0.3, sfx, 0.3, 300); tone(48, 2.2, 'sine', 0.25, 30); },
    squelch() { if (!live()) return; noiseHit(ctx.currentTime, 0.18, 'lowpass', 500, 3, 0.25, sfx, 0, 160); tone(140, 0.14, 'sine', 0.08, 70); },
    pop() { tone(500, 0.12, 'sine', 0.1, 900); if (live()) noiseHit(ctx.currentTime, 0.1, 'bandpass', 1200, 1, 0.12, sfx, 0); },
    sizzle() { if (live()) noiseHit(ctx.currentTime, 0.5, 'highpass', 4000, 0.6, 0.15, sfx, 0.1); tone(900, 0.3, 'square', 0.03, 1400); },
    sip() { tone(260, 0.25, 'sine', 0.05, 420); if (live()) noiseHit(ctx.currentTime, 0.2, 'bandpass', 900, 1, 0.06, sfx, 0); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
