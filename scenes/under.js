// Under the Hills: Moe's Burrow (dark until the lantern is hung) and the
// Tunnel Station.
import { S, el, anim, tween, wait, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { flag, setFlag } from '../engine/quests.js';
import { removeItem, hasItem } from '../engine/inventory.js';
import { MOE } from '../characters/moe.js';
import { ITEMS } from '../data/items.js';
import { O, st } from './parts.js';

const quip = (game, id, chance = 0.34) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const DEFS = `<defs><pattern id="earth" width="120" height="80" patternUnits="userSpaceOnUse"><rect width="120" height="80" fill="#6b523e"/>
  <ellipse cx="24" cy="20" rx="10" ry="6" fill="#5c4534"/><ellipse cx="84" cy="52" rx="13" ry="7" fill="#5c4534"/><ellipse cx="58" cy="12" rx="5" ry="3" fill="#7d624c"/></pattern></defs>`;
const root3 = (x) => `<path d="M${x} 0q-10 40 6 70M${x + 14} 0q8 30-4 56" fill="none" stroke="#8a6238" stroke-width="5" stroke-linecap="round"/>`;
const eyes = (x, y) => `<g class="twinkle" style="animation-duration:3s"><ellipse cx="${x - 16}" cy="${y}" rx="8" ry="10" fill="#fff8d6"/><ellipse cx="${x + 16}" cy="${y}" rx="8" ry="10" fill="#fff8d6"/><circle cx="${x - 14}" cy="${y + 1}" r="4" fill="#1d1530"/><circle cx="${x + 18}" cy="${y + 1}" r="4" fill="#1d1530"/></g>`;

// =====================================================================
//  Quest logic
// =====================================================================
async function hangLantern(game) {
  await game.biscuit.walkTo(512);
  removeItem('lantern');
  sfx('chime');
  setFlag('lanternHung');                       // update() fades the darkness
  sparkles(stage.fx, 512, 220, 14, 160);
  if (game.actors.moe) game.actors.moe.react('bounce');
  await game.say(['moe_light_01', 'moe_light_02']);
}

async function talkToMoe(game) {
  if (!flag('lanternHung')) return game.say(['moe_dark_01', 'moe_dark_02']);
  if (!flag('stationIntro')) return game.say('moe_light_02');
  if (!flag('trackDone')) return game.say('moe_remind_track');
  if (!flag('signsDone')) return game.say('moe_remind_signs');
  return game.say('moe_after2');
}

async function digThrough(game) {
  if (!flag('trackDone') || !flag('signsDone') || flag('gardenOpen')) return;
  const moe = game.actors.moe, rubble = game.root.querySelector('#rubble');
  await game.say('moe_dig_01');
  if (moe) await moe.walkTo(840, 300);
  for (let i = 0; i < 4; i++) { sfx('thud'); if (moe) moe.react('bounce'); sparkles(stage.fx, 900, 560, 5, 60); await wait(380); }
  await tween(600, (t) => { rubble.setAttribute('transform', `translate(0,${t * 60})`); rubble.style.opacity = 1 - t; });
  setFlag('gardenOpen');
  sfx('tada');
  if (moe) { await moe.walkTo(740, 300); moe.face(1); }
  await game.say('moe_dig_02');
}

const stationPuzzle = (puzzle, doneFlag, moreLine, doneLine) => async (game) => {
  if (flag(doneFlag)) await game.say(moreLine);
  const done = await game.puzzle(puzzle);
  if (done && !flag(doneFlag)) {
    setFlag(doneFlag);
    if (game.actors.moe) game.actors.moe.react('dance');
    await game.say(doneLine);
    await digThrough(game);
  }
};

// =====================================================================
//  Moe's Burrow
// =====================================================================
const burrowArt = () => `${DEFS}
  <rect width="1024" height="768" fill="url(#earth)"/>
  <path d="M40 620q-20-380 180-470q290-90 580 0q200 90 180 470z" fill="#8a6c52" ${st} stroke-width="5"/>
  ${root3(200)}${root3(430)}${root3(760)}
  <rect x="150" y="130" width="724" height="26" rx="8" fill="#8a5a34" ${st}/>
  <path d="M512 156v26q0 14-12 14" fill="none" stroke="#5b6b7a" stroke-width="7" stroke-linecap="round"/>
  <g id="hung-lantern"><circle cx="500" cy="250" r="230" fill="url(#glowGold)"/><g transform="translate(456,186) scale(0.9)">${ITEMS.lantern.art}</g></g>
  <path d="M0 620q512-44 1024 0v148H0z" fill="#7a6048" ${st} stroke-width="5"/>
  <!-- round door, rug, little table -->
  <ellipse cx="300" cy="676" rx="150" ry="30" fill="#c8553d" stroke="${O}" stroke-width="4"/><ellipse cx="300" cy="676" rx="118" ry="20" fill="none" stroke="#f6c94a" stroke-width="4" stroke-dasharray="12 10"/>
  <path d="M230 600v-52h120v52M222 548h136" fill="none" stroke="#8a5a34" stroke-width="12" stroke-linecap="round"/><path d="M276 548v-22q0-10 14-10t14 10v22z" fill="#62b865" ${st} stroke-width="3"/><circle cx="290" cy="508" r="9" fill="#ff7a9a" ${st} stroke-width="3"/>
  <!-- the worm -->
  <g id="worm"><path d="M150 360q-34 6-30-26q4-22 24-18" fill="none" stroke="${O}" stroke-width="22" stroke-linecap="round"/><path d="M150 360q-34 6-30-26q4-22 24-18" fill="none" stroke="#f2a9b4" stroke-width="15" stroke-linecap="round"/>
    <circle cx="140" cy="312" r="2.500" fill="${O}"/><circle cx="150" cy="316" r="2.500" fill="${O}"/><path d="M140 322q5 4 9 1" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/></g>
  <ellipse cx="160" cy="366" rx="26" ry="14" fill="#5c4534" ${st} stroke-width="3"/>
  <!-- Grandpa Mole asleep in his rocking chair -->
  <g id="grandpa"><path d="M790 640q60 26 130 0" fill="none" stroke="#8a5a34" stroke-width="10" stroke-linecap="round"/><path d="M808 636V520h100v116" fill="#b9793f" ${st}/>
    <path d="M800 640q-6-70 58-76q64 6 58 76z" fill="#9a9cb0" ${st}/><path d="M806 640q0-36 52-36t52 36z" fill="#e2473b" ${st}/><path d="M820 622h76M826 610h64" stroke="#fffaf0" stroke-width="4"/>
    <ellipse cx="858" cy="548" rx="38" ry="30" fill="#9a9cb0" ${st}/><ellipse cx="858" cy="562" rx="10" ry="7" fill="#f2a9b4" ${st} stroke-width="3"/>
    <path d="M838 544q6 5 12 0M866 544q6 5 12 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/><circle cx="844" cy="544" r="11" fill="none" stroke="${O}" stroke-width="2.500"/><circle cx="872" cy="544" r="11" fill="none" stroke="${O}" stroke-width="2.500"/>
    <path d="M824 530q34-44 70-4q10-30-20-36q-34-4-50 40z" fill="#4a8fd6" ${st}/><circle cx="902" cy="500" r="8" fill="#fffaf0" ${st} stroke-width="3"/>
    <path d="M836 572q22 16 44 0q-4 26-22 30q-18-4-22-30z" fill="#fffaf0" ${st} stroke-width="3"/></g>
  <g id="slot-moe"></g>
  <g id="dark"><rect width="1024" height="768" fill="#0d0a16" opacity=".93"/>${eyes(640, 520)}${eyes(858, 544)}
    <circle cx="500" cy="196" r="34" fill="none" stroke="#fff3b0" stroke-width="5" stroke-dasharray="8 8" class="twinkle"/></g>
  <g id="slot-biscuit"></g>`;

async function grandpaSurprise(game, root) {
  const g = root.querySelector('#grandpa');
  sfx('snore');
  anim(g, [0, -5, 4, -4, 3, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 2000, origin: '50% 100%' });
  await Promise.all([0, 1, 2].map(async (i) => {
    await wait(i * 420);
    const z = el('text', { 'font-size': 26 + i * 8, fill: '#fffaf0', stroke: O, 'stroke-width': 4, 'paint-order': 'stroke', 'pointer-events': 'none' }, root);
    z.textContent = 'z';
    await tween(1100, (t) => { z.setAttribute('x', 900 + i * 14 + t * 30); z.setAttribute('y', 500 - t * 70); z.style.opacity = 1 - t; });
    z.remove();
  }));
  quip(game, 'biscuit_grandpa', 0.5);
}
async function wormSurprise(game, root) {
  sfx('squeak');
  await anim(root.querySelector('#worm'), [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(-14px,-22px) rotate(-14deg)' }, { transform: 'translate(-14px,-22px) rotate(12deg)' }, { transform: 'translate(-14px,-22px) rotate(-14deg)' }, { transform: 'translate(-14px,-22px) rotate(12deg)' }, { transform: 'translate(0,0) rotate(0deg)' }], { duration: 1500, origin: '100% 100%' });
}

const burrow = {
  area: 'under', outdoor: true,   // underground, but the balloon button stays so you can always fly out
  ground: 664, scale: 0.86,
  entries: { default: [140, 1], station: [880, -1] },
  actors: [{ def: MOE, x: 640, y: 660, scale: 0.92, slot: '#slot-moe', dir: -1 }],
  art: burrowArt,
  update(root) {
    const lit = flag('lanternHung'), dark = root.querySelector('#dark');
    root.querySelector('#hung-lantern').style.display = lit ? '' : 'none';
    if (lit && dark.style.display !== 'none' && dark.dataset.shown) tween(900, (t) => { dark.style.opacity = 1 - t; }).then(() => { dark.style.display = 'none'; });
    else dark.style.display = lit ? 'none' : '';
    dark.dataset.shown = '1';
  },
  hotspots: [
    { id: 'grandpa', rect: [790, 480, 140, 170], surprise: grandpaSurprise },
    { id: 'worm', rect: [100, 290, 90, 96], surprise: wormSurprise },
    { id: 'hook', rect: [452, 150, 110, 110], walkX: 512, when: () => !flag('lanternHung'), say: 'biscuit_hook', accepts: { lantern: hangLantern } },
    { id: 'moe', rect: [566, 470, 150, 196], walkX: 480, do: talkToMoe },
    { id: 'toStation', rect: [918, 570, 100, 90], arrow: 'right', walkX: 978, do: (game) => (flag('lanternHung') ? game.goto('station') : game.say('biscuit_dark')) },
    { id: 'toHillside', rect: [8, 574, 100, 90], arrow: 'left', walkX: 46, goto: 'hillside' },
  ],
  next() {
    if (!flag('lanternHung')) return hasItem('lantern') ? 'hook' : null;
    return flag('gardenOpen') ? null : 'toStation';
  },
  async onEnter(game) {
    if (flag('lanternHung') || flag('seenBurrow')) return;
    await game.say(['moe_dark_01', 'moe_dark_02']);
    setFlag('seenBurrow');
  },
};

// =====================================================================
//  Tunnel Station
// =====================================================================
const mushroom = (x, y, s, c) => `<g class="shroom" transform="translate(${x},${y}) scale(${s})"><circle cx="0" cy="-26" r="34" fill="url(#glowGold)" class="twinkle"/><rect x="-6" y="-22" width="12" height="24" rx="5" fill="#fffaf0" ${st} stroke-width="3"/><path d="M-24-20q0-24 24-24t24 24z" fill="${c}" ${st} stroke-width="3"/><circle cx="-8" cy="-30" r="3.500" fill="#fffaf0"/><circle cx="8" cy="-34" r="3" fill="#fffaf0"/></g>`;
const stationArt = () => `${DEFS}
  <rect width="1024" height="768" fill="url(#earth)"/>
  <path d="M20 630q-10-330 150-430q340-110 690 0q150 100 140 430z" fill="#8a6c52" ${st} stroke-width="5"/>
  ${[[610, 150, 70], [680, 130, 96], [750, 150, 60]].map(([x, y, h], i) => `<g id="stal${i}"><path d="M${x - 16} ${y}q16 8 32 0l-16 ${h}z" fill="#9db0c4" ${st} stroke-width="3"/></g>`).join('')}
  <!-- station signs (letters fall off until they are fixed) -->
  <path d="M290 120v60M470 120v60" stroke="#b9c2cc" stroke-width="5" stroke-dasharray="10 6"/>
  <rect x="230" y="176" width="300" height="110" rx="16" fill="#d9a066" ${st} stroke-width="5"/><rect x="244" y="190" width="272" height="82" rx="10" fill="#fff6dc" ${st} stroke-width="3"/>
  <text id="sign-text" x="380" y="252" text-anchor="middle" font-size="60" fill="#3a2412"></text>
  <!-- the tunnel to the Night Garden -->
  <path d="M842 640V470q0-90 80-90t80 90v170z" fill="#1d1530" ${st} stroke-width="5"/><circle cx="922" cy="500" r="50" fill="url(#glowGold)" opacity=".5" class="twinkle"/>
  <g id="rubble">${[[870, 610, 44], [930, 600, 52], [985, 618, 40], [900, 548, 40], [958, 540, 44], [925, 488, 36]].map(([x, y, r]) => `<path d="M${x - r} ${y + r * 0.6}q-4-${r} ${r * 0.6}-${r * 1.1}q${r * 0.8}-6 ${r * 1.2} ${r * 0.5}q10 ${r * 0.6}-${r * 0.4} ${r * 0.6}z" fill="#7d7f95" ${st}/>`).join('')}</g>
  <path d="M0 628q512-40 1024 0v140H0z" fill="#7a6048" ${st} stroke-width="5"/>
  <!-- rails: whole on the left, broken in the middle until the track is built -->
  <path d="M0 640h330M0 664h330" stroke="#b9c2cc" stroke-width="7"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${30 + i * 70} 630v44" stroke="#8a5a34" stroke-width="12" stroke-linecap="round"/>`).join('')}
  <g id="track-broken"><path d="M350 652l40-14M420 668l36-6M500 640l30 22M580 660l44-8M650 644l30 16" stroke="#b9c2cc" stroke-width="7" stroke-linecap="round"/><path d="M380 676l30-8M540 678l40-4" stroke="#8a5a34" stroke-width="12" stroke-linecap="round"/></g>
  <g id="track-fixed"><path d="M330 640h520M330 664h520" stroke="#b9c2cc" stroke-width="7"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${380 + i * 70} 630v44" stroke="#8a5a34" stroke-width="12" stroke-linecap="round"/>`).join('')}</g>
  <!-- mine cart -->
  <g id="cart"><path d="M120 572h150l-16 60H136z" fill="#5b6b7a" ${st} stroke-width="5"/><path d="M128 590h134" stroke="${O}" stroke-width="3"/><circle cx="160" cy="642" r="16" fill="#3a3340" ${st}/><circle cx="232" cy="642" r="16" fill="#3a3340" ${st}/>
    <path d="M150 572q10-22 30-10q14-18 34-4q16-10 26 14z" fill="#f6c94a" ${st} stroke-width="3"/></g>
  <g id="shrooms">${mushroom(70, 560, 1.1, '#62d6c8')}${mushroom(120, 590, 0.8, '#c58af0')}${mushroom(36, 606, 0.7, '#ff9ec4')}</g>
  <g id="slot-moe"></g>
  <g id="slot-biscuit"></g>`;

async function dripSurprise(game, root) {
  await Promise.all([0, 1, 2, 1, 0].map(async (s, i) => {
    await wait(i * 260);
    const [x, y] = [[610, 222], [680, 228], [750, 212]][s];
    anim(root.querySelector(`#stal${s}`), [{ transform: 'translateY(0)' }, { transform: 'translateY(6px)' }, { transform: 'translateY(0)' }], { duration: 200, origin: '50% 0%' });
    const d = el('path', { d: 'M0 0q-7 10 0 14q7-4 0-14z', fill: '#bfe9ff', stroke: O, 'stroke-width': 2, 'pointer-events': 'none' }, root);
    await tween(520, (t) => d.setAttribute('transform', `translate(${x},${y + t * t * 400})`), (t) => t);
    d.remove();
    sfx('note', [0, 2, 4][s] + (i > 2 ? 3 : 0));
  }));
}
async function shroomSurprise(game, root) {
  const all = [...root.querySelectorAll('.shroom')];
  await Promise.all(all.map(async (m, i) => {
    await wait(i * 160); sfx('note', 2 + i * 2);
    const inner = m.firstElementChild;      // the glow
    await anim(inner, [{ transform: 'scale(1)', opacity: 0.6 }, { transform: 'scale(2.2)', opacity: 1 }, { transform: 'scale(1)', opacity: 0.6 }], { duration: 700 });
  }));
}
async function cartSurprise(game, root) {
  sfx('rattle');
  await anim(root.querySelector('#cart'), [{ transform: 'translateX(0)' }, { transform: 'translateX(46px)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(0)' }], { duration: 1100 });
  sfx('thud');
}

