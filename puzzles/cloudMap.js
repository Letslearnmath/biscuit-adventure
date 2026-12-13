// Cloud Map (reading) — steering Ollie's balloon across the Cloud Sea.
// A written direction card shows where to fly; the child reads it and taps
// the place. Reading comes first: the card is only read aloud if the child
// taps it or needs a hint, so non-readers can still always succeed.
//   Tier 1: sight words (red, blue, big, little, up, down, go).
//   Tier 2: short sentences ("Go up to the red cloud.").
//   Tier 3: two-step directions ("Go past the big cloud, then down to the tree.").
import { el, S, O, pick, shuffle, tween, flash, anim, sparkles } from '../engine/svg.js';
import { L, Wd } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';

const READ_FONT = '"Chalkboard SE","Comic Sans MS","Andika","Trebuchet MS",sans-serif';
const TINT = { white: '#ffffff', red: '#ff6b6b', blue: '#6fb1ff', yellow: '#ffd84d', green: '#7ed67e' };
const COLORS = ['red', 'blue', 'yellow', 'green'];
const THINGS = ['tree', 'star', 'kite', 'sun'];
const SLOT = { up: [[480, 200], [670, 180], [860, 210]], down: [[480, 470], [670, 490], [860, 460]] };
const START = { x: 230, y: 340 };

let round = null, lastText = '';
const cloud = (color = 'white', size = 'big') => ({ kind: 'cloud', color, size });
const thing = (kind) => ({ kind });
/** Words that name a landmark: ['big','red','cloud'], ['tree']. */
const nameOf = (l, withSize, withColor) => (l.kind !== 'cloud' ? [l.kind]
  : [...(withSize ? [l.size] : []), ...(withColor && l.color !== 'white' ? [l.color] : []), 'cloud']);
/** Put landmarks into slots; `row` forces 'up' or 'down'. */
function layout(items) {
  const free = { up: shuffle(SLOT.up), down: shuffle(SLOT.down) };
  return items.map((it) => {
    const row = it.row || (free.up.length && (!free.down.length || Math.random() < 0.5) ? 'up' : 'down');
    const [x, y] = free[row].pop();
    return { ...it, row, x, y };
  });
}

function makeRound(tier, step) {
  const [c1, c2, c3] = shuffle(COLORS), [t1, t2, t3] = shuffle(THINGS);
  const big = pick([true, false]), sz = (b) => (b ? 'big' : 'little');
  let words, items, order = [0];
  if (tier === 1) {
    const kinds = step === 1 ? ['color', 'size'] : step === 2 ? ['color', 'size', 'dir'] : ['pair', 'godir', 'pair'];
    const k = pick(kinds);
    if (k === 'color') { words = [c1]; items = [cloud(c1), cloud(c2), cloud(c3)]; }
    else if (k === 'size') { words = [sz(big)]; items = [cloud(c1, sz(big)), cloud(c1, sz(!big)), cloud(c2, sz(!big))]; }
    else if (k === 'dir' || k === 'godir') {
      const up = pick([true, false]);
      words = k === 'godir' ? ['go', up ? 'up' : 'down'] : [up ? 'up' : 'down'];
      items = [{ kind: 'arrow', row: up ? 'up' : 'down' }, { kind: 'arrow', row: up ? 'down' : 'up' }];
    } else { words = [sz(big), c1]; items = [cloud(c1, sz(big)), cloud(c1, sz(!big)), cloud(c2, sz(big)), cloud(c2, sz(!big))]; }
  } else if (tier === 2) {
    const up = pick([true, false]), dirW = up ? 'up' : 'down', other = up ? 'down' : 'up';
    if (step === 1) {
      if (Math.random() < 0.5) { words = ['go', 'to', 'the', c1, 'cloud']; items = [cloud(c1), cloud(c2), thing(t1)]; }
      else { words = ['go', 'to', 'the', t1]; items = [thing(t1), thing(t2), cloud(c1)]; }
    } else if (step === 2) {
      if (Math.random() < 0.6) { words = ['go', dirW, 'to', 'the', c1, 'cloud']; items = [{ ...cloud(c1), row: dirW }, { ...cloud(c1), row: other }, { ...cloud(c2), row: dirW }]; }
      else { words = ['go', dirW, 'to', 'the', t1]; items = [{ ...thing(t1), row: dirW }, { ...thing(t1), row: other }, { ...thing(t2), row: dirW }]; }
    } else {
      words = ['go', dirW, 'to', 'the', sz(big), c1, 'cloud'];
      items = [{ ...cloud(c1, sz(big)), row: dirW }, { ...cloud(c1, sz(big)), row: other }, { ...cloud(c2, sz(big)), row: dirW }, { ...cloud(c1, sz(!big)), row: dirW }];
    }
  } else {
    const up = pick([true, false]), dirW = up ? 'up' : 'down';
    order = [0, 1];
    if (step === 1) {
      words = ['first', 'go', 'to', 'the', c1, 'cloud.', 'then', 'go', 'to', 'the', t1];
      items = [cloud(c1), thing(t1), cloud(c2), thing(t2)];
    } else if (step === 2) {
      words = ['go', 'past', 'the', t1 + ',', 'then', dirW, 'to', 'the', c1, 'cloud'];
      items = [thing(t1), { ...cloud(c1), row: dirW }, { ...cloud(c1), row: up ? 'down' : 'up' }, thing(t2)];
    } else {
      words = ['go', 'past', 'the', sz(big), c1, 'cloud,', 'then', dirW, 'to', 'the', t1];
      items = [cloud(c1, sz(big)), { ...thing(t1), row: dirW }, cloud(c1, sz(!big)), { ...thing(t1), row: up ? 'down' : 'up' }];
    }
  }
  const placed = layout(items);
  // sentence text: capital first letter, full stop at the end, capital after a full stop
  const shown = words.map((w, i) => (tier > 1 && (i === 0 || /\.$/.test(words[i - 1])) ? w[0].toUpperCase() + w.slice(1) : w));   // single sight words stay lower-case
  const end = tier === 1 ? '' : '.';
  const text = shown.join(' ') + end;
  const segs = words.map((w, i) => {
    const bare = w.replace(/[.,]$/, ''), punct = (w.match(/[.,]$/) || [''])[0] + (i === words.length - 1 ? end : '');
    return { ...Wd(bare, punct), show: shown[i].replace(/[.,]$/, '') + punct };
  });
  return { tier, words, text, segs, items: placed, order, progress: 0 };
}

