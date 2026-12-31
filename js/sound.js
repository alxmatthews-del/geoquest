/* Small sounds made in code. Off until you turn them on. */
(function () {
  const G = window.G; let ac = null, rain = null;
  const ctx = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state === 'suspended') ac.resume(); return ac; };
  function tone(f, t, d, type, v, to) {
    const a = ac, o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v || .12, s + .012); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    o.connect(g); g.connect(a.destination); o.start(s); o.stop(s + d + .03);
  }
  function puff(t, d, v, f) {
    const a = ac, n = a.sampleRate * d, b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; q.type = 'bandpass'; q.frequency.value = f || 900; g.gain.value = v || .2; s.connect(q); q.connect(g); g.connect(a.destination); s.start(a.currentTime + t);
  }
  const S = {
    tick: () => tone(620, 0, .06, 'triangle', .07),
    ok: () => { tone(523, 0, .16, 'triangle', .13); tone(659, .08, .16, 'triangle', .13); tone(784, .16, .3, 'triangle', .13); },
    no: () => { tone(300, 0, .16, 'sine', .13, 240); tone(240, .13, .22, 'sine', .11, 205); },
    coin: () => { tone(1180, 0, .09, 'square', .035); tone(1570, .07, .22, 'square', .035); },
    pop: () => { puff(0, .16, .32, 700); tone(260, 0, .12, 'sine', .14, 520); },
    drop: () => tone(760, 0, .13, 'sine', .11, 1300),
    pour: () => { tone(420, 0, .16, 'sine', .11, 700); tone(560, .06, .14, 'sine', .07, 900); },
    step: () => puff(0, .07, .07, 1300 + Math.random() * 500),
    hop: () => tone(420, 0, .12, 'sine', .1, 760),
    door: () => { puff(0, .1, .18, 420); tone(1318, .06, .3, 'sine', .07); tone(1046, .2, .4, 'sine', .06); },
    splash: () => { puff(0, .3, .3, 1500); tone(500, 0, .2, 'sine', .08, 180); },
    voice: n => tone(330 * Math.pow(2, n / 12), 0, .075, 'triangle', .06, 330 * Math.pow(2, (n + 2) / 12)),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .34, 'triangle', .12))
  };
  G.snd = (n, x) => { if (G.quiet || !G.S || !G.S.set.sound || !ctx()) return; try { S[n] && S[n](x); } catch (e) {} };
  G.rain = on => {
    if (rain) { try { rain.stop(); } catch (e) {} rain = null; }
    if (!on || !ctx()) return;
    const a = ac, n = a.sampleRate * 3, b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = .96 * l + .04 * w; c[i] = l * 2.2 + (Math.random() < .0006 ? w * .5 : 0); }
    rain = a.createBufferSource(); const g = a.createGain(); rain.buffer = b; rain.loop = true; g.gain.value = .075; rain.connect(g); g.connect(a.destination); rain.start();
  };
  /* a quiet tune for each place. l: how awake the place is, 0 to 1. More of the tune plays as the place wakes up */
  let song = null;
  G.tune = (notes, root, l) => {
    if (song) { clearInterval(song.i); song = null; } if (!notes || G.quiet || !G.S.set.sound || !ctx()) return;
    const f = n => root * Math.pow(2, n / 12), s = song = { k: 0, l: l || 0 };
    s.i = setInterval(() => { if (document.hidden || G.quiet || !G.S.set.sound) return; const n = notes[s.k % notes.length], bar = s.k % (notes.length * 2); if (s.k % 2 === 0 || s.l > .35) tone(f(n), 0, .5, 'triangle', .022 + .014 * s.l); if (bar === 0) tone(f(0) / 2, 0, 1.6, 'sine', .035); if (s.l > .6 && s.k % 3 === 0) tone(f(n) * 2, .12, .3, 'sine', .014); if (s.l >= 1 && s.k % 4 === 2) tone(f(notes[(s.k + 2) % notes.length]) * 1.5, 0, .4, 'sine', .014); s.k++; }, 430);
  };
  G.tuneLevel = l => { if (song) song.l = l; };
  G.note = n => { if (G.quiet || !G.S.set.sound || !ctx()) return; tone(392 * Math.pow(2, n / 12), 0, .5, 'triangle', .11); tone(784 * Math.pow(2, n / 12), .02, .4, 'sine', .04); };
  /* no sound at all while you sit an exam paper */
  G.hush = on => { if (!!G.quiet === on) return; G.quiet = on; if (on) G.rain(false); };
  G.setSound = on => { G.S.set.sound = on; G.save(); G.rain(on); if (!on) G.tune(null); else if (G.town) G.town.music(); if (on) G.snd('ok'); };
  document.addEventListener('pointerdown', () => { if (G.S && G.S.set.sound && !rain && !G.quiet) G.rain(true); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.rain(false); });
})();