const station = {
  area: 'under', outdoor: true,   // underground, but the balloon button stays so you can always fly out
  ground: 664, scale: 0.86,
  entries: { default: [130, 1], garden: [800, -1] },
  actors: [{ def: MOE, x: 740, y: 660, scale: 0.92, slot: '#slot-moe', dir: -1 }],
  art: stationArt,
  update(root) {
    root.querySelector('#track-broken').style.display = flag('trackDone') ? 'none' : '';
    root.querySelector('#track-fixed').style.display = flag('trackDone') ? '' : 'none';
    root.querySelector('#sign-text').textContent = flag('signsDone') ? 'Garden' : 'G_rd_n';
    root.querySelector('#rubble').style.display = flag('gardenOpen') ? 'none' : '';
  },
  hotspots: [
    { id: 'drips', rect: [580, 120, 200, 130], surprise: dripSurprise },
    { id: 'shrooms', rect: [10, 500, 150, 120], surprise: shroomSurprise },
    { id: 'cart', rect: [116, 530, 160, 130], surprise: cartSurprise },
    { id: 'signs', rect: [226, 170, 308, 122], walkX: 380, do: stationPuzzle('stationSigns', 'signsDone', 'biscuit_more_signs', 'moe_signs_done') },
    { id: 'track', rect: [336, 596, 330, 66], walkX: 320, do: stationPuzzle('trackBuilder', 'trackDone', 'biscuit_more_track', 'moe_track_done') },
    { id: 'moe', rect: [668, 470, 150, 196], walkX: 580, do: talkToMoe },
    { id: 'toGarden', rect: [872, 470, 100, 100], arrow: 'right', walkX: 900, when: () => flag('gardenOpen'), goto: 'garden' },
    { id: 'toBurrow', rect: [8, 420, 100, 90], arrow: 'left', walkX: 46, goto: 'burrow' },
  ],
  next() {
    if (!flag('trackDone')) return 'track';
    if (!flag('signsDone')) return 'signs';
    return flag('gardenOpen') ? 'toGarden' : 'moe';
  },
  async onEnter(game) {
    if (!flag('stationIntro')) {
      await game.say(['moe_station_01', 'moe_station_02']);
      setFlag('stationIntro');
    } else await digThrough(game);
  },
};

export default { burrow, station };
