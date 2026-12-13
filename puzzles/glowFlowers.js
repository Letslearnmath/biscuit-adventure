// Glow Flowers (mixed review) — lighting the Night Garden with Fennimore.
// Six flowers, each a quick question from skills met earlier, at the
// player's tier. Every question is "tap one of three":
//   rhyme    - which picture rhymes with a spoken word
//   skip     - what number comes next for the counting fireflies
//   sentence - read a card ("Light the blue flower by the pond.") and tap that flower
//   petals   - how many petals in all (adding)
import { el, S, O, pick, shuffle, randInt, flash, anim, sparkles, wait } from '../engine/svg.js';
import { L, Wd, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { RHYMES } from '../data/words.js';
import { pic } from '../data/pictures.js';

const READ_FONT = '"Chalkboard SE","Comic Sans MS","Andika","Trebuchet MS",sans-serif';
const XS = [320, 512, 704], CY = 596;
const HUE = { blue: '#6fb1ff', red: '#ff6b6b', yellow: '#ffd84d' };
const PLACE = {
  pond: `<ellipse cx="0" cy="4" rx="24" ry="10" fill="#4ab0e8" stroke="${O}" stroke-width="3"/><path d="M-12 4q6-5 12 0t12 0" fill="none" stroke="#fff" stroke-width="2.500"/>`,
  tree: `<rect x="-4" y="0" width="8" height="14" fill="#8a5a34" stroke="${O}" stroke-width="2.500"/><circle cx="0" cy="-6" r="14" fill="#5fae4a" stroke="${O}" stroke-width="3"/>`,
  gate: `<path d="M-16 14v-18q0-14 16-14t16 14v18" fill="#d9a066" stroke="${O}" stroke-width="3"/><path d="M-6 14v-24M6 14v-24" stroke="${O}" stroke-width="2"/>`,
};
const bloom = (c, r = 30) => `${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="${-r * 0.8}" rx="${r * 0.42}" ry="${r * 0.62}" transform="rotate(${a})" fill="${c}" stroke="${O}" stroke-width="3"/>`).join('')}<circle r="${r * 0.42}" fill="#fff3b0" stroke="${O}" stroke-width="3"/>`;

let round = null, plan = [];
const sentenceSegs = (words) => words.map((w, i) => ({ ...Wd(w, i === words.length - 1 && words.length > 1 ? '.' : ''), show: (i === 0 && words.length > 1 ? w[0].toUpperCase() + w.slice(1) : w) + (i === words.length - 1 && words.length > 1 ? '.' : '') }));

function make(kind, tier, step) {
  if (kind === 'rhyme') {
    const fam = pick(RHYMES), answer = pick(fam.pics), target = pick([...fam.say, ...fam.pics.filter((p) => p !== answer)]);
    const others = shuffle(RHYMES.filter((f) => f !== fam)).slice(0, 2).map((f) => pick(f.pics));
    return { kind, target, answer, choices: shuffle([answer, ...others]) };
  }
  if (kind === 'skip') {
    const by = tier === 1 ? 1 : tier === 2 ? pick([1, 1, 10]) : pick([2, 5, 10]);
    const max = tier === 1 ? 7 : by === 1 ? 17 : by === 10 ? 6 : by === 5 ? 16 : 40;
    const start = by === 1 ? randInt(1, max) : by * randInt(1, max);
    const seq = [0, 1, 2].map((i) => start + i * by), answer = start + 3 * by;
    const wrong = shuffle([answer + 1, answer - 1, answer + by, answer + 2 * by, answer + 2].filter((v) => v !== answer && v > 0 && !seq.includes(v)));
    return { kind, by, seq, answer, choices: shuffle([answer, wrong[0], wrong.find((v) => v !== wrong[0])]) };
  }
  if (kind === 'sentence') {
    const [c1, c2, c3] = shuffle(Object.keys(HUE)), [p1, p2] = shuffle(Object.keys(PLACE));
    let words, opts;
    if (tier === 1) { words = [c1]; opts = [{ c: c1 }, { c: c2 }, { c: c3 }]; }
    else if (tier === 2 && step < 3) { words = ['light', 'the', c1, 'flower']; opts = [{ c: c1 }, { c: c2 }, { c: c3 }]; }
    else { words = ['light', 'the', c1, 'flower', 'by', 'the', p1]; opts = [{ c: c1, p: p1 }, { c: c1, p: p2 }, { c: c2, p: p1 }]; }
    const order = shuffle([0, 1, 2]);
    return { kind, words, segs: sentenceSegs(words), text: sentenceSegs(words).map((s) => s.show).join(' '), opts: order.map((i) => opts[i]), answer: order.indexOf(0), choices: [0, 1, 2] };
  }
  // petals: adding
  let a, b;
  if (tier === 1) { a = randInt(1, 5); b = randInt(1, 4); } else if (tier === 2) { a = randInt(3, 8); b = randInt(2, Math.min(6, 12 - a)); } else { a = randInt(1, 8) * 10 + randInt(1, 5); b = randInt(1, step === 3 ? 9 : 9 - (a % 10)); }
  const answer = a + b;
  const wrong = shuffle([answer + 1, answer - 1, answer + 2, answer - 2, answer + 10].filter((v) => v > 0));
  return { kind, a, b, answer, big: tier === 3, choices: shuffle([answer, wrong[0], wrong[1]]) };
}

export default {
  id: 'glowFlowers',
  rounds: 6,
  startStep: 2,
  intro: 'gf_intro',

  background() {
    return `<defs><linearGradient id="gfNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141033"/><stop offset="1" stop-color="#3a2d6e"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#gfNight)"/>
      ${Array.from({ length: 24 }, (_, i) => `<circle class="twinkle" cx="${(i * 211) % 1024}" cy="${(i * 97) % 300 + 10}" r="${1.5 + (i % 3)}" fill="#fff8d6" style="animation-delay:-${(i % 7) * 0.4}s"/>`).join('')}
      <path d="M0 500q260-60 520-20t504-30v318H0z" fill="#23415a"/><path d="M0 560q300-40 560-10t464-20v238H0z" fill="#1d3a4a"/>`;
  },

  generate(tier, step) {
    if (!plan.length) plan = [...shuffle(['rhyme', 'skip', 'sentence', 'petals']), ...shuffle(['rhyme', 'skip', 'sentence', 'petals']).slice(0, 2)];
    round = { tier, ...make(plan.shift(), tier, step) };
    return round;
  },

  check(a) { return a === round.answer; },

  prompt() {
    const r = round;
    if (r.kind === 'rhyme') return { segs: [L('gf_rhyme'), Wd(r.target, '?')], async after(say) { for (let i = 0; i < 3; i++) { r.view.pulse(i); if (!(await say([Wd(r.choices[i], '.')]))) return; } } };
    if (r.kind === 'skip') return [L('gf_next')];
    if (r.kind === 'sentence') return [L('gf_read')];
    return r.big ? [Nm(r.a), L('gf_plus'), Nm(r.b), L('gf_equals_q')] : [L('gf_petals')];
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('gf_last')] };
    if (r.kind === 'rhyme') {
      if (level === 2) return { segs: [Wd(r.target, '', true), L('gf_and'), Wd(r.answer), L('gf_rhyme2'), Wd(r.answer, '.')] };
      return { segs: [L('gf_rhyme_h')], async after(say) { for (let i = 0; i < 3; i++) { r.view.pulse(i); if (!(await say([Wd(r.target, ','), Wd(r.choices[i], '.')]))) return; } } };
    }
    if (r.kind === 'skip') {
      if (level === 2) return { segs: [L('gf_next_is'), Nm(r.answer, '.')] };
      return { segs: [...(r.by > 1 ? [L(`ss_by${r.by}_hint`)] : []), L('gf_count_on')], async after(say) { for (const n of r.seq) { if (!(await say([Nm(n)]))) return; } } };
    }
    if (r.kind === 'sentence') return level === 1 ? { segs: [L('cm_reads'), ...r.segs] } : { segs: [...r.segs, L('gf_find_glow')] };
    if (level === 2) return { segs: [Nm(r.a), L('gf_plus'), Nm(r.b), L('gf_is'), Nm(r.answer, '.')] };
    return { segs: [L(r.big ? 'gf_ones_first' : 'gf_count_all')] };
  },

  mount(layer, api) {
    const r = round, off = [false, false, false];
    let lastTap = -1;
    const right = r.choices.indexOf(r.answer);

    // ---- the question, drawn in the middle ----
    const stemmed = (x, lit, c) => `<path d="M${x} 470V330" stroke="#3f8f52" stroke-width="10" stroke-linecap="round"/><path d="M${x} 420q-36-6-40-30q30 0 40 22z" fill="#4fae62" stroke="${O}" stroke-width="3"/>
      <g transform="translate(${x},300)">${lit ? `<circle r="110" fill="url(#glowGold)"/>${bloom(c, 62)}` : `<ellipse rx="34" ry="46" fill="#5b6b8a" stroke="${O}" stroke-width="4"/><path d="M-20-30q20 20 40 0" fill="none" stroke="${O}" stroke-width="3"/>`}</g>`;
    const big = el('g', { 'pointer-events': 'none' }, layer);
    if (r.kind === 'rhyme') big.innerHTML = stemmed(512, false);
    else if (r.kind === 'skip') {
      big.innerHTML = [...r.seq, '?'].map((n, i) => { const x = 200 + i * 208, y = 300 + (i % 2) * 24;
        return `<g class="bob" style="animation-delay:-${i * 0.5}s"><circle cx="${x}" cy="${y}" r="70" fill="url(#glowGold)"/><ellipse cx="${x}" cy="${y}" rx="46" ry="40" fill="#ffe27a" stroke="${O}" stroke-width="4"/>
          <circle cx="${x}" cy="${y - 52}" r="20" fill="#6a5a7a" stroke="${O}" stroke-width="4"/><circle cx="${x - 7}" cy="${y - 54}" r="4" fill="#fff8d6"/><circle cx="${x + 7}" cy="${y - 54}" r="4" fill="#fff8d6"/>
          <text x="${x}" y="${y + 18}" text-anchor="middle" font-size="${String(n).length > 2 ? 40 : 50}" fill="#3a2412">${n}</text></g>`; }).join('');
    } else if (r.kind === 'sentence') {
      const size = r.text.length > 26 ? 40 : r.text.length > 8 ? 50 : 76;
      const card = S(`<rect x="162" y="230" width="700" height="130" rx="20" fill="#fff6dc" stroke="${O}" stroke-width="5"/>
        <text x="512" y="${295 + size * 0.34}" text-anchor="middle" font-size="${size}" fill="#3a2412" style="font-family:${READ_FONT}">${r.text}</text>
        <rect x="162" y="230" width="700" height="130" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      card.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); api.say(r.segs); });
    } else if (r.big) {
      big.innerHTML = `<rect x="262" y="220" width="500" height="150" rx="24" fill="#fff6dc" stroke="${O}" stroke-width="5"/><text x="512" y="324" text-anchor="middle" font-size="90" fill="#3a2412">${r.a} + ${r.b}</text>`;
    } else {
      const n = r.a + r.b, R = 96;
      big.innerHTML = `<path d="M512 500V330" stroke="#3f8f52" stroke-width="12" stroke-linecap="round"/><g transform="translate(512,300)"><circle r="150" fill="url(#glowGold)" opacity=".6"/>
        ${Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-R}" rx="${Math.min(26, 250 / n)}" ry="42" transform="rotate(${(360 / n) * i})" fill="${i < r.a ? '#ff9ec4' : '#9be7ff'}" stroke="${O}" stroke-width="3"/>`).join('')}
        <circle r="46" fill="#fff3b0" stroke="${O}" stroke-width="4"/></g>`;
    }

    // ---- three choices ----
    const btns = r.choices.map((c, i) => {
      const x = XS[i];
      let inner;
      if (r.kind === 'rhyme') inner = pic(c, x - 52, CY - 52, 104);
      else if (r.kind === 'sentence') { const o = r.opts[i]; inner = `<g transform="translate(${x},${CY - (o.p ? 14 : 0)})">${bloom(HUE[o.c], 34)}</g>${o.p ? `<g transform="translate(${x},${CY + 44})">${PLACE[o.p]}</g>` : ''}`; }
      else inner = `<text x="${x}" y="${CY + 20}" text-anchor="middle" font-size="${String(c).length > 2 ? 48 : 60}" fill="#3a2412">${c}</text>`;
      const g = S(`<circle cx="${x}" cy="${CY}" r="76" fill="${r.kind === 'sentence' ? '#2f4a6a' : '#fffaf0'}" stroke="${O}" stroke-width="5"/>${inner}<circle cx="${x}" cy="${CY}" r="82" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (off[i]) return; sfx('pop'); lastTap = i; api.answer(c); });
      anim(g, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, delay: i * 80, fill: 'backwards' });
      return g;
    });
    r.view = { pulse: (i) => anim(btns[i], [{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 420 }) };

    return {
      wrong() { if (lastTap >= 0) flash(btns[lastTap], 'shake', 400); },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) {
          const e = el('circle', { cx: XS[right], cy: CY, r: 88, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow', 'pointer-events': 'none' });
          e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
          layer.insertBefore(e, btns[0]);
        }
        if (level >= 3) btns.forEach((g, i) => { if (i !== right) { g.classList.add('dim'); off[i] = true; } });
      },
      async celebrate() {
        sparkles(stage.fx, XS[right], CY, 10, 100);
        if (r.kind === 'rhyme') big.innerHTML = stemmed(512, true, pick(Object.values(HUE)));
        sparkles(stage.fx, 512, 300, 12, 150);
        sfx('scale');
        await anim(btns[right], [{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 500 });
        await wait(150);
      },
      nudge() { btns.forEach((g, i) => setTimeout(() => r.view.pulse(i), i * 150)); },
    };
  },
};
