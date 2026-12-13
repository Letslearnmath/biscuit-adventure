// Bee Count (math, counting) — Bea's hive in Maple Hollow Village.
//   Tier 1: count 1-10 bees.
//   Tier 2: count on from the bees already inside, to 20.
//   Tier 3: count groups of 2, 5 or 10.
// Tap each bee (or group) to send it into the hive and hear the count, then
// tap the matching number.
import { el, S, O, pick, shuffle, randInt, tween, flash, anim, sparkles } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { beeArt } from '../characters/bea.js';

const HIVE = { x: 820, y: 330 };
let round = null, lastTotal = -1;

export default {
  id: 'beeCount',
  rounds: 3,
  startStep: 2,
  intro: 'bc_intro',

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 520q260-60 520-20t504-20v288H0z" fill="#8fd16f"/>
      ${[[90, 560, '#ff7a9a'], [240, 600, '#ffd54a'], [420, 570, '#c58af0'], [610, 590, '#ff7a9a']].map(([x, y, c]) => `<path d="M${x} ${y}v-40" stroke="#4f9d52" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y - 48}" r="16" fill="${c}" stroke="${O}" stroke-width="3"/><circle cx="${x}" cy="${y - 48}" r="6" fill="#fffaf0"/>`).join('')}
      <rect x="806" y="446" width="28" height="100" fill="#8a5a34" stroke="${O}" stroke-width="4"/>
      <path d="M${HIVE.x - 96} ${HIVE.y + 120}q-20-60 20-110q10-70 76-80q66 10 76 80q40 50 20 110z" fill="#f6b23c" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${HIVE.x - 84} ${HIVE.y + 70}h168M${HIVE.x - 86} ${HIVE.y + 20}h172M${HIVE.x - 62} ${HIVE.y - 30}h124" stroke="#d98a2c" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="${HIVE.x}" cy="${HIVE.y + 88}" rx="26" ry="22" fill="#5a3a22"/>`;
  },

  generate(tier, step) {
    let r;
    for (let tries = 0; tries < 12; tries++) {
      if (tier === 1) { const n = randInt([1, 3, 5][step - 1], [5, 8, 10][step - 1]); r = { by: 1, start: 0, groups: n }; }
      else if (tier === 2) { const m = randInt([2, 3, 4][step - 1], [4, 6, 8][step - 1]); r = { by: 1, start: randInt(5, 20 - m), groups: m }; }
      else { const by = step === 1 ? pick([10, 5]) : pick([2, 5, 10]); r = { by, start: 0, groups: randInt([2, 3, 4][step - 1], [5, 6, 9][step - 1]) }; }
      r.total = r.start + r.by * r.groups;
      if (r.total !== lastTotal) break;
    }
    lastTotal = r.total;
    const d = r.by;
    const opts = new Set([r.total]);
    for (const v of shuffle([r.total + d, r.total - d, r.total + 2 * d, r.total - 2 * d, r.total + 1, r.total - 1])) { if (opts.size < 3 && v > 0) opts.add(v); }
    r.choices = [...opts].sort((a, b) => a - b);
    r.tier = tier; r.sent = 0;
    round = r;
    return r;
  },

  check(n) { return n === round.total; },

  prompt(r) {
    const { tier, by, start } = round;
    if (tier === 2) return [L('bc_inside'), Nm(start), L('bc_inside2')];
    if (tier === 3) return [L(`bc_by${by}`)];
    return [L(r === 0 ? 'bc_q' : 'bc_q_short')];
  },

  hint(level) {
    const { total, sent, groups } = round;
    if (level >= 3) return { segs: [L('bc_last')] };
    if (level === 1 && sent < groups) return { segs: [L('bc_tap_all')] };
    return { segs: [L('bc_there_are'), Nm(total), L('bc_bees_tap'), Nm(total, '.')] };
  },

  mount(layer, api) {
    const { by, start, groups, choices, total } = round;
    const counter = el('text', { x: HIVE.x, y: HIVE.y + 44, 'text-anchor': 'middle', 'font-size': 64, fill: '#3a2412', stroke: '#fff3d6', 'stroke-width': 8, 'paint-order': 'stroke', 'pointer-events': 'none' }, layer);
    let count = start, lastTap = -1;
    const off = choices.map(() => false);
    counter.textContent = start || '';

    // bees (or groups of bees) waiting outside
    const slots = shuffle(by === 1 ? Array.from({ length: 10 }, (_, i) => [150 + (i % 5) * 118, 230 + Math.floor(i / 5) * 150])
      : Array.from({ length: 9 }, (_, i) => [160 + (i % 3) * 200, 200 + Math.floor(i / 3) * 112]));
    const cluster = () => {
      if (by === 1) return beeArt(1);
      const cols = by === 2 ? 2 : 5, s = by === 2 ? 0.7 : 0.5, dx = by === 2 ? 42 : 30, dy = 30;
      let m = `<rect x="${-(cols * dx) / 2 - 6}" y="${by === 10 ? -42 : -26}" width="${cols * dx + 12}" height="${by === 10 ? 78 : 48}" rx="16" fill="rgba(255,255,255,.55)" stroke="${O}" stroke-width="2.500" stroke-dasharray="6 5"/>`;
      for (let k = 0; k < by; k++) m += `<g transform="translate(${(k % cols - (cols - 1) / 2) * dx},${by === 10 ? (Math.floor(k / cols) - 0.5) * dy : 0})">${beeArt(s)}</g>`;
      return m;
    };
    for (let i = 0; i < groups; i++) {
      const [x, y] = slots[i], jx = x + (by === 1 ? randInt(-16, 16) : 0), jy = y + (by === 1 ? randInt(-18, 18) : 0);
      const wrap = el('g', { transform: `translate(${jx},${jy})` }, layer);
      const g = S(`<g class="bob" style="animation-duration:${(1.4 + (i % 4) * 0.3).toFixed(1)}s;animation-delay:-${i * 0.37}s">${cluster()}</g><ellipse rx="${by > 2 ? 88 : 52}" ry="${by > 2 ? 50 : 52}" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, wrap);
      let gone = false;
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (gone) return;
        gone = true; round.sent++; count += by;
        const said = count;
        sfx('note', (round.sent - 1) % 8);
        api.say([Nm(said)]);
        g.style.pointerEvents = 'none';
        tween(600, (t) => wrap.setAttribute('transform', `translate(${jx + (HIVE.x - jx) * t},${jy + (HIVE.y + 88 - jy) * t - Math.sin(Math.PI * t) * 60}) scale(${1 - 0.7 * t})`))
          .then(() => { wrap.remove(); counter.textContent = said > Number(counter.textContent || 0) ? said : counter.textContent; });
      });
    }

    // number choices
    const xs = [380, 512, 644];
    const btns = choices.map((n, i) => {
      const g = S(`<circle cx="${xs[i]}" cy="646" r="50" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <text x="${xs[i]}" y="${n > 99 ? 660 : 664}" text-anchor="middle" font-size="${n > 99 ? 38 : 50}" fill="#3a2412">${n}</text>
        <circle cx="${xs[i]}" cy="646" r="56" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (off[i]) return; sfx('pop'); lastTap = i; api.answer(n); });
      return g;
    });
    const right = choices.indexOf(total);

    return {
      wrong() { if (lastTap >= 0) flash(btns[lastTap], 'shake', 400); },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) {
          const e = el('circle', { cx: xs[right], cy: 646, r: 62, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow', 'pointer-events': 'none' });
          e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
          layer.insertBefore(e, btns[0]);
        }
        if (level >= 3) btns.forEach((g, i) => { if (i !== right) { g.classList.add('dim'); off[i] = true; } });
      },
      async celebrate() {
        counter.textContent = total;
        sparkles(stage.fx, HIVE.x, HIVE.y + 40, 12, 120);
        await anim(btns[right], [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 500 });
      },
      nudge() { const g = layer.querySelector('.bob'); if (g) anim(g.parentNode, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 500 }); },
    };
  },
};
