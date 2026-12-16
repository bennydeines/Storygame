/* WIR ZWEI – Komponierte Stücke + Notenfolgen (Charts) für die Rhythmus-Teile */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).music = 7;
  const M = Z.music = {};
  const INST = { gitarre: 'guitar', keyboard: 'epiano', bass: 'bass' };
  M.leadInst = id => INST[id] || 'guitar';
  function nearest(list, m) { let b = list[0]; for (const x of list) if (Math.abs(x - m) < Math.abs(b - m)) b = x; return b; }

  // ---------------------------------------------------------------------------
  // "Ballnacht" – Pop für die Band (4/4, 116 BPM, D-Dur). Takte 20–27: Er singt.
  // ---------------------------------------------------------------------------
  M.SING = [20, 28];
  M.band = function (diff, instrument) {
    const bpm = 116, beat = 60 / bpm, BAR = 4, bars = 32;
    const T = (bar, b) => (bar * BAR + b) * beat;
    const ev = [];
    const roots = [38, 33, 35, 31];
    const triad = [[57, 62, 66], [57, 61, 64], [59, 62, 66], [55, 59, 62]];
    const tones = [[62, 66, 69, 74, 78], [61, 64, 69, 73, 76], [62, 66, 71, 74, 78], [62, 67, 71, 74, 79]];
    const scale = [62, 64, 66, 67, 69, 71, 73, 74, 76, 78];
    const sec = bar => bar < 4 ? 'intro' : bar < 12 ? 'verse' : bar < 28 ? 'chorus' : 'outro';
    const sing = bar => bar >= M.SING[0] && bar < M.SING[1];
    function melody(seed, templates, bias) {
      const r = Z.rng(seed), out = [];
      let cur = 69 + bias;
      for (let b = 0; b < 8; b++) {
        const ci = b % 4;
        const tpl = b % 4 === 3 ? [0, 2] : templates[Math.floor(r() * templates.length)];
        for (let k = 0; k < tpl.length; k++) {
          const on = tpl[k], next = k + 1 < tpl.length ? tpl[k + 1] : 4;
          let m;
          if (on === 0 || on === 2) m = nearest(tones[ci], cur + Math.round((r() - 0.5) * 6));
          else { const i = scale.indexOf(nearest(scale, cur)); m = scale[Z.clamp(i + (r() < 0.5 ? -1 : 1) * (r() < 0.25 ? 2 : 1), 0, scale.length - 1)]; }
          m = Z.clamp(m, 62 + bias, 76 + bias);
          out.push({ bar: b, on, dur: Math.max(0.4, next - on) * 0.92, m });
          cur = m;
        }
      }
      return out;
    }
    const verse = melody(11, [[0, 1, 2, 3], [0, 1.5, 2, 3], [0, 1, 1.5, 2.5], [0, 2, 3]], 0);
    const chorus = melody(23, [[0, 0.5, 1, 2, 2.5, 3], [0, 1, 1.5, 2, 3, 3.5], [0, 0.5, 1.5, 2, 3], [0, 1, 2, 2.5, 3]], 2);
    const lead = [];
    for (let bar = 4; bar < 28; bar++) {
      const src = bar < 12 ? verse : chorus, b = (bar - 4) % 8;
      for (const n of src) if (n.bar === b) lead.push({ t: T(bar, n.on), beat: bar * BAR + n.on, bar, on: n.on, m: n.m, d: n.dur * beat });
    }
    for (const n of chorus) if (n.bar < 3) lead.push({ t: T(28 + n.bar, n.on), beat: (28 + n.bar) * BAR + n.on, bar: 28 + n.bar, on: n.on, m: n.m, d: n.dur * beat });
    lead.push({ t: T(31, 0), beat: 31 * BAR, bar: 31, on: 0, m: 74, d: beat * 3 });
    // Basslinie
    const LANE = { 0: 0, 5: 1, 7: 2, 12: 3 };
    const bassN = [];
    for (let bar = 2; bar < 31; bar++) {
      const r = roots[bar % 4], s = sec(bar);
      const pat = bar < 4 ? [[0, 0], [2, 7]] : (s === 'verse' ? [[0, 0], [1.5, 7], [2, 12], [3, 7]] : [[0, 0], [0.5, 12], [1.5, 7], [2, 0], [2.5, 12], [3, 7], [3.5, 5]]);
      for (const [on, off] of pat) bassN.push({ t: T(bar, on), beat: bar * BAR + on, bar, on, m: r + off, d: beat * 0.45, lane: LANE[off] });
    }
    // Chart "Er"
    const minGap = [1, 0.5, 0.25][diff];
    const p1 = []; let last = -9;
    const li = M.leadInst(instrument);
    const pick = (n, inst, lane, mShift) => {
      if (diff === 0 && n.on % 1 !== 0) return;
      if (n.beat - last < minGap - 1e-6) return;
      n.chart = true; last = n.beat;
      p1.push({ t: n.t, lane, m: n.m + mShift, d: n.d, beat: n.beat, inst, sing: sing(n.bar) });
    };
    const all = [];
    for (const n of lead) all.push({ n, kind: 'lead' });
    for (const n of bassN) all.push({ n, kind: 'bass' });
    all.sort((a, b) => a.n.t - b.n.t);
    for (const { n, kind } of all) {
      if (n.bar < 4 || n.bar > 30) continue;
      if (sing(n.bar)) { if (kind === 'lead') pick(n, 'voice', Z.clamp(Math.floor((n.m - 63) / 3.6), 0, 3), -12); }
      else if (instrument === 'bass') { if (kind === 'bass') pick(n, 'bass', n.lane, 0); }
      else if (kind === 'lead') pick(n, li, Z.clamp(Math.floor((n.m - 62 - (n.bar >= 12 ? 1 : 0)) / 3.6), 0, 3), 0);
    }
    // Chart "Sie" (Tanz)
    const pats = [[0, 3, 0, 3], [1, 2, 1, 2], [0, 1, 2, 3], [3, 2, 1, 0], [0, 0, 3, 3], [2, 1, 2, 1], [0, 2, 3, 1], [3, 1, 0, 2]];
    const p2 = [];
    for (let bar = 4; bar < 31; bar++) {
      const pat = pats[Math.floor((bar - 4) / 2) % pats.length];
      const bs = diff === 0 ? [0, 2] : [0, 1, 2, 3];
      for (const b of bs) p2.push({ t: T(bar, b), lane: pat[b], beat: bar * BAR + b });
      if (diff === 2 && sec(bar) === 'chorus' && bar % 2 === 1) for (const b of [1.5, 3.5]) p2.push({ t: T(bar, b), lane: pat[Math.floor(b)] ^ 3, beat: bar * BAR + b });
    }
    p2.sort((a, b) => a.t - b.t);
    p2.push({ t: T(31, 0), lane: 2, beat: 31 * BAR });
    // Begleitung
    for (let bar = 0; bar < bars; bar++) {
      const ci = bar % 4, s = sec(bar);
      if (bar === 31) {
        ev.push({ t: T(bar, 0), i: 'crash', v: 1.1 }, { t: T(bar, 0), i: 'kick', v: 1 }, { t: T(bar, 0), i: 'bass', m: 38, d: beat * 3, v: 1 });
        for (const m of [62, 66, 69, 74]) ev.push({ t: T(bar, 0), i: 'strings', m, d: beat * 3.5, v: 1.2 });
        for (const m of [57, 62, 66]) ev.push({ t: T(bar, 0), i: 'piano', m, d: beat * 3, v: 0.9 });
        continue;
      }
      for (let e = 0; e < 8; e++) {
        const b = e / 2;
        if (s === 'intro' && bar < 2) { if (e % 2 === 0) ev.push({ t: T(bar, b), i: 'hat', v: 0.7 }); continue; }
        ev.push({ t: T(bar, b), i: 'hat', v: e % 2 ? 0.55 : 0.85, o: s === 'chorus' && e === 7 });
      }
      if (!(s === 'intro' && bar < 2)) {
        const kicks = s === 'chorus' || s === 'outro' ? [0, 1.5, 2] : [0, 2, bar % 2 ? 2.5 : 2];
        for (const b of new Set(kicks)) ev.push({ t: T(bar, b), i: 'kick', v: 1 });
        ev.push({ t: T(bar, 1), i: 'snare', v: 1 }, { t: T(bar, 3), i: 'snare', v: 1 });
      } else ev.push({ t: T(bar, 0), i: 'kick', v: 0.6 });
      if (bar === 4 || bar === 12 || bar === 20 || bar === 28) ev.push({ t: T(bar, 0), i: 'crash', v: 1 });
      for (const m of triad[ci]) {
        if (s === 'chorus' || s === 'outro') { ev.push({ t: T(bar, 0), i: 'strings', m: m + 12, d: beat * 3.9, v: 0.9 }); for (const b of [0.5, 1.5, 2.5, 3.5]) ev.push({ t: T(bar, b), i: 'piano', m, d: beat * 0.4, v: 0.55 }); }
        else for (const b of [0, 2]) ev.push({ t: T(bar, b), i: 'piano', m, d: beat * 1.6, v: 0.7 });
      }
    }
    for (const n of bassN) ev.push({ t: n.t, i: 'bass', m: n.m, d: n.d, v: 1, p1: !!n.chart });
    for (const n of lead) {
      if (sing(n.bar)) ev.push({ t: n.t, i: 'voice', m: n.m - 12, d: n.d, v: 0.9, p1: !!n.chart });
      else if (instrument === 'bass') ev.push({ t: n.t, i: 'guitar', m: n.m, d: n.d, v: 0.75 });
      else ev.push({ t: n.t, i: li, m: n.m, d: n.d, v: 0.85, p1: !!n.chart });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'band', bpm, beat, beatsPerBar: BAR, bars, length: T(bars, 0), events: ev, p1, p2, T, singT: [T(M.SING[0], 0), T(M.SING[1], 0)] };
  };

  // ---------------------------------------------------------------------------
  // "Walzer für zwei" (3/4, 90 BPM, F-Dur) + ruhige Titel-Variante
  // ---------------------------------------------------------------------------
  M.waltz = function (diff, title) {
    const bpm = title ? 78 : 90, beat = 60 / bpm, BAR = 3, bars = title ? 16 : 36;
    const T = (bar, b) => (bar * BAR + b) * beat;
    const ev = [];
    const prog = [
      { r: 41, ch: [65, 69, 72], t: [65, 69, 72, 77, 81] }, { r: 38, ch: [62, 65, 69], t: [62, 65, 69, 74, 77] },
      { r: 43, ch: [62, 67, 70], t: [67, 70, 74, 79] }, { r: 36, ch: [64, 67, 70], t: [64, 67, 70, 72, 76] },
      { r: 41, ch: [65, 69, 72], t: [65, 69, 72, 77] }, { r: 46, ch: [62, 65, 70], t: [65, 70, 74, 77] },
      { r: 36, ch: [64, 67, 70], t: [67, 70, 72, 76, 79] }, { r: 41, ch: [65, 69, 72], t: [65, 69, 72, 77] }
    ];
    const r = Z.rng(title ? 77 : 31);
    const rhy = [[[0, 3]], [[0, 2], [2, 1]], [[0, 1], [1, 1], [2, 1]], [[0, 1.5], [1.5, 0.5], [2, 1]]];
    const mel = []; let cur = 72;
    for (let b = 0; b < 8; b++) {
      const tpl = b === 7 ? rhy[0] : b === 3 ? rhy[1] : rhy[1 + Math.floor(r() * 3)];
      for (const [on, d] of tpl) {
        const ch = prog[b];
        let m = on === 0 ? nearest(ch.t, cur + Math.round((r() - 0.45) * 7)) : nearest([...ch.t, ...ch.t.map(x => x + 2)], cur + (r() < 0.5 ? -2 : 2));
        if (b === 7) m = 77;
        m = Z.clamp(m, 65, 81);
        mel.push({ b, on, d, m }); cur = m;
      }
    }
    const end = title ? bars : 34;
    for (let bar = 0; bar < bars; bar++) {
      const p = prog[bar % 8];
      const sec = title ? 'title' : bar < 4 ? 'intro' : bar < 12 ? 'learn' : bar < 14 ? 'break' : bar < 26 ? 'together' : bar < 34 ? 'finale' : 'end';
      if (bar >= end) {
        if (bar === 34) {
          ev.push({ t: T(bar, 0), i: 'bass', m: 41, d: beat * 3, v: 1 });
          for (const m of [65, 69, 72, 77]) ev.push({ t: T(bar, 0), i: 'strings', m, d: beat * 5, v: 1.4 });
          for (const m of [77, 81, 84, 89]) ev.push({ t: T(bar, 0) + (m - 77) * 0.02, i: 'glock', m, d: 1, v: 0.9 });
          ev.push({ t: T(bar, 0), i: 'flute', m: 77, d: beat * 4, v: 1 });
        }
        continue;
      }
      const loud = sec === 'finale' ? 1.25 : sec === 'together' ? 1.05 : 0.85;
      ev.push({ t: T(bar, 0), i: 'bass', m: p.r, d: beat * 0.9, v: loud });
      for (const b of [1, 2]) for (const m of p.ch) ev.push({ t: T(bar, b), i: 'piano', m, d: beat * 0.45, v: 0.5 * loud });
      if (sec === 'together' || sec === 'finale' || sec === 'title') for (const m of p.ch) ev.push({ t: T(bar, 0), i: 'strings', m: m + (sec === 'finale' ? 12 : 0), d: beat * 2.9, v: sec === 'finale' ? 1.1 : 0.8 });
      if (sec === 'break' || (sec === 'finale' && bar % 2 === 1)) for (let k = 0; k < 6; k++) ev.push({ t: T(bar, k * 0.5), i: 'glock', m: p.ch[k % 3] + 24 - (k > 2 ? 12 : 0), d: 0.6, v: 0.5 });
      if (sec !== 'intro' && sec !== 'break') {
        for (const n of mel) if (n.b === bar % 8) ev.push({ t: T(bar, n.on), i: 'flute', m: n.m, d: n.d * beat * 0.95, v: sec === 'learn' ? 0.75 : 1 });
        if (sec === 'finale') for (const n of mel) if (n.b === bar % 8) ev.push({ t: T(bar, n.on), i: 'strings', m: n.m - 12, d: n.d * beat * 0.95, v: 0.7 });
      }
      if (sec !== 'title') ev.push({ t: T(bar, 0), i: 'brush', v: 0.8 }, { t: T(bar, 1), i: 'brush', v: 0.4 }, { t: T(bar, 2), i: 'brush', v: 0.4 });
    }
    ev.sort((a, b) => a.t - b.t);
    const him = [], her = [];
    const A = { him: ['up', 'right', 'act'], her: ['down', 'left', 'act'] }, B = { him: ['down', 'left', 'act'], her: ['up', 'right', 'act'] };
    const add = (list, bar, steps, phase) => steps.forEach((a, b) => list.push({ t: T(bar, b), bar, b, act: a, kind: 'step', phase, beat: bar * 3 + b }));
    if (!title) {
      for (let k = 0; k < 4; k++) { const pat = k % 2 ? B : A, showBar = 4 + k * 2; add(her, showBar, pat.her, 'show'); add(him, showBar + 1, pat.him, 'repeat'); }
      for (let bar = 14; bar < 26; bar++) { const pat = bar % 2 ? B : A; add(him, bar, pat.him, 'both'); add(her, bar, pat.her, 'both'); }
      for (let bar = 26; bar < 34; bar++) {
        if (bar % 2 === 0) { const pat = (bar / 2) % 2 ? B : A; add(him, bar, pat.him, 'both'); add(her, bar, pat.her, 'both'); }
        else { him.push({ t: T(bar, 0), bar, b: 0, act: 'act', kind: 'spin', phase: 'both', beat: bar * 3 }); her.push({ t: T(bar, 0), bar, b: 0, act: 'act', kind: 'spin', phase: 'both', beat: bar * 3 }); }
      }
      him.push({ t: T(34, 0), bar: 34, b: 0, act: 'act', kind: 'dip', phase: 'both', beat: 102 });
      her.push({ t: T(34, 0), bar: 34, b: 0, act: 'act', kind: 'dip', phase: 'both', beat: 102 });
    }
    return { name: title ? 'title' : 'waltz', bpm, beat, beatsPerBar: BAR, bars, length: T(bars, 0), events: ev, him, her, T };
  };

  // ---------------------------------------------------------------------------
  // "Sonntagnachmittag" – Akustikgitarre (G-Dur, 96 BPM), Schleife für Kapitel 2
  // ---------------------------------------------------------------------------
  M.acoustic = function (variant) {
    const bpm = variant === 'hike' ? 104 : 92, beat = 60 / bpm, BAR = 4, bars = 16;
    const T = (bar, b) => (bar * BAR + b) * beat;
    const ch = { G: [43, [55, 59, 62, 67]], D: [38, [54, 57, 62, 66]], Em: [40, [55, 59, 64, 67]], C: [36, [55, 60, 64, 67]], Am: [45, [57, 60, 64, 69]] };
    const prog = ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'C', 'Em', 'C', 'G', 'D', 'Am', 'C', 'D', 'D'];
    const ev = [], r = Z.rng(variant === 'hike' ? 5 : 9);
    let cur = 74;
    for (let bar = 0; bar < bars; bar++) {
      const [root, tones] = ch[prog[bar]];
      ev.push({ t: T(bar, 0), i: 'bass', m: root, d: beat * 1.8, v: 0.7 }, { t: T(bar, 2), i: 'bass', m: root + 7, d: beat * 1.5, v: 0.55 });
      const pat = [0, 2, 1, 3, 0, 2, 1, 3];
      pat.forEach((k, e) => ev.push({ t: T(bar, e / 2), i: 'pluck', m: tones[k] + (e === 0 ? -12 : 0), d: beat * 0.9, v: e % 2 ? 0.6 : 0.85 }));
      for (let e = 0; e < 8; e++) ev.push({ t: T(bar, e / 2), i: 'shaker', v: e % 2 ? 0.5 : 0.9 });
      if (variant === 'hike') { ev.push({ t: T(bar, 0), i: 'kick', v: 0.45 }, { t: T(bar, 2), i: 'kick', v: 0.35 }); ev.push({ t: T(bar, 1), i: 'brush', v: 0.6 }, { t: T(bar, 3), i: 'brush', v: 0.6 }); }
      if (bar >= 4) {
        const rh = bar % 4 === 3 ? [[0, 2], [2, 2]] : [[0, 1], [1, 0.5], [1.5, 1], [2.5, 0.5], [3, 1]].filter(() => r() < 0.8);
        for (const [on, d] of rh) {
          const m = nearest([...tones.map(x => x + 12), ...tones.map(x => x + 14)], cur + Math.round((r() - 0.5) * 5));
          cur = m; ev.push({ t: T(bar, on), i: 'flute', m, d: d * beat * 0.9, v: 0.55 });
        }
      }
      if (bar % 4 === 0) ev.push({ t: T(bar, 0), i: 'glock', m: tones[3] + 12, d: 1, v: 0.35 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'acoustic', bpm, beat, length: T(bars, 0), events: ev };
  };
  // "Oben" – ruhiges Klavier + Streicher (D-Dur, 64 BPM)
  M.summit = function () {
    const bpm = 64, beat = 60 / bpm, BAR = 4, bars = 8;
    const T = (bar, b) => (bar * BAR + b) * beat;
    const chords = [[50, [62, 66, 69, 74]], [45, [61, 64, 69, 73]], [47, [62, 66, 71, 74]], [43, [62, 67, 71, 74]]];
    const ev = [], mel = [78, 76, 74, 76, 73, 74, 71, 74];
    for (let bar = 0; bar < bars; bar++) {
      const [root, tn] = chords[bar % 4];
      ev.push({ t: T(bar, 0), i: 'bass', m: root - 12, d: beat * 3.8, v: 0.45 });
      for (const m of tn.slice(0, 3)) ev.push({ t: T(bar, 0), i: 'strings', m, d: beat * 3.9, v: 0.7 });
      [0, 1, 2, 3, 2, 1, 2, 3].forEach((k, e) => ev.push({ t: T(bar, e / 2), i: 'piano', m: tn[k] + (e === 0 ? -12 : 0), d: beat * 1.2, v: 0.42 }));
      if (bar >= 2) ev.push({ t: T(bar, 0), i: 'piano', m: mel[bar] + 12, d: beat * 2.5, v: 0.5 }, { t: T(bar, 2.5), i: 'piano', m: mel[(bar + 3) % 8] + 12, d: beat * 1.4, v: 0.38 });
      if (bar % 2 === 1) ev.push({ t: T(bar, 3), i: 'glock', m: tn[3] + 12, d: 1, v: 0.3 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'summit', bpm, beat, length: T(bars, 0), events: ev };
  };
  // "Trattoria" – italienischer Walzer mit Mandoline & Akkordeon (A-Moll/C-Dur, 3/4, 132 BPM)
  M.trattoria = function () {
    const bpm = 132, beat = 60 / bpm, BAR = 3, bars = 16;
    const T = (bar, b) => (bar * BAR + b) * beat;
    const prog = [[45, [57, 60, 64]], [40, [56, 59, 64]], [45, [57, 60, 64]], [40, [56, 59, 64]], [38, [57, 62, 65]], [45, [57, 60, 64]], [40, [56, 59, 64]], [45, [57, 60, 64]]];
    const mel = [[76, 74, 72], [71, 72, 74], [72, 71, 69], [68, 69, 71], [74, 72, 74], [76, 72, 69], [71, 74, 71], [69, 69, 69]];
    const ev = [];
    for (let bar = 0; bar < bars; bar++) {
      const [r, ch] = prog[bar % 8];
      ev.push({ t: T(bar, 0), i: 'bass', m: r, d: beat * 0.8, v: 0.7 });
      for (const b of [1, 2]) for (const m of ch) ev.push({ t: T(bar, b), i: 'pluck', m: m, d: beat * 0.5, v: 0.45 });
      ev.push({ t: T(bar, 0), i: 'brush', v: 0.7 });
      if (bar >= 2) {
        const mm = mel[bar % 8];
        mm.forEach((m, k) => {
          // Mandolinen-Tremolo
          for (let q = 0; q < 4; q++) ev.push({ t: T(bar, k) + q * beat / 4, i: 'pluck', m: m, d: beat * 0.22, v: q ? 0.35 : 0.6 });
        });
      }
      if (bar >= 8) for (const m of ch) ev.push({ t: T(bar, 0), i: 'strings', m: m + 12, d: beat * 2.8, v: 0.5 });
    }
    ev.sort((a, b) => a.t - b.t);
    return { name: 'trattoria', bpm, beat, length: T(bars, 0), events: ev };
  };
})(typeof window !== 'undefined' ? window : globalThis);