const cloudArt = (l) => { const s = l.size === 'big' ? 1.2 : 0.68;
  return `<g transform="scale(${s})" fill="${TINT[l.color]}" stroke="${O}" stroke-width="${4 / s}" stroke-linejoin="round">
    <path d="M-62 18q-24-2-20-24q4-18 24-16q4-26 32-26q22 0 30 18q26-8 36 14q22 0 20 20q-2 16-22 16z"/></g>`; };
const ART = {
  cloud: cloudArt,
  arrow: (l) => `<circle r="56" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path transform="rotate(${l.row === 'up' ? 0 : 180})" d="M0-34l30 32h-17v32h-26v-32h-17z" fill="#4a8fd6" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`,
  tree: () => `<path d="M-44 40q44 22 88 0q-10 26-44 30q-34-4-44-30z" fill="#b9793f" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="0" cy="40" rx="46" ry="10" fill="#8fd16f" stroke="${O}" stroke-width="4"/>
    <rect x="-6" y="0" width="12" height="40" fill="#8a5a34" stroke="${O}" stroke-width="4"/><circle cx="-16" cy="-8" r="22" fill="#5fae4a" stroke="${O}" stroke-width="4"/><circle cx="16" cy="-8" r="22" fill="#5fae4a" stroke="${O}" stroke-width="4"/><circle cx="0" cy="-30" r="24" fill="#6dbb5a" stroke="${O}" stroke-width="4"/>`,
  star: () => `<path transform="scale(2.5)" d="M0-20L6-7 20-6 9 4 12 18 0 11-12 18-9 4-20-6-6-7Z" fill="#ffd54a" stroke="${O}" stroke-width="1.800" stroke-linejoin="round"/>`,
  kite: () => `<path d="M0 44q-14 14 0 28q12 12-2 24" fill="none" stroke="${O}" stroke-width="3"/><path d="M0-50l34 40-34 54-34-54z" fill="#e2473b" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M0-50v94M-34-10h68" stroke="${O}" stroke-width="3"/>`,
  sun: () => `<path d="M0-56v16M0 40v16M-56 0h16M40 0h16M-40-40l11 11M29 29l11 11M-40 40l11-11M29-29l11-11" stroke="#f6a52c" stroke-width="7" stroke-linecap="round"/><circle r="30" fill="#ffd54a" stroke="${O}" stroke-width="4"/>
    <circle cx="-10" cy="-5" r="3.500" fill="${O}"/><circle cx="10" cy="-5" r="3.500" fill="${O}"/><path d="M-10 9q10 9 20 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`,
};

