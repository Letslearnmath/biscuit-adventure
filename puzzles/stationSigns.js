// Station Signs (phonics, spelling) — the tunnel station Under the Hills.
// A station sign shows a picture and its word with a gap; drag the right
// tile into the gap.
//   Tier 1: missing short vowel (c_t, p_g).
//   Tier 2: missing digraph (__ip for ship, fi__ for fish).
//   Tier 3: silent-e words (c_ke, b_ke, r_pe).
import { el, S, O, pick, shuffle, tween, flash, anim, sparkles } from '../engine/svg.js';
import { draggable } from '../engine/drag.js';
import { L, Wd, Ph } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { CVC, DIGRAPH, SILENT_E } from '../data/words.js';
import { pic } from '../data/pictures.js';

const READ_FONT = '"Chalkboard SE","Comic Sans MS","Andika","Trebuchet MS",sans-serif';
const VOWELS = ['a', 'e', 'i', 'o', 'u'];
const CW = 76;                                    // width of one letter on the sign
let round = null;
const recent = [];
const fresh = (pool) => { const ok = pool.filter((x) => !recent.includes(x.w)); const w = pick(ok.length ? ok : pool); recent.push(w.w); if (recent.length > 5) recent.shift(); return w; };
/** How a tile's sound is spoken: a short vowel or digraph sound, or a long vowel (letter name). */
const sound = (tile, long) => Ph(long ? tile.toUpperCase() : tile);

