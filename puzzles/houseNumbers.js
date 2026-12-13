// House Numbers (math) — Maple Street.
//   Tier 1: count the dots on the stamp (1-10) and find that house.
//   Tier 2: numbers to 20: hear a number, then "just after / just before".
//   Tier 3: missing house numbers and ordering numbers to 100.
import { el, S, O, pick, shuffle, randInt, clamp, tween, flash, anim, sparkles } from '../engine/svg.js';
import { draggable, hitRect } from '../engine/drag.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';

const HX = (i) => 112 + i * 200;                 // house centres
const WALLS = ['#f9c0a8', '#bfe0f5', '#fbe7a1', '#c9e8b8', '#e3c8f0'];
const ROOFS = ['#c8553d', '#4a7fc4', '#d98a2c', '#4f9d52', '#8a5fb0'];
const HOME = { x: 512, y: 592 };                 // parcel centre
const BLANKS_ORDER = [[1, 3], [0, 2], [2, 4], [0, 3], [1, 4], [0, 2, 4]];

let round = null, lastN = 0;

function sample(from, to, count, must) {
  const pool = []; for (let i = from; i <= to; i++) if (i !== must) pool.push(i);
  return [must, ...shuffle(pool).slice(0, count - 1)].sort((a, b) => a - b);
}

