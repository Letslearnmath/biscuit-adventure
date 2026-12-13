// The Night Garden (finale): light the glow flowers with Fennimore, then the
// Lantern Festival begins and every friend Biscuit helped arrives.
import { S, el, anim, tween, wait, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { flag, setFlag } from '../engine/quests.js';
import { showCard } from '../engine/ui.js';
import { FENNIMORE } from '../characters/fennimore.js';
import { PIP } from '../characters/pip.js';
import { CLEMENTINE } from '../characters/clementine.js';
import { OLLIE } from '../characters/ollie.js';
import { ROSIE } from '../characters/rosie.js';
import { BEA } from '../characters/bea.js';
import { MOE } from '../characters/moe.js';
import { O, st } from './parts.js';

const FLOWERS = [[130, 500, '#ff9ec4'], [240, 548, '#9be7ff'], [350, 500, '#ffd84d'], [470, 540, '#ff8a6a'], [580, 498, '#c58af0'], [680, 546, '#7ed67e']];
const bulb = (x, y, i) => `<g class="lamp" style="--c:${['#ff9d4a', '#ffd54a', '#ff7a6a', '#9be7ff'][i % 4]}"><circle class="lamp-glow" cx="${x}" cy="${y + 16}" r="30" fill="url(#glowGold)"/><rect class="lamp-body" x="${x - 9}" y="${y + 2}" width="18" height="26" rx="8" fill="#5b6b8a" ${st} stroke-width="3"/></g>`;
const flowerArt = ([x, y, c]) => `<path d="M${x} ${y + 70}V${y}" stroke="#2f6b4a" stroke-width="8" stroke-linecap="round"/><path d="M${x} ${y + 44}q-26-4-30-22q22 0 30 16z" fill="#3f8f52" ${st} stroke-width="3"/>
  <g class="bud" transform="translate(${x},${y})"><ellipse rx="20" ry="27" fill="#5b6b8a" ${st}/><path d="M-12-18q12 12 24 0" fill="none" stroke="${O}" stroke-width="3"/></g>
  <g class="bloom" transform="translate(${x},${y})"><circle r="62" fill="url(#glowGold)" class="twinkle"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-24" rx="13" ry="19" transform="rotate(${a})" fill="${c}" ${st} stroke-width="3"/>`).join('')}<circle r="13" fill="#fff3b0" ${st} stroke-width="3"/></g>`;
const boat = (x, y, c, d) => `<g class="bob" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y - 34}" r="30" fill="url(#glowGold)"/><path d="M${x} ${y}v-44" stroke="${O}" stroke-width="3"/><rect x="${x - 8}" y="${y - 44}" width="16" height="22" rx="6" fill="#ffb347" ${st} stroke-width="3"/><path d="M${x - 34} ${y - 4}h68l-11 18h-46z" fill="${c}" ${st} stroke-width="3"/></g>`;
const END_CARD = `<circle cx="100" cy="70" r="80" fill="url(#glowGold)"/><rect x="76" y="30" width="48" height="76" rx="18" fill="#ffb347" stroke="${O}" stroke-width="5"/><path d="M76 56h48M76 82h48" stroke="${O}" stroke-width="3" opacity=".5"/>
  <rect x="88" y="20" width="24" height="12" rx="3" fill="${O}"/><rect x="88" y="104" width="24" height="12" rx="3" fill="${O}"/>
  <text x="100" y="170" text-anchor="middle" font-size="44" fill="${O}">The End</text><text x="100" y="212" text-anchor="middle" font-size="22" fill="${O}">Happy Lantern Festival!</text>`;

// =====================================================================
//  Quest logic
// =====================================================================
async function talkToFennimore(game) {
  if (!flag('talkedFenn')) {
    await game.say(['fenn_intro_01', 'fenn_intro_02', 'biscuit_fenn_yes']);
    setFlag('talkedFenn');
  } else await game.say(flag('glowDone') ? 'fenn_after' : 'fenn_remind');
}

async function playGlow(game) {
  if (!flag('talkedFenn')) await talkToFennimore(game);
  if (flag('glowDone')) await game.say('biscuit_more_glow');
  const done = await game.puzzle('glowFlowers');
  if (done && !flag('glowDone')) {
    setFlag('glowDone');                         // the flowers bloom
    sfx('tada');
    FLOWERS.forEach(([x, y], i) => setTimeout(() => { sfx('note', i); sparkles(stage.fx, x, y, 6, 60); }, i * 160));
    if (game.actors.fennimore) game.actors.fennimore.react('dance');
    await wait(1100);
    await game.say('fenn_done');
    setFlag('festival');                         // lanterns light, boats arrive, friends gather
    await game.goto('garden');                   // the curtain wipe; onEnter plays the finale
  }
}

/** The Lantern Festival: everyone arrives and says hello. */
async function finale(game) {
  const b = game.biscuit, A = game.actors;
  sfx('scale');
  await b.walkTo(520);
  b.react('wave');
  await game.say('biscuit_finale_01');
  for (const [who, line] of [['pip', 'pip_finale'], ['clementine', 'clem_finale'], ['ollie', 'ollie_finale'], ['rosie', 'rosie_finale'], ['bea', 'bea_finale'], ['moe', 'moe_finale'], ['fennimore', 'fenn_finale']]) {
    if (A[who]) { A[who].react('bounce'); sparkles(stage.fx, A[who].x, A[who].y - 110, 6, 60); }
    sfx('chime');
    await game.say(line);
  }
  // lanterns float up into the night
  const lanterns = Array.from({ length: 9 }, (_, i) => ({ x: 80 + i * 108, d: rand(0, 0.5), s: rand(0.7, 1.1),
    n: S(`<circle r="30" fill="url(#glowGold)"/><rect x="-10" y="-14" width="20" height="28" rx="8" fill="${['#ff9d4a', '#ffd54a', '#ff7a6a'][i % 3]}" stroke="${O}" stroke-width="3"/>`, { 'pointer-events': 'none' }, game.root) }));
  [0, 2, 4, 5, 4, 2, 4, 7].forEach((n, i) => setTimeout(() => sfx('note', n), i * 260));
  Object.values(A).forEach((p) => p.react('dance')); b.react('dance');
  tween(5200, (t) => lanterns.forEach((l) => { const k = Math.max(0, Math.min(1, t * 1.3 - l.d)); l.n.setAttribute('transform', `translate(${l.x + Math.sin(k * 6 + l.x) * 16},${640 - k * 720}) scale(${l.s})`); }), (t) => t).then(() => lanterns.forEach((l) => l.n.remove()));
  sparkles(stage.fx, 512, 300, 16, 300);
  await game.say('biscuit_finale_02');
  Object.values(A).forEach((p) => p.react('dance')); b.react('dance');
  sfx('tada');
  await wait(900);
  setFlag('gameComplete');
  await showCard(END_CARD, 'biscuit_theend');
}

// =====================================================================
//  The scene
// =====================================================================
const gardenArt = () => `<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141033"/><stop offset="1" stop-color="#3a2d6e"/></linearGradient></defs>
  <rect width="1024" height="768" fill="url(#night)"/>
  ${Array.from({ length: 30 }, (_, i) => `<circle class="twinkle" cx="${(i * 197) % 1024}" cy="${(i * 83) % 330 + 8}" r="${1.4 + (i % 3)}" fill="#fff8d6" style="animation-delay:-${(i % 7) * 0.4}s"/>`).join('')}
  <g id="moon"><circle cx="880" cy="110" r="78" fill="url(#glowGold)"/><circle cx="880" cy="110" r="46" fill="#fff3b0" ${st} stroke-width="3"/>
    <g id="moon-eyes"><circle cx="866" cy="102" r="4" fill="${O}"/><circle cx="894" cy="102" r="4" fill="${O}"/></g><path d="M866 122q14 10 28 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/></g>
  <path d="M0 420q200-90 430-40t594-30v200H0z" fill="#23304f"/>
  <!-- tree with an owl -->
  <rect x="52" y="250" width="30" height="230" rx="10" fill="#3a2a3a" ${st}/><circle cx="40" cy="220" r="70" fill="#1f3a40" ${st}/><circle cx="110" cy="200" r="60" fill="#23464a" ${st}/><path d="M66 330h90" stroke="#3a2a3a" stroke-width="14" stroke-linecap="round"/>
  <g id="owl"><ellipse cx="130" cy="296" rx="24" ry="30" fill="#8a6c52" ${st} stroke-width="3"/><path d="M112 272l6 12M148 272l-6 12" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <g id="owl-eyes"><circle cx="121" cy="288" r="9" fill="#fff3b0" ${st} stroke-width="2.500"/><circle cx="139" cy="288" r="9" fill="#fff3b0" ${st} stroke-width="2.500"/><circle cx="121" cy="288" r="3.500" fill="${O}"/><circle cx="139" cy="288" r="3.500" fill="${O}"/></g>
    <path d="M126 298l4 7 4-7z" fill="#f6b23c" ${st} stroke-width="2"/></g>
  <!-- lantern strings -->
  <path d="M150 120q200 80 400 10t420 40" fill="none" stroke="${O}" stroke-width="3"/>
  ${[[230, 150], [330, 164], [430, 160], [530, 140], [640, 132], [750, 142]].map(([x, y], i) => bulb(x, y, i)).join('')}
  <!-- pond -->
  <ellipse cx="800" cy="500" rx="214" ry="52" fill="#1d4a7a" ${st} stroke-width="5"/><ellipse cx="820" cy="486" rx="40" ry="8" fill="#fff3b0" opacity=".35"/>
  <g id="boats">${boat(720, 500, '#e2473b', 0.3)}${boat(820, 520, '#62b865', 1.2)}${boat(910, 496, '#4a8fd6', 2)}</g>
  <g id="frog"><ellipse cx="660" cy="512" rx="30" ry="10" fill="#3f8f52" ${st} stroke-width="3"/><ellipse cx="660" cy="498" rx="18" ry="13" fill="#6dbb5a" ${st} stroke-width="3"/><circle cx="652" cy="486" r="6" fill="#6dbb5a" ${st} stroke-width="2.500"/><circle cx="668" cy="486" r="6" fill="#6dbb5a" ${st} stroke-width="2.500"/><circle cx="652" cy="486" r="2" fill="${O}"/><circle cx="668" cy="486" r="2" fill="${O}"/></g>
  <path d="M0 560q300-50 560-14t464-30v252H0z" fill="#1d3a4a" ${st} stroke-width="5"/>
  <path d="M0 690q300-30 520-10t504-30v118H0z" fill="#2a4a5a" opacity=".9"/>
  <!-- tunnel back to the station -->
  <path d="M-10 640V520q0-60 50-60t50 60v120z" fill="#0d0a16" ${st} stroke-width="5"/><path d="M-10 640V500M90 640V500" stroke="#3a2a3a" stroke-width="16" stroke-linecap="round"/>
  <g id="glow-flowers">${FLOWERS.map(flowerArt).join('')}</g>
  <g id="slot-friends"></g>
  <g id="slot-biscuit"></g>`;

async function owlSurprise(game, root) {
  sfx('hoot');
  anim(root.querySelector('#owl'), [0, -18, 18, -10, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1200, origin: '50% 100%' });
  await anim(root.querySelector('#owl-eyes'), [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }, { transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }, { transform: 'scaleY(1)' }], { duration: 1200 });
}
async function frogSurprise(game, root) {
  const f = root.querySelector('#frog');
  sfx('croak');
  await tween(900, (t) => f.setAttribute('transform', `translate(${Math.sin(t * Math.PI) * 50},${-Math.sin(t * Math.PI) * 100})`), (t) => t);
  f.removeAttribute('transform');
  sfx('splash');
}
async function moonSurprise(game, root) {
  sfx('chime');
  anim(root.querySelector('#moon'), [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 800 });
  await anim(root.querySelector('#moon-eyes'), [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }, { transform: 'scaleY(1)' }], { duration: 500 });
  sparkles(stage.fx, 880, 110, 8, 90);
}