export default {
  id: 'cloudMap',
  rounds: 5,
  startStep: 2,
  intro: 'cm_intro',

  background() {
    return `<defs><linearGradient id="cmSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fe0"/><stop offset="1" stop-color="#cfeeff"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#cmSky)"/>
      <path d="M340 340H1024" stroke="#fff" stroke-width="3" stroke-dasharray="4 16" opacity=".6"/>
      <g fill="#fff"><ellipse cx="80" cy="720" rx="200" ry="80"/><ellipse cx="420" cy="750" rx="260" ry="80"/><ellipse cx="800" cy="730" rx="280" ry="90"/></g>`;
  },

  generate(tier, step) {
    for (let tries = 0; tries < 10; tries++) { round = makeRound(tier, step); if (round.text !== lastText) break; }
    lastText = round.text;
    return round;
  },

  check(i) {
    if (i !== round.order[round.progress]) return false;
    round.progress++;
    return round.progress === round.order.length ? true : 'more';
  },

  prompt(r) { return [L(r === 0 ? (round.order.length > 1 ? 'cm_q2' : 'cm_q') : 'cm_q_short')]; },

  hint(level) {
    if (level >= 3) return { segs: [L('cm_last')] };
    return level === 1 ? { segs: [L('cm_reads'), ...round.segs] } : { segs: [...round.segs, L('cm_find_glow')] };
  },

  mount(layer, api) {
    const { items, text, segs } = round;
    const off = items.map(() => false);
    let lastTap = -1, bx = START.x, by = START.y;

    const marks = items.map((l, i) => {
      const wrap = el('g', { transform: `translate(${l.x},${l.y})` }, layer);
      const g = S(`${ART[l.kind](l)}<circle r="70" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, wrap);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (off[i]) return; sfx('pop'); lastTap = i; api.answer(i); });
      anim(g, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, delay: i * 70, fill: 'backwards' });
      return g;
    });

    // the little balloon that flies to each correct place
    const balloon = S(`<path d="M-20-38l7 20M20-38l-7 20" stroke="${O}" stroke-width="2.500"/><circle cx="0" cy="-64" r="34" fill="#ff9d4a" stroke="${O}" stroke-width="4"/>
      <path d="M0-98q-20 34 0 68q20-34 0-68z" fill="#ffd54a" stroke="${O}" stroke-width="2.500"/><rect x="-15" y="-20" width="30" height="20" rx="4" fill="#a8713f" stroke="${O}" stroke-width="3.500"/>`, { 'pointer-events': 'none' }, layer);
    const place = () => balloon.setAttribute('transform', `translate(${bx},${by})`);
    place();
    const flyTo = (l) => { const sx = bx, sy = by, tx = l.x - 70, ty = l.y + 34; sfx('whoosh'); return tween(600, (t) => { bx = sx + (tx - sx) * t; by = sy + (ty - sy) * t - Math.sin(Math.PI * t) * 30; place(); }); };

    // the direction card
    const size = text.length > 34 ? 30 : text.length > 22 ? 38 : text.length > 9 ? 46 : 64;
    const card = S(`<rect x="170" y="584" width="700" height="112" rx="18" fill="#fff6dc" stroke="${O}" stroke-width="5"/>
      <path d="M186 600h668M186 680h668" stroke="#e6d3a3" stroke-width="3" stroke-dasharray="10 8"/>
      <text x="520" y="${640 + size * 0.34}" text-anchor="middle" font-size="${size}" fill="#3a2412" style="font-family:${READ_FONT}">${text}</text>
      <rect x="170" y="584" width="700" height="112" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    card.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); api.say(segs); });
    tween(350, (t) => card.setAttribute('transform', `translate(0,${200 * (1 - t)})`));

    const want = () => round.order[round.progress];
    const clearGlow = () => layer.querySelectorAll('.hintglow').forEach((e) => e.remove());
    const glow = () => {
      clearGlow();
      const l = items[want()];
      const e = el('circle', { cx: l.x, cy: l.y, r: 84, fill: 'url(#glowGold)', stroke: '#ffe066', 'stroke-width': 9, class: 'hintglow' });
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
      layer.insertBefore(e, layer.firstChild);
    };

    return {
      wrong() { if (lastTap >= 0) flash(marks[lastTap], 'shake', 400); },
      step(i) {
        clearGlow();
        marks.forEach((g, k) => { g.classList.remove('dim'); off[k] = false; });
        sparkles(stage.fx, items[i].x, items[i].y, 6, 60);
        flyTo(items[i]);
      },
      scaffold(level) {
        if (level >= 2) glow();
        if (level >= 3) marks.forEach((g, k) => { if (k !== want()) { g.classList.add('dim'); off[k] = true; } });
      },
      async celebrate() {
        clearGlow();
        const l = items[round.order[round.order.length - 1]];
        sparkles(stage.fx, l.x, l.y, 10, 90);
        await flyTo(l);
      },
      nudge() { anim(card, [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 500 }); },
    };
  },
};
