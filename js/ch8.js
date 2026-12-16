/* WIR ZWEI – Kapitel 8 (Platzhalter, wird ersetzt) */
(function (g) {
  'use strict';
  const Z = g.WZ;
  (Z.FILES = Z.FILES || {}).ch8 = 7;
  const F = Z.fx;
  const Ch = {}; (Z.chapters = Z.chapters || {})[8] = Ch;
  let t = 0, done = false;
  Ch.start = () => { t = 0; done = false; F.clear(); F.clearFloats(); Z.audio.stop(); };
  Ch.update = (dt) => { t += dt; if (t > 4) done = true; };
  Ch.draw = (c) => { c.fillStyle = '#1a0610'; c.fillRect(0, 0, 1920, 1080); };
  Ch.drawUI = (c) => F.titleCard(c, 8, 'In Arbeit', '…', Math.min(1, t / 4));
  Ch.isDone = () => done;
  Ch.results = () => ({ stars: 1, kicker: 'Kapitel 8', caption: '', stats: [] });
  Ch.pause = () => {}; Ch.resume = () => {}; Ch.stop = () => {};
})(typeof window !== 'undefined' ? window : globalThis);
