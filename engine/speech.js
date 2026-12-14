// Spoken dialogue: recorded audio when a matching file exists in /audio/,
// otherwise the Web Speech API. Also drives the word-highlighted captions.
import { stage } from './stage.js';
import { wait } from './svg.js';
import { phoneme, canSynthPhoneme, audioCtx } from './sfx.js';

export const speechSettings = { captions: true, volume: 0.8 };
const hooks = { talk() {} };            // (who, on) -> start/stop a puppet's mouth
export function onTalk(fn) { hooks.talk = fn; }

const PITCH = { biscuit: 1.4, narrator: 1.1 };
const RATE = { biscuit: 0.95, narrator: 0.92 };
/** Give a speaker their own voice: setVoice('pip', { pitch: 1, rate: 0.9 }). Characters declare this in their definition. */
export function setVoice(who, v) { if (v.pitch) PITCH[who] = v.pitch; if (v.rate) RATE[who] = v.rate; }

let token = 0, cancelCurrent = null, curWho = null, voice = null, keepAlive = null;
let last = null, replayFn = null, hideTimer = null, wasSpeaking = false;
const audioEl = typeof Audio !== 'undefined' ? new Audio() : null;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

function pickVoice() {
  const all = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  if (!all.length) return;
  const en = all.filter((v) => /^en[-_]?/i.test(v.lang));
  const local = en.filter((v) => v.localService);
  const pool = local.length ? local : en;
  const prefer = ['Samantha', 'Ava', 'Allison', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Zira', 'Karen', 'Moira'];
  voice = prefer.map((n) => pool.find((v) => v.name.includes(n))).find(Boolean)
    || pool.find((v) => /US/i.test(v.lang)) || pool[0] || all[0] || null;
}

/** Must be called from the first tap: unlocks speech and audio on iOS. */
export function unlockSpeech() {
  if (window.speechSynthesis) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* ignore */ }
  }
  if (audioEl) { audioEl.src = SILENCE; const p = audioEl.play(); if (p && p.catch) p.catch(() => {}); }
}

// ---- recorded audio lookup: audio/<id>.mp3, probed once and remembered ----
// Single words, numbers and letter sounds are normally in Biscuit's voice.
// When another character says them (Clementine in Signal Light), a clip in
// that character's folder is used if there is one: audio/clementine/word_bug.mp3.
const found = new Map();
const fetchClip = (url) => fetch(url)
  .then((r) => (r.ok && !/text\/html/.test(r.headers.get('content-type') || '') ? r.blob() : null))
  .then((b) => (b && b.size > 200 ? { url: URL.createObjectURL(b), blob: b } : null))
  .catch(() => null);
function probe(id, who) {
  const own = who && who !== 'biscuit' && /^(word|num|ph)_/.test(id);
  const key = own ? `${who}/${id}` : id;
  if (!found.has(key)) found.set(key, own ? fetchClip(`audio/${who}/${id}.mp3`).then((u) => u || probe(id)) : fetchClip(`audio/${id}.mp3`));
  return found.get(key);
}

// ---- recorded audio: skip the silence at each end ----
// Voice generators leave a little silence before and after every clip. In a line stitched from
// several clips ("The" + "fig" + "costs" + "48" + "cents!") those silences add up to long gaps.
// Each clip is decoded once, the quiet lead-in and tail are measured, and only the part with
// sound in it is played. Nothing is cut out of the middle and the files are not changed.
const TRIM = { lead: 0.02, tail: 0.07, floor: 0.012, rel: 0.05, gap: 45, pause: 190 };  // seconds, levels, ms
const BUF_KEEP = 40;                    // decoded clips kept in memory (older ones are decoded again when needed)
const bufOrder = [];
function measure(buf) {
  const sr = buf.sampleRate, win = Math.max(1, Math.round(sr * 0.01)), n = Math.floor(buf.length / win);
  if (n < 3) return [0, buf.duration];
  const level = new Float32Array(n);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let w = 0; w < n; w++) { let s = 0; for (let i = w * win, e = i + win; i < e; i++) s += d[i] * d[i]; level[w] = Math.max(level[w], Math.sqrt(s / win)); }
  }
  let peak = 0; for (let w = 0; w < n; w++) peak = Math.max(peak, level[w]);
  const th = Math.max(TRIM.floor, peak * TRIM.rel);
  let a = 0, b = n - 1;
  while (a < n && level[a] < th) a++;
  while (b > a && level[b] < th) b--;
  if (a >= n) return [0, buf.duration];           // silent clip: leave it alone
  return [Math.max(0, a * win / sr - TRIM.lead), Math.min(buf.duration, (b + 1) * win / sr + TRIM.tail)];
}
function decode(ac, bytes) {
  return new Promise((res, rej) => { const p = ac.decodeAudioData(bytes, res, rej); if (p && p.catch) p.catch(rej); });
}
/** Decoded audio for a clip (or null: then the plain audio element plays the whole file). */
function ready(clip) {
  const ac = audioCtx();
  if (!clip || !ac || ac.state !== 'running' || clip.bad) return Promise.resolve(null);
  if (clip.buf) return Promise.resolve(clip.buf);
  if (!clip.loading) {
    clip.loading = clip.blob.arrayBuffer().then((bytes) => decode(ac, bytes)).then((buf) => {
      if (!clip.trim) clip.trim = measure(buf);
      clip.buf = buf; clip.loading = null;
      bufOrder.push(clip);
      while (bufOrder.length > BUF_KEEP) bufOrder.shift().buf = null;
      return buf;
    }).catch(() => { clip.bad = true; clip.loading = null; return null; });
  }
  return clip.loading;
}

