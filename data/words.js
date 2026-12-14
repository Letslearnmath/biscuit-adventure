// Word bank. Every word is decodable, kid-appropriate and has a matching
// picture in pictures.js. `ph` lists its sounds (digraphs kept together).
// To add a word: add it here, draw it in pictures.js, and it joins the puzzles.
const w = (word, ph, ...tags) => ({ w: word, ph: ph.split(' '), tags });

export const WORDS = [
  // CVC words
  w('cat', 'c a t', 'cvc', 'animal'), w('dog', 'd o g', 'cvc', 'animal'), w('hen', 'h e n', 'cvc', 'animal'),
  w('pig', 'p i g', 'cvc', 'animal'), w('fox', 'f o x', 'cvc', 'animal'), w('bug', 'b u g', 'cvc', 'animal'),
  w('bat', 'b a t', 'cvc', 'animal'), w('rat', 'r a t', 'cvc', 'animal'),
  w('sun', 's u n', 'cvc'), w('hat', 'h a t', 'cvc'), w('cup', 'c u p', 'cvc'), w('bed', 'b e d', 'cvc'),
  w('net', 'n e t', 'cvc'), w('jug', 'j u g', 'cvc'), w('log', 'l o g', 'cvc'), w('mop', 'm o p', 'cvc'),
  w('pot', 'p o t', 'cvc'), w('web', 'w e b', 'cvc'), w('van', 'v a n', 'cvc'), w('bus', 'b u s', 'cvc'),
  // digraphs and blends
  w('shell', 'sh e ll', 'digraph'), w('chip', 'ch i p', 'digraph'), w('fish', 'f i sh', 'digraph'), w('ship', 'sh i p', 'digraph'),
  w('moth', 'm o th', 'digraph'), w('bath', 'b a th', 'digraph'), w('chick', 'ch i ck', 'digraph'), w('shed', 'sh e d', 'digraph'),
  w('frog', 'f r o g', 'blend'), w('slug', 's l u g', 'blend'), w('crab', 'c r a b', 'blend'),
  w('drum', 'd r u m', 'blend'), w('flag', 'f l a g', 'blend'), w('star', 's t ar', 'blend'),
  // silent-e words: the vowel "says its name" (capital letter = long vowel sound)
  w('cake', 'c A k', 'silent-e'), w('gate', 'g A t', 'silent-e'), w('bike', 'b I k', 'silent-e'), w('kite', 'k I t', 'silent-e'),
  w('rope', 'r O p', 'silent-e'), w('cone', 'c O n', 'silent-e'), w('bone', 'b O n', 'silent-e'), w('cube', 'c U b', 'silent-e'),
];

const tagged = (t) => WORDS.filter((x) => x.tags.includes(t));
export const CVC = tagged('cvc');                       // Tier 1: beginning sounds (all start with one clear consonant)
export const CVC_ANIMALS = tagged('animal');            // Tier 2: CVC names
export const TRICKY = [...tagged('digraph'), ...tagged('blend')]; // Tier 3: digraphs and blends
export const DIGRAPH = tagged('digraph');
export const SILENT_E = tagged('silent-e');

// Rhyme families. `pics` are pictured words (possible answers); `say` are extra
// spoken-only rhyming words used as the target ("Which one rhymes with mat?").
export const RHYMES = [
  { pics: ['cat', 'hat', 'bat', 'rat'], say: ['mat', 'sat'] },
  { pics: ['bug', 'jug', 'slug'], say: ['mug', 'rug', 'hug'] },
  { pics: ['dog', 'log', 'frog'], say: ['fog', 'jog', 'hog'] },
  { pics: ['chip', 'ship'], say: ['lip', 'zip', 'dip'] },
  { pics: ['hen'], say: ['pen', 'ten', 'men'] },
  { pics: ['sun'], say: ['run', 'fun', 'bun'] },
  { pics: ['pot'], say: ['hot', 'dot', 'cot'] },
  { pics: ['net'], say: ['wet', 'jet', 'pet'] },
  { pics: ['bed'], say: ['red', 'fed'] },
  { pics: ['mop'], say: ['hop', 'top', 'pop'] },
  { pics: ['van'], say: ['man', 'fan', 'can', 'pan'] },
  { pics: ['pig'], say: ['wig', 'dig', 'big'] },
  { pics: ['fox'], say: ['box'] },
  { pics: ['fish'], say: ['dish', 'wish'] },
  { pics: ['shell'], say: ['bell', 'well', 'tell'] },
  { pics: ['flag'], say: ['bag', 'tag', 'wag'] },
  { pics: ['star'], say: ['car', 'jar', 'far'] },
  { pics: ['drum'], say: ['hum', 'gum', 'yum'] },
  { pics: ['crab'], say: ['cab', 'tab', 'grab'] },
];
export const wordInfo = (word) => WORDS.find((x) => x.w === word);

// Letter pairs that look or sound alike; kept apart at the easiest step.
export const CONFUSABLE = [['b', 'p'], ['b', 'd'], ['d', 't'], ['m', 'n'], ['f', 'v'], ['c', 'j'], ['s', 'f'], ['p', 'd']];

// How isolated letter sounds are produced, in order of preference:
//   1. a recording: audio/ph_<sound>.mp3 (e.g. ph_s.mp3, ph_sh.mp3) — always best;
//   2. a synthesized sound for the ones in SYNTH_PHONEMES (hisses and the two
//      short vowels text-to-speech has no word for) — see engine/sfx.js;
//   3. the text-to-speech stand-in below.
// RULE: every stand-in must be something a voice reads as a word or syllable.
// Never use vowel-less runs like "sss" or "mmm": voices spell those out
// ("S, S, S"). The consonant stand-ins therefore carry a small "uh".
export const PHONEMES = {
  b: 'buh', c: 'kuh', d: 'duh', f: 'fuh', g: 'guh', h: 'huh', j: 'juh', k: 'kuh', l: 'luh', m: 'muh',
  n: 'nuh', p: 'puh', r: 'ruh', s: 'suh', t: 'tuh', v: 'vuh', w: 'wuh', x: 'kuh suh', y: 'yuh', z: 'zuh',
  a: 'ah', e: 'eh', i: 'ih', o: 'ah', u: 'uh',
  sh: 'shuh', ch: 'chuh', th: 'thuh', ll: 'luh', ck: 'kuh', ar: 'are',
  A: 'A', E: 'E', I: 'I', O: 'O', U: 'U',   // long vowels: the letter's name (clips: ph_long_a.mp3 ...)
};
export const SYNTH_PHONEMES = new Set(['s', 'sh', 'f', 'th', 'x', 'a', 'i']);
