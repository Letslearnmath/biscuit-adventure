// Make Change (math, money) — Rosie's cash box.
//   Tier 1: count pennies to 10.
//   Tier 2: pennies, nickels and dimes.
//   Tier 3: quarters, and making change under one dollar.
// Tap coins in the tray to put them on the mat, tap a coin on the mat to
// take it back, then ring the bell to check. Any mix of coins that adds up
// to the right amount is correct.
import { el, S, O, pick, randInt, tween, flash, anim, sparkles } from '../engine/svg.js';
import { L, Wd, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { FOODS, food } from '../data/foods.js';

const COINS = {
  1: { name: 'penny', plural: 'pennies', r: 27, fill: '#d08a4e', edge: '#a8632e' },
  5: { name: 'nickel', plural: 'nickels', r: 31, fill: '#cfd4dc', edge: '#9aa1ad' },
  10: { name: 'dime', plural: 'dimes', r: 23, fill: '#e3e7ee', edge: '#9aa1ad' },
  25: { name: 'quarter', plural: 'quarters', r: 36, fill: '#cfd4dc', edge: '#9aa1ad' },
};
const coinArt = (v) => { const c = COINS[v];
  return `<circle r="${c.r}" fill="${c.fill}" stroke="${O}" stroke-width="3.500"/><circle r="${c.r - 5}" fill="none" stroke="${c.edge}" stroke-width="2"/>
    <text y="${c.r * 0.3}" text-anchor="middle" font-size="${c.r * 0.82}" fill="#3a2412">${v}¢</text>`; };
const CUSTOMERS = ['dog', 'pig', 'hen', 'cat', 'fox', 'frog', 'rat'];
const SOLD = ['bun', 'apple', 'egg', 'fig', 'plum', 'jam', 'nut'];
const MAT = (i) => [396 + (i % 6) * 70, 412 + Math.floor(i / 6) * 78];

let round = null, lastT = -1;
/** Fewest coins for an amount, as [[value, count], ...]. */
function greedy(amount, kinds) {
  const out = [];
  for (const v of [...kinds].sort((a, b) => b - a)) { const n = Math.floor(amount / v); if (n) out.push([v, n]); amount -= n * v; }
  return out;
}

export default {
  id: 'makeChange',
  rounds: 5,
  startStep: 2,
  intro: 'mc_intro',

  background() {
    return `<rect width="1024" height="768" fill="#3fb5b0"/>
      <rect y="340" width="1024" height="428" fill="#fbe7c1"/><path d="M0 340h1024" stroke="${O}" stroke-width="5"/>
      <rect x="336" y="358" width="470" height="182" rx="22" fill="#4f9d52" stroke="${O}" stroke-width="5"/>
      <rect x="350" y="372" width="442" height="154" rx="14" fill="none" stroke="#8fd16f" stroke-width="3" stroke-dasharray="10 8"/>
      <rect x="220" y="580" width="620" height="130" rx="20" fill="#8a5a34" stroke="${O}" stroke-width="5"/>`;
  },

  generate(tier, step) {
    let r;
    for (let tries = 0; tries < 12; tries++) {
      if (tier === 1) r = { kinds: [1], price: randInt([1, 3, 5][step - 1], [5, 8, 10][step - 1]) };
      else if (tier === 2) r = { kinds: [1, 5, 10], price: randInt([5, 10, 15][step - 1], [15, 30, 50][step - 1]) };
      else if (step === 1) r = { kinds: [1, 5, 10, 25], price: randInt(26, 90) };
      else {
        const paid = step === 2 ? 50 : 100, price = step === 2 ? randInt(26, 49) : randInt(6, 18) * 5;
        r = { kinds: [1, 5, 10, 25], price, paid };
      }
      r.target = r.paid ? r.paid - r.price : r.price;
      if (r.target !== lastT) break;
    }
    lastT = r.target;
    Object.assign(r, { tier, customer: pick(CUSTOMERS), item: pick(SOLD) });
    round = r;
    return r;
  },

  check(total) { return total === round.target; },

  prompt(r) {
    const { tier, price, paid, item } = round;
    const head = [L('mc_the'), Wd(FOODS[item].name), L('mc_costs'), Nm(price), L('mc_cents')];
    if (paid) return [...head, L('mc_pays'), Nm(paid), L('mc_cents'), ...(r === 0 ? [L('mc_q_change')] : [])];
    return [...head, ...(r === 0 ? [L(tier === 1 ? 'mc_q_pennies' : 'mc_q_coins')] : [])];
  },

  hint(level) {
    const { tier, kinds, price, paid, target } = round;
    if (level >= 3) return { segs: [L('mc_last')] };
    if (tier === 1) return level === 1 ? { segs: [L('mc_count_out'), Nm(target), L('mc_one_at')] } : { segs: [L('mc_count_out'), Nm(target), L('mc_one_at')] };
    if (level === 1) return paid ? { segs: [L('mc_count_up'), Nm(price), L('mc_to'), Nm(paid, '.')] } : { segs: [L(tier === 3 ? 'mc_values_q' : 'mc_values')] };
    const parts = greedy(target, kinds), segs = paid ? [L('mc_change_is'), Nm(target), L('mc_cents')] : [];
    segs.push(L('mc_try'));
    parts.forEach(([v, n], i) => { if (i) segs.push(L('mc_and')); segs.push(Nm(n), Wd(n === 1 ? COINS[v].name : COINS[v].plural, i === parts.length - 1 ? '.' : '')); });
    return { segs };
  },

  mount(layer, api) {
    const { tier, kinds, price, paid, target, customer, item } = round;
    let mat = [], locked = false;           // mat: [{ v, g }]
    const total = () => mat.reduce((a, c) => a + c.v, 0);

    // customer, what they are buying, and the price tag
    S(`<g transform="translate(0,66)"><circle cx="130" cy="170" r="92" fill="#fffaf0" stroke="${O}" stroke-width="5"/>${pic(customer, 58, 98, 144)}
      <path d="M236 150l40-20v60z" fill="#fffaf0" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="268" y="80" width="${paid ? 560 : 340}" height="170" rx="30" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M270 134v52" stroke="#fffaf0" stroke-width="9"/>
      ${food(item, 290, 104, 120)}
      <path d="M440 124h130l26 40-26 40H440z" fill="#ffd54a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle cx="574" cy="164" r="6" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
      <text x="500" y="184" text-anchor="middle" font-size="54" fill="#3a2412">${price}¢</text>
      ${paid ? `<path d="M618 164h30m-13-13l13 13-13 13" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="664" y="124" width="${paid === 100 ? 148 : 124}" height="80" rx="40" fill="#a8e6a8" stroke="${O}" stroke-width="4"/>
        <text x="${paid === 100 ? 738 : 726}" y="184" text-anchor="middle" font-size="54" fill="#3a2412">${paid}¢</text>` : ''}</g>`,
    { 'pointer-events': 'none' }, layer);

    const label = el('text', { x: 880, y: 410, 'text-anchor': 'middle', 'font-size': 54, fill: '#3a2412', stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', 'pointer-events': 'none' }, layer);
    const refresh = () => {
      mat.forEach((c, i) => { const [x, y] = MAT(i); c.g.setAttribute('transform', `translate(${x},${y})`); });
      label.textContent = tier === 1 ? '' : `${total()}¢`;
    };
    const matLayer = el('g', {}, layer);
    const addCoin = (v, quiet) => {
      if (mat.length >= 12) { sfx('oops'); return; }
      const g = S(`${coinArt(v)}<circle r="34" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, matLayer);
      const c = { v, g };
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (locked) return; sfx('click'); mat = mat.filter((k) => k !== c); g.remove(); refresh(); });
      mat.push(c);
      if (!quiet) sfx('note', (mat.length - 1) % 8);
      refresh();
    };
    const clearMat = () => { mat.forEach((c) => c.g.remove()); mat = []; refresh(); };

    // the coin tray: tap a coin to put one on the mat
    const xs = kinds.map((_, i) => 530 + (i - (kinds.length - 1) / 2) * 130);
    kinds.forEach((v, i) => {
      const g = S(`<g transform="translate(${xs[i] + 5},${634 + 5}) scale(1.2)">${coinArt(v)}</g><g transform="translate(${xs[i]},634) scale(1.2)">${coinArt(v)}</g>
        <text x="${xs[i]}" y="696" text-anchor="middle" font-size="19" fill="#fffaf0">${COINS[v].name}</text>
        <circle cx="${xs[i]}" cy="640" r="54" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (locked) return;
        anim(g, [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], { duration: 200 });
        addCoin(v);
      });
    });

    // the bell = check my answer
    const bell = S(`<path d="M838 510q0-50 42-50q42 0 42 50z" fill="#f6c94a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="880" cy="456" r="8" fill="#f6c94a" stroke="${O}" stroke-width="4"/>
      <rect x="826" y="506" width="108" height="14" rx="6" fill="#c98f2c" stroke="${O}" stroke-width="4"/><circle cx="880" cy="490" r="62" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    bell.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx('ding');
      anim(bell, [0, -12, 10, -6, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 400, origin: '50% 100%' });
      if (!mat.length) return;
      api.answer(total());
    });
    refresh();

    return {
      wrong() { flash(matLayer, 'shake', 400); if (tier > 1) flash(label, 'shake', 400); },
      scaffold(level) {
        if (level >= 2 && tier === 1) label.textContent = `${mat.length}`;
        if (level >= 3) {           // lay out the answer; only the bell is left
          locked = true; clearMat();
          greedy(target, kinds).forEach(([v, n]) => { for (let k = 0; k < n; k++) addCoin(v, true); });
          if (tier === 1) label.textContent = `${mat.length}`;
          if (!layer.querySelector('.hintglow')) {
            const e = el('circle', { cx: 880, cy: 490, r: 70, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow', 'pointer-events': 'none' });
            e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
            layer.insertBefore(e, bell);
          }
        }
      },
      async celebrate() {
        locked = true;
        sparkles(stage.fx, 570, 450, 12, 150);
        sfx('rattle');
        await Promise.all(mat.map((c, i) => { const [x, y] = MAT(i); return tween(500, (t) => c.g.setAttribute('transform', `translate(${x + (130 - x) * t},${y + (236 - y) * t}) scale(${1 - 0.6 * t})`)); }));
      },
      nudge() { anim(bell, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 500, origin: '50% 100%' }); },
    };
  },
};
