// Track Builder (math, place value) — mending the tunnel track Under the Hills.
// Build rounds: make a track of a given length from long rods (ten) and small
// cubes (one), then tap the green button.
// Compare rounds: two tracks are shown; tap the longer / shorter one.
//   Tier 1: numbers to 20; longer / shorter.
//   Tier 2: tens and ones to 50.
//   Tier 3: to 100; compare numbers with more / less.
import { el, S, O, pick, randInt, tween, flash, anim, sparkles } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';

const PATTERN = ['build', 'build', 'compare', 'build', 'compare'];
let round = null, turn = 0, lastT = -1;

/** A track drawn from rods and cubes. `u` = width of one unit. */
function trackArt(n, u, h = 24) {
  const tens = Math.floor(n / 10), ones = n % 10;
  let s = '', x = 0;
  for (let i = 0; i < tens; i++) {
    s += `<rect x="${x}" y="0" width="${u * 10 - 2}" height="${h}" rx="5" fill="#b9793f" stroke="${O}" stroke-width="3"/>`;
    for (let k = 1; k < 10; k++) s += `<path d="M${x + k * u - 1} 3v${h - 6}" stroke="#8a5528" stroke-width="${u > 10 ? 2 : 1}"/>`;
    x += u * 10 + 3;
  }
  for (let i = 0; i < ones; i++) { s += `<rect x="${x}" y="0" width="${Math.max(u - 2, 4)}" height="${h}" rx="3" fill="#ffd54a" stroke="${O}" stroke-width="${u > 10 ? 3 : 2}"/>`; x += u + 1; }
  return { art: s, width: x };
}

