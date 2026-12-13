// Signal Light (phonics) — the lighthouse lamp room. Captain Clementine
// flashes a signal and the child taps the matching picture.
//   Tier 1: rhyming ("Which picture rhymes with mat?").
//   Tier 2: blend CVC sounds (/s/ /u/ /n/ -> sun).
//   Tier 3: blend words with digraphs and blends (/sh/ /i/ /p/ -> ship).
import { el, S, O, pick, shuffle, flash, anim, sparkles, wait } from '../engine/svg.js';
import { L, Wd, Ph } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { CVC, TRICKY, RHYMES, wordInfo } from '../data/words.js';
import { pic } from '../data/pictures.js';
import { CLEMENTINE } from '../characters/clementine.js';

const LAMP = { x: 230, y: 250 };
let round = null;
const recent = [];
const remember = (k) => { recent.push(k); if (recent.length > 6) recent.shift(); };
const vowelOf = (word) => (wordInfo(word).ph.find((p) => 'aeiou'.includes(p[0])) || '')[0];

export default {
  id: 'signalLight',
  rounds: 5,
  startStep: 1,
  intro: 'sl_intro',
  speaker: 'clementine',
  actors: [{ def: CLEMENTINE, x: 250, y: 640, scale: 0.86 }],

  background() {
    return `<defs><linearGradient id="slSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4ee"/><stop offset="1" stop-color="#ffe6c0"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#slSky)"/>
      <rect y="430" width="1024" height="60" fill="#3fa0d8"/>
      ${[0, 205, 410, 615, 820].map((x) => `<rect x="${x}" y="0" width="24" height="490" fill="#5b6b7a" stroke="${O}" stroke-width="4"/>`).join('')}
      <rect x="1004" y="0" width="24" height="490" fill="#5b6b7a" stroke="${O}" stroke-width="4"/>
      <rect y="470" width="1024" height="130" fill="#8497ab" stroke="${O}" stroke-width="4"/>
      <rect y="596" width="1024" height="172" fill="url(#planks)"/><path d="M0 596h1024" stroke="${O}" stroke-width="4"/>
      <rect x="196" y="360" width="68" height="110" fill="#c98f2c" stroke="${O}" stroke-width="4"/>
      <rect x="150" y="150" width="160" height="214" rx="26" fill="#bfe6ff" stroke="${O}" stroke-width="6"/>
      <path d="M150 204h160M150 310h160" stroke="${O}" stroke-width="4"/>
      <path d="M140 152q90-70 180 0z" fill="#e2473b" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
  },

  generate(tier, step) {
    const n = step >= 3 ? 4 : 3;
    if (tier === 1) {
      const fams = RHYMES.filter((f) => !recent.includes(f.pics[0]));
      const fam = pick(fams.length ? fams : RHYMES);
      remember(fam.pics[0]);
      const answer = pick(fam.pics);
      const target = pick([...fam.say, ...fam.pics.filter((p) => p !== answer)]);
      const v = vowelOf(answer);
      const others = shuffle(RHYMES.filter((f) => f !== fam));
      const sameV = others.filter((f) => vowelOf(f.pics[0]) === v), diffV = others.filter((f) => vowelOf(f.pics[0]) !== v);
      const order = step === 1 ? diffV : step === 2 ? others : [...sameV.slice(0, 1), ...diffV, ...sameV.slice(1)];
      const ds = order.slice(0, n - 1).map((f) => pick(f.pics));
      round = { tier, mode: 'rhyme', target, answer, choices: shuffle([answer, ...ds]) };
    } else {
      const pool = tier === 2 ? CVC : TRICKY;
      const ok = pool.filter((x) => !recent.includes(x.w));
      const word = pick(ok.length ? ok : pool);
      remember(word.w);
      const rest = shuffle(pool.filter((x) => x.w !== word.w));
      const same = rest.filter((x) => x.ph[0] === word.ph[0]), diff = rest.filter((x) => x.ph[0] !== word.ph[0]);
      const order = step === 1 ? diff : [...same.slice(0, step === 3 ? 2 : 1), ...diff];
      round = { tier, mode: 'blend', word, answer: word.w, choices: shuffle([word.w, ...order.slice(0, n - 1).map((x) => x.w)]) };
    }
    return round;
  },

  check(answer) { return answer === round.answer; },

  prompt(r) {
    const { mode, choices, target, word, view } = round;
    if (mode === 'rhyme') {
      return {
        segs: [L('sl_t1_q'), Wd(target, '?')],
        async after(say) { for (let i = 0; i < choices.length; i++) { view.pulse(i); if (!(await say([Wd(choices[i], '.')]))) return; } },
      };
    }
    return {
      segs: [L(r === 0 ? 'sl_blend_q' : 'sl_blend_q_short')],
      async after(say) { for (const p of word.ph) { view.flash(); if (!(await say([Ph(p)]))) return; await wait(140); } },
    };
  },

  hint(level) {
    const { mode, choices, target, answer, word, view } = round;
    if (level >= 3) return { segs: [L('sl_last')] };
    if (mode === 'rhyme') {
      if (level === 2) return { segs: [Wd(target, '', true), L('sl_and'), Wd(answer), L('sl_rhyme'), L('sl_find'), Wd(answer, '.')] };
      return {
        segs: [L('sl_rhyme_means')],
        async after(say) { for (let i = 0; i < choices.length; i++) { view.pulse(i); if (!(await say([Wd(target, ','), Wd(choices[i], '.')]))) return; } },
      };
    }
    if (level === 2) return { segs: [...word.ph.map(Ph), Wd(answer, '!', true), L('sl_find'), Wd(answer, '.')] };
    return {
      segs: [L('sl_again')],
      async after(say) {
        for (const p of word.ph) { view.flash(); if (!(await say([Ph(p)]))) return; await wait(140); }
        if (!(await say([L('sl_isit')]))) return;
        for (let i = 0; i < choices.length; i++) { view.pulse(i); if (!(await say([Wd(choices[i], i === choices.length - 1 ? '?' : ',')]))) return; }
      },
    };
  },

  mount(layer, api) {
    const { choices } = round, n = choices.length;
    const R = n === 4 ? 70 : 90, right = choices.indexOf(round.answer);
    const xs = n === 4 ? [420, 574, 728, 882] : [450, 645, 840];
    let alive = n, lastTap = -1;
    const off = choices.map(() => false);

    // the lamp: brighter with every signal sent
    const glow = el('circle', { cx: LAMP.x, cy: LAMP.y, r: 150, fill: 'url(#glowGold)', opacity: 0.15 + api.round * 0.16, 'pointer-events': 'none' }, layer);
    const core = S(`<circle cx="${LAMP.x}" cy="${LAMP.y}" r="44" fill="#ffe9a0" stroke="${O}" stroke-width="5"/><circle cx="${LAMP.x}" cy="${LAMP.y}" r="60" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    const rays = S([0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${LAMP.x} ${LAMP.y - 62}v-34" stroke="#ffd54a" stroke-width="9" stroke-linecap="round" transform="rotate(${a} ${LAMP.x} ${LAMP.y})"/>`).join(''), { 'pointer-events': 'none' }, layer);
    rays.style.opacity = 0;
    core.addEventListener('pointerdown', (e) => { e.preventDefault(); api.replay(); });
    const flashLamp = () => {
      sfx('blip');
      rays.style.opacity = 1; core.firstElementChild.setAttribute('fill', '#fffbe0');
      setTimeout(() => { rays.style.opacity = 0; core.firstElementChild.setAttribute('fill', '#ffe9a0'); }, 260);
    };

    const cards = choices.map((w, i) => {
      const x = xs[i], y = 330;
      const g = S(`<circle cx="${x}" cy="${y}" r="${R}" fill="#fffaf0" stroke="${O}" stroke-width="6"/>
        <circle cx="${x}" cy="${y}" r="${R - 9}" fill="none" stroke="#c98f2c" stroke-width="4"/>
        ${pic(w, x - R * 0.62, y - R * 0.62, R * 1.24)}
        <circle cx="${x}" cy="${y}" r="${R + 8}" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (off[i]) return;
        sfx('pop'); lastTap = i;
        api.answer(w);
      });
      anim(g, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, delay: i * 80, fill: 'backwards' });
      return g;
    });
    const pulse = (i) => anim(cards[i], [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 420 });
    round.view = { pulse, flash: flashLamp };

    return {
      wrong() { if (lastTap >= 0) flash(cards[lastTap], 'shake', 400); },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) {
          const e = el('circle', { cx: xs[right], cy: 330, r: R + 12, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow' });
          e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
          layer.insertBefore(e, cards[0]);
        }
        if (level >= 3) cards.forEach((g, i) => { if (i !== right) { g.classList.add('dim'); off[i] = true; } });
      },
      async celebrate() {
        flashLamp();
        glow.setAttribute('opacity', 0.15 + (api.round + 1) * 0.16);
        sparkles(stage.fx, xs[right], 330, 10, 100);
        sparkles(stage.fx, LAMP.x, LAMP.y, 8, 110);
        await anim(cards[right], [{ transform: 'scale(1)' }, { transform: 'scale(1.2) rotate(-6deg)' }, { transform: 'scale(1.2) rotate(6deg)' }, { transform: 'scale(1)' }], { duration: 600 });
      },
      nudge() { flashLamp(); },
    };
  },
};
