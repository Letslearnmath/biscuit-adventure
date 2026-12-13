// Sandbag Balance (math) — Ollie's balloon at the Balloon Dock.
// The balloon is at one height and must reach another. Dropping a sandbag
// lifts it one step; adding a sandbag lowers it one step.
//   Tier 1: add / subtract within 10 with pictured sandbags.
//   Tier 2: add / subtract within 20.
//   Tier 3: big ten-bags and small one-bags to reach two-digit heights.
// The child chooses the bags, then taps the green button to see what happens.
import { el, S, O, randInt, pick, tween, flash, anim, sparkles, wait } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';

const MX = 150, Y_TOP = 250, Y_BOT = 570;     // altitude meter
const BX = 330;                                // balloon x
let round = null, lastKey = '';

const bagArt = (big, label) => `<path d="M-26 34q-8-34 6-52h40q14 18 6 52q-26 8-52 0z" fill="${big ? '#b98a4a' : '#d9b36c'}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-10-18q10-12 20 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M-12-16h24" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/>
  ${label ? `<text x="0" y="22" text-anchor="middle" font-size="24" fill="#3a2412">${label}</text>` : ''}`;

export default {
  id: 'sandbagBalance',
  rounds: 5,
  startStep: 2,
  intro: 'sb_intro',

  background() {
    return `<defs><linearGradient id="sbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fe0"/><stop offset="1" stop-color="#cfeeff"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#sbSky)"/>
      <g fill="#fff" opacity=".9"><ellipse cx="620" cy="120" rx="90" ry="30"/><ellipse cx="560" cy="134" rx="50" ry="22"/><ellipse cx="900" cy="230" rx="70" ry="24"/></g>
      <g fill="#fff"><ellipse cx="120" cy="700" rx="200" ry="80"/><ellipse cx="420" cy="730" rx="240" ry="90"/><ellipse cx="760" cy="700" rx="260" ry="90"/><ellipse cx="1000" cy="740" rx="160" ry="80"/></g>
      <rect x="430" y="190" width="500" height="330" rx="30" fill="rgba(255,255,255,.5)" stroke="${O}" stroke-width="4"/>`;
  },

  generate(tier, step) {
    let r;
    for (let tries = 0; tries < 12; tries++) {
      if (tier < 3) {
        const lo = tier === 1 ? 0 : randInt(4, 10), hi = lo + 10;
        const maxD = tier === 1 ? [3, 5, 9][step - 1] : [5, 8, 10][step - 1];
        const d = randInt(1, maxD), dir = step === 1 && tier === 1 ? 1 : pick([1, -1]);
        const from = dir === 1 ? randInt(lo, hi - d) : randInt(lo + d, hi);
        r = { tier, mode: 'ones', lo, hi, from, to: from + dir * d, dir, d };
      } else {
        const from = step < 3 ? 0 : randInt(1, 4) * 10 + randInt(0, 4);
        let tens, ones;
        if (step === 1) { tens = randInt(1, 5); ones = randInt(0, 5); } else { tens = randInt(1, step === 3 ? 5 : 9); ones = randInt(1, 9 - (from % 10)); }
        if (from + tens * 10 + ones > 99) tens = Math.max(1, Math.floor((99 - from - ones) / 10));
        const d = tens * 10 + ones;
        r = { tier, mode: 'tens', lo: 0, hi: 100, from, to: from + d, dir: 1, d, tens, ones };
      }
      if (`${r.from}>${r.to}` !== lastKey) break;
    }
    lastKey = `${r.from}>${r.to}`;
    round = r;
    return r;
  },

  check(amount) { return round.from + round.dir * amount === round.to; },

  prompt(r) {
    const { mode, from, to, dir } = round, first = r === 0;
    const q = mode === 'tens' ? (first ? 'sb_q_tens' : 'sb_q_tens_short') : dir === 1 ? (first ? 'sb_q_drop' : 'sb_q_drop_short') : (first ? 'sb_q_add' : 'sb_q_add_short');
    return [L('sb_at'), Nm(from, '.'), L(dir === 1 ? 'sb_up_to' : 'sb_down_to'), Nm(to, '.'), L(q)];
  },

  hint(level) {
    const { mode, from, to, dir, d, tens, ones, view } = round;
    if (level >= 3) return { segs: [L('sb_last')] };
    if (mode === 'tens') {
      if (level === 2) return { segs: [L('sb_tap'), Nm(tens), L('sb_big_and'), Nm(ones), L('sb_small')] };
      return { segs: [...(from ? [L('sb_from'), Nm(from), L('sb_to')] : []), Nm(to), L('sb_is'), Nm(tens), L('sb_tens_and'), Nm(ones), L('sb_ones')] };
    }
    if (level === 2) return { segs: [L('sb_it_is'), Nm(d), L('sb_steps_tap'), Nm(d), L('sb_bags')] };
    return {
      segs: [L('sb_count_steps'), Nm(from), L('sb_to'), Nm(to, '.')],
      async after(say) { for (let k = 1; k <= d; k++) { view.tick(from + dir * k, k); if (!(await say([Nm(k, k === d ? '!' : '')]))) return; } },
    };
  },

  mount(layer, api) {
    const { mode, lo, hi, from, to, dir, d } = round;
    const yOf = (v) => Y_BOT - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (Y_BOT - Y_TOP);
    let busy = false, forced = false;

    // ---- altitude meter ----
    let m = `<rect x="${MX - 22}" y="${Y_TOP - 22}" width="44" height="${Y_BOT - Y_TOP + 44}" rx="16" fill="#fffaf0" stroke="${O}" stroke-width="5"/>`;
    const labelStep = mode === 'tens' ? 10 : 1, tickStep = mode === 'tens' ? 5 : 1;
    for (let v = lo; v <= hi; v += tickStep) {
      const y = yOf(v), major = v % labelStep === 0;
      m += `<path d="M${MX - (major ? 18 : 10)} ${y}h${major ? 36 : 20}" stroke="${O}" stroke-width="${major ? 4 : 2.5}" stroke-linecap="round"/>`;
      if (major) m += `<text class="mlabel" data-v="${v}" x="${MX - 34}" y="${y + 10}" text-anchor="end" font-size="28" fill="#3a2412" stroke="#fff" stroke-width="5" paint-order="stroke">${v}</text>`;
    }
    S(m, {}, layer);
    // target flag and star
    S(`<path d="M${MX + 22} ${yOf(to)}h60" stroke="#e2473b" stroke-width="5" stroke-dasharray="8 6"/>
       <g class="pulse" style="transform-origin:${MX + 104}px ${yOf(to)}px"><path transform="translate(${MX + 104},${yOf(to)}) scale(1.35)" d="M0-20L6-7 20-6 9 4 12 18 0 11-12 18-9 4-20-6-6-7Z" fill="#ffd54a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></g>`, { 'pointer-events': 'none' }, layer);
    const tickDot = el('circle', { r: 13, cx: MX, cy: yOf(from), fill: '#ffd54a', stroke: O, 'stroke-width': 3, opacity: 0, 'pointer-events': 'none' }, layer);
    const tickNum = el('text', { x: MX + 48, y: 0, 'font-size': 30, fill: '#e2473b', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', opacity: 0 }, layer);

    // ---- the balloon ----
    const balloon = S(`<g transform="scale(.8)"><path d="M-34-66l12 34M34-66l-12 34" stroke="${O}" stroke-width="3"/>
      <circle cx="0" cy="-112" r="58" fill="#ff9d4a" stroke="${O}" stroke-width="5"/><path d="M0-170q-34 58 0 116q34-58 0-116z" fill="#ffd54a" stroke="${O}" stroke-width="3"/>
      <path d="M-44-140l18 10-8 20-20-6z" fill="#7cc8f2" stroke="${O}" stroke-width="3"/><path d="M30-96l16-6 2 22-18 4z" fill="#62b865" stroke="${O}" stroke-width="3"/>
      <rect x="-26" y="-34" width="52" height="34" rx="6" fill="#a8713f" stroke="${O}" stroke-width="4"/><path d="M-26-22h52M-9-34v34M9-34v34" stroke="${O}" stroke-width="2"/>
      <circle cx="-8" cy="-42" r="10" fill="#8a5a3c" stroke="${O}" stroke-width="3"/><circle cx="-11" cy="-44" r="2" fill="${O}"/><circle cx="-5" cy="-44" r="2" fill="${O}"/></g>
      <path d="M-22 0H${MX - BX + 26}" stroke="${O}" stroke-width="3" stroke-dasharray="5 6"/><path d="M${MX - BX + 22} 0l16-9v18z" fill="#e2473b" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`, {}, layer);
    let h = from;
    const place = (v) => balloon.setAttribute('transform', `translate(${BX},${yOf(v)})`);
    place(from);
    const fly = async (toV) => {
      const start = h, steps = Math.abs(toV - start), ms = Math.min(1500, 200 + steps * (mode === 'tens' ? 22 : 170));
      let last = start;
      await tween(ms, (t) => {
        const v = start + (toV - start) * t;
        const whole = Math.round(v);
        if (whole !== last && (mode !== 'tens' || whole % 10 === 0)) { last = whole; sfx('note', Math.abs(whole - start) % 8); }
        place(v);
      }, (t) => t);
      h = toV;
    };

    // ---- choosing bags ----
    let amount = 0, tensN = 0, onesN = 0;
    const count = el('text', { x: 880, y: 492, 'text-anchor': 'middle', 'font-size': 64, fill: '#3a2412', stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke' }, layer);
    const showCount = () => { count.textContent = amount; };
    let setChosen;
    const bags = [];
    if (mode === 'ones') {
      for (let i = 0; i < 10; i++) {
        const x = 490 + (i % 5) * 84, y = 276 + Math.floor(i / 5) * 124;
        const g = el('g', { class: 'hot' }, layer);
        const ring = el('circle', { cx: x, cy: y + 6, r: 46, fill: '#ffe066', opacity: 0 }, g);
        S(`${bagArt(false)}<rect x="-40" y="-44" width="80" height="96" fill="transparent" pointer-events="all"/>`, { transform: `translate(${x},${y})` }, g);
        const b = { g, ring, on: false };
        g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (busy || forced) return; b.on = !b.on; ring.setAttribute('opacity', b.on ? 1 : 0); amount = bags.filter((k) => k.on).length; sfx(b.on ? 'pop' : 'click'); showCount(); });
        bags.push(b);
      }
      setChosen = (n) => { bags.forEach((b, i) => { b.on = i < n; b.ring.setAttribute('opacity', b.on ? 1 : 0); }); amount = n; showCount(); };
    } else {
      // two source bags (tap to add) and the piles chosen so far (tap a pile to take one back)
      const pileT = el('g', {}, layer), pileO = el('g', {}, layer);
      const draw = () => {
        pileT.innerHTML = Array.from({ length: tensN }, (_, i) => `<g transform="translate(${610 + i * 34},276) scale(.62)">${bagArt(true, '10')}</g>`).join('') + `<rect x="590" y="240" width="330" height="76" fill="transparent" pointer-events="all"/>`;
        pileO.innerHTML = Array.from({ length: onesN }, (_, i) => `<g transform="translate(${610 + i * 34},416) scale(.5)">${bagArt(false, '1')}</g>`).join('') + `<rect x="590" y="380" width="330" height="76" fill="transparent" pointer-events="all"/>`;
        amount = tensN * 10 + onesN; showCount();
      };
      const source = (big, y) => {
        const g = S(`<circle cx="510" cy="${y + 6}" r="56" fill="#fffaf0" stroke="${O}" stroke-width="4"/><g transform="translate(510,${y}) scale(${big ? 1.25 : 0.95})">${bagArt(big, big ? '10' : '1')}</g>
          <circle cx="558" cy="${y - 34}" r="17" fill="#62b865" stroke="${O}" stroke-width="3"/><path d="M549 ${y - 34}h18M558 ${y - 43}v18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
          <circle cx="510" cy="${y + 6}" r="62" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
        g.addEventListener('pointerdown', (e) => {
          e.preventDefault(); if (busy || forced) return;
          if (big && tensN < 9) tensN++; else if (!big && onesN < 9) onesN++; else { sfx('oops'); return; }
          sfx('pop'); anim(g, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 200 }); draw();
        });
        return g;
      };
      source(true, 276); source(false, 416);
      pileT.addEventListener('pointerdown', (e) => { e.preventDefault(); if (busy || forced || !tensN) return; tensN--; sfx('click'); draw(); });
      pileO.addEventListener('pointerdown', (e) => { e.preventDefault(); if (busy || forced || !onesN) return; onesN--; sfx('click'); draw(); });
      setChosen = (n) => { tensN = Math.floor(n / 10); onesN = n % 10; draw(); };
      draw();
    }
    showCount();

    // ---- the green go button ----
    const go = S(`<circle cx="880" cy="584" r="54" fill="#62b865" stroke="${O}" stroke-width="6"/>
      <path transform="translate(880,584) rotate(${dir === 1 ? 0 : 180})" d="M0-30l28 30h-16v28h-24v-28h-16z" fill="#fff" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="880" cy="584" r="60" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    go.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (busy) return;
      if (amount === 0) { sfx('oops'); flash(count, 'shake', 400); return; }
      sfx('whoosh');
      api.answer(amount);
    });

    round.view = {
      tick(v, k) {
        sfx('note', k % 8);
        tickDot.setAttribute('cy', yOf(v)); tickDot.setAttribute('opacity', 1);
        tickNum.setAttribute('y', yOf(v) + 10); tickNum.textContent = k; tickNum.setAttribute('opacity', 1);
      },
    };

    return {
      async wrong(a) {            // show what that many bags would do, then drift back
        busy = true;
        await fly(from + dir * a);
        await wait(500);
        await fly(from);
        if (!forced) setChosen(0);
        busy = false;
      },
      scaffold(level) {
        tickDot.setAttribute('opacity', 0); tickNum.setAttribute('opacity', 0);
        if (level >= 3) {
          forced = true; setChosen(d);
          if (!layer.querySelector('.hintglow')) {
            const e = el('circle', { cx: 880, cy: 584, r: 68, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow' });
            e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
            layer.insertBefore(e, go);
          }
        }
      },
      async celebrate() {
        busy = true;
        await fly(to);
        sparkles(stage.fx, BX, yOf(to) - 90, 12, 100);
        sparkles(stage.fx, MX + 104, yOf(to), 6, 40);
        await wait(300);
      },
      nudge() { anim(go, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 500 }); },
    };
  },
};
