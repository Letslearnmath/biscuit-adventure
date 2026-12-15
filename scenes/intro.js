// Opening story (plays once, before the Village Square): why Biscuit sets out.
// A windstorm in the night, a glowing letter from Fennimore in the morning, and off she goes with Rolly.
import { el, S, tween, anim, wait, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { setVoice, stopSpeech } from '../engine/speech.js';
import { setFlag } from '../engine/quests.js';
import { gotoScene } from '../engine/scenes.js';
import { BISCUIT, ROLLY } from '../characters/biscuit.js';
import { FENNIMORE } from '../characters/fennimore.js';
import { O, st, maple, tuft, house, envelope } from './parts.js';

const GROUND = 648, HX = 250;                 // ground line, Biscuit's house
const ROPE = [[372, 478], [610, 580], [846, 462]];   // lantern string: house eave -> sag -> maple tree
const onRope = (t) => { const [a, b, c] = ROPE, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; };
const LAN = [0.14, 0.31, 0.5, 0.69, 0.86].map((t, i) => ({ p: onRope(t), c: ['#ff9d4a', '#ffd54a', '#ff7a6a', '#ffd54a', '#ff9d4a'][i] }));

const lantern = (l, i) => `<g transform="translate(${l.p[0].toFixed(0)},${l.p[1].toFixed(0)})"><g class="lan" id="lan${i}">
  <circle class="lan-glow" cy="28" r="46" fill="url(#glowGold)"/>
  <path d="M0 0v8" stroke="${O}" stroke-width="3"/>
  <rect x="-14" y="8" width="28" height="38" rx="10" fill="${l.c}" stroke="${O}" stroke-width="3"/>
  <path d="M-14 21h28M-14 34h28" stroke="${O}" stroke-width="2" opacity=".5"/><rect x="-7" y="4" width="14" height="6" rx="2" fill="${O}"/><rect x="-7" y="44" width="14" height="6" rx="2" fill="${O}"/></g></g>`;

const stars = Array.from({ length: 22 }, (_, i) => `<circle class="twinkle" cx="${(i * 197 + 40) % 1024}" cy="${(i * 83) % 260 + 14}" r="${1.5 + (i % 3)}" fill="#fff8d6" style="animation-delay:-${(i % 7) * 0.4}s"/>`).join('');

// The letter, opened: pictures tell the story for children who cannot read yet.
const card = `
  <rect x="-290" y="-200" width="580" height="400" rx="26" fill="#fff6dc" ${st} stroke-width="7"/>
  <text x="-250" y="-146" font-size="40" fill="${O}">Dear Biscuit,</text>
  <rect x="-250" y="-120" width="500" height="212" rx="18" fill="#2b2260" ${st} stroke-width="5"/>
  <circle cx="196" cy="-74" r="26" fill="#fff3b0"/>
  ${[[-180, -40, '#ff9d4a'], [-60, -64, '#ffd54a'], [60, -44, '#ff7a6a']].map(([x, y, c], i) => `<g transform="translate(${x},${y})"><circle class="twinkle" r="44" fill="url(#glowGold)" style="animation-delay:-${i * 0.5}s"/><rect x="-13" y="-18" width="26" height="36" rx="9" fill="${c}" stroke="${O}" stroke-width="3"/></g>`).join('')}
  <path d="M-250 60q120-36 250-10t250-14v56h-500z" fill="#3d2a63"/>
  ${[[-190, 62], [-110, 50], [-20, 58], [80, 52], [170, 46]].map(([x, y], i) => `<g transform="translate(${x},${y})"><path d="M0 26v-22" stroke="#4f9d52" stroke-width="5" stroke-linecap="round"/><circle class="twinkle" r="20" fill="url(#glowGold)" style="animation-delay:-${i * 0.3}s"/><circle r="9" fill="${['#9be7ff', '#ff9ec4', '#fff3b0'][i % 3]}" stroke="${O}" stroke-width="2.5"/></g>`).join('')}
  <path d="M-250 124q22-12 44 0t44 0 44 0 44 0 44 0 44 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" opacity=".45"/>
  <g transform="translate(96,150)"><circle class="twinkle" cx="-26" cy="-8" r="20" fill="url(#glowGold)"/><ellipse cx="-26" cy="-8" rx="7" ry="9" fill="#ffd54a" stroke="${O}" stroke-width="2.5"/><ellipse cx="-36" cy="-18" rx="9" ry="5" fill="#dff3ff" stroke="${O}" stroke-width="2" opacity=".8"/><ellipse cx="-16" cy="-18" rx="9" ry="5" fill="#dff3ff" stroke="${O}" stroke-width="2" opacity=".8"/>
    <text x="0" y="4" font-size="32" fill="${O}">Fennimore</text></g>`;

export const intro = {
  ui: 'title',
  actors: [{ def: BISCUIT, x: HX, y: GROUND, scale: 0.8 }],
  art: () => `
    <rect width="1024" height="768" fill="url(#skyDay)"/>
    <g id="sun"><circle cx="760" cy="560" r="62" fill="#ffe27a" stroke="#f6b23c" stroke-width="6"/></g>
    <path d="M0 520q200-90 430-30t594-50v328H0z" fill="#9fd67c"/>
    <path d="M0 ${GROUND - 40}q260-46 520-14t504-22v196H0z" fill="#7fc063"/>
    <path d="M0 ${GROUND + 26}q300-22 1024-6v100H0z" fill="#e9d3a0"/>
    ${maple(870, GROUND - 10, 1.7, 0.6)}
    <!-- Biscuit's house -->
    ${house(HX, GROUND, 236, 170, '#fff3d6', '#4f9d8f')}
    <path d="M${HX - 60} ${GROUND - 256}l-22-34 40 12zM${HX + 60} ${GROUND - 256}l22-34-40 12z" fill="#4f9d8f" ${st}/>
    <circle cx="${HX + 72}" cy="${GROUND - 104}" r="26" fill="#bfe6ff" ${st}/><path d="M${HX + 46} ${GROUND - 104}h52M${HX + 72} ${GROUND - 130}v52" stroke="${O}" stroke-width="3"/>
    <path d="M${HX - 40} ${GROUND}v-84a40 40 0 0 1 80 0v84z" fill="#3a2412" ${st}/>
    <g id="door"><path d="M${HX - 40} ${GROUND}v-84a40 40 0 0 1 80 0v84z" fill="#e88a5a" ${st}/><circle cx="${HX + 24}" cy="${GROUND - 56}" r="5" fill="#ffd54a" stroke="${O}" stroke-width="2"/>
      <path d="M${HX} ${GROUND - 92}c-9-12-24 0-12 12l12 10 12-10c12-12-3-24-12-12z" fill="#fff3d6" stroke="${O}" stroke-width="2.5"/></g>
    <g id="slot-rolly"></g>
    <g id="slot-biscuit"></g>
    ${tuft(560, GROUND + 4, 0.3)}${tuft(700, GROUND + 14, 1.1)}${tuft(40, GROUND + 10, 1.6)}
    <!-- night-time (fades out at sunrise) -->
    <g id="night"><rect width="1024" height="768" fill="#1b1846" opacity=".66"/>${stars}</g>
    <path d="M${ROPE[0]}Q${ROPE[1]} ${ROPE[2]}" fill="none" stroke="${O}" stroke-width="3"/>
    ${LAN.map(lantern).join('')}
    <g id="wind"></g>
    <g id="letter" style="display:none"><circle class="twinkle" r="54" fill="url(#glowGold)"/>${envelope(0, 0, 0, 1.3)}</g>
    <g id="card" style="display:none">${card}</g>
    <g id="skip" class="hot"><circle cx="958" cy="706" r="42" fill="rgba(255,250,240,.7)" stroke="${O}" stroke-width="4"/><path d="M936 686v40l22-20zM960 686v40l22-20z" fill="${O}" opacity=".75"/></g>`,

  async onEnter(game) {
    const root = game.root, b = game.actors.biscuit, q = (s) => root.querySelector(s);
    let dead = false;
    const end = async () => { if (dead) return; dead = true; stopSpeech(); setFlag('introSeen'); await gotoScene('square', 'intro'); };
    const skipped = new Promise((res) => q('#skip').addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); res(); }, { once: true }));
    const say = async (id) => { if (!dead) await game.say(id); };
    setVoice(FENNIMORE.id, FENNIMORE.voice);
    q('#slot-biscuit').appendChild(b.node);
    b.node.style.opacity = 0;
    const rolly = S(ROLLY, {}, q('#slot-rolly'));
    let rx = 74;
    const placeRolly = (dy = 0) => rolly.setAttribute('transform', `translate(${rx.toFixed(1)},${GROUND + 6 + dy}) scale(0.8)`);
    placeRolly();
    const lans = LAN.map((_, i) => q(`#lan${i}`));

    const gust = (n = 7) => {
      sfx('whoosh');
      for (let i = 0; i < n; i++) {
        const y = 120 + Math.random() * 480, leaf = i % 2;
        const g = el('g', { transform: `translate(-80,${y})` }, q('#wind'));
        const m = leaf ? el('path', { d: 'M0 0q10-14 22 0q-12 14-22 0z', fill: ['#f08a2c', '#e8622c', '#f6b23c'][i % 3], stroke: O, 'stroke-width': 2 }, g)
          : el('path', { d: 'M0 0h90', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.55 }, g);
        anim(m, [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: `translate(1240px,${leaf ? 60 : 0}px) rotate(${leaf ? 540 : 0}deg)` }], { duration: 700 + Math.random() * 500, delay: i * 70, fill: 'forwards', easing: 'linear' }).then(() => g.remove());
      }
    };
    const swing = (deg, ms, n) => lans.map((l) => anim(l, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${-deg * 0.6}deg)` }, { transform: 'rotate(0deg)' }], { duration: ms, iterations: n, origin: '50% 12%' }));

    const story = async () => {
      // 1. the windstorm, at night
      swing(5, 2200, 1);
      await wait(700); if (dead) return;
      const told = say('intro_narr_01');
      await wait(900); if (dead) return;
      gust(); swing(26, 700, 5);
      await wait(800); if (dead) return;
      gust(9); sfx('rattle');
      // three lanterns blow away, the others go dark
      [1, 2, 4].forEach((i, k) => {
        const [x0, y0] = LAN[i].p, wrap = lans[i].parentNode;
        setTimeout(() => tween(900, (t) => wrap.setAttribute('transform', `translate(${x0 + t * (1150 - x0)},${y0 - Math.sin(t * 3) * 120 - t * 160}) rotate(${t * 300})`), (t) => t * t), k * 220);
      });
      await wait(900); if (dead) return;
      gust(6);
      [0, 3].forEach((i) => anim(lans[i].querySelector('.lan-glow'), [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));
      sfx('pop');
      await told; await wait(400); if (dead) return;

      // 2. morning: the sun comes up, Biscuit comes out, a letter floats down
      tween(2200, (t) => { q('#night').setAttribute('opacity', 1 - t); q('#sun').setAttribute('transform', `translate(0,${-380 * t})`); });
      await wait(1300); if (dead) return;
      sfx('crow');
      await wait(900); if (dead) return;
      sfx('creak');
      await tween(350, (t) => q('#door').setAttribute('transform', `translate(${(HX - 40) * 0.8 * t},0) scale(${1 - 0.8 * t},1)`));
      b.node.style.opacity = 1; sfx('mew');
      await b.walkTo(560, 300); if (dead) return;
      b.react('bounce');
      const told2 = say('intro_narr_02');
      const letter = q('#letter'); letter.style.display = '';
      sfx('sparkle');
      let lastSpark = 0;
      await tween(3000, (t) => {
        const x = 960 - t * 320 + Math.sin(t * 9) * 46, y = -60 + t * 640;
        letter.setAttribute('transform', `translate(${x},${y}) rotate(${Math.sin(t * 9) * 18})`);
        if (t - lastSpark > 0.16) { lastSpark = t; sparkles(stage.fx, x, y, 3, 26); }
      }, (t) => t);
      if (dead) return;
      sfx('chime'); b.react('tilt');
      await told2; if (dead) return;

      // 3. the letter opens: Fennimore's voice reads it
      const cardG = q('#card'); cardG.style.display = '';
      sfx('whoosh');
      await tween(500, (t) => { cardG.setAttribute('transform', `translate(${640 + (512 - 640) * t},${580 + (305 - 580) * t}) scale(${0.1 + 0.8 * t})`); letter.setAttribute('opacity', 1 - t); });
      letter.style.display = 'none';
      await say('fenn_letter_01'); await say('fenn_letter_02'); if (dead) return;
      await wait(300);
      await tween(400, (t) => cardG.setAttribute('transform', `translate(${512 + (560 - 512) * t},${305 + (590 - 305) * t}) scale(${0.9 - 0.82 * t})`));
      cardG.style.display = 'none'; if (dead) return;

      // 4. off she goes: Rolly rolls up, and they set out for the village
      b.react('dance'); sfx('tada');
      await say('biscuit_intro_go'); if (dead) return;
      sfx('squeak'); setTimeout(() => sfx('squeak'), 420);
      const r0 = rx, r1 = b.x - 70;
      await tween(900, (t) => { rx = r0 + (r1 - r0) * t; placeRolly(-Math.abs(Math.sin(t * 9)) * 3); });
      await tween(260, (t) => placeRolly(-Math.sin(t * Math.PI) * 12)); if (dead) return;   // a happy little hop
      b.follow = (px) => { rx += (px - 70 - rx) * 0.18; placeRolly(); };
      sfx('squeak');
      await b.walkTo(1140, 330);
    };
    await Promise.race([story(), skipped]);
    await end();
  },
};
