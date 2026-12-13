// Meadow Hills: Food Truck Clearing and the Hillside (where Moe naps in
// front of his tunnel until he gets a carrot muffin).
import { S, el, anim, tween, wait, rand, pick, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, removeItem, hasItem } from '../engine/inventory.js';
import { showCard } from '../engine/ui.js';
import { ROSIE } from '../characters/rosie.js';
import { MOE } from '../characters/moe.js';
import { O, st, cloud, tuft, maple } from './parts.js';

const quip = (game, id, chance = 0.34) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const flower = (x, y, c) => `<path d="M${x} ${y}v-22" stroke="#4f9d52" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y - 28}" r="10" fill="${c}" stroke="${O}" stroke-width="2.500"/><circle cx="${x}" cy="${y - 28}" r="4" fill="#fffaf0"/>`;
const UNDER_CARD = `<path d="M0 180q100-120 200 0z" fill="#8fd16f" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M64 180v-44q0-36 36-36t36 36v44z" fill="#2a2030" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="100" cy="142" r="22" fill="url(#glowGold)"/><rect x="92" y="130" width="16" height="24" rx="5" fill="#ffe9a0" stroke="${O}" stroke-width="3"/>
  <text x="100" y="222" text-anchor="middle" font-size="30" fill="${O}">More coming soon!</text>`;

// =====================================================================
//  Quest logic
// =====================================================================
async function lunchRushOver(game) {
  if (!flag('recipeDone') || !flag('changeDone') || flag('honeyRequested')) return;
  await game.say(['rosie_honey_01', 'rosie_honey_02', 'biscuit_honey_yes']);
  setFlag('honeyRequested');
}

async function giveHoney(game) {
  await game.biscuit.walkTo(590);
  removeItem('honey');
  setFlag('honeyGiven');
  if (game.actors.rosie) game.actors.rosie.react('dance');
  sfx('tada');
  await game.say(['rosie_honey_got_01', 'rosie_honey_got_02']);
  await addItem('muffin', { x: 590, y: 400 });
  setFlag('hasMuffin');
  game.biscuit.react('dance');
  await game.say('biscuit_muffin_got');
}

async function talkToRosie(game) {
  if (!flag('talkedRosie')) {
    if (game.actors.rosie) game.actors.rosie.react('wave');
    await game.say(['rosie_intro_01', 'rosie_intro_02', 'rosie_intro_03', 'biscuit_rosie_yes']);
    setFlag('talkedRosie');
  } else if (!flag('openSignDone')) await game.say('rosie_need_open');
  else if (!flag('recipeDone')) await game.say('rosie_remind_cook');
  else if (!flag('changeDone')) await game.say('rosie_remind_pay');
  else if (!flag('honeyRequested')) await lunchRushOver(game);
  else if (!flag('honeyGiven')) { if (hasItem('honey')) await giveHoney(game); else await game.say('rosie_remind_honey'); }
  else await game.say(flag('muffinGiven') ? 'rosie_after2' : 'rosie_after');
}

async function playOpenSign(game) {
  if (!flag('talkedRosie')) await talkToRosie(game);
  if (flag('openSignDone')) await game.say('biscuit_more_clock');
  const done = await game.puzzle('openSign');
  if (done && !flag('openSignDone')) {
    setFlag('openSignDone');
    sfx('tada'); sparkles(stage.fx, 590, 330, 14, 160);
    if (game.actors.rosie) game.actors.rosie.react('dance');
    await game.say('rosie_open_done');
  }
}

const cookOrPay = (puzzle, doneFlag, moreLine, doneLine) => async (game) => {
  if (!flag('talkedRosie')) await talkToRosie(game);
  if (!flag('openSignDone')) return game.say('rosie_need_open');
  if (flag(doneFlag)) await game.say(moreLine);
  const done = await game.puzzle(puzzle);
  if (done && !flag(doneFlag)) {
    setFlag(doneFlag);
    if (game.actors.rosie) game.actors.rosie.react('bounce');
    await game.say(doneLine);
    await lunchRushOver(game);
  }
};
const playRecipe = cookOrPay('recipeCards', 'recipeDone', 'biscuit_more_cook', 'rosie_recipe_done');
const playChange = cookOrPay('makeChange', 'changeDone', 'biscuit_more_pay', 'rosie_change_done');