const party = () => flag('festival');
const garden = {
  area: 'garden', outdoor: true,
  ground: 660, scale: 0.78,
  entries: { default: [110, 1] },
  actors: [
    { def: PIP, x: 205, y: 664, scale: 0.6, slot: '#slot-friends', when: party },
    { def: CLEMENTINE, x: 315, y: 666, scale: 0.62, slot: '#slot-friends', when: party },
    { def: MOE, x: 425, y: 664, scale: 0.62, slot: '#slot-friends', when: party },
    { def: FENNIMORE, x: 612, y: 640, scale: 0.72, slot: '#slot-friends', dir: -1 },
    { def: ROSIE, x: 716, y: 664, scale: 0.62, slot: '#slot-friends', dir: -1, when: party },
    { def: OLLIE, x: 822, y: 664, scale: 0.62, slot: '#slot-friends', dir: -1, when: party },
    { def: BEA, x: 920, y: 650, scale: 0.6, slot: '#slot-friends', dir: -1, when: party },
  ],
  art: gardenArt,
  update(root) {
    const lit = flag('glowDone'), fest = flag('festival');
    root.querySelectorAll('.bud').forEach((g) => { g.style.display = lit ? 'none' : ''; });
    root.querySelectorAll('.bloom').forEach((g) => { g.style.display = lit ? '' : 'none'; });
    root.querySelector('#boats').style.display = fest ? '' : 'none';
    root.querySelectorAll('.lamp-glow').forEach((g) => { g.style.display = fest ? '' : 'none'; });
    root.querySelectorAll('.lamp').forEach((g) => g.querySelector('.lamp-body').setAttribute('fill', fest ? g.style.getPropertyValue('--c') : '#5b6b8a'));
  },
  hotspots: [
    { id: 'moon', rect: [820, 50, 120, 120], surprise: moonSurprise },
    { id: 'owl', rect: [94, 254, 76, 84], surprise: owlSurprise },
    { id: 'flowers', rect: [96, 452, 620, 130], walkX: 400, do: playGlow },
    { id: 'frog', rect: [624, 468, 76, 60], surprise: frogSurprise },
    { id: 'fennimore', rect: [562, 520, 100, 130], walkX: 510, do: talkToFennimore },
    { id: 'toStation', rect: [0, 566, 96, 90], arrow: 'left', walkX: 46, goto: 'station' },
  ],
  next() { return flag('glowDone') ? null : (flag('talkedFenn') ? 'flowers' : 'fennimore'); },
  async onEnter(game) {
    if (flag('festival') && !flag('gameComplete')) return finale(game);
    if (!flag('talkedFenn')) { await game.biscuit.walkTo(480); await talkToFennimore(game); }
  },
};

export default { garden };
