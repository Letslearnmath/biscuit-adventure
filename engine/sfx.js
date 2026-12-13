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
  thud() { tone(140, 0, 0.14, { to: 60, gain: 0.4 }); },
  creak() { tone(220, 0, 0.3, { type: 'sawtooth', to: 330, gain: 0.05 }); },
  scale() { SCALE.forEach((f, i) => tone(f, i * 0.1, 0.25, { type: 'triangle', gain: 0.14 })); },
};

/** Play a named effect: sfx('boing'). sfx('note', i) plays scale note i. */
export function sfx(name, arg) {
  if (!ctx || ctx.state !== 'running') return;
  try {
    if (name === 'note') tone(SCALE[arg % SCALE.length], 0, 0.6, { type: 'triangle', gain: 0.2 });
    else if (SOUNDS[name]) SOUNDS[name]();
  } catch (e) { /* audio is never worth crashing for */ }
}