// =====================================================================
//  Food Truck Clearing
// =====================================================================
const meadowArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  <g class="pulse" style="transform-origin:120px 96px;animation-duration:3s"><circle cx="120" cy="96" r="72" fill="url(#glowGold)"/><circle cx="120" cy="96" r="38" fill="#ffd54a" stroke="#f6a52c" stroke-width="4"/></g>
  ${cloud(80, 0.9, 110, 40)}${cloud(170, 0.6, 150, 120)}
  <path d="M0 440q180-150 420-60q200-120 604 20v200H0z" fill="#b5e09a"/>
  ${maple(110, 470, 0.9, 1)}${maple(980, 450, 1, 2.4)}
  <path d="M0 500q260-90 560-40t464-30v338H0z" fill="#a6d98a"/>
  <path d="M0 580q300-50 560-20t464-20v228H0z" fill="#8fd16f"/>
  <path d="M0 668q300-30 520-10t504-30v140H0z" fill="#e8d2a2" opacity=".9"/>
  ${flower(60, 600, '#ff7a9a')}${flower(200, 640, '#ffd54a')}${flower(960, 640, '#c58af0')}${flower(420, 612, '#ff7a9a')}

  <!-- cooking pot on a camp stove -->
  <g id="steam">${[0, 1, 2].map((i) => `<g class="puff" style="transform-origin:${286 + i * 16}px 470px;animation-delay:-${i * 1.6}s"><circle cx="${286 + i * 16}" cy="466" r="12" fill="#fff" opacity=".85"/></g>`).join('')}</g>
  <path d="M252 600l-14 40M352 600l14 40" stroke="${O}" stroke-width="7" stroke-linecap="round"/><rect x="236" y="586" width="132" height="16" rx="6" fill="#5b6b7a" ${st}/>
  <path d="M250 500h-18M354 500h18" stroke="${O}" stroke-width="10" stroke-linecap="round"/>
  <path d="M250 488h104v60q0 38-38 38h-28q-38 0-38-38z" fill="#8a8f9c" ${st} stroke-width="5"/><ellipse cx="302" cy="488" rx="52" ry="12" fill="#5b6b7a" ${st}/><ellipse cx="302" cy="489" rx="42" ry="7" fill="#f6c94a"/>

  <!-- Rosie's food truck -->
  <g id="truck">
    <rect x="470" y="330" width="240" height="130" fill="#2a6f6c"/>
    <g id="slot-rosie"></g>
    <path fill-rule="evenodd" d="M420 300q0-12 12-12h406q12 0 12 12v252H420zM476 336h228v118H476z" fill="#3fb5b0" ${st} stroke-width="5"/>
    <rect x="420" y="476" width="430" height="26" fill="#fffaf0" ${st} stroke-width="3"/>
    <path d="M850 384h44q26 0 36 30l12 38v100h-92z" fill="#3fb5b0" ${st} stroke-width="5"/><path d="M862 400h30q12 0 16 14l7 24h-53z" fill="#bfe6ff" ${st}/>
    <rect x="464" y="452" width="252" height="15" rx="6" fill="#c98f5a" ${st}/>
    <g id="awning-closed"><rect x="462" y="314" width="256" height="20" rx="8" fill="#e2473b" ${st}/><path d="M500 314v20M560 314v20M620 314v20M680 314v20" stroke="#fffaf0" stroke-width="12"/></g>
    <g id="awning-open"><path d="M462 300h256l34 46H428z" fill="#e2473b" ${st}/><path d="M512 300l-12 46h36l4-46zM592 300v46h36l-4-46zM668 300l12 46h36l-22-46z" fill="#fffaf0"/>
      <path d="M428 346q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0" fill="none" ${st}/></g>
    <g id="cashbox"><rect x="664" y="426" width="46" height="28" rx="5" fill="#f6c94a" ${st}/><rect x="672" y="414" width="30" height="14" rx="3" fill="#fffaf0" ${st} stroke-width="3"/><circle cx="687" cy="440" r="4" fill="${O}"/></g>
    <path d="M780 330v28" stroke="${O}" stroke-width="4"/>
    <g id="open-sign"><circle id="sign-ring" cx="780" cy="398" r="38" fill="#e2473b" ${st}/><circle cx="780" cy="398" r="28" fill="#fffaf0" ${st} stroke-width="3"/>
      <path d="M780 398v-18M780 398l12 8" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/><circle cx="780" cy="398" r="3.500" fill="${O}"/></g>
    <g id="spatula"><path d="M442 336v18" stroke="${O}" stroke-width="4"/><rect x="437" y="352" width="10" height="46" rx="4" fill="#8a5a34" ${st} stroke-width="3"/><rect x="428" y="396" width="28" height="38" rx="6" fill="#b9c2cc" ${st} stroke-width="3"/><path d="M436 404v22M442 404v22M448 404v22" stroke="${O}" stroke-width="2"/></g>
    <circle cx="520" cy="560" r="34" fill="#3a3340" ${st} stroke-width="5"/><circle cx="520" cy="560" r="13" fill="#b9c2cc" ${st} stroke-width="3"/>
    <circle cx="770" cy="560" r="34" fill="#3a3340" ${st} stroke-width="5"/><circle cx="770" cy="560" r="13" fill="#b9c2cc" ${st} stroke-width="3"/>
    <circle cx="938" cy="500" r="9" fill="#ffe9a0" ${st} stroke-width="3"/>
  </g>
  <g id="slot-biscuit"></g>
  ${tuft(40, 720, 0.4)}${tuft(900, 716, 1.3)}`;

async function steamSurprise(game, root) {
  const shapes = ['M0-18q-22-22-22 0q0 18 22 32q22-14 22-32q0-22-22 0z', 'M0-26L7-9 26-8 11 4 16 22 0 12-16 22-11 4-26-8-7-9Z', 'M-26 0q14-18 34 0q-20 18-34 0zM8 0l18-12v24z'];
  sfx('whoosh');
  const s = S(`<path d="${pick(shapes)}" fill="#fff" stroke="#dfe7ea" stroke-width="2"/>`, { 'pointer-events': 'none' }, root);
  await tween(1600, (t) => { s.setAttribute('transform', `translate(${302 + Math.sin(t * 5) * 14},${460 - t * 190}) scale(${0.6 + t * 2.2})`); s.style.opacity = t < 0.7 ? 0.95 : (1 - t) * 3; }, (t) => t);
  sfx('chime');
  s.remove();
}
async function spatulaSurprise(game, root) {
  const sp = root.querySelector('#spatula');
  [0, 2, 4, 2, 5].forEach((n, i) => setTimeout(() => sfx('note', n), i * 220));
  await anim(sp, [0, 24, -24, 18, -18, 30, -30, 0].map((a, i) => ({ transform: `rotate(${a}deg) translateY(${i % 2 ? -8 : 0}px)` })), { duration: 1300, origin: '50% 0%' });
}
async function hornSurprise(game, root) {
  sfx('honk');
  await anim(root.querySelector('#truck'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], { duration: 600, origin: '50% 100%' });
}

const meadow = {
  area: 'meadow', outdoor: true,
  ground: 652, scale: 0.78,
  entries: { default: [140, 1], hillside: [900, -1] },
  actors: [{ def: ROSIE, x: 590, y: 536, scale: 0.84, slot: '#slot-rosie' }],
  art: meadowArt,
  update(root) {
    const open = flag('openSignDone');
    root.querySelector('#awning-open').style.display = open ? '' : 'none';
    root.querySelector('#awning-closed').style.display = open ? 'none' : '';
    root.querySelector('#sign-ring').setAttribute('fill', open ? '#62b865' : '#e2473b');
  },
  hotspots: [
    { id: 'steam', rect: [240, 376, 124, 106], surprise: steamSurprise },
    { id: 'spatula', rect: [410, 336, 64, 106], surprise: spatulaSurprise },
    { id: 'horn', rect: [856, 390, 84, 70], surprise: hornSurprise },
    { id: 'rosie', rect: [500, 336, 150, 118], walkX: 590, do: talkToRosie, accepts: { honey: (game) => (flag('honeyRequested') && !flag('honeyGiven') ? giveHoney(game) : game.say('biscuit_nothere_01')) } },
    { id: 'clock', rect: [740, 358, 80, 80], walkX: 760, do: playOpenSign },
    { id: 'pot', rect: [232, 482, 140, 124], walkX: 410, do: playRecipe },
    { id: 'cashbox', rect: [652, 404, 70, 64], walkX: 690, do: playChange },
    { id: 'toHillside', rect: [918, 566, 100, 84], arrow: 'right', walkX: 978, goto: 'hillside' },
  ],
  next() {
    if (!flag('talkedRosie')) return 'rosie';
    if (!flag('openSignDone')) return 'clock';
    if (!flag('recipeDone')) return 'pot';
    if (!flag('changeDone')) return 'cashbox';
    if (!flag('honeyGiven')) return hasItem('honey') ? 'rosie' : null;
    return flag('muffinGiven') ? null : 'toHillside';
  },
  async onEnter(game) {
    if (flag('talkedRosie')) return;
    await game.say('biscuit_meadow_arrive');
    await game.biscuit.walkTo(590);
    await talkToRosie(game);
  },
};

// =====================================================================
//  Hillside
// =====================================================================
const cow = (x, y, i, flip) => `<g transform="translate(${x},${y}) scale(${flip ? -1 : 1},1)"><g class="cow">
  <path d="M-34 14v26M-18 16v24M16 16v24M32 14v26" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="0" cy="0" rx="46" ry="26" fill="#fffaf0" ${st}/><path d="M-20-20q14 6 8 22q-16 4-22-10zM14-4q16-4 22 10q-10 12-24 4z" fill="#3a3340"/>
  <path d="M44-6q10-6 14 2" fill="none" ${st}/>
  <ellipse cx="-50" cy="-18" rx="20" ry="18" fill="#fffaf0" ${st}/><ellipse cx="-56" cy="-10" rx="12" ry="9" fill="#f8b3c5" ${st} stroke-width="3"/>
  <path d="M-64-34l-8-10M-38-34l8-10" stroke="${O}" stroke-width="5" stroke-linecap="round"/><circle cx="-56" cy="-24" r="2.500" fill="${O}"/><circle cx="-44" cy="-24" r="2.500" fill="${O}"/>
  <circle cx="-50" cy="6" r="6" fill="#f6c94a" ${st} stroke-width="2.500"/></g></g>`;

const hillsideArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${cloud(70, 0.8, 120, 30)}${cloud(150, 0.6, 160, 100)}
  <path d="M-10 360q170-110 390-70q120 20 200 90V640H-10z" fill="#b5e09a" ${st} stroke-width="5"/>
  ${cow(180, 318, 0)}${cow(310, 286, 1, true)}${cow(430, 340, 2)}
  <path d="M0 470q160-60 360-50q140-150 340-150q210 0 324 170v328H0z" fill="#8fd16f" ${st} stroke-width="5"/>
  ${maple(930, 430, 0.9, 1.2)}
  <!-- Moe's tunnel -->
  <path d="M604 632V490q0-96 96-96t96 96v142z" fill="#2a2030" ${st} stroke-width="5"/>
  <path d="M604 632V480M796 632V480" stroke="#8a5a34" stroke-width="20" stroke-linecap="round"/><path d="M604 632V480M796 632V480" stroke="${O}" stroke-width="3" fill="none"/>
  <path d="M586 470q114-110 228 0" fill="none" stroke="#8a5a34" stroke-width="22" stroke-linecap="round"/>
  <path d="M664 632l16-60M736 632l-16-60M666 610h68M674 584h52" fill="none" stroke="#b9c2cc" stroke-width="5" stroke-linecap="round"/>
  <path d="M0 640q300-36 560-16t464-24v168H0z" fill="#e8d2a2" opacity=".9"/>
  <g id="moe-zzz">${[0, 1, 2].map((i) => `<text class="zzz" x="${756 + i * 10}" y="${520 - i * 8}" font-size="${28 + i * 6}" fill="#fffaf0" stroke="${O}" stroke-width="4" paint-order="stroke" style="animation-delay:-${i * 0.85}s;transform-box:fill-box;transform-origin:50% 50%">z</text>`).join('')}</g>
  <!-- dandelion -->
  <path d="M130 640q-4-40 0-70" fill="none" stroke="#4f9d52" stroke-width="6" stroke-linecap="round"/><path d="M130 620q-22-4-26-20q18 0 26 14z" fill="#62b865" ${st} stroke-width="3"/>
  <g id="dandelion"><circle cx="130" cy="552" r="26" fill="#fffaf0" ${st} stroke-width="3" stroke-dasharray="3 5"/><circle cx="130" cy="552" r="14" fill="#fff" opacity=".9"/>
    <circle cx="122" cy="548" r="2.200" fill="${O}"/><circle cx="138" cy="548" r="2.200" fill="${O}"/><path d="M125 558q5 4 10 0" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/></g>
  <g id="slot-moe"></g>
  <g id="slot-biscuit"></g>
  ${tuft(260, 700, 0.5)}${tuft(980, 640, 1.5)}`;