// ---- captions ----
function buildTokens(segs) {
  const toks = [];
  segs.forEach((s, si) => {
    const spoken = String(s.text).trim().split(/\s+/);
    if (s.show !== undefined) toks.push({ text: s.show, n: spoken.length, chars: s.text.length, seg: si });
    else spoken.forEach((w) => toks.push({ text: w, n: 1, chars: w.length, seg: si }));
  });
  toks.forEach((t) => { t.ms = 120 + 62 * t.chars + (/[.,!?]$/.test(t.text) ? 230 : 0); });
  return toks;
}
function renderCaption(toks) {
  const c = stage.captions;
  clearTimeout(hideTimer);
  c.textContent = '';
  toks.forEach((t) => {
    const sp = document.createElement('span');
    sp.textContent = t.text;
    c.appendChild(sp);
    c.appendChild(document.createTextNode(' '));
    t.span = sp;
  });
  c.classList.toggle('off', !speechSettings.captions);
  c.classList.add('on');
}
function highlight(toks, i) {
  toks.forEach((t, j) => t.span.classList.toggle('now', j === i));
}
/** Highlight tokens on estimated timing. Returns a cancel function. */
function schedule(toks, from, to, totalMs) {
  const part = toks.slice(from, to);
  const sum = part.reduce((a, t) => a + t.ms, 0) || 1;
  let at = 0;
  const ids = part.map((t, k) => {
    const id = setTimeout(() => highlight(toks, from + k), at);
    at += (t.ms / sum) * totalMs;
    return id;
  });
  return () => ids.forEach(clearTimeout);
}

// ---- output: text-to-speech ----
function tts(who, text, toks, from, to) {
  return new Promise((res) => {
    const rate = RATE[who] || 0.92;
    const est = toks.slice(from, to).reduce((a, t) => a + t.ms, 0) / rate;
    let done = false, unsched = null, startT = null, dog = null;
    const finish = (ok) => {
      if (done) return;
      done = true; clearTimeout(startT); clearTimeout(dog); if (unsched) unsched();
      cancelCurrent = null; res(ok);
    };
    const begin = () => { if (!unsched && !done) unsched = schedule(toks, from, to, est); };
    cancelCurrent = () => finish(false);
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance || speechSettings.volume <= 0) {
      begin(); dog = setTimeout(() => finish(true), est + 250); return;   // silent mode: captions only
    }
    const u = keepAlive = new SpeechSynthesisUtterance(text);
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
    u.rate = rate; u.pitch = PITCH[who] || 1; u.volume = speechSettings.volume;
    // map character offsets back to caption tokens for exact word highlighting
    const starts = []; text.replace(/\S+/g, (m, off) => { starts.push(off); return m; });
    const wordTok = []; for (let i = from; i < to; i++) for (let k = 0; k < toks[i].n; k++) wordTok.push(i);
    let heard = false;
    u.onstart = () => { heard = true; begin(); };
    u.onboundary = (e) => {
      if (e.name && e.name !== 'word') return;
      if (unsched) unsched(); unsched = () => {};
      let w = 0; while (w + 1 < starts.length && starts[w + 1] <= e.charIndex) w++;
      highlight(toks, wordTok[Math.min(w, wordTok.length - 1)]);
    };
    u.onend = () => finish(true);
    u.onerror = () => { if (!done) { begin(); clearTimeout(dog); dog = setTimeout(() => finish(true), est); } };
    // speech never started (no voice installed, or blocked): run the captions alone
    // (if the device says it is speaking, trust it and wait for the real end instead)
    startT = setTimeout(() => { if (!heard && !synth.speaking && !synth.pending) { begin(); clearTimeout(dog); dog = setTimeout(() => finish(true), est + 300); } }, 1200);
    dog = setTimeout(() => finish(true), est * 2 + 4000); // some devices never fire "end"
    try { synth.speak(u); } catch (e) { u.onerror(); }
  });
}

