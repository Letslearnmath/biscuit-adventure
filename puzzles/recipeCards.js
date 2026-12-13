// Recipe Cards (reading) — cooking Rosie's orders.
// Read the order card, then drag the right food into the pot, the right
// number of times. Reading comes first: the card is read aloud only when the
// child taps it or needs a hint.
//   Tier 1: numerals and sight words with a picture ("2 red apples").
//   Tier 2: short sentences with number words ("Add one egg and three nuts.").
//   Tier 3: sentences with digraphs and blends ("Chop the fresh cherries.").
import { el, S, O, pick, shuffle, randInt, tween, flash, anim, sparkles } from '../engine/svg.js';
import { draggable } from '../engine/drag.js';
import { L, Wd, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { FOODS, food } from '../data/foods.js';

const READ_FONT = '"Chalkboard SE","Comic Sans MS","Andika","Trebuchet MS",sans-serif';
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five'];
const POT = { x: 512, y: 470 };
let round = null, lastText = '';

/** Words for "n of this food" in a tier's style: ['2','red','apples'] / ['two','nuts'] / ['the','fresh','cherries']. */
function phrase(id, n, tier) {
  const f = FOODS[id], col = f.color ? [f.color] : [];
  const mass = f.name === f.plural;                 // ham, jam, cherries, fish
  if (tier === 1) return [String(n), ...col, n === 1 ? f.name : f.plural];
  if (mass && n === 1) return ['the', ...(tier === 3 && id === 'cherries' ? ['fresh'] : []), f.name];
  return [NUM[n], ...(tier === 3 && id === 'plum' ? ['fresh'] : []), ...col, n === 1 ? f.name : f.plural];
}

function makeRound(tier, step) {
  const pools = { 1: ['egg', 'nut', 'bun', 'apple', 'gapple'], 2: ['egg', 'nut', 'bun', 'fig', 'ham', 'jam', 'apple', 'gapple'], 3: ['plum', 'cherries', 'fish', 'chip', 'fig', 'carrot'] };
  const pool = shuffle(pools[tier]);
  const single = (id) => FOODS[id].name === FOODS[id].plural;         // ham, jam, cherries, fish: "the ham"
  const count = (id, max) => (single(id) && id !== 'fish' ? 1 : randInt(1, max));
  let parts, words;
  if (tier === 1) {
    const ids = step === 1 ? pool.filter((i) => !FOODS[i].color).slice(0, 1) : step === 2 ? pool.filter((i) => FOODS[i].color).slice(0, 1) : pool.slice(0, 2);
    parts = ids.map((id) => ({ id, n: randInt(1, step === 1 ? 3 : 5) }));
    words = parts.flatMap((p, i) => [...(i ? ['and'] : []), ...phrase(p.id, p.n, 1)]);
  } else if (tier === 2) {
    parts = pool.slice(0, step === 1 ? 1 : 2).map((id) => ({ id, n: count(id, step === 1 ? 3 : 4) }));
    words = ['add', ...parts.flatMap((p, i) => [...(i ? ['and'] : []), ...phrase(p.id, p.n, 2)])];
  } else {
    const verbs = shuffle(['chop', 'crush', 'fetch', 'mash', 'chill']);
    parts = pool.slice(0, step === 1 ? 1 : step === 2 ? 2 : 3).map((id) => ({ id, n: count(id, step === 1 ? 3 : 4) }));
    words = parts.flatMap((p, i) => {
      const ph = phrase(p.id, p.n, 3);
      if (i === 0) return [verbs[0], ...ph];
      if (i === 1) return ['and', verbs[1], ...ph];
      return ['.', 'then', 'add', ...ph];
    });
  }
  // sentence text and speech segments
  const out = [], segs = [];
  words.forEach((w, i) => {
    if (w === '.') { out[out.length - 1] += '.'; segs[segs.length - 1] = { ...segs[segs.length - 1], text: `${segs[segs.length - 1].text}.`, show: `${segs[segs.length - 1].show}.` }; return; }
    const capital = tier > 1 && (i === 0 || words[i - 1] === '.');
    const shown = capital ? w[0].toUpperCase() + w.slice(1) : w;
    out.push(shown);
    segs.push(/^\d+$/.test(w) ? Nm(+w) : { ...Wd(w), show: shown });
  });
  if (tier > 1) { out[out.length - 1] += '.'; const l = segs[segs.length - 1]; segs[segs.length - 1] = { ...l, text: `${l.text}.`, show: `${l.show}.` }; }
  // the shelf: the foods needed plus look-alike extras
  const need = parts.map((p) => p.id);
  const extras = pool.filter((i) => !need.includes(i));
  const twin = need.includes('apple') ? 'gapple' : need.includes('gapple') ? 'apple' : null;
  const shelfN = step === 3 ? 5 : 4;
  const shelf = shuffle([...need, ...(twin && !need.includes(twin) ? [twin] : []), ...extras.filter((i) => i !== twin)].slice(0, Math.max(shelfN, need.length)));
  return { tier, parts, have: parts.map(() => 0), text: out.join(' '), segs, shelf };
}

export default {
  id: 'recipeCards',
  rounds: 5,
  startStep: 2,
  intro: 'rc_intro',

  background() {
    return `<rect width="1024" height="768" fill="#fbe7c1"/>
      <rect y="0" width="1024" height="150" fill="#3fb5b0"/><path d="M0 150h1024" stroke="${O}" stroke-width="5"/>
      <rect x="60" y="282" width="904" height="20" rx="6" fill="#b9793f" stroke="${O}" stroke-width="4"/>
      <rect y="540" width="1024" height="228" fill="#d9a066"/><path d="M0 540h1024" stroke="${O}" stroke-width="5"/>
      <rect x="402" y="520" width="220" height="30" rx="8" fill="#5b6b7a" stroke="${O}" stroke-width="4"/>
      <path d="M440 548q-6 14 6 22M512 548q-6 14 6 22M584 548q-6 14 6 22" fill="none" stroke="#ff9d4a" stroke-width="7" stroke-linecap="round"/>`;
  },

  generate(tier, step) {
    for (let tries = 0; tries < 10; tries++) { round = makeRound(tier, step); if (round.text !== lastText) break; }
    lastText = round.text;
    return round;
  },

  check(id) {
    const i = round.parts.findIndex((p) => p.id === id);
    if (i < 0 || round.have[i] >= round.parts[i].n) return false;
    round.have[i]++;
    return round.parts.every((p, k) => round.have[k] === p.n) ? true : 'more';
  },

  prompt(r) { return [L(r === 0 ? 'rc_q' : 'rc_q_short')]; },

  hint(level) {
    if (level >= 3) return { segs: [L('rc_last')] };
    if (level === 1) return { segs: [L('rc_reads'), ...round.segs] };
    const i = round.parts.findIndex((p, k) => round.have[k] < p.n), p = round.parts[i], left = p.n - round.have[i], f = FOODS[p.id];
    return { segs: [...round.segs, L('rc_need'), Nm(left), ...(f.color ? [Wd(f.color)] : []), Wd(left === 1 ? f.name : f.plural, '.')] };
  },

  mount(layer, api) {
    const { shelf, text, segs, parts } = round;
    const n = shelf.length, gap = 880 / n;
    const next = () => { const i = parts.findIndex((p, k) => round.have[k] < p.n); return i < 0 ? null : parts[i].id; };
    let last = null;

    // the pot
    const pot = S(`<path d="M392 420h-26M632 420h26" stroke="${O}" stroke-width="12" stroke-linecap="round"/>
      <path d="M396 396h232v70q0 56-56 56H452q-56 0-56-56z" fill="#8a8f9c" stroke="${O}" stroke-width="6"/>
      <ellipse cx="512" cy="396" rx="116" ry="22" fill="#5b6b7a" stroke="${O}" stroke-width="5"/><ellipse cx="512" cy="398" rx="98" ry="14" fill="#f6c94a"/>`, {}, layer);
    const inPot = el('g', { 'pointer-events': 'none' }, layer);
    const tally = el('text', { x: 512, y: 494, 'text-anchor': 'middle', 'font-size': 44, fill: '#fffaf0', 'pointer-events': 'none' }, layer);

    // baskets on the shelf, each with one draggable piece that comes back
    const pieces = shelf.map((id, j) => {
      const hx = 72 + gap * j + gap / 2, hy = 226;
      S(`<path d="M${hx - 58} ${hy + 22}h116l-10 36h-96z" fill="#c98f5a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>${food(id, hx - 62, hy - 44, 46)}${food(id, hx + 14, hy - 40, 46)}`, { 'pointer-events': 'none' }, layer);
      const g = el('g', {}, layer);
      S(`${food(id, -48, -48, 96)}<circle r="56" fill="transparent" pointer-events="all"/>`, {}, g);
      const p = { id, g, x: hx, y: hy, hx, hy, off: false };
      const put = (x, y, s = 1) => g.setAttribute('transform', `translate(${x},${y}) scale(${s})`);
      p.put = put; put(hx, hy);
      p.home = () => { const sx = p.x, sy = p.y; return tween(240, (t) => { p.x = sx + (hx - sx) * t; p.y = sy + (hy - sy) * t; put(p.x, p.y); }); };
      draggable(g, {
        enabled: () => !p.off,
        onTap() { sfx('pop'); const f = FOODS[id]; api.say([...(f.color ? [Wd(f.color)] : []), Wd(f.plural)]); },
        onStart() { sfx('pop'); pieces.forEach((o) => { if (o !== p) layer.insertBefore(o.g, g); }); },
        onMove(dx, dy) { p.x = hx + dx; p.y = hy + dy; put(p.x, p.y, 1.1); },
        onDrop() {
          if (Math.hypot(p.x - POT.x, p.y - (POT.y - 40)) > 170) { sfx('boing'); p.home(); return; }
          last = p;
          api.answer(id);
        },
      });
      return p;
    });

    // the order card
    // long orders wrap onto two lines, breaking after a full stop if there is one
    let lines = [text];
    if (text.length > 36) {
      const stop = text.indexOf('. ');
      let cut = stop > 0 ? stop + 1 : -1;
      if (cut < 0) { const mid = text.length / 2; cut = text.split('').reduce((best, ch, i) => (ch === ' ' && Math.abs(i - mid) < Math.abs(best - mid) ? i : best), 0); }
      lines = [text.slice(0, cut).trim(), text.slice(cut).trim()];
    }
    const longest = Math.max(...lines.map((l) => l.length));
    const size = lines.length > 1 ? (longest > 40 ? 28 : 34) : text.length > 26 ? 38 : text.length > 14 ? 46 : 60;
    const icon = round.tier === 1 ? parts.map((p, i) => food(p.id, 190 + i * 62, 606, 64)).join('') : '';
    const tx = round.tier === 1 ? 520 + parts.length * 30 : 520;
    const card = S(`<rect x="170" y="584" width="700" height="112" rx="18" fill="#fff6dc" stroke="${O}" stroke-width="5"/>
      <path d="M186 600h668M186 680h668" stroke="#e6d3a3" stroke-width="3" stroke-dasharray="10 8"/>${icon}
      <text text-anchor="middle" font-size="${size}" fill="#3a2412" style="font-family:${READ_FONT}">${lines.map((l, i) => `<tspan x="${tx}" y="${640 + size * 0.34 + (i - (lines.length - 1) / 2) * (size + 8)}">${l}</tspan>`).join('')}</text>
      <rect x="170" y="584" width="700" height="112" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    card.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); api.say(segs); });

    const clearHelp = () => { layer.querySelectorAll('.hintglow').forEach((e) => e.remove()); pieces.forEach((p) => { p.off = false; p.g.classList.remove('dim'); }); };
    const drop = (p) => {            // the piece plops into the pot and a fresh one appears on the shelf
      const total = round.have.reduce((a, b) => a + b, 0);
      S(food(p.id, -22, -22, 44), { transform: `translate(${440 + ((total - 1) % 6) * 28},${384 - Math.floor((total - 1) / 6) * 16})` }, inPot);
      const i = parts.findIndex((q) => q.id === p.id);
      tally.textContent = parts.length > 1 ? round.have.join(' + ') : round.have[i];
      sfx('splash');
      anim(pot, [{ transform: 'scale(1)' }, { transform: 'scale(1.05,.95)' }, { transform: 'scale(1)' }], { duration: 260, origin: '50% 100%' });
      p.x = p.hx; p.y = p.hy; p.put(p.hx, p.hy, 0.2);
      tween(260, (t) => p.put(p.hx, p.hy, 0.2 + 0.8 * t));
      return round.have[i];
    };

    return {
      wrong() { if (last) { flash(last.g.firstElementChild, 'shake', 400); last.home(); } },
      step() { clearHelp(); if (last) { const c = drop(last); api.say([Nm(c)]); } },
      scaffold(level) {
        if (level < 2) return;
        clearHelp();
        const want = pieces.find((p) => p.id === next());
        if (!want) return;
        const e = el('circle', { cx: want.hx, cy: want.hy, r: 66, fill: 'url(#glowGold)', stroke: '#ffe066', 'stroke-width': 9, class: 'hintglow', 'pointer-events': 'none' });
        e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
        layer.insertBefore(e, pieces[0].g);
        if (level >= 3) pieces.forEach((p) => { if (p !== want) { p.off = true; p.g.classList.add('dim'); } });
      },
      async celebrate() {
        clearHelp();
        if (last) drop(last);
        sparkles(stage.fx, POT.x, POT.y - 80, 12, 110);
        for (let i = 0; i < 3; i++) {
          const puff = el('circle', { cx: POT.x - 40 + i * 40, cy: 370, r: 16, fill: '#fff', opacity: 0.8, 'pointer-events': 'none' }, layer);
          tween(700, (t) => { puff.setAttribute('cy', 370 - t * 110); puff.setAttribute('r', 16 + t * 16); puff.setAttribute('opacity', 0.8 * (1 - t)); }).then(() => puff.remove());
        }
        await anim(pot, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0deg)' }], { duration: 500, origin: '50% 100%' });
      },
      nudge() { anim(card, [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 500 }); },
    };
  },
};
