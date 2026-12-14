// Sound effects synthesized with the Web Audio API. No audio files needed.
let ctx = null, master = null, vol = 0.8;

export function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = vol;
    master.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume();
}
/** The shared audio context (null until the first tap). Recorded voice clips play through it too. */
export const audioCtx = () => ctx;
export function setSfxVolume(v) { vol = v; if (master) master.gain.value = v; }

function tone(f, at, dur, { type = 'sine', to = 0, gain = 0.22 } = {}) {
  const t0 = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

let noiseBuf = null;
function noise(at, dur, { type = 'lowpass', f = 1000, to = 0, gain = 0.2 } = {}) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t0 = ctx.currentTime + at;
  const s = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; flt.type = type;
  flt.frequency.setValueAtTime(f, t0);
  if (to) flt.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(flt); flt.connect(g); g.connect(master);
  s.start(t0); s.stop(t0 + dur + 0.05);
}

const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047];
const SOUNDS = {
  boing() { tone(170, 0, 0.14, { to: 420 }); tone(420, 0.12, 0.2, { to: 260 }); },
  pop() { tone(700, 0, 0.09, { to: 220, gain: 0.3 }); },
  chime() { tone(880, 0, 0.5, { gain: 0.18 }); tone(1320, 0.1, 0.6, { gain: 0.16 }); },
  ding() { tone(1568, 0, 0.9, { gain: 0.22 }); tone(3136, 0, 0.4, { gain: 0.06 }); },
  sparkle() { for (let i = 0; i < 6; i++) tone(1200 + Math.random() * 1600, i * 0.05, 0.22, { type: 'triangle', gain: 0.1 }); },
  whoosh() { noise(0, 0.45, { type: 'bandpass', f: 300, to: 2400, gain: 0.3 }); },
  oops() { tone(330, 0, 0.16, { type: 'triangle', to: 250 }); tone(240, 0.16, 0.24, { type: 'triangle', to: 170 }); },
  tada() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.5, { type: 'triangle', gain: 0.16 })); tone(1568, 0.36, 0.7, { gain: 0.1 }); },
  step() { tone(230, 0, 0.05, { to: 180, gain: 0.07 }); },
  rattle() { for (let i = 0; i < 4; i++) noise(i * 0.06, 0.05, { type: 'highpass', f: 2500, gain: 0.12 }); },
  splash() { noise(0, 0.4, { f: 1800, to: 300, gain: 0.35 }); tone(500, 0, 0.12, { to: 900, gain: 0.08 }); },
  sneeze() { tone(300, 0, 0.3, { to: 700, type: 'triangle', gain: 0.12 }); noise(0.3, 0.3, { type: 'highpass', f: 1500, gain: 0.4 }); },
  crow() { tone(520, 0, 0.14, { type: 'sawtooth', to: 700, gain: 0.1 }); tone(700, 0.16, 0.12, { type: 'sawtooth', gain: 0.1 }); tone(880, 0.3, 0.14, { type: 'sawtooth', gain: 0.1 }); tone(880, 0.46, 0.5, { type: 'sawtooth', to: 560, gain: 0.1 }); },
  tweet() { tone(2200, 0, 0.09, { to: 3200, gain: 0.12 }); tone(2400, 0.13, 0.09, { to: 3400, gain: 0.12 }); },
  mew() { tone(720, 0, 0.12, { to: 1150, gain: 0.14 }); tone(1150, 0.12, 0.28, { to: 760, gain: 0.14 }); },
  toot() { tone(98, 0, 0.9, { type: 'sawtooth', gain: 0.16 }); tone(147, 0, 0.9, { type: 'sawtooth', gain: 0.1 }); },
  blip() { tone(1046, 0, 0.12, { type: 'triangle', gain: 0.14 }); },
  click() { tone(1800, 0, 0.03, { type: 'square', gain: 0.06 }); tone(1500, 0.07, 0.03, { type: 'square', gain: 0.06 }); },
  squeak() { tone(1900, 0, 0.08, { to: 2600, gain: 0.1 }); tone(2300, 0.1, 0.08, { to: 2900, gain: 0.1 }); },
  rain() { noise(0, 1.5, { type: 'highpass', f: 2500, gain: 0.14 }); for (let i = 0; i < 10; i++) tone(900 + Math.random() * 900, i * 0.14, 0.05, { gain: 0.05 }); },
  snore() { tone(90, 0, 0.8, { type: 'sawtooth', to: 70, gain: 0.12 }); tone(520, 1.0, 0.7, { to: 760, gain: 0.07 }); },
  baa() { for (let i = 0; i < 6; i++) tone(430 + (i % 2) * 34, i * 0.09, 0.1, { type: 'sawtooth', gain: 0.09 }); },
  honk() { tone(330, 0, 0.22, { type: 'square', gain: 0.1 }); tone(392, 0, 0.22, { type: 'square', gain: 0.1 }); tone(330, 0.3, 0.3, { type: 'square', gain: 0.1 }); tone(392, 0.3, 0.3, { type: 'square', gain: 0.1 }); },
  munch() { for (let i = 0; i < 4; i++) noise(i * 0.16, 0.08, { type: 'bandpass', f: 900, gain: 0.3 }); },
  hoot() { tone(392, 0, 0.22, { gain: 0.14 }); tone(330, 0.3, 0.5, { to: 300, gain: 0.14 }); },
  croak() { for (let i = 0; i < 5; i++) tone(150 + (i % 2) * 40, i * 0.07, 0.07, { type: 'square', gain: 0.07 }); },
  thud() { tone(140, 0, 0.14, { to: 60, gain: 0.4 }); },
  creak() { tone(220, 0, 0.3, { type: 'sawtooth', to: 330, gain: 0.05 }); },
  scale() { SCALE.forEach((f, i) => tone(f, i * 0.1, 0.25, { type: 'triangle', gain: 0.14 })); },
};

