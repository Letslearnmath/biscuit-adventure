// The complete list of recording files the game can play, built from the game's own data.
// voice-list.html shows it as a table; engine/preload.js uses it to download every recording
// in the background so each line plays instantly (and offline).
// Each entry: { file (inside audio/), who, kind, text, notes, area }. `area` is a dialogue area
// name for whole lines, or 'shared' for single words, numbers and letter sounds.
import common from './dialogue/common.js';
import village from './dialogue/village.js';
import cliffs from './dialogue/cliffs.js';
import sky from './dialogue/sky.js';
import meadow from './dialogue/meadow.js';
import under from './dialogue/under.js';
import garden from './dialogue/garden.js';
import { WORDS, RHYMES, PHONEMES } from './words.js';
import { FOODS } from './foods.js';

export function voiceFiles() {
  const rows = [];
  const add = (file, who, kind, text, notes = '', area = 'shared') => rows.push({ file, who, kind, text, notes, area });

  // 1. Whole lines and carrier phrases
  const areas = { common, village, cliffs, sky, meadow, under, garden };
  for (const [area, lines] of Object.entries(areas)) {
    for (const [id, [who, text]] of Object.entries(lines)) {
      const fragment = !/[.!?]$/.test(text) || /^[a-z]/.test(text);
      add(`${id}.mp3`, who, fragment ? 'phrase (part of a sentence)' : 'line', text, fragment ? `${area}: joined with a word or number` : area, area);
    }
  }

  // 2. Single words used inside generated sentences
  const words = new Set();
  WORDS.forEach((w) => words.add(w.w));
  RHYMES.forEach((f) => f.say.forEach((w) => words.add(w)));
  Object.values(FOODS).forEach((f) => { words.add(f.name); words.add(f.plural); if (f.color) words.add(f.color); });
  ['red', 'blue', 'yellow', 'green', 'big', 'little', 'up', 'down', 'go', 'to', 'the', 'cloud', 'tree', 'star', 'kite', 'sun', 'past', 'then', 'first',   // Cloud Map
    'add', 'and', 'one', 'two', 'three', 'four', 'five', 'chop', 'crush', 'fetch', 'mash', 'chill', 'fresh',                                           // Recipe Cards
    'penny', 'pennies', 'nickel', 'nickels', 'dime', 'dimes', 'quarter', 'quarters',                                                                  // Make Change
    'light', 'flower', 'by', 'pond', 'gate'].forEach((w) => words.add(w));                                                                            // Glow Flowers
  const clemWords = new Set([...RHYMES.flatMap((f) => [...f.pics, ...f.say]), ...WORDS.filter((w) => !w.tags.includes('silent-e')).map((w) => w.w)]);
  [...words].sort().forEach((w) => add(`word_${w}.mp3`, 'biscuit', 'word', w, clemWords.has(w) ? 'also used by Clementine' : ''));

  // 3. Numbers
  for (let n = 0; n <= 100; n++) add(`num_${n}.mp3`, 'biscuit', 'number', String(n));

  // 4. Letter sounds
  const hint = { a: 'short a, as in cat', e: 'short e, as in hen', i: 'short i, as in pig', o: 'short o, as in dog', u: 'short u, as in sun',
    A: 'say the letter name "ay", as in cake', E: 'say the letter name "ee" (not used by any word yet)', I: 'say the letter name "eye", as in bike', O: 'say the letter name "oh", as in rope', U: 'say the letter name "you", as in cube',
    sh: 'as in ship', ch: 'as in chip', th: 'as in moth', ll: 'as in shell', ck: 'as in chick', ar: 'as in star', c: 'hard c, as in cat', x: 'ks, as in fox' };
  const phFile = (p) => (/^[AEIOU]$/.test(p) ? `ph_long_${p.toLowerCase()}` : `ph_${p}`);   // same rule as engine/dialogue.js
  for (const p of Object.keys(PHONEMES)) add(`${phFile(p)}.mp3`, 'biscuit', 'letter sound', /^[AEIOU]$/.test(p) ? `long ${p.toLowerCase()}` : `/${p}/`, /^[AEIOU]$/.test(p) ? `${hint[p]}; used in Station Signs, 2nd grade` : `just the sound, no "uh": ${hint[p] || `as in the start of a word with ${p}`}; also used by Clementine`);

  // 5. Clementine's own copies (optional): Signal Light is spoken by her
  [...clemWords].sort().forEach((w) => add(`clementine/word_${w}.mp3`, 'clementine', 'word (optional)', w, 'Signal Light; falls back to the Biscuit clip', 'cliffs'));
  for (const p of Object.keys(PHONEMES)) if (p === p.toLowerCase()) add(`clementine/ph_${p}.mp3`, 'clementine', 'letter sound (optional)', `/${p}/`, 'Signal Light; falls back to the Biscuit clip', 'cliffs');
  return rows;
}
