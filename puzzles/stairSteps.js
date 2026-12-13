// Stair Steps (math) — the lighthouse stairs.
//   Tier 1: put planks back in counting order, 1-10.
//   Tier 2: fill the missing numbers, to 20.
//   Tier 3: skip counting by 2s, 5s and 10s.
// A round is one flight of five steps; each plank dropped on the right step
// is a correct move, and the round ends when every gap is filled.
import { el, S, O, pick, shuffle, randInt, tween, flash, anim, sparkles, wait } from '../engine/svg.js';
import { draggable, hitRect } from '../engine/drag.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';

const SX = (i) => 190 + i * 150, SY = (i) => 500 - i * 62;   // centre of step i
const PW = 136, PH = 46;

let round = null, lastStart = -1;
const firstGap = () => round.gaps.find((g) => !round.filled.includes(g));

const plankArt = (n, loose) => `<rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="${PH}" rx="8" fill="${loose ? '#e8b25a' : '#b9793f'}" stroke="${O}" stroke-width="4"/>
  <path d="M${-PW / 2 + 12} -10h18M${PW / 2 - 34} 12h22" stroke="${loose ? '#c98f2c' : '#9a6030'}" stroke-width="3" stroke-linecap="round"/>
  <text x="0" y="13" text-anchor="middle" font-size="36" fill="#3a2412">${n}</text>`;

