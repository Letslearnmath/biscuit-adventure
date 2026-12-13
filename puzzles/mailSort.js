// Mail Sort (phonics) — Maple Hollow post office.
//   Tier 1: picture on the envelope -> cubby with its beginning letter.
//   Tier 2: read a CVC name (Dog, Hen, Pig) -> cubby with that animal.
//   Tier 3: names with digraphs and blends (Shell, Chip, Frog, Slug).
// Steps 1-3 inside a tier change the distractors (step 3 adds a fourth cubby).
import { el, S, O, pick, shuffle, tween, flash, anim, sparkles } from '../engine/svg.js';
import { draggable, hitRect } from '../engine/drag.js';
import { L, Wd, Ph } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { CVC, CVC_ANIMALS, TRICKY, CONFUSABLE } from '../data/words.js';
import { pic } from '../data/pictures.js';

const READ_FONT = '"Chalkboard SE","Comic Sans MS","Andika","Trebuchet MS",sans-serif';
const CW = 190, CH = 220, GAP = 30, CY = 150;      // cubby size and position
const HOME = { x: 402, y: 480 }, EW = 220, EH = 150; // envelope home (top-left) and size

let round = null;
const recent = [];
function fresh(pool) {
  const ok = pool.filter((x) => !recent.includes(x.w));
  const word = pick(ok.length ? ok : pool);
  recent.push(word.w);
  if (recent.length > 6) recent.shift();
  return word;
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  id: 'mailSort',
  rounds: 5,
  startStep: 1,
  intro: 'ms_intro',

  background() {
    return `<rect width="1024" height="768" fill="#f7e3c0"/>
      <rect y="420" width="1024" height="348" fill="#eccf9f"/><path d="M0 420h1024" stroke="#e2b98a" stroke-width="6"/>
      <rect x="60" y="120" width="904" height="280" rx="20" fill="#a8713f" stroke="${O}" stroke-width="5"/>
      <rect y="640" width="1024" height="128" fill="url(#planks)"/><path d="M0 640h1024" stroke="${O}" stroke-width="4"/>`;
  },

  generate(tier, step) {
    const n = step >= 3 ? 4 : 3;
    if (tier === 1) {
      const word = fresh(CVC), letter = word.w[0];
      const others = [...new Set(CVC.map((x) => x.w[0]))].filter((l) => l !== letter);
      const alike = (l) => CONFUSABLE.some((p) => p.includes(l) && p.includes(letter));
      const picks = new Set();
      if (step === 3) { const c = others.filter(alike); if (c.length) picks.add(pick(c)); }
      for (const l of shuffle(step === 1 ? others.filter((x) => !alike(x)) : others)) { if (picks.size < n - 1) picks.add(l); }
      round = { tier, word, answer: letter, choices: shuffle([letter, ...picks]) };
    } else {
      const pool = tier === 2 ? CVC_ANIMALS : TRICKY;
      const word = fresh(pool);
      const rest = pool.filter((x) => x.w !== word.w);
      const same = shuffle(rest.filter((x) => x.w[0] === word.w[0]));
      const diff = shuffle(rest.filter((x) => x.w[0] !== word.w[0]));
      const ds = (step === 1 ? diff : [...same.slice(0, 1), ...diff, ...same.slice(1)]).slice(0, n - 1);
      round = { tier, word, answer: word.w, choices: shuffle([word.w, ...ds.map((d) => d.w)]) };
    }
    return round;
  },

  check(answer) { return answer === round.answer; },

  prompt(r) {
    const w = round.word.w;
    if (round.tier === 1) return [Wd(w, '!', true), L('ms_t1_q1'), Wd(w), L(r === 0 ? 'ms_t1_q2' : 'ms_t1_q3')];
    return [L(r === 0 ? 'ms_t2_q' : 'ms_t2_q_short')];
  },

  hint(level) {
    const { word, tier } = round, w = word.w, sounds = word.ph.map(Ph);
    if (level >= 3) return { segs: [L('ms_last')] };
    if (tier === 1) {
      const p = Ph(word.ph[0]);
      return level === 1 ? { segs: [L('ms_listen'), p, p, Wd(w, '.')] }
        : { segs: [Wd(w, '', true), L('ms_startswith'), p, L('ms_find_glow')] };
    }
    return level === 1 ? { segs: [L('ms_soundout'), ...sounds] }
      : { segs: [...sounds, Wd(w, '!'), L('ms_find'), Wd(w, '.')] };
  },

  mount(layer, api) {
    const { choices, word, tier } = round, n = choices.length;
    const x0 = (1024 - (n * CW + (n - 1) * GAP)) / 2;
    const rects = choices.map((c, i) => [x0 + i * (CW + GAP), CY, CW, CH]);
    const right = choices.indexOf(round.answer);

    const cubbies = choices.map((c, i) => {
      const [x, y] = rects[i];
      const inside = tier === 1
        ? `<text x="${x + CW / 2}" y="${y + 158}" text-anchor="middle" font-size="150" fill="#fffaf0" style="font-family:${READ_FONT}">${c}</text>`
        : pic(c, x + 25, y + 40, 140);
      const g = S(`<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="18" fill="#6b4425" stroke="${O}" stroke-width="5"/>
        <rect x="${x + 12}" y="${y + 12}" width="${CW - 24}" height="${CH - 24}" rx="10" fill="${tier === 1 ? '#4a2f1a' : '#fff7e6'}"/>${inside}
        <rect x="${x}" y="${y}" width="${CW}" height="${CH}" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault(); sfx('pop'); anim(g, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 250 });
        api.say(tier === 1 ? [Ph(c)] : [Wd(c)]);
      });
      return g;
    });

    // the envelope
    const face = tier === 1
      ? pic(word.w, 55, 20, 110)
      : `<text x="${EW / 2}" y="92" text-anchor="middle" font-size="${word.w.length > 4 ? 62 : 72}" fill="#3a2412" style="font-family:${READ_FONT}">${cap(word.w)}</text>
         <path d="M40 116h140" stroke="#d9c7a8" stroke-width="5" stroke-linecap="round"/>`;
    const env = el('g', {}, layer);
    const envArt = S(`<rect width="${EW}" height="${EH}" rx="12" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
      <rect x="${EW - 44}" y="12" width="30" height="36" rx="3" fill="#e2473b" stroke="${O}" stroke-width="3"/>
      <path d="M${EW - 36} 30q7-10 14 0" fill="none" stroke="#fff" stroke-width="3"/>${face}`, {}, env);
    let ex = HOME.x, ey = HOME.y, locked = false, lastDrop = -1;
    const put = (x, y, s = 1) => env.setAttribute('transform', `translate(${x},${y}) scale(${s})`);
    put(ex, ey);
    const goHome = () => { const sx = ex, sy = ey; return tween(280, (t) => { ex = sx + (HOME.x - sx) * t; ey = sy + (HOME.y - sy) * t; put(ex, ey); }); };
    tween(350, (t) => put(HOME.x, 800 - (800 - HOME.y) * t));   // slide in
    sfx('whoosh');

    draggable(env, {
      enabled: () => !locked,
      onTap() { sfx('pop'); api.say(tier === 1 ? [Wd(word.w)] : word.ph.map(Ph)); },
      onStart() { sfx('pop'); },
      onMove(dx, dy) { ex = HOME.x + dx; ey = HOME.y + dy; put(ex, ey, 1.05); },
      onDrop(pt) {
        // judge by the envelope's centre as well as the finger, whichever lands in a cubby
        let i = hitRect({ x: ex + EW / 2, y: ey + EH / 2 }, rects, 30);
        if (i < 0) i = hitRect(pt, rects, 30);
        if (i < 0) { sfx('boing'); goHome(); return; }
        lastDrop = i;
        api.answer(choices[i]);
      },
    });

    return {
      wrong() { if (lastDrop >= 0) flash(cubbies[lastDrop], 'shake', 400); goHome(); },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) {
          const [x, y] = rects[right];
          const glow = el('rect', { x: x - 8, y: y - 8, width: CW + 16, height: CH + 16, rx: 24, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow' });
          glow.style.transformBox = 'fill-box'; glow.style.transformOrigin = '50% 50%';
          layer.insertBefore(glow, env);
        }
        if (level >= 3) cubbies.forEach((g, i) => { if (i !== right) { g.classList.add('dim'); rects[i] = null; } });
      },
      async celebrate() {
        locked = true;
        const [x, y] = rects[right], sx = ex, sy = ey;
        sparkles(stage.fx, x + CW / 2, y + CH / 2, 10, 90);
        await tween(380, (t) => put(sx + (x + CW / 2 - 33 - sx) * t, sy + (y + CH - 70 - sy) * t, 1 - 0.7 * t));
      },
      nudge() { anim(envArt, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0deg)' }], { duration: 600 }); },
    };
  },
};