export default {
  id: 'trackBuilder',
  rounds: 5,
  startStep: 2,
  intro: 'tb_intro',

  background() {
    return `<rect width="1024" height="768" fill="#5a4636"/>
      <path d="M0 0h1024v110q-512 70-1024 0z" fill="#46362a"/>
      <path d="M0 620q512-36 1024 0v148H0z" fill="#7a6048"/>
      ${[120, 380, 700, 900].map((x, i) => `<path d="M${x} ${40 + (i % 2) * 20}l14 ${50 + i * 8} 14-${50 + i * 8}z" fill="#46362a" stroke="${O}" stroke-width="3"/>`).join('')}`;
  },

  generate(tier, step) {
    const kind = PATTERN[turn++ % PATTERN.length];
    let r;
    for (let tries = 0; tries < 12; tries++) {
      if (kind === 'build') {
        const range = tier === 1 ? [[4, 12], [10, 20], [11, 20]] : tier === 2 ? [[12, 30], [20, 50], [25, 50]] : [[30, 70], [30, 99], [45, 99]];
        r = { kind, target: randInt(...range[step - 1]) };
      } else {
        const max = tier === 1 ? 20 : tier === 2 ? 50 : 99;
        let a = randInt(tier === 1 ? 3 : 11, max), b;
        if (tier === 3 && step >= 2 && a % 11 !== 0 && a > 12) b = step === 3 && Math.random() < 0.5 ? +String(a).split('').reverse().join('') : Math.floor(a / 10) * 10 + ((a % 10) + randInt(1, 8)) % 10;
        else b = Math.min(max, Math.max(1, a + pick([-1, 1]) * randInt(step === 1 ? 4 : 1, step === 1 ? 9 : 6)));
        if (b === a || b < 1) b = a > 5 ? a - 2 : a + 3;
        const ask = tier === 3 ? pick(['more', 'less']) : pick(['longer', 'shorter']);
        const big = a > b ? 0 : 1;
        r = { kind, a, b, ask, target: ask === 'longer' || ask === 'more' ? big : 1 - big };
      }
      const key = kind === 'build' ? r.target : r.a * 100 + r.b;
      if (key !== lastT) { lastT = key; break; }
    }
    r.tier = tier;
    round = r;
    return r;
  },

  check(answer) { return answer === round.target; },

  prompt(r) {
    if (round.kind === 'compare') return [L(`tb_which_${round.ask}`)];
    return [L('tb_build'), Nm(round.target, '.'), ...(r === 0 ? [L('tb_how')] : [])];
  },

  hint(level) {
    const { kind, target, a, b, tier } = round;
    if (kind === 'build') {
      const tens = Math.floor(target / 10), ones = target % 10;
      if (level >= 3) return { segs: [L('tb_last')] };
      return level === 1 ? { segs: [Nm(target), L('tb_is'), Nm(tens), L('tb_tens_and'), Nm(ones), L('tb_ones')] }
        : { segs: [L('tb_tap_rod'), Nm(tens), L('tb_times_cube'), Nm(ones), L('tb_times')] };
    }
    if (level >= 3) return { segs: [L('tb_cmp_last')] };
    if (level === 1) return { segs: [L(tier === 1 ? 'tb_cmp_count' : 'tb_cmp_tens')] };
    return { segs: [Nm(Math.max(a, b)), L('tb_more_than'), Nm(Math.min(a, b), '.'), L('tb_find_glow')] };
  },

  mount(layer, api) {
    const { kind, tier } = round;
    if (kind === 'compare') {
      const { a, b, target } = round, u = tier === 1 ? 26 : tier === 2 ? 12 : 6.2;
      const off = [false, false];
      let lastTap = -1;
      const rows = [a, b].map((n, i) => {
        const y = 210 + i * 190, t = trackArt(n, u, 34);
        const g = S(`<rect x="60" y="${y - 50}" width="904" height="140" rx="26" fill="#7a6048" stroke="${O}" stroke-width="5"/>
          <path d="M84 ${y + 70}v-70q0-40 36-40t36 40v70z" fill="#2a2030" stroke="${O}" stroke-width="4"/>
          <g transform="translate(176,${y + 6})">${t.art}</g>
          <text class="num" x="900" y="${y + 40}" text-anchor="end" font-size="64" fill="#fffaf0" stroke="${O}" stroke-width="6" paint-order="stroke" ${tier === 1 ? 'opacity="0"' : ''}>${n}</text>
          <rect x="60" y="${y - 50}" width="904" height="140" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
        g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (off[i]) return; sfx('pop'); lastTap = i; api.answer(i); });
        return g;
      });
      return {
        wrong() { if (lastTap >= 0) flash(rows[lastTap], 'shake', 400); },
        scaffold(level) {
          if (level >= 2) {
            layer.querySelectorAll('.num').forEach((t) => t.setAttribute('opacity', 1));
            if (!layer.querySelector('.hintglow')) {
              const e = el('rect', { x: 50, y: 150 + target * 190, width: 924, height: 160, rx: 32, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow', 'pointer-events': 'none' });
              e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
              layer.insertBefore(e, rows[0]);
            }
          }
          if (level >= 3) { const o = 1 - target; rows[o].classList.add('dim'); off[o] = true; }
        },
        async celebrate() {
          layer.querySelectorAll('.num').forEach((t) => t.setAttribute('opacity', 1));
          sparkles(stage.fx, 512, 230 + target * 190, 12, 200);
          await anim(rows[target], [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 500 });
        },
        nudge() { anim(rows[0], [{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 500 }); },
      };
    }

    // ---- build a track ----
    const { target } = round;
    let tens = 0, ones = 0, locked = false;
    S(`<rect x="60" y="130" width="180" height="120" rx="18" fill="#fff6dc" stroke="${O}" stroke-width="5"/>
       <text x="150" y="216" text-anchor="middle" font-size="80" fill="#3a2412">${target}</text>
       <rect x="290" y="130" width="560" height="430" rx="26" fill="#7a6048" stroke="${O}" stroke-width="5"/>`, { 'pointer-events': 'none' }, layer);
    const built = el('g', { class: 'hot' }, layer);
    const counts = el('text', { x: 570, y: 540, 'text-anchor': 'middle', 'font-size': 34, fill: '#fffaf0', 'pointer-events': 'none' }, layer);
    const draw = () => {
      let s = '';
      for (let i = 0; i < tens; i++) s += `<g class="rod" transform="translate(320,${156 + i * 32})">${trackArt(10, 44, 26).art}</g>`;
      s += `<g class="cubes" transform="translate(320,${156 + 9 * 32 + 14})">${trackArt(ones, 44, 34).art}</g>`;
      s += `<rect x="300" y="140" width="540" height="300" fill="transparent" pointer-events="all" data-take="rod"/><rect x="300" y="444" width="540" height="56" fill="transparent" pointer-events="all" data-take="cube"/>`;
      built.innerHTML = s;
      counts.textContent = tier === 1 ? '' : `${tens} tens   ${ones} ones`;
    };
    built.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (locked) return;
      const what = e.target.getAttribute('data-take');
      if (what === 'rod' && tens) tens--; else if (what === 'cube' && ones) ones--; else return;
      sfx('click'); draw();
    });
    const source = (big, y) => {
      const g = S(`<rect x="60" y="${y}" width="180" height="100" rx="18" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <g transform="translate(${big ? 76 : 132},${y + 26})">${trackArt(big ? 10 : 1, big ? 14.6 : 36, 30).art}</g>
        <text x="150" y="${y + 86}" text-anchor="middle" font-size="24" fill="#3a2412">${big ? 10 : 1}</text>
        <circle cx="226" cy="${y + 14}" r="18" fill="#62b865" stroke="${O}" stroke-width="3"/><path d="M216 ${y + 14}h20M226 ${y + 4}v20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <rect x="56" y="${y - 4}" width="194" height="108" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (locked) return;
        if (big && tens < 9) tens++; else if (!big && ones < 9) ones++; else { sfx('oops'); return; }
        sfx(big ? 'thud' : 'pop');
        anim(g, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 200 });
        draw();
      });
      return g;
    };
    source(true, 290); source(false, 420);
    const go = S(`<circle cx="930" cy="470" r="54" fill="#62b865" stroke="${O}" stroke-width="6"/>
      <path d="M904 472l20 20 34-40" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="930" cy="470" r="60" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    go.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!tens && !ones) { sfx('oops'); return; } sfx('pop'); api.answer(tens * 10 + ones); });
    draw();

    return {
      wrong() { flash(built, 'shake', 400); },
      scaffold(level) {
        if (level >= 2) counts.textContent = `${tens} tens   ${ones} ones`;
        if (level >= 3) {
          locked = true; tens = Math.floor(target / 10); ones = target % 10; draw();
          counts.textContent = `${tens} tens   ${ones} ones`;
          if (!layer.querySelector('.hintglow')) {
            const e = el('circle', { cx: 930, cy: 470, r: 68, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow', 'pointer-events': 'none' });
            e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
            layer.insertBefore(e, go);
          }
        }
      },
      async celebrate() {
        locked = true;
        counts.textContent = `${tens} tens   ${ones} ones`;
        sparkles(stage.fx, 570, 330, 14, 220);
        sfx('rattle');
        await anim(built, [{ transform: 'translateX(0)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(0)' }], { duration: 400 });
      },
      nudge() { anim(go, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 500 }); },
    };
  },
};