export default {
  id: 'stairSteps',
  rounds: 5,
  startStep: 1,
  intro: 'ss_intro',

  background() {
    return `<defs><pattern id="stoneP" width="96" height="48" patternUnits="userSpaceOnUse"><rect width="96" height="48" fill="#9db0c4"/>
        <path d="M0 0h96M0 24h96M0 48h96M24 0v24M72 24v24" stroke="#8497ab" stroke-width="3"/></pattern></defs>
      <rect width="1024" height="768" fill="url(#stoneP)"/>
      <rect y="590" width="1024" height="178" fill="#6f7f90"/><path d="M0 590h1024" stroke="${O}" stroke-width="4"/>
      <rect x="880" y="0" width="70" height="590" fill="#8497ab" stroke="${O}" stroke-width="4"/>`;
  },

  generate(tier, step) {
    let seq, gaps, extra, by = 1, start;
    for (let tries = 0; tries < 10; tries++) {
      if (tier === 1) {
        start = randInt(1, 6);
        gaps = shuffle([1, 2, 3, 4]).slice(0, step + 1); extra = 0;
      } else if (tier === 2) {
        start = randInt(step === 1 ? 2 : 6, 16);
        gaps = shuffle([0, 1, 2, 3, 4]).slice(0, step === 1 ? 1 : 2); extra = step === 2 ? 1 : 2;
      } else {
        by = step === 1 ? pick([10, 5]) : pick([2, 5, 10]);
        const top = by === 10 ? 6 : by === 5 ? (step === 3 ? 16 : 8) : (step === 3 ? 44 : 10);
        start = by * randInt(1, top);
        gaps = shuffle([0, 1, 2, 3, 4]).slice(0, step === 1 ? 1 : 2); extra = step === 2 ? 1 : 2;
      }
      if (start !== lastStart) break;
    }
    lastStart = start;
    seq = [0, 1, 2, 3, 4].map((i) => start + i * by);
    gaps.sort((a, b) => a - b);
    const need = gaps.map((g) => seq[g]);
    // distractors: close to the missing numbers but not part of the sequence
    const near = new Set();
    for (const v of need) [v + 1, v - 1, v + 2, v - 2, by === 10 ? v + 5 : v + 10].forEach((x) => { if (x > 0 && x <= 100 && !seq.includes(x)) near.add(x); });
    const tiles = shuffle([...need, ...shuffle([...near]).slice(0, extra)]);
    round = { tier, by, seq, gaps, filled: [], tiles };
    return round;
  },

  check(a) {
    if (round.seq[a.gap] !== round.tiles[a.tile]) return false;
    round.filled.push(a.gap);
    return round.filled.length === round.gaps.length ? true : 'more';
  },

  prompt(r) {
    if (round.tier === 1) return [L(r === 0 ? 'ss_t1_q' : 'ss_t1_q_short')];
    if (round.tier === 2) return [L(r === 0 ? 'ss_t2_q' : 'ss_t2_q_short')];
    return [L(`ss_by${round.by}`)];
  },

  hint(level) {
    const { seq, by, view } = round, g = firstGap();
    if (level >= 3) return { segs: [L('ss_last')] };
    if (level === 2) return { segs: [L('ss_gap_needs'), Nm(seq[g], '.')] };
    if (g === 0) return { segs: [L('ss_before'), Nm(seq[1], '?')] };
    return {
      segs: [...(by > 1 ? [L(`ss_by${by}_hint`)] : []), L('ss_count')],
      async after(say) {
        for (let i = 0; i < g; i++) { view.light(i); if (!(await say([Nm(seq[i])]))) return; }
        view.light(g);
        await say([L('ss_what_next')]);
      },
    };
  },

  mount(layer, api) {
    const { seq, gaps, tiles } = round;
    const rects = seq.map((_, i) => (gaps.includes(i) ? [SX(i) - PW / 2, SY(i) - PH / 2, PW, PH] : null));
    const steps = seq.map((n, i) => {
      const x = SX(i), y = SY(i);
      const g = S(`<path d="M${x - 50} ${y + 24}h100l-50 40z" fill="#5b6b7a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        ${gaps.includes(i)
    ? `<rect class="slot" x="${x - PW / 2}" y="${y - PH / 2}" width="${PW}" height="${PH}" rx="8" fill="rgba(255,255,255,.35)" stroke="${O}" stroke-width="4" stroke-dasharray="10 8"/>`
    : `<g transform="translate(${x},${y})">${plankArt(n, false)}</g>`}`, {}, layer);
      return g;
    });
    S(`<path d="M${SX(0) - 70} ${SY(0) - 70}L${SX(4) + 70} ${SY(4) - 70}" stroke="#c9a15a" stroke-width="7" stroke-linecap="round" fill="none"/>`, { 'pointer-events': 'none' }, layer);

    const n = tiles.length;
    let last = null;
    const pieces = tiles.map((v, j) => {
      const home = { x: 512 + (j - (n - 1) / 2) * 170, y: 668 };
      const g = el('g', {}, layer);
      const art = S(`${plankArt(v, true)}<rect x="${-PW / 2 - 6}" y="${-PH / 2 - 12}" width="${PW + 12}" height="${PH + 24}" fill="transparent" pointer-events="all"/>`, {}, g);
      const p = { g, art, v, x: home.x, y: home.y, home, placed: false };
      const put = (x, y, s = 1) => g.setAttribute('transform', `translate(${x},${y}) scale(${s})`);
      p.put = put;
      p.goHome = () => { const sx = p.x, sy = p.y; return tween(260, (t) => { p.x = sx + (home.x - sx) * t; p.y = sy + (home.y - sy) * t; put(p.x, p.y); }); };
      tween(300 + j * 60, (t) => put(home.x, 830 - (830 - home.y) * t));
      draggable(g, {
        enabled: () => !p.placed && !p.dim,
        onTap() { sfx('pop'); api.say([Nm(v)]); },
        onStart() { sfx('pop'); pieces.forEach((o) => { if (o !== p) layer.insertBefore(o.g, g); }); },   // keep the dragged plank on top without moving it in the DOM (that would drop the touch)
        onMove(dx, dy) { p.x = home.x + dx; p.y = home.y + dy; put(p.x, p.y, 1.06); },
        onDrop(pt) {
          const open = rects.map((r, i) => (round.filled.includes(i) ? null : r));
          let i = hitRect({ x: p.x, y: p.y }, open, 34);
          if (i < 0) i = hitRect(pt, open, 34);
          if (i < 0) { sfx('boing'); p.goHome(); return; }
          last = { piece: p, gap: i };
          api.answer({ tile: j, gap: i });
        },
      });
      return p;
    });
    sfx('whoosh');

    const clearHelp = () => {
      layer.querySelectorAll('.hintglow').forEach((e) => e.remove());
      pieces.forEach((p) => { p.dim = false; p.g.classList.remove('dim'); });
    };
    const snap = (p, gap) => {
      p.placed = true;
      const sx = p.x, sy = p.y;
      const slot = steps[gap].querySelector('.slot'); if (slot) slot.style.display = 'none';
      return tween(200, (t) => { p.x = sx + (SX(gap) - sx) * t; p.y = sy + (SY(gap) - sy) * t; p.put(p.x, p.y); });
    };
    const glowAt = (x, y) => {
      const e = el('rect', { x: x - PW / 2 - 8, y: y - PH / 2 - 8, width: PW + 16, height: PH + 16, rx: 14, fill: 'none', stroke: '#ffe066', 'stroke-width': 9, class: 'hintglow' });
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
      layer.insertBefore(e, pieces[0].g);
    };
    round.view = {
      light(i) { sfx('note', i); anim(steps[i], [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], { duration: 280, origin: '50% 100%' }); },
    };

    return {
      wrong() { if (last) { flash(steps[last.gap], 'shake', 400); last.piece.goHome(); } },
      step() { clearHelp(); if (last) snap(last.piece, last.gap); },
      scaffold(level) {
        if (level < 2) return;
        clearHelp();
        const g = firstGap(), want = pieces.find((p) => !p.placed && p.v === seq[g]);
        glowAt(SX(g), SY(g));
        if (want) glowAt(want.home.x, want.home.y);
        if (level >= 3) pieces.forEach((p) => { if (!p.placed && p !== want) { p.dim = true; p.g.classList.add('dim'); } });
      },
      async celebrate() {
        clearHelp();
        if (last) await snap(last.piece, last.gap);
        pieces.forEach((p) => { if (!p.placed) p.g.classList.add('dim'); });
        for (let i = 0; i < 5; i++) {      // run up the mended stairs
          sfx('note', i);
          sparkles(stage.fx, SX(i), SY(i) - 30, 4, 30);
          const mover = pieces.find((p) => p.placed && Math.abs(p.x - SX(i)) < 2);
          anim(mover ? mover.art : steps[i], [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 240, origin: '50% 100%' });
          await wait(110);
        }
      },
      nudge() { const p = pieces.find((k) => !k.placed); if (p) anim(p.art, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0deg)' }], { duration: 600 }); },
    };
  },
};
