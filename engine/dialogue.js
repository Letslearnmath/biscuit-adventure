// Dialogue registry. Every line has a unique ID so a recording named
// audio/<id>.mp3 can replace text-to-speech with no code changes.
import { speak } from './speech.js';
import { PHONEMES, SYNTH_PHONEMES } from '../data/words.js';

const LINES = {};   // id -> [speaker, text]
export function registerLines(map) { Object.assign(LINES, map); }
export function allLines() { return LINES; }

// Segment builders for generated lines (carrier phrase + word/number/sound clips).
export const L = (id) => ({ id, text: LINES[id] ? LINES[id][1] : id });
export const Wd = (w, suffix = '', capital = false) => ({ id: `word_${w}`, text: w + suffix, show: (capital ? w[0].toUpperCase() + w.slice(1) : w) + suffix });
export const Nm = (n, suffix = '') => ({ id: `num_${n}`, text: String(n) + suffix });
// Long vowels are written as capitals in the word bank ("c A k" = cake). Their clips are named
// ph_long_a ... ph_long_u, because ph_A.mp3 and ph_a.mp3 would be the same file on most computers.
export const phId = (p) => (/^[AEIOU]$/.test(p) ? `ph_long_${p.toLowerCase()}` : `ph_${p}`);
export const Ph = (p) => ({ id: phId(p), text: PHONEMES[p] || p, show: p.toLowerCase(), synth: SYNTH_PHONEMES.has(p) ? p : undefined });

/** say('line_id') · say(['id1','id2']) · say({who, segs}). Resolves false if interrupted. */
export async function say(what, opts) {
  if (typeof what === 'string') {
    const line = LINES[what];
    return speak(line ? line[0] : 'biscuit', [L(what)], opts);
  }
  if (Array.isArray(what)) {
    for (const id of what) { if (!(await say(id, opts))) return false; }
    return true;
  }
  return speak(what.who || 'biscuit', what.segs, opts);
}
