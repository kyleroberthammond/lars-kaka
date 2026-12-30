// Every sound is generated here, so there are no audio files to load.
const Sound = (() => {
  let ctx, out;
  function audio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createDynamicsCompressor();
      const vol = ctx.createGain();
      vol.gain.value = 0.7;            // kept gentle for little ears
      out.connect(vol).connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);

  // A resonator: makes a buzz sound like it comes out of something.
  function tube(freq, width, sr) {
    const r = Math.exp(-Math.PI * width / sr), c = 2 * r * Math.cos(2 * Math.PI * freq / sr);
    let a = 0, b = 0;
    return x => { const y = x * (1 - r) + c * a - r * r * b; b = a; a = y; return y; };
  }
  function normal(d, peak = 0.85) {
    let m = 0;
    for (const v of d) m = Math.max(m, Math.abs(v));
    if (m) for (let i = 0; i < d.length; i++) d[i] *= peak / m;
    return d;
  }
  // A toot is a flappy train of air puffs. pitch(t) is in Hz, with t from 0 to 1.
  function toot({ dur = .6, pitch = () => 90, wobble = .15, wet = .2, body = 320, gaps = 0 }, sr = 44100) {
    const n = Math.floor(dur * sr), d = new Float32Array(n);
    const low = tube(body, 160, sr), high = tube(body * 3.1, 420, sr);
    let ph = 1, jit = 1, amp = 1, hp = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      ph += pitch(t) * jit / sr;
      if (ph >= 1) { ph %= 1; jit = 1 + rnd(-wobble, wobble); amp = Math.random() < gaps ? .05 : rnd(.65, 1); }
      const puff = amp * (Math.exp(-ph * 7) - .14) + wet * rnd(-1, 1) * Math.exp(-ph * 4) * amp;
      const env = Math.min(1, i / (sr * .012)) * Math.min(1, (n - i) / (sr * .06));
      const v = low(puff) * 9 + high(puff) * 5 + puff * .35;
      hp = .985 * (hp + v - last); last = v;   // removes the rumble you can't hear
      d[i] = hp * env;
    }
    normal(d, 1.6);
    for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i]);
    return normal(d);
  }
  function noise(dur, freq, width, shape, sr = 44100) {
    const n = Math.floor(dur * sr), d = new Float32Array(n);
    let a = 0, b = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n, f = 2 * Math.sin(Math.PI * freq(t) / sr);
      a += f * b; b += f * (rnd(-1, 1) - a - width * b);
      d[i] = b * shape(t);
    }
    return normal(d);
  }
  const mix = (a, b, at = 0, sr = 44100) => {
    const s = Math.floor(at * sr), d = new Float32Array(Math.max(a.length, s + b.length));
    d.set(a); b.forEach((v, i) => d[s + i] += v);
    return normal(d);
  };

  const make = {
    toot() {
      const p = rnd(65, 130), bend = rnd(-.45, .6);
      return toot({ dur: rnd(.35, .95), pitch: t => p * (1 + bend * t + .12 * Math.sin(t * rnd(18, 19))), wobble: rnd(.08, .3), wet: rnd(.1, .5), body: rnd(230, 480), gaps: rnd(0, .15) });
    },
    big: () => toot({ dur: 1.9, pitch: t => 78 - 32 * t + 14 * Math.sin(t * 26), wobble: .3, wet: .4, body: 210, gaps: .12 }),
    squeak: () => toot({ dur: .75, pitch: t => 260 + 420 * t * t + 50 * Math.sin(t * 40), wobble: .04, wet: .05, body: 800 }),
    raspberry: () => toot({ dur: 1.1, pitch: t => 34 + 8 * Math.sin(t * 20), wobble: .35, wet: 1, body: 520 }),
    // A tinkle: soft hiss with lots of tiny drips on top.
    pee() {
      const sr = 44100, dur = rnd(1, 1.5), d = noise(dur, t => 2300 + 500 * Math.sin(t * 9), .8, t => Math.min(1, t * 12) * Math.min(1, (1 - t) * 5));
      for (let k = 0; k < dur * 38; k++) {
        const s = Math.floor(rnd(0, dur - .06) * sr), f = rnd(700, 1900);
        let ph = 0;
        for (let i = 0; i < 1800; i++) { ph += f * (1 + i / 3000) / sr; d[s + i] += .4 * Math.sin(ph * 6.283) * Math.exp(-i / 350); }
      }
      return normal(d, .6);
    },
    burp: () => toot({ dur: .8, pitch: t => 62 + 30 * Math.sin(t * Math.PI), wobble: .2, wet: .15, body: 480, gaps: .08 }),
    plop() {
      const sr = 44100, n = sr * .28, d = new Float32Array(n);
      let ph = 0;
      for (let i = 0; i < n; i++) { const t = i / n; ph += (260 + 900 * t * t) / sr; d[i] = Math.sin(ph * 6.283) * Math.exp(-t * 5) * Math.min(1, i / 200); }
      return mix(d, noise(.3, () => 1800, .9, t => .35 * (1 - t) ** 3), .05);
    },
    flush: () => mix(
      noise(2.4, t => 500 + 1300 * Math.sin(Math.min(1, t * 1.5) * Math.PI) , .7, t => Math.min(1, t * 9) * (1 - t) ** .8),
      toot({ dur: .8, pitch: t => 14 + 16 * t, wobble: .4, wet: .3, body: 380 }), 1.7),
    pop: () => { const d = new Float32Array(3000); let p = 0; for (let i = 0; i < 3000; i++) { p += (500 + i * .35) / 44100; d[i] = Math.sin(p * 6.283) * Math.exp(-i / 600); } return normal(d); },
    tada: () => {
      let d = new Float32Array(1);
      [[262, 0], [330, .16], [392, .32], [523, .48]].forEach(([f, at], i) => { d = mix(d, toot({ dur: i == 3 ? 1.1 : .17, pitch: t => f * (1 + .012 * Math.sin(t * 40)), wobble: .01, wet: .03, body: 700 }), at); });
      return d;
    }
  };
  // Old MacDonald, performed on toots. [note in Hz, beats]
  const G = 196, D = 147, E = 165, B = 247, A = 220;
  const tune = [[G, 1], [G, 1], [G, 1], [D, 1], [E, 1], [E, 1], [D, 2], [B, 1], [B, 1], [A, 1], [A, 1], [G, 3]];

  function start(data, when = 0) {
    const c = audio(), b = c.createBuffer(1, data.length, 44100), s = c.createBufferSource();
    b.copyToChannel(data, 0); s.buffer = b; s.connect(out); s.start(c.currentTime + when);
    return s;
  }
  let playing = [];
  return {
    make, wake: audio,
    play: (name, when) => start(make[name](), when),
    note: n => start(toot({ dur: .22, pitch: () => 110 * 2 ** (n / 7), wobble: .03, wet: .08, body: 420 })),
    song(onNote) {
      this.stopSong();
      let at = .05;
      for (const [f, beats] of tune) {
        playing.push(start(toot({ dur: beats * .3 - .03, pitch: t => f * (1 + .03 * Math.sin(t * 25)), wobble: .02, wet: .08, body: 430 }), at));
        playing.push(setTimeout(onNote, at * 1000));
        at += beats * .3;
      }
      return at;
    },
    stopSong() { playing.forEach(p => typeof p === 'object' && p.stop ? p.stop() : clearTimeout(p)); playing = []; }
  };
})();