export default {
  id: 'houseNumbers',
  rounds: 5,
  startStep: 1,
  intro: 'hn_intro',

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 400q260-70 512-20t512-10v398H0z" fill="#b5e09a"/>
      <rect y="440" width="1024" height="328" fill="#8fd16f"/>
      <rect y="486" width="1024" height="282" fill="url(#cobble)"/><path d="M0 486h1024" stroke="#d9c08a" stroke-width="4"/>`;
  },

  generate(tier, step) {
    let r;
    for (let tries = 0; tries < 20; tries++) {
      if (tier === 1) {
        const max = [5, 8, 10][step - 1], n = randInt(1, max);
        const nums = sample(1, max, 5, n);
        r = { kind: 'dots', n, nums, shown: nums.map(() => true) };
      } else if (tier === 2) {
        const kind = step === 1 ? 'direct' : step === 2 ? 'after' : pick(['after', 'before']);
        let n, ref = null;
        if (kind === 'direct') n = randInt(6, 20);
        else if (kind === 'after') { ref = randInt(1, 19); n = ref + 1; }
        else { ref = randInt(2, 20); n = ref - 1; }
        const lo = Math.min(n, ref || n), start = clamp(lo - randInt(0, 3), 1, 16);
        const nums = [0, 1, 2, 3, 4].map((i) => start + i);
        r = { kind, n, ref, nums, shown: nums.map(() => true) };
      } else if (step < 3) {
        const start = randInt(step === 1 ? 10 : 30, 96);
        const nums = [0, 1, 2, 3, 4].map((i) => start + i);
        const hide = shuffle([0, 1, 2, 3, 4]).slice(0, step === 1 ? 3 : 4);
        const shown = nums.map((_, i) => !hide.includes(i));
        r = { kind: 'missing', n: nums[pick(hide)], nums, shown };
      } else {
        const set = new Set();
        while (set.size < 5) { const v = randInt(2, 99); if (![...set].some((x) => Math.abs(x - v) < 3)) set.add(v); }
        const nums = [...set].sort((a, b) => a - b), hide = pick(BLANKS_ORDER);
        r = { kind: 'order', n: nums[pick(hide)], nums, shown: nums.map((_, i) => !hide.includes(i)) };
      }
      if (r.n !== lastN) break;
    }
    lastN = r.n;
    r.target = r.nums.indexOf(r.n);
    r.tier = tier;
    round = r;
    return r;
  },

  check(answer) { return answer === round.target; },

  prompt(r) {
    const { kind, n, ref } = round;
    if (kind === 'dots') return [L(r === 0 ? 'hn_t1_q' : 'hn_t1_q_short')];
    if (kind === 'direct') return [L('hn_t2_direct'), Nm(n, '.')];
    if (kind === 'after') return [L('hn_t2_after'), Nm(ref, '.')];
    if (kind === 'before') return [L('hn_t2_before'), Nm(ref, '.')];
    if (kind === 'missing') return [L('hn_t3_q'), Nm(n, '?')];
    return [L('hn_t3_order'), Nm(n), L('hn_t3_order2')];
  },

  hint(level) {
    const { kind, n, ref, nums, shown, target, view } = round;
    if (level >= 3) return { segs: [L('hn_last')] };
    if (kind === 'dots') {
      if (level === 2) return { segs: [L('hn_has'), Nm(n), L('hn_dots_find'), Nm(n, '.')] };
      return { segs: [L('hn_count')], async after(say) { for (let i = 1; i <= n; i++) { view.lightDot(i - 1); if (!(await say([Nm(i, i === n ? '!' : '')]))) return; } } };
    }
    if (kind === 'direct') {
      return level === 1 ? { segs: [L('hn_listen_again'), Nm(n, '.'), L('hn_tap_houses')] } : { segs: [L('hn_find'), Nm(n, '.'), L('hn_find_glow')] };
    }
    if (kind === 'after' || kind === 'before') {
      if (level === 1) return { segs: [L(kind === 'after' ? 'hn_after_means' : 'hn_before_means')] };
      return { segs: [L(kind === 'after' ? 'hn_after' : 'hn_before'), Nm(ref), L('hn_comes'), Nm(n, '.'), L('hn_find'), Nm(n, '.')] };
    }
    if (kind === 'missing') {
      if (level === 1) return { segs: [L('hn_count_from'), Nm(nums[shown.indexOf(true)], '.')] };
      return { segs: [L('hn_count_along')], async after(say) { for (let i = 0; i <= target; i++) { view.reveal(i); if (!(await say([Nm(nums[i], i === target ? '!' : '')]))) return; } } };
    }
    // ordering: describe the nearest numbered neighbours
    let lo = null, hi = null;
    for (let i = target - 1; i >= 0; i--) if (shown[i]) { lo = nums[i]; break; }
    for (let i = target + 1; i < 5; i++) if (shown[i]) { hi = nums[i]; break; }
    const segs = lo !== null && hi !== null ? [Nm(n), L('hn_more_than'), Nm(lo), L('hn_and_less'), Nm(hi, '.')]
      : lo !== null ? [Nm(n), L('hn_more_than'), Nm(lo, '.')] : [Nm(n), L('hn_less_than'), Nm(hi, '.')];
    if (level === 2) segs.push(L('hn_find_glow'));
    return { segs };
  },

  mount(layer, api) {
    const { kind, n, ref, nums, shown, target } = round;
    const rects = nums.map((_, i) => [HX(i) - 92, 170, 184, 300]);
    const cols = shuffle([0, 1, 2, 3, 4]);
    const plates = [];

    const houses = nums.map((num, i) => {
      const x = HX(i), c = cols[i];
      const g = S(`
        <path d="M${x - 96} 262L${x} 176L${x + 96} 262Z" fill="${ROOFS[c]}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="${x - 78}" y="258" width="156" height="200" rx="6" fill="${WALLS[c]}" stroke="${O}" stroke-width="5"/>
        <path d="M${x - 26} 458v-64q0-24 26-24q26 0 26 24v64z" fill="${ROOFS[c]}" stroke="${O}" stroke-width="4"/>
        <circle cx="${x + 14}" cy="420" r="4" fill="#f6c94a"/>
        <circle cx="${x}" cy="316" r="36" fill="#fffaf0" stroke="${O}" stroke-width="4"/>
        <text x="${x}" y="${num > 99 ? 328 : 331}" text-anchor="middle" font-size="${num > 99 ? 34 : 42}" fill="${shown[i] ? '#3a2412' : '#c9b9a0'}">${shown[i] ? num : '?'}</text>
        <rect x="${x - 92}" y="170" width="184" height="300" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      plates.push(g.querySelector('text'));
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault(); sfx('pop');
        anim(g, [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 250, origin: '50% 100%' });
        if (plates[i].textContent !== '?') api.say([Nm(nums[i])]);
      });
      return g;
    });

    // the parcel and its label
    let label, dots = [];
    if (kind === 'dots') {
      label = `<rect x="-80" y="-56" width="160" height="88" rx="8" fill="#fffaf0" stroke="${O}" stroke-width="3" stroke-dasharray="6 5"/>`;
      for (let d = 0; d < n; d++) label += `<circle class="dot" cx="${-56 + (d % 5) * 28}" cy="${-30 + Math.floor(d / 5) * 36}" r="11" fill="#e2473b" stroke="${O}" stroke-width="2.500"/>`;
    } else if (kind === 'direct') {
      label = `<rect x="-56" y="-52" width="112" height="80" rx="10" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
        <g transform="translate(0,-8) scale(1.5)"><path d="M-20-12h9l11-10v32l-11-10h-9z" fill="${O}"/><path d="M8-14q8 8 0 16M15-20q13 14 0 28" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>`;
    } else {
      const txt = kind === 'after' ? `${ref} → ?` : kind === 'before' ? `? → ${ref}` : `${n}`;
      label = `<rect x="-84" y="-54" width="168" height="84" rx="10" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
        <text x="0" y="8" text-anchor="middle" font-size="${txt.length > 3 ? 46 : 58}" fill="#3a2412">${txt}</text>`;
    }
    const parcel = el('g', {}, layer);
    const art = S(`<rect x="-104" y="-72" width="208" height="144" rx="12" fill="#d9a066" stroke="${O}" stroke-width="5"/>
      <path d="M-104 50h208" stroke="#b9793f" stroke-width="12"/>${label}
      <rect x="-104" y="-72" width="208" height="144" fill="transparent" pointer-events="all"/>`, {}, parcel);
    dots = [...art.querySelectorAll('.dot')];
    let px = HOME.x, py = HOME.y, locked = false, lastDrop = -1;
    const put = (x, y, s = 1) => parcel.setAttribute('transform', `translate(${x},${y}) scale(${s})`);
    const goHome = () => { const sx = px, sy = py; return tween(280, (t) => { px = sx + (HOME.x - sx) * t; py = sy + (HOME.y - sy) * t; put(px, py); }); };
    tween(350, (t) => put(HOME.x, 840 - (840 - HOME.y) * t));
    sfx('whoosh');

    const lightDot = (i) => { if (dots[i]) { dots[i].setAttribute('fill', '#ffd54a'); sfx('note', i); } };
    const reveal = (i) => {
      const t = plates[i];
      if (t.textContent === '?') { t.textContent = nums[i]; t.setAttribute('fill', '#b08a5a'); }
      sfx('note', i);
      anim(houses[i], [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 250, origin: '50% 100%' });
    };
    round.view = { lightDot, reveal };

    draggable(parcel, {
      enabled: () => !locked,
      onTap() {
        sfx('pop');
        if (kind === 'dots') { dots.forEach((d) => d.setAttribute('fill', '#e2473b')); anim(art, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 250 }); }
        else api.say(this.promptSegs());
      },
      promptSegs: () => (kind === 'direct' ? [Nm(n)] : kind === 'after' ? [L('hn_t2_after'), Nm(ref, '.')] : kind === 'before' ? [L('hn_t2_before'), Nm(ref, '.')] : [Nm(n)]),
      onStart() { sfx('pop'); },
      onMove(dx, dy) { px = HOME.x + dx; py = HOME.y + dy; put(px, py, 1.05); },
      onDrop(pt) {
        let i = hitRect({ x: px, y: py }, rects, 20);
        if (i < 0) i = hitRect(pt, rects, 20);
        if (i < 0) { sfx('boing'); goHome(); return; }
        lastDrop = i;
        api.answer(i);
      },
    });

    return {
      wrong() { if (lastDrop >= 0) flash(houses[lastDrop], 'shake', 400); goHome(); },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) {
          const glow = el('rect', { x: HX(target) - 100, y: 162, width: 200, height: 310, rx: 24, fill: 'url(#glowGold)', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow' });
          glow.style.transformBox = 'fill-box'; glow.style.transformOrigin = '50% 50%';
          layer.insertBefore(glow, layer.firstChild);
        }
        if (level >= 3) houses.forEach((g, i) => { if (i !== target) { g.classList.add('dim'); rects[i] = null; } });
      },
      async celebrate() {
        locked = true;
        const sx = px, sy = py, x = HX(target);
        plates[target].textContent = nums[target];
        plates[target].setAttribute('fill', '#3a2412');
        sparkles(stage.fx, x, 330, 10, 90);
        await tween(380, (t) => put(sx + (x - sx) * t, sy + (430 - sy) * t, 1 - 0.8 * t));
        anim(houses[target], [{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)' }, { transform: 'translateY(0)' }], { duration: 300, origin: '50% 100%' });
      },
      nudge() { anim(art, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0deg)' }], { duration: 600 }); },
    };
  },
};