/** Play a named effect: sfx('boing'). sfx('note', i) plays scale note i. */
export function sfx(name, arg) {
  if (!ctx || ctx.state !== 'running') return;
  try {
    if (name === 'note') tone(SCALE[arg % SCALE.length], 0, 0.6, { type: 'triangle', gain: 0.2 });
    else if (name === 'moo') { const f = [147, 185, 220][arg % 3]; tone(f, 0, 1.1, { type: 'sawtooth', to: f * 0.94, gain: 0.1 }); tone(f * 2, 0, 1.1, { to: f * 1.9, gain: 0.05 }); }
    else if (SOUNDS[name]) SOUNDS[name]();
  } catch (e) { /* audio is never worth crashing for */ }
}

// =====================================================================
//  Synthesized letter sounds
//  Text-to-speech cannot say an isolated /s/ or /sh/ (it spells out
//  "S, S, S"), and has no word for short a or short i. These few sounds are
//  built here instead: hisses from filtered noise, vowels from a buzz passed
//  through three formant filters. A recording in /audio/ph_<sound>.mp3 still
//  takes priority over all of this.
// =====================================================================
const noiseFor = new WeakMap();
function noiseBuffer(ac) {
  if (!noiseFor.has(ac)) {
    const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseFor.set(ac, b);
  }
  return noiseFor.get(ac);
}
function envelope(ac, t0, dur, peak, attack, release) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + attack);
  g.gain.setValueAtTime(peak, t0 + dur - release);
  g.gain.linearRampToValueAtTime(0, t0 + dur);
  return g;
}
// a hiss: noise -> filters -> envelope
function hiss(ac, dest, t0, { dur, filters, gain, attack = 0.05, release = 0.1 }) {
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(ac); src.loop = true;
  let node = src;
  for (const [type, f, q] of filters) {
    const flt = ac.createBiquadFilter();
    flt.type = type; flt.frequency.value = f; flt.Q.value = q || 0.7;
    node.connect(flt); node = flt;
  }
  const env = envelope(ac, t0, dur, gain, attack, release);
  node.connect(env); env.connect(dest);
  src.start(t0); src.stop(t0 + dur + 0.02);
  return [src];
}
// a short vowel: sawtooth buzz -> three parallel formant band-passes -> envelope
function vowel(ac, dest, t0, formants, dur = 0.34) {
  const osc = ac.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(255, t0);
  osc.frequency.linearRampToValueAtTime(215, t0 + dur);
  const env = envelope(ac, t0, dur, 1.0, 0.03, 0.09);
  const tilt = ac.createBiquadFilter(); tilt.type = 'lowpass'; tilt.frequency.value = 4200;
  formants.forEach(([f, level, q]) => {
    const bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; g.gain.value = level;
    osc.connect(bp); bp.connect(g); g.connect(tilt);
  });
  tilt.connect(env); env.connect(dest);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
  return [osc];
}
const PHONEME_SYNTH = {
  s: (ac, d, t) => ({ dur: 0.42, src: hiss(ac, d, t, { dur: 0.42, gain: 0.3, filters: [['highpass', 4300, 0.8], ['highpass', 3000, 0.7], ['lowpass', 9500, 0.7]] }) }),
  sh: (ac, d, t) => ({ dur: 0.42, src: hiss(ac, d, t, { dur: 0.42, gain: 0.42, filters: [['bandpass', 2900, 1.1], ['highpass', 1500, 0.7]] }) }),
  f: (ac, d, t) => ({ dur: 0.38, src: hiss(ac, d, t, { dur: 0.38, gain: 0.085, filters: [['highpass', 1100, 0.5], ['lowpass', 9500, 0.5]] }) }),
  th: (ac, d, t) => ({ dur: 0.38, src: hiss(ac, d, t, { dur: 0.38, gain: 0.1, filters: [['bandpass', 5600, 0.5], ['highpass', 1800, 0.6]] }) }),
  // x = /ks/: a short "k" burst, then a hiss
  x: (ac, d, t) => ({ dur: 0.44, src: [...hiss(ac, d, t, { dur: 0.05, gain: 0.5, attack: 0.004, release: 0.03, filters: [['bandpass', 1900, 2]] }),
    ...hiss(ac, d, t + 0.09, { dur: 0.35, gain: 0.3, filters: [['highpass', 4300, 0.8], ['highpass', 3000, 0.7], ['lowpass', 9500, 0.7]] })] }),
  // short a as in "cat", short i as in "pig" (formant frequency, level, sharpness)
  a: (ac, d, t) => ({ dur: 0.34, src: vowel(ac, d, t, [[860, 1, 6], [2050, 0.9, 9], [2850, 0.45, 9]]) }),
  i: (ac, d, t) => ({ dur: 0.3, src: vowel(ac, d, t, [[430, 1, 5], [2480, 1.4, 10], [3070, 0.8, 10]], 0.3) }),
};

/** Build a letter sound into any audio context (used directly by tests). */
export function buildPhoneme(ac, dest, name, t0) { return PHONEME_SYNTH[name] ? PHONEME_SYNTH[name](ac, dest, t0) : null; }
export const canSynthPhoneme = (name) => !!(ctx && ctx.state === 'running' && PHONEME_SYNTH[name]);

/** Play a synthesized letter sound now. Returns { ms, stop() } or null if unavailable. */
export function phoneme(name) {
  if (!canSynthPhoneme(name)) return null;
  const out = ctx.createGain();
  out.gain.value = 1; out.connect(master);
  const built = buildPhoneme(ctx, out, name, ctx.currentTime + 0.02);
  return {
    ms: built.dur * 1000 + 40,
    stop() { try { out.gain.setTargetAtTime(0, ctx.currentTime, 0.01); built.src.forEach((n) => n.stop(ctx.currentTime + 0.05)); } catch (e) { /* already stopped */ } },
  };
}