export default {
  id: 'stationSigns',
  rounds: 5,
  startStep: 2,
  intro: 'st_intro',

  background() {
    return `<rect width="1024" height="768" fill="#5a4636"/>
      <path d="M0 0h1024v120q-512 70-1024 0z" fill="#46362a"/>
      <path d="M0 640q512-40 1024 0v128H0z" fill="#7a6048"/>
      <path d="M0 668h1024M0 700h1024" stroke="#b9c2cc" stroke-width="6"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${30 + i * 76} 656v56" stroke="#8a5a34" stroke-width="12" stroke-linecap="round"/>`).join('')}
      <path d="M300 0v120M724 0v120" stroke="#b9c2cc" stroke-width="6" stroke-dasharray="14 8"/>
      <rect x="170" y="116" width="684" height="280" rx="26" fill="#d9a066" stroke="${O}" stroke-width="7"/>
      <rect x="188" y="134" width="648" height="244" rx="16" fill="#fff6dc" stroke="${O}" stroke-width="4"/>`;
  },

  generate(tier, step) {
    const n = step >= 3 ? 4 : 3;
    let word, parts, gap, tiles;
    if (tier === 1) {
      word = fresh(CVC); parts = word.ph.slice(); gap = 1;
      tiles = shuffle([parts[1], ...shuffle(VOWELS.filter((v) => v !== parts[1])).slice(0, n - 1)]);
    } else if (tier === 2) {
      word = fresh(DIGRAPH); parts = word.ph.slice();
      gap = parts.findIndex((p) => ['sh', 'ch', 'th'].includes(p));
      tiles = shuffle([parts[gap], ...shuffle(['sh', 'ch', 'th', 'wh', 'ck'].filter((d) => d !== parts[gap])).slice(0, n - 1)]);
      if (step === 1) tiles = shuffle(['sh', 'ch', 'th']);
    } else {
      word = fresh(SILENT_E); parts = word.w.split(''); gap = 1;
      tiles = shuffle([parts[1], ...shuffle(VOWELS.filter((v) => v !== parts[1])).slice(0, n - 1)]);
    }
    round = { tier, word, parts, gap, answer: parts[gap], tiles, long: tier === 3 };
    return round;
  },

  check(tile) { return tile === round.answer; },

  prompt(r) { return [L('st_q'), Wd(round.word.w, '.'), ...(r === 0 ? [L('st_drag')] : [])]; },

  hint(level) {
    const { tier, word, answer, long } = round, w = word.w;
    if (level >= 3) return { segs: [L('st_last')] };
    if (tier === 1) return level === 1 ? { segs: [L('st_listen'), Wd(w, '.'), L('st_middle_q')] } : { segs: [L('st_middle_is'), sound(answer, long), L('st_find_glow')] };
    if (tier === 2) return level === 1 ? { segs: [L('st_listen'), Wd(w, '.'), L('st_two_letters')] } : { segs: [Wd(w, '', true), L('st_has'), sound(answer, long), L('st_find_glow')] };
    return level === 1 ? { segs: [L('st_magic_e'), Wd(w, '.')] } : { segs: [L('st_vowel_says'), sound(answer, long), L('st_find_glow')] };
  },

  mount(layer, api) {
    const { word, parts, gap, tiles, answer, long } = round;
    // the sign: picture, then the word with a gap
    const widths = parts.map((p) => p.length * CW);
    const total = widths.reduce((a, b) => a + b, 0), x0 = 380 + (430 - total) / 2;
    let x = x0, gx = 0, gw = 0, letters = '';
    parts.forEach((p, i) => {
      if (i === gap) { gx = x; gw = widths[i]; letters += `<rect class="gap" x="${x + 4}" y="186" width="${gw - 8}" height="140" rx="14" fill="#fff" stroke="${O}" stroke-width="4" stroke-dasharray="12 9"/>`; }
      else letters += `<text x="${x + widths[i] / 2}" y="300" text-anchor="middle" font-size="124" fill="#3a2412" style="font-family:${READ_FONT}">${p}</text>`;
      x += widths[i];
    });
    S(`<circle cx="284" cy="256" r="84" fill="#e6f6ff" stroke="${O}" stroke-width="5"/>${pic(word.w, 220, 192, 128)}${letters}`, { 'pointer-events': 'none' }, layer);
    const gapC = { x: gx + gw / 2, y: 256 };
    const right = tiles.indexOf(answer);
    let last = null;

    const n = tiles.length, tileW = (t) => Math.max(110, t.length * CW + 34);
    const spacing = Math.max(...tiles.map(tileW)) + 44;
    round.dbg = { gap: gapC, homes: tiles.map((t, j) => [512 + (j - (n - 1) / 2) * spacing, 540]) };
    const pieces = tiles.map((t, j) => {
      const home = { x: 512 + (j - (n - 1) / 2) * spacing, y: 540 }, w = tileW(t);
      const g = el('g', {}, layer);
      const art = S(`<rect x="${-w / 2}" y="-66" width="${w}" height="132" rx="20" fill="#ffd54a" stroke="${O}" stroke-width="5"/>
        <text x="0" y="40" text-anchor="middle" font-size="112" fill="#3a2412" style="font-family:${READ_FONT}">${t}</text>`, {}, g);
      const p = { t, g, art, x: home.x, y: home.y, home, off: false };
      const put = (px, py, s = 1) => g.setAttribute('transform', `translate(${px},${py}) scale(${s})`);
      p.put = put; put(home.x, home.y);
      p.goHome = () => { const sx = p.x, sy = p.y; return tween(260, (k) => { p.x = sx + (home.x - sx) * k; p.y = sy + (home.y - sy) * k; put(p.x, p.y); }); };
      tween(300 + j * 60, (k) => put(home.x, 830 - (830 - home.y) * k));
      draggable(g, {
        enabled: () => !p.off,
        onTap() { sfx('pop'); api.say([sound(t, long)]); },
        onStart() { sfx('pop'); pieces.forEach((o) => { if (o !== p) layer.insertBefore(o.g, g); }); },
        onMove(dx, dy) { p.x = home.x + dx; p.y = home.y + dy; put(p.x, p.y, 1.05); },
        onDrop() {
          if (Math.abs(p.x - gapC.x) > gw / 2 + 90 || Math.abs(p.y - gapC.y) > 150) { sfx('boing'); p.goHome(); return; }
          last = p;
          api.answer(t);
        },
      });
      return p;
    });
    sfx('whoosh');

    return {
      wrong() { if (last) { flash(last.art, 'shake', 400); last.goHome(); } },
      scaffold(level) {
        const want = pieces[right];
        if (level >= 2 && !layer.querySelector('.hintglow')) {
          const e = el('rect', { x: want.home.x - 78, y: want.home.y - 78, width: 156, height: 156, rx: 28, fill: 'none', stroke: '#fffaf0', 'stroke-width': 10, class: 'hintglow', 'pointer-events': 'none' });
          e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
          layer.insertBefore(e, pieces[0].g);
        }
        if (level >= 3) pieces.forEach((p) => { if (p !== want) { p.off = true; p.g.classList.add('dim'); } });
      },
      async celebrate() {
        const p = last || pieces[right], sx = p.x, sy = p.y;
        p.off = true;
        layer.querySelectorAll('.hintglow').forEach((e) => e.remove());
        const gapBox = layer.querySelector('.gap'); if (gapBox) gapBox.style.display = 'none';
        // the tile shrinks into the gap and becomes part of the word
        const s1 = Math.min(1, (gw - 4) / Math.max(110, p.t.length * CW + 34) * 1.02);
        await tween(240, (k) => p.put(sx + (gapC.x - sx) * k, sy + (gapC.y + 4 - sy) * k, 1 + (s1 * 1.08 - 1) * k));
        sparkles(stage.fx, gapC.x, gapC.y, 10, 90);
        pieces.forEach((o) => { if (o !== p) o.g.classList.add('dim'); });
        await api.say([Wd(word.w, '!', true)]);     // the sign reads itself
      },
      nudge() { const p = pieces.find((k) => !k.off); if (p) anim(p.art, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0deg)' }], { duration: 600 }); },
    };
  },
};