// ---- output: recorded clip ----
function playClip(clip, toks, from, to) {
  const ac = audioCtx(), url = clip.url;
  if (clip.buf && ac && ac.state === 'running') {
    return new Promise((res) => {
      const [t0, t1] = clip.trim, dur = Math.max(0.03, t1 - t0);
      const src = ac.createBufferSource(), g = ac.createGain();
      src.buffer = clip.buf; g.gain.value = speechSettings.volume;
      src.connect(g); g.connect(ac.destination);
      let done = false;
      const unsched = schedule(toks, from, to, dur * 1000);
      const finish = (ok) => { if (done) return; done = true; clearTimeout(dog); unsched(); src.onended = null; cancelCurrent = null; res(ok); };
      const dog = setTimeout(() => finish(true), dur * 1000 + 400);   // in case "ended" never fires
      cancelCurrent = () => { try { src.stop(); } catch (e) { /* not started */ } finish(false); };
      src.onended = () => finish(true);
      try { src.start(0, t0, dur); } catch (e) { finish(true); }
    });
  }
  return new Promise((res) => {
    let done = false, unsched = null;
    const finish = (ok) => { if (done) return; done = true; if (unsched) unsched(); audioEl.onended = audioEl.onerror = null; cancelCurrent = null; res(ok); };
    cancelCurrent = () => { audioEl.pause(); finish(false); };
    audioEl.src = url; audioEl.volume = speechSettings.volume;
    const est = toks.slice(from, to).reduce((a, t) => a + t.ms, 0);
    audioEl.onloadedmetadata = () => { if (unsched) unsched(); unsched = schedule(toks, from, to, isFinite(audioEl.duration) ? audioEl.duration * 1000 : est); };
    audioEl.onended = () => finish(true);
    audioEl.onerror = () => finish(true);
    unsched = schedule(toks, from, to, est);
    const p = audioEl.play(); if (p && p.catch) p.catch(() => finish(true));
  });
}

/** True while a line is being spoken (or about to be). */
export function isSpeaking() { return curWho !== null || cancelCurrent !== null; }

// ---- output: synthesized letter sound (see sfx.js) ----
function playSynth(name, toks, from) {
  return new Promise((res) => {
    const h = phoneme(name);
    if (!h) { res(true); return; }
    highlight(toks, from);
    let done = false;
    const finish = (ok) => { if (done) return; done = true; clearTimeout(timer); cancelCurrent = null; res(ok); };
    const timer = setTimeout(() => finish(true), h.ms + 60);
    cancelCurrent = () => { h.stop(); finish(false); };
  });
}

export function stopSpeech() {
  token++;
  if (cancelCurrent) { wasSpeaking = true; cancelCurrent(); }
  if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) { wasSpeaking = true; speechSynthesis.cancel(); }
  if (curWho) { hooks.talk(curWho, false); curWho = null; }
}

/**
 * Speak a line made of segments: [{id, text, show?}].
 * `id` names an optional recording, `text` is what text-to-speech says,
 * `show` overrides the caption (used for letter sounds).
 * Resolves true if it finished, false if something interrupted it.
 */
export async function speak(who, segs, opts = {}) {
  stopSpeech();
  const my = token;
  if (!opts.noReplay) last = { who, segs };
  const toks = buildTokens(segs);
  renderCaption(toks);
  const urls = await Promise.all(segs.map((s) => (s.id ? Promise.race([probe(s.id, who), wait(450).then(() => null)]) : null)));
  await Promise.race([Promise.all(urls.map(ready)), wait(1500)]);   // decode this line's clips up front so they play back to back
  if (wasSpeaking) { wasSpeaking = false; await wait(70); }  // let cancel() settle before speaking again
  if (my !== token) return false;
  curWho = who; hooks.talk(who, true);
  let ok = true;
  // Each segment plays as a recording, a synthesized letter sound, or text-to-speech.
  // Neighbouring text-to-speech segments are spoken together so sentences flow.
  const mode = segs.map((s, i) => (urls[i] ? 'clip' : s.synth && speechSettings.volume > 0 && canSynthPhoneme(s.synth) ? 'synth' : 'tts'));
  const tokRange = (i) => { const from = toks.findIndex((t) => t.seg === i); let to = from; while (to < toks.length && toks[to].seg === i) to++; return [from, to]; };
  for (let i = 0; i < segs.length && ok && my === token;) {
    const [from, to] = tokRange(i);
    if (mode[i] === 'clip') {
      ok = await playClip(urls[i], toks, from, to);
      // a short breath between clips; a longer one after a comma or the end of a sentence
      if (ok && i + 1 < segs.length && urls[i].buf) await wait(/[.,!?]$/.test(String(segs[i].text).trim()) ? TRIM.pause : TRIM.gap);
      i++;
    }
    else if (mode[i] === 'synth') { ok = await playSynth(segs[i].synth, toks, from); if (ok && i + 1 < segs.length) await wait(90); i++; }
    else {
      let j = i; while (j + 1 < segs.length && mode[j + 1] === 'tts') j++;
      ok = await tts(who, segs.slice(i, j + 1).map((s) => s.text).join(' '), toks, from, tokRange(j)[1]);
      i = j + 1;
    }
  }
  if (my !== token) return false;
  hooks.talk(who, false); curWho = null;
  highlight(toks, -1);
  hideTimer = setTimeout(() => stage.captions.classList.remove('on'), 900);
  return ok;
}

export function setReplay(fn) { replayFn = fn; }
export function replay() {
  if (replayFn) return replayFn();
  if (last) return speak(last.who, last.segs);
  return Promise.resolve(false);
}
