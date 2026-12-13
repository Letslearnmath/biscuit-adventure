// Open Sign (math, telling time) — Rosie's food truck.
//   Tier 1: time to the hour.
//   Tier 2: time to the half hour.
//   Tier 3: hours and half hours mixed, on a clock face without all its numbers.
// Drag the short hand to the hour; from Tier 2 the long hand can point to 12
// or 6. At half past, the short hand sits halfway to the next number, as on a
// real clock. Tap the green sign to check.
import { el, S, O, randInt, pick, tween, flash, anim, sparkles } from '../engine/svg.js';
import { draggable } from '../engine/drag.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';

const CX = 470, CY = 390, R = 180;
let round = null, lastKey = '';
const timeSegs = (h, m) => (m ? [L('os_half_past'), Nm(h, '.')] : [Nm(h), L('os_oclock')]);

export default {
  id: 'openSign',
  rounds: 5,
  startStep: 2,
  intro: 'os_intro',

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 520q260-70 520-20t504-30v298H0z" fill="#a6d98a"/><path d="M0 600q300-50 560-10t464-20v198H0z" fill="#8fd16f"/>
      <rect x="150" y="150" width="760" height="500" rx="40" fill="#3fb5b0" stroke="${O}" stroke-width="6"/>
      <rect x="150" y="560" width="760" height="40" fill="#fffaf0" stroke="${O}" stroke-width="4"/>`;
  },

  generate(tier, step) {
    let r;
    for (let tries = 0; tries < 12; tries++) {
      const h = randInt(1, 12);
      const m = tier === 1 ? 0 : tier === 2 ? (step === 3 ? pick([0, 30, 30]) : 30) : pick([0, 30]);
      const numbers = tier < 3 ? 'all' : step === 1 ? 'four' : 'none';
      const random = step === 3;
      r = { tier, h, m, numbers, startH: random ? randInt(1, 12) : 12, startM: random && tier > 1 ? pick([0, 30]) : 0 };
      if (`${h}:${m}` !== lastKey && !(r.startH === h && r.startM === m)) break;
    }
    lastKey = `${r.h}:${r.m}`;
    round = r;
    return r;
  },

  check(a) { return a.h === round.h && a.m === round.m; },

  prompt(r) { return [L('os_set'), ...timeSegs(round.h, round.m), ...(r === 0 ? [L('os_then_tap')] : [])]; },

  hint(level) {
    const { h, m } = round;
    if (level >= 3) return { segs: [L('os_last')] };
    if (!m) return level === 1 ? { segs: [L('os_h1_hour'), Nm(h, '.')] } : { segs: [L('os_h2_hour'), Nm(h, '.')] };
    return level === 1 ? { segs: [L('os_h1_half')] } : { segs: [L('os_h2_half'), Nm(h, '.')] };
  },

  mount(layer, api) {
    const { tier, numbers } = round;
    let h = round.startH, m = round.startM, locked = false;
    const pos = (deg, r) => [CX + Math.sin((deg * Math.PI) / 180) * r, CY - Math.cos((deg * Math.PI) / 180) * r];

    // the clock face
    let face = `<circle cx="${CX}" cy="${CY}" r="${R + 14}" fill="#e2473b" stroke="${O}" stroke-width="6"/><circle cx="${CX}" cy="${CY}" r="${R}" fill="#fffaf0" stroke="${O}" stroke-width="4"/>`;
    for (let n = 1; n <= 12; n++) {
      const [tx, ty] = pos(n * 30, R - 14), [ux, uy] = pos(n * 30, R - 2);
      face += `<path d="M${tx} ${ty}L${ux} ${uy}" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`;
      const [x, y] = pos(n * 30, R - 46);
      const show = numbers === 'all' || (numbers === 'four' && n % 3 === 0);
      face += show ? `<text class="num" data-n="${n}" x="${x}" y="${y + 14}" text-anchor="middle" font-size="40" fill="#3a2412">${n}</text>`
        : `<circle class="num" data-n="${n}" cx="${x}" cy="${y}" r="6" fill="#b8ab96"/>`;
    }
    S(face, {}, layer);
    const glowAt = (n) => {
      const [x, y] = pos(n * 30, R - 46);
      const e = el('circle', { cx: x, cy: y, r: 34, fill: 'url(#glowGold)', stroke: '#ffe066', 'stroke-width': 7, class: 'hintglow', 'pointer-events': 'none' }, layer);
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
      layer.insertBefore(e, hourHand);
    };

    // hands: long (minutes) under short (hours)
    const hand = (len, w, col, knob) => S(`<path d="M${CX} ${CY + 18}V${CY - len}" stroke="${O}" stroke-width="${w + 6}" stroke-linecap="round"/><path d="M${CX} ${CY + 18}V${CY - len}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>
      <circle cx="${CX}" cy="${CY - len}" r="${knob}" fill="${col}" stroke="${O}" stroke-width="4"/>
      <path d="M${CX} ${CY}V${CY - len - 10}" stroke="transparent" stroke-width="64" stroke-linecap="round" pointer-events="stroke"/>`, { class: 'hot' }, layer);
    const minHand = hand(R - 34, 9, '#e2473b', tier === 1 ? 0 : 17);
    const hourHand = hand(R - 86, 14, '#3f6fc4', 19);
    S(`<circle cx="${CX}" cy="${CY}" r="12" fill="#f6c94a" stroke="${O}" stroke-width="4"/>`, { 'pointer-events': 'none' }, layer);
    const draw = () => {
      minHand.setAttribute('transform', `rotate(${m * 6} ${CX} ${CY})`);
      hourHand.setAttribute('transform', `rotate(${h * 30 + m / 2} ${CX} ${CY})`);
    };
    draw();
    const angle = (pt) => ((Math.atan2(pt.x - CX, -(pt.y - CY)) * 180) / Math.PI + 360) % 360;
    draggable(hourHand, {
      enabled: () => !locked,
      onTap() {}, onStart() { sfx('pop'); },
      onMove(dx, dy, pt) { const n = Math.round((angle(pt) - m / 2) / 30) % 12 || 12; if (n !== h) { h = n < 1 ? n + 12 : n; sfx('click'); draw(); } },
      onDrop() { sfx('pop'); },
    });
    if (tier > 1) {
      draggable(minHand, {
        enabled: () => !locked,
        onTap() {}, onStart() { sfx('pop'); },
        onMove(dx, dy, pt) { const a = angle(pt), nm = a > 90 && a < 270 ? 30 : 0; if (nm !== m) { m = nm; sfx('click'); draw(); } },
        onDrop() { sfx('pop'); },
      });
    } else minHand.style.pointerEvents = 'none';

    // the time to set, as a little menu-board sign (also spoken)
    S(`<rect x="676" y="190" width="208" height="120" rx="16" fill="#fff6dc" stroke="${O}" stroke-width="5"/>
       <text x="780" y="272" text-anchor="middle" font-size="64" fill="#3a2412">${round.h}:${round.m ? '30' : '00'}</text>`, { 'pointer-events': 'none' }, layer);
    // the green "open" sign = check my answer
    const go = S(`<rect x="690" y="420" width="180" height="120" rx="18" fill="#62b865" stroke="${O}" stroke-width="6"/>
      <path d="M740 484l26 26 52-58" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="690" y="420" width="180" height="120" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    go.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); api.answer({ h, m }); });

    return {
      wrong() { flash(go, 'shake', 400); },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) { glowAt(round.h); if (round.m) glowAt(6); }
        if (level >= 3) {
          locked = true;
          const h0 = h, m0 = m;
          tween(500, (t) => { if (t > 0.5) { h = round.h; m = round.m; } else { h = h0; m = m0; } draw(); });
          anim(go, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 500, iterations: 3 });
        }
      },
      async celebrate() {
        locked = true;
        sparkles(stage.fx, CX, CY, 14, 200);
        await anim(go, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0deg)' }], { duration: 500 });
      },
      nudge() { anim(hourHand.querySelector('circle'), [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 600 }); },
    };
  },
};