async function cowSurprise(game, root) {
  const cows = [...root.querySelectorAll('.cow')];
  await Promise.all(cows.map(async (c, i) => {
    await wait(i * 420);
    sfx('moo', i);
    await anim(c, [{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-10px) rotate(-6deg)' }, { transform: 'translateY(0) rotate(0deg)' }], { duration: 900, origin: '50% 100%' });
  }));
  cows.forEach((c, i) => { sfx('moo', i); anim(c, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 1000, origin: '50% 100%' }); });
  await wait(1000);
}
async function dandelionSurprise(game, root) {
  const d = root.querySelector('#dandelion');
  await anim(d, [{ transform: 'scale(1)' }, { transform: 'scale(1.1,.9)' }, { transform: 'scale(.9,1.2)' }], { duration: 600, origin: '50% 100%' });
  sfx('sneeze');
  d.style.opacity = 0.25;
  const seeds = Array.from({ length: 10 }, () => ({ a: rand(-0.9, 0.5), v: rand(160, 420), n: S(`<path d="M0 0v10M-5-2l5 2 5-2M-3-5l3 5 3-5" fill="none" stroke="#fffaf0" stroke-width="2.500" stroke-linecap="round"/>`, { 'pointer-events': 'none' }, root) }));
  await tween(1600, (t) => seeds.forEach((s) => { s.n.setAttribute('transform', `translate(${130 + Math.cos(s.a) * s.v * t},${552 + Math.sin(s.a) * s.v * t + 60 * t * t}) rotate(${t * 200})`); s.n.style.opacity = 1 - t; }), (t) => 1 - (1 - t) * (1 - t));
  seeds.forEach((s) => s.n.remove());
  quip(game, 'biscuit_dandelion', 0.5);
  await tween(900, (t) => { d.style.opacity = 0.25 + 0.75 * t; });
}

async function giveMuffin(game) {
  const moe = game.actors.moe;
  await game.biscuit.walkTo(560);
  removeItem('muffin');
  moe.sleep(false);
  game.root.querySelector('#moe-zzz').style.display = 'none';
  moe.react('bounce');
  await game.say('moe_wake_01');
  sfx('munch'); moe.talk(true); await wait(800); moe.talk(false);
  sparkles(stage.fx, 700, 520, 10, 80);
  await game.say(['moe_wake_02', 'moe_wake_03']);
  await moe.walkTo(866, 260);
  moe.face(-1);
  setFlag('muffinGiven');
}

const hillside = {
  area: 'meadow', outdoor: true,
  ground: 656, scale: 0.78,
  entries: { default: [110, 1] },
  actors: [{ def: MOE, x: 700, y: 654, scale: 0.9, slot: '#slot-moe' }],
  art: hillsideArt,
  update(root, game) {
    const awake = flag('muffinGiven'), moe = game.actors.moe;
    root.querySelector('#moe-zzz').style.display = awake ? 'none' : '';
    if (moe) { moe.sleep(!awake); if (awake && moe.x < 800) moe.setPos(866, 654).face(-1); }
  },
  hotspots: [
    { id: 'cows', rect: [110, 236, 380, 130], surprise: cowSurprise },
    { id: 'dandelion', rect: [88, 516, 84, 130], surprise: dandelionSurprise },
    { id: 'moe', rect: [624, 464, 152, 196], walkX: 540, when: () => !flag('muffinGiven'), do: (game) => game.say(['moe_sleep', 'biscuit_moe_hungry']), accepts: { muffin: giveMuffin } },
    { id: 'moeAwake', rect: [792, 464, 150, 196], walkX: 720, when: () => flag('muffinGiven'), say: 'moe_after' },
    { id: 'tunnel', rect: [650, 470, 100, 100], arrow: 'up', walkX: 700, when: () => flag('muffinGiven'), do: () => showCard(UNDER_CARD, 'biscuit_under_soon') },
    { id: 'toMeadow', rect: [8, 572, 100, 90], arrow: 'left', walkX: 46, goto: 'meadow' },
  ],
  next() {
    if (flag('muffinGiven')) return 'tunnel';
    return hasItem('muffin') ? 'moe' : null;
  },
};

export default { meadow, hillside };
