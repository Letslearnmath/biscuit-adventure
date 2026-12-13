// Seaside Cliffs: Cliff Path and Harbor, Lighthouse Stairs, Lamp Room.
import { S, el, anim, tween, wait, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, hasItem } from '../engine/inventory.js';
import { iris } from '../engine/transitions.js';
import { setVoice } from '../engine/speech.js';
import { showCard } from '../engine/ui.js';
import { CLEMENTINE } from '../characters/clementine.js';
import { ITEMS } from '../data/items.js';
import { O, st, cloud, tuft } from './parts.js';

setVoice('ollie', { pitch: 1.25, rate: 1.0 });   // heard here, met in the Sky Islands

const hop = [{ transform: 'translateY(0)' }, { transform: 'translateY(-18px)' }, { transform: 'translateY(0)' }];
const quip = (game, id, chance = 0.34) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const DEFS = `<defs>
  <linearGradient id="skyCoast" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4ee"/><stop offset="1" stop-color="#ffe6c0"/></linearGradient>
  <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#56bdec"/><stop offset="1" stop-color="#2a7fb8"/></linearGradient>
  <pattern id="stone" width="96" height="48" patternUnits="userSpaceOnUse"><rect width="96" height="48" fill="#9db0c4"/><path d="M0 0h96M0 24h96M0 48h96M24 0v24M72 24v24" stroke="#8497ab" stroke-width="3"/></pattern>
</defs>`;

// =====================================================================
//  Quest logic
// =====================================================================
async function talkToClementine(game) {
  const clem = game.actors.clementine;
  if (!flag('talkedClem')) {
    await game.say(['clem_intro_01', 'clem_intro_02', 'clem_intro_03', 'biscuit_clem_yes']);
    setFlag('talkedClem');
  } else if (!flag('stairStepsDone')) await game.say('clem_remind_stairs');
  else if (!flag('signalLightDone')) await game.say('clem_remind_lamp');
  else if (!flag('hasLantern')) {
    if (clem) clem.react('wave');
    if (!flag('hasSpyglass')) {
      await game.say('clem_gift_01');
      await addItem('spyglass', { x: 812, y: 412 });
      setFlag('hasSpyglass');
    }
    await game.say('clem_gift_02');
    await addItem('lantern', { x: 906, y: 412 });
    setFlag('hasLantern');
    game.biscuit.react('dance');
    await game.say('biscuit_gift_got');
  } else await game.say('clem_after');
}

async function playStairSteps(game) {
  if (!flag('talkedClem')) await talkToClementine(game);
  if (flag('stairStepsDone')) await game.say('biscuit_more_stairs');
  const done = await game.puzzle('stairSteps');
  if (done && !flag('stairStepsDone')) {
    setFlag('stairStepsDone');
    if (game.actors.clementine) game.actors.clementine.react('bounce');
    await game.say('clem_stairs_done');
    await game.biscuit.walkTo(760);
    await game.goto('lamproom');
  }
}

async function playSignalLight(game) {
  if (flag('signalLightDone')) await game.say('biscuit_more_signals');
  const done = await game.puzzle('signalLight');
  if (done && !flag('signalLightDone')) {
    setFlag('signalLightDone');
    sfx('tada');
    sparkles(stage.fx, 512, 300, 14, 160);
    await game.say('clem_lamp_done');
    await talkToClementine(game);
  }
}

// =====================================================================
//  Cliff Path and Harbor
// =====================================================================
const boat = (x, y, c, delay) => `<g class="bob" style="animation-delay:-${delay}s">
  <circle class="boat-glow" cx="${x}" cy="${y - 44}" r="30" fill="url(#glowGold)"/>
  <path d="M${x} ${y}v-58" stroke="${O}" stroke-width="4"/>
  <rect class="boat-lamp" x="${x - 9}" y="${y - 56}" width="18" height="24" rx="6" fill="#b9c2cc" ${st} stroke-width="3"/>
  <path d="M${x - 44} ${y - 6}h88l-14 24h-60z" fill="${c}" ${st}/></g>`;
const wave = (x, y, n, delay) => `<path class="bob" style="animation-delay:-${delay}s;animation-duration:2.4s" d="M${x} ${y}${'q12-10 24 0t24 0'.repeat(n)}" fill="none" stroke="#d6f1ff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;

const cliffsArt = () => `${DEFS}
  <rect width="1024" height="768" fill="url(#skyCoast)"/>
  <circle cx="900" cy="250" r="60" fill="url(#glowGold)"/><circle cx="900" cy="250" r="34" fill="#ffd98a"/>
  ${cloud(60, 0.9, 110, 30)}${cloud(150, 0.6, 140, 100)}
  <rect y="384" width="1024" height="384" fill="url(#seaGrad)"/><path d="M0 384h1024" stroke="#bfe9ff" stroke-width="3"/>
  <path d="M930 384q30-22 70-14l24 14z" fill="#7fb7a0"/>
  ${wave(560, 420, 5, 0)}${wave(760, 450, 5, 1)}${wave(600, 490, 4, 0.5)}${wave(840, 500, 4, 1.6)}${wave(680, 535, 4, 2)}
  <g id="boats">${boat(930, 470, '#e2473b', 0.4)}${boat(700, 505, '#62b865', 1.5)}</g>

  <!-- Ollie's balloon and rope ladder (appear after the spyglass) -->
  <g id="balloon"><g class="bob" style="animation-duration:3.6s">
    <path d="M764 196l14 28M836 196l-14 28" stroke="${O}" stroke-width="3"/>
    <circle cx="800" cy="130" r="74" fill="#ff9d4a" ${st} stroke-width="5"/>
    <path d="M800 56q-44 74 0 148q44-74 0-148z" fill="#ffd54a" ${st} stroke-width="3"/><path d="M730 108q70 22 140 0M730 152q70 22 140 0" fill="none" stroke="${O}" stroke-width="3"/>
    <path d="M748 82l22 16-10 24-26-8z" fill="#7cc8f2" ${st} stroke-width="3"/><path d="M846 150l18-8 4 26-22 6z" fill="#62b865" ${st} stroke-width="3"/>
    <rect x="776" y="222" width="48" height="34" rx="6" fill="#a8713f" ${st}/><path d="M776 234h48M792 222v34M808 222v34" stroke="${O}" stroke-width="2"/>
  </g></g>
  <g id="ladder" transform="translate(800,256)"><path d="M-14 0v372M14 0v372" stroke="#c9a15a" stroke-width="6" stroke-linecap="round"/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M-14 ${20 + i * 33}h28" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/>`).join('')}</g>

  <!-- headland and lighthouse -->
  <path d="M0 336q170-52 340-30q120 16 196 76q50 46 54 124q0 60-30 104H0z" fill="#8fd16f" ${st} stroke-width="5"/>
  <path d="M536 382q50 46 54 124q0 60-30 104h-64q36-58 30-116q-6-64-44-104z" fill="#d9b98a" ${st}/>
  <g id="lh-beam"><g class="sway" style="transform-origin:250px 150px;animation-duration:3.500s"><path d="M250 150L760 40V250Z" fill="#fff3b0" opacity=".4"/></g><circle cx="250" cy="150" r="60" fill="url(#glowGold)"/></g>
  <path d="M196 524L216 190h68l20 334z" fill="#fffaf0" ${st} stroke-width="5"/>
  <path d="M212 262h76l3 52h-82zM206 384h88l4 60H202z" fill="#e2473b" ${st} stroke-width="3"/>
  <circle cx="250" cy="346" r="14" fill="#bfe6ff" ${st}/>
  <path d="M226 524v-52q0-24 24-24q24 0 24 24v52z" fill="#4a7fc4" ${st}/><circle cx="264" cy="492" r="4" fill="#f6c94a"/>
  <rect x="192" y="176" width="116" height="18" rx="5" fill="#5b6b7a" ${st}/>
  <rect x="220" y="118" width="60" height="60" rx="6" fill="#bfe6ff" ${st}/><circle id="lh-light" cx="250" cy="150" r="17" fill="#8a8f9c" ${st} stroke-width="3"/>
  <path d="M208 122L250 82L292 122Z" fill="#e2473b" ${st}/><circle cx="250" cy="80" r="6" fill="#f6c94a" ${st} stroke-width="3"/>
  <g id="foghorn"><path d="M288 224h16l36-20v56l-36-20h-16z" fill="#f6c94a" ${st}/></g>

  <!-- lookout -->
  <path d="M424 392h112M436 392v-36M484 392v-36M530 392v-36M424 356h112" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/>
  <path d="M484 356v-20" stroke="${O}" stroke-width="5"/><circle cx="484" cy="332" r="7" fill="#c98f2c" ${st} stroke-width="3"/>
  ${tuft(90, 430, 0.2)}${tuft(380, 450, 1.2)}${tuft(140, 540, 2)}

  <!-- beach, dock -->
  <path d="M0 592q300-34 560-12q220 18 464 46v142H0z" fill="#f3dfae" stroke="#d9c08a" stroke-width="4"/>
  <path d="M664 548v56M764 548v62M864 548v70" stroke="#8a5a34" stroke-width="10" stroke-linecap="round"/>
  <rect x="640" y="538" width="250" height="16" rx="4" fill="#b9793f" ${st}/>
  <g id="bottle"><g class="bob" style="animation-duration:2.200s"><rect id="cork" x="594" y="538" width="12" height="10" rx="2" fill="#c98f2c" ${st} stroke-width="2"/>
    <path d="M592 548h16v8q8 6 8 16v22h-32v-22q0-10 8-16z" fill="#9be7d0" opacity=".85" ${st} stroke-width="3"/><rect x="592" y="568" width="16" height="18" rx="2" fill="#fffaf0" stroke="${O}" stroke-width="2"/></g></g>
  <g id="gull"><ellipse cx="764" cy="518" rx="18" ry="12" fill="#fff" ${st} stroke-width="3"/><circle cx="778" cy="508" r="9" fill="#fff" ${st} stroke-width="3"/>
    <path d="M786 507l11 3-11 4z" fill="#f6b23c" ${st} stroke-width="2"/><circle cx="780" cy="506" r="1.800" fill="${O}"/>
    <g id="gull-wing"><path d="M752 516q10-14 24-2q-12 8-24 2z" fill="#b9c2cc" ${st} stroke-width="3"/></g>
    <path d="M760 530v8M768 530v8" stroke="#f6b23c" stroke-width="3" stroke-linecap="round"/>
    <g id="gull-hat" style="display:none"><ellipse cx="764" cy="548" rx="26" ry="6" fill="#4f9d52" ${st} stroke-width="3"/><path d="M748 548q0-18 16-18q16 0 16 18z" fill="#62b865" ${st} stroke-width="3"/></g></g>
  <g id="crab"><path d="M840 640l-12 8M842 646l-10 12M880 640l12 8M878 646l10 12" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <path d="M838 630q-12-6-8-18q8 0 8 8q4-6 8-2q0 8-4 12zM882 630q12-6 8-18q-8 0-8 8q-4-6-8-2q0 8 4 12z" fill="#e2473b" ${st} stroke-width="3"/>
    <ellipse cx="860" cy="638" rx="24" ry="16" fill="#e2473b" ${st} stroke-width="3"/>
    <path d="M852 624v-8M868 624v-8" stroke="${O}" stroke-width="3"/><circle cx="852" cy="614" r="4" fill="#fff" ${st} stroke-width="2"/><circle cx="868" cy="614" r="4" fill="#fff" ${st} stroke-width="2"/>
    <path d="M854 642q6 4 12 0" fill="none" stroke="${O}" stroke-width="2.500" stroke-linecap="round"/></g>
  <g id="slot-biscuit"></g>`;

async function foghornSurprise(game, root) {
  sfx('toot');
  anim(root.querySelector('#foghorn'), [{ transform: 'scale(1)' }, { transform: 'scale(1.25,1.1)' }, { transform: 'scale(.95)' }, { transform: 'scale(1.2,1.05)' }, { transform: 'scale(1)' }], { duration: 900, origin: '0% 50%' });
  await Promise.all([0, 1, 2].map(async (i) => {
    await wait(i * 180);
    const ring = el('path', { d: 'M0-26q22 26 0 52', fill: 'none', stroke: '#fffaf0', 'stroke-width': 6, 'stroke-linecap': 'round', 'pointer-events': 'none' }, root);
    await tween(700, (t) => { ring.setAttribute('transform', `translate(${350 + t * 110},232) scale(${1 + t * 1.6})`); ring.style.opacity = 1 - t; });
    ring.remove();
  }));
}

async function gullSurprise(game, root) {
  const g = root.querySelector('#gull'), wing = root.querySelector('#gull-wing'), hat = root.querySelector('#gull-hat');
  const b = game.biscuit, bHat = b.node.querySelector('.p-hat');
  const home = { x: 764, y: 518 }, head = { x: b.x, y: b.y - 196 * b.scale };
  const fly = (from, to, ms, arc = 60) => tween(ms, (t) => {
    const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t - Math.sin(Math.PI * t) * arc;
    g.setAttribute('transform', `translate(${x - home.x},${y - home.y})`);
  });
  sfx('tweet');
  const flap = wing.animate ? wing.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(-1.2)' }], { duration: 180, iterations: Infinity, direction: 'alternate' }) : null;
  wing.style.transformBox = 'fill-box'; wing.style.transformOrigin = '50% 100%';
  await fly(home, head, 800);
  bHat.style.display = 'none'; hat.style.display = '';
  sfx('pop');
  if (!game.busy) game.say('biscuit_myhat');
  b.react('tilt');
  const up = { x: head.x + (head.x > 500 ? -220 : 220), y: 200 };
  await fly(head, up, 800);
  sfx('tweet');
  await fly(up, head, 900, -40);
  bHat.style.display = ''; hat.style.display = 'none';
  sfx('boing'); b.react('bounce');
  await fly(head, home, 800);
  if (flap) flap.cancel();
  g.removeAttribute('transform');
}

async function crabSurprise(game, root) {
  const c = root.querySelector('#crab');
  for (let i = 0; i < 4; i++) setTimeout(() => sfx('click'), i * 380);
  await tween(1600, (t) => c.setAttribute('transform', `translate(${Math.sin(t * Math.PI * 4) * 46},${-Math.abs(Math.sin(t * Math.PI * 8)) * 8})`), (t) => t);
  c.removeAttribute('transform');
}

async function splashSurprise(game) {
  sfx('splash');
  const crest = 'q64-56 128 0t128 0 128 0 128 0 128 0 128 0 128 0 128 0';
  const g = S(`<path d="M0 900V40${crest}V900z" fill="#bfe9ff" opacity=".7"/><path d="M-64 900V90${crest}h64V900z" fill="#3fa0d8" opacity=".85"/>`, { 'pointer-events': 'none' }, stage.fx);
  await tween(450, (t) => g.setAttribute('transform', `translate(0,${768 - 640 * t})`));
  sfx('splash');
  const drops = Array.from({ length: 9 }, () => ({ x: rand(60, 960), y: rand(120, 520), r: rand(10, 24), n: el('ellipse', { fill: '#bfe9ff', stroke: '#fff', 'stroke-width': 3, opacity: 0.8, 'pointer-events': 'none' }, stage.fx) }));
  const place = (t) => drops.forEach((d) => { d.n.setAttribute('cx', d.x); d.n.setAttribute('cy', d.y + t * 160); d.n.setAttribute('rx', d.r); d.n.setAttribute('ry', d.r * (1.2 + t)); d.n.style.opacity = 0.8 * (1 - t); });
  place(0);
  await tween(650, (t) => g.setAttribute('transform', `translate(0,${128 + 700 * t})`), (t) => t * t);
  g.remove();
  await tween(1300, place, (t) => t * t);
  drops.forEach((d) => d.n.remove());
  quip(game, 'biscuit_splash');
}

async function bottleSurprise(game, root) {
  const cork = root.querySelector('#cork'), bottle = root.querySelector('#bottle');
  sfx('pop');
  anim(bottle, hop, { duration: 300, origin: '50% 100%' });
  anim(cork, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(30px,-90px) rotate(200deg)', opacity: 0 }], { duration: 700, fill: 'forwards' });
  const note = S(`<rect x="-46" y="-34" width="92" height="68" rx="8" fill="#fffaf0" stroke="${O}" stroke-width="4"/>
    <circle cx="0" cy="-2" r="22" fill="url(#glowGold)"/><rect x="-9" y="-16" width="18" height="26" rx="6" fill="#ff9d4a" stroke="${O}" stroke-width="3"/>
    <path d="M-30 24h60" stroke="#d9c7a8" stroke-width="4" stroke-linecap="round"/>`, { 'pointer-events': 'none' }, root);
  await tween(400, (t) => note.setAttribute('transform', `translate(600,${540 - 80 * t}) scale(${0.2 + 0.9 * t})`));
  if (!game.busy) await game.run(() => game.say('biscuit_bottle')); else await wait(1500);
  await tween(300, (t) => { note.style.opacity = 1 - t; });
  note.remove();
  if (cork.getAnimations) cork.getAnimations().forEach((a) => a.cancel());
}

const BALLOON_CARD = `<circle cx="100" cy="70" r="62" fill="#ff9d4a" stroke="${O}" stroke-width="5"/><path d="M100 8q-36 62 0 124q36-62 0-124z" fill="#ffd54a" stroke="${O}" stroke-width="3"/>
  <path d="M70 126l12 26M130 126l-12 26" stroke="${O}" stroke-width="3"/><rect x="80" y="150" width="40" height="28" rx="5" fill="#a8713f" stroke="${O}" stroke-width="4"/>
  <g fill="#fff"><ellipse cx="14" cy="150" rx="34" ry="14"/><ellipse cx="188" cy="110" rx="30" ry="12"/></g>
  <text x="100" y="222" text-anchor="middle" font-size="30" fill="${O}">More coming soon!</text>`;

async function useSpyglass(game) {
  const root = game.root, balloon = root.querySelector('#balloon'), ladder = root.querySelector('#ladder');
  await game.biscuit.walkTo(470);
  sfx('whoosh');
  balloon.style.display = '';
  await iris(160, 800, 150, 600);                 // look through the spyglass
  await game.say('biscuit_spy_01');
  await game.say('ollie_ahoy');
  await iris(1400, 800, 150, 600);
  ladder.style.display = '';
  sfx('whoosh');
  await tween(700, (t) => ladder.setAttribute('transform', `translate(800,256) scale(1,${t})`));
  sfx('thud');
  setFlag('skyOpen');
  game.biscuit.react('dance');
  await game.say('biscuit_spy_02');
}

const cliffs = {
  ground: 656, scale: 0.78,
  entries: { default: [100, 1], stairs: [250, 1] },
  art: cliffsArt,
  update(root) {
    const lit = flag('signalLightDone'), sky = flag('skyOpen');
    root.querySelector('#lh-beam').style.display = lit ? '' : 'none';
    root.querySelector('#lh-light').setAttribute('fill', lit ? '#fff3b0' : '#8a8f9c');
    root.querySelectorAll('.boat-glow').forEach((e) => { e.style.display = lit ? '' : 'none'; });
    root.querySelectorAll('.boat-lamp').forEach((e) => e.setAttribute('fill', lit ? '#ffb347' : '#b9c2cc'));
    root.querySelector('#balloon').style.display = sky ? '' : 'none';
    root.querySelector('#ladder').style.display = sky ? '' : 'none';
  },
  hotspots: [
    { id: 'sea', rect: [600, 392, 424, 140], surprise: splashSurprise },
    { id: 'foghorn', rect: [284, 196, 66, 72], surprise: foghornSurprise },
    { id: 'bottle', rect: [564, 530, 72, 70], surprise: bottleSurprise },
    { id: 'gull', rect: [730, 484, 76, 62], surprise: gullSurprise },
    { id: 'crab', rect: [820, 600, 82, 66], surprise: crabSurprise },
    { id: 'door', rect: [208, 440, 84, 90], walkX: 250, goto: 'stairs' },
    {
      id: 'lookout', rect: [416, 316, 128, 84], walkX: 470,
      do: (game) => game.say(flag('skyOpen') ? 'biscuit_lookout_after' : 'biscuit_lookout_locked'),
      accepts: { spyglass: (game) => (flag('skyOpen') ? game.say('biscuit_lookout_after') : useSpyglass(game)) },
    },
    { id: 'ladder', rect: [764, 262, 72, 372], walkX: 740, when: () => flag('skyOpen'), do: () => showCard(BALLOON_CARD, 'biscuit_soon') },
    { id: 'toVillage', rect: [8, 572, 100, 90], arrow: 'left', walkX: 46, goto: 'square' },
  ],
  next() {
    if (!flag('hasLantern')) return 'door';
    return flag('skyOpen') ? 'ladder' : 'lookout';
  },
  async onEnter(game) {
    if (flag('seenCliffs')) return;
    await game.say('biscuit_cliffs_arrive');
    setFlag('seenCliffs');
  },
};

// =====================================================================
//  Lighthouse Stairs
// =====================================================================
const stairStep = (i) => { const x = 500 + i * 62, y = 560 - i * 74; return { x, y }; };
const stairsArt = () => `${DEFS}
  <rect width="1024" height="768" fill="url(#stone)"/>
  <path d="M70 300v-90q0-60 60-60q60 0 60 60v90z" fill="url(#skyCoast)" ${st} stroke-width="6"/><path d="M73 268h114v30H73z" fill="#3fa0d8"/><path d="M130 150v150" stroke="${O}" stroke-width="4"/>
  <rect x="860" y="0" width="80" height="600" fill="#8497ab" ${st}/>
  <rect y="600" width="1024" height="168" fill="#6f7f90"/><path d="M0 600h1024" stroke="${O}" stroke-width="4"/>
  <ellipse cx="420" cy="686" rx="240" ry="46" fill="#c8553d" stroke="${O}" stroke-width="4"/><ellipse cx="420" cy="686" rx="200" ry="34" fill="none" stroke="#f6c94a" stroke-width="4" stroke-dasharray="14 12"/>
  <!-- staircase -->
  ${[0, 1, 2, 3, 4, 5].map((i) => { const { x, y } = stairStep(i); const broken = [1, 3, 4].includes(i);
    return `<path d="M${x - 40} ${y + 12}h80l-40 34z" fill="#5b6b7a" ${st}/>
      <g class="${broken ? 'fixed' : ''}"><rect x="${x - 58}" y="${y - 12}" width="116" height="26" rx="6" fill="#b9793f" ${st}/></g>
      ${broken ? `<g class="broken"><path d="M${x - 58} ${y - 12}h44l-10 12 12 14h-46z" fill="#b9793f" ${st}/><path d="M${x + 16} ${y + 30}l40 16-6 20-40-14z" fill="#b9793f" ${st}/></g>` : ''}`; }).join('')}
  <path d="M446 496L866 44" stroke="#c9a15a" stroke-width="7" stroke-linecap="round"/>
  <!-- barrel with a mouse -->
  <g id="mouse" style="opacity:0"><ellipse cx="134" cy="506" rx="20" ry="18" fill="#b9c2cc" ${st} stroke-width="3"/><circle cx="118" cy="490" r="9" fill="#f8b3c5" ${st} stroke-width="3"/><circle cx="150" cy="490" r="9" fill="#f8b3c5" ${st} stroke-width="3"/>
    <circle cx="127" cy="504" r="2.500" fill="${O}"/><circle cx="141" cy="504" r="2.500" fill="${O}"/><circle cx="134" cy="512" r="3" fill="#f08aa6"/></g>
  <path d="M84 520q50-16 100 0l6 60q0 30-6 60q-50 14-100 0q-6-30-6-60z" fill="#a8713f" ${st} stroke-width="5"/>
  <path d="M80 556q54 12 108 0M80 604q54 12 108 0" fill="none" stroke="#5b6b7a" stroke-width="7"/>
  <ellipse cx="134" cy="520" rx="50" ry="10" fill="#6b4425" ${st}/>
  <!-- spider -->
  <g id="spider"><path d="M420 0v96" stroke="#fffaf0" stroke-width="2.500"/><circle cx="420" cy="108" r="13" fill="#3a2412"/>
    <path d="M408 102l-14-8M408 110l-16 2M432 102l14-8M432 110l16 2M410 116l-10 10M430 116l10 10" stroke="#3a2412" stroke-width="3" stroke-linecap="round"/>
    <circle cx="415" cy="106" r="3" fill="#fff"/><circle cx="425" cy="106" r="3" fill="#fff"/></g>
  <g id="slot-clem"></g>
  <g id="slot-biscuit"></g>`;

async function mouseSurprise(game, root) {
  const m = root.querySelector('#mouse');
  sfx('squeak');
  m.style.opacity = 1;
  await anim(m, [{ transform: 'translateY(30px)' }, { transform: 'translateY(-26px)' }, { transform: 'translateY(-26px)' }, { transform: 'translateY(-34px) rotate(8deg)' }, { transform: 'translateY(-26px)' }, { transform: 'translateY(30px)' }], { duration: 1500 });
  m.style.opacity = 0;
}
async function spiderSurprise(game, root) {
  sfx('boing');
  await anim(root.querySelector('#spider'), [0, 200, 60, 170, 90, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 1600, origin: '50% 0%' });
}

const stairs = {
  ground: 668, scale: 0.9,
  entries: { default: [130, 1], lamproom: [720, -1] },
  actors: [{ def: CLEMENTINE, x: 330, y: 662, scale: 1, slot: '#slot-clem', when: () => !flag('stairStepsDone') }],
  art: stairsArt,
  update(root) {
    const done = flag('stairStepsDone');
    root.querySelectorAll('.broken').forEach((g) => { g.style.display = done ? 'none' : ''; });
    root.querySelectorAll('.fixed').forEach((g) => { g.style.display = done ? '' : 'none'; });
  },
  hotspots: [
    { id: 'spider', rect: [380, 60, 80, 90], surprise: spiderSurprise },
    { id: 'barrel', rect: [76, 500, 116, 150], surprise: mouseSurprise },
    { id: 'clementine', rect: [252, 420, 156, 250], walkX: 180, when: () => !flag('stairStepsDone'), do: talkToClementine },
    { id: 'staircase', rect: [440, 170, 400, 420], walkX: 470, do: playStairSteps },
    { id: 'up', rect: [770, 60, 96, 96], arrow: 'up', walkX: 760, when: () => flag('stairStepsDone'), goto: 'lamproom' },
    { id: 'toCliffs', rect: [8, 584, 100, 90], arrow: 'left', walkX: 46, goto: 'cliffs' },
  ],
  next() {
    if (!flag('talkedClem')) return 'clementine';
    return flag('stairStepsDone') ? 'up' : 'staircase';
  },
  async onEnter(game) {
    if (flag('talkedClem')) return;
    await game.biscuit.walkTo(180);
    await talkToClementine(game);
  },
};

// =====================================================================
//  Lamp Room
// =====================================================================
const shelfItem = (id, x) => `<g id="shelf-${id}" transform="translate(${x},372) scale(0.8)">${ITEMS[id].art}</g>`;
const lamproomArt = () => `${DEFS}
  <rect width="1024" height="768" fill="url(#skyCoast)"/>
  ${cloud(90, 0.8, 120, 40)}${cloud(200, 0.6, 150, 110)}
  <rect y="410" width="1024" height="80" fill="url(#seaGrad)"/>
  <g id="lamp-beam"><g class="spin" style="transform-origin:512px 290px"><path d="M512 290L1500 150V430ZM512 290L-476 150V430Z" fill="#fff3b0" opacity=".38"/></g></g>
  ${[0, 248, 752, 1000].map((x) => `<rect x="${x}" y="0" width="24" height="480" fill="#5b6b7a" ${st}/>`).join('')}
  <rect y="0" width="1024" height="22" fill="#5b6b7a" ${st}/>
  <path d="M20 44q246 46 492 0t492 0" fill="none" stroke="${O}" stroke-width="3"/>
  ${[80, 190, 300, 410, 614, 724, 834, 944].map((x, i) => `<g class="pennant"><path d="M${x - 18} ${58 + (i % 2) * 6}h36l-18 34z" fill="${['#e2473b', '#ffd54a', '#4a8fd6', '#62b865'][i % 4]}" ${st} stroke-width="3"/></g>`).join('')}
  <rect y="462" width="1024" height="140" fill="url(#stone)" ${st}/>
  <rect y="596" width="1024" height="172" fill="url(#planks)"/><path d="M0 596h1024" stroke="${O}" stroke-width="4"/>
  <!-- the great lamp -->
  <path d="M452 600l14-150h92l14 150z" fill="#c98f2c" ${st} stroke-width="5"/><rect x="440" y="430" width="144" height="26" rx="8" fill="#f6c94a" ${st}/>
  <circle id="lamp-glow" cx="512" cy="290" r="190" fill="url(#glowGold)"/>
  <rect x="412" y="170" width="200" height="262" rx="40" fill="#d6f1ff" opacity=".9" ${st} stroke-width="6"/>
  <path d="M412 236h200M412 366h200M478 172v258M546 172v258" stroke="${O}" stroke-width="3" opacity=".6"/>
  <circle id="lamp-core" cx="512" cy="300" r="46" fill="#8a8f9c" ${st} stroke-width="5"/>
  <path d="M400 174q112-90 224 0z" fill="#e2473b" ${st} stroke-width="5"/>
  <!-- shelf with Clementine's gifts -->
  <rect x="760" y="452" width="200" height="14" rx="4" fill="#a8713f" ${st}/>
  ${shelfItem('spyglass', 772)}${shelfItem('lantern', 866)}
  <!-- ship's wheel -->
  <g id="wheel"><circle cx="150" cy="530" r="44" fill="none" stroke="#a8713f" stroke-width="12"/><circle cx="150" cy="530" r="44" fill="none" stroke="${O}" stroke-width="3"/>
    ${[0, 45, 90, 135].map((a) => `<path d="M150 470v120" stroke="#8a5a34" stroke-width="8" stroke-linecap="round" transform="rotate(${a} 150 530)"/>`).join('')}<circle cx="150" cy="530" r="11" fill="#f6c94a" ${st} stroke-width="3"/></g>
  <g id="slot-clem"></g>
  <g id="slot-biscuit"></g>`;

async function wheelSurprise(game, root) {
  sfx('creak');
  await anim(root.querySelector('#wheel'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(380deg)' }, { transform: 'rotate(350deg)' }, { transform: 'rotate(360deg)' }], { duration: 1500 });
  sfx('ding');
}
async function pennantSurprise(game, root) {
  const flags = [...root.querySelectorAll('.pennant')];
  await Promise.all(flags.map(async (f, i) => { await wait(i * 110); sfx('note', i); await anim(f, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(22deg)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(0deg)' }], { duration: 420, origin: '50% 0%' }); }));
}

const lamproom = {
  ground: 668, scale: 0.9,
  entries: { default: [130, 1] },
  actors: [{ def: CLEMENTINE, x: 320, y: 662, scale: 1, slot: '#slot-clem' }],
  art: lamproomArt,
  update(root) {
    const lit = flag('signalLightDone');
    root.querySelector('#lamp-beam').style.display = lit ? '' : 'none';
    root.querySelector('#lamp-glow').style.display = lit ? '' : 'none';
    root.querySelector('#lamp-core').setAttribute('fill', lit ? '#fff3b0' : '#8a8f9c');
    root.querySelector('#shelf-spyglass').style.display = hasItem('spyglass') || flag('hasSpyglass') ? 'none' : '';
    root.querySelector('#shelf-lantern').style.display = hasItem('lantern') || flag('hasLantern') ? 'none' : '';
  },
  hotspots: [
    { id: 'pennants', rect: [40, 40, 944, 64], surprise: pennantSurprise },
    { id: 'wheel', rect: [96, 476, 108, 108], surprise: wheelSurprise },
    { id: 'clementine', rect: [242, 420, 156, 250], walkX: 170, do: talkToClementine },
    { id: 'lamp', rect: [404, 130, 216, 470], walkX: 660, do: playSignalLight },
    { id: 'down', rect: [8, 584, 100, 90], arrow: 'down', walkX: 46, goto: 'stairs' },
  ],
  next() {
    if (!flag('signalLightDone')) return 'lamp';
    return flag('hasLantern') ? 'down' : 'clementine';
  },
  async onEnter(game) {
    if (flag('lampIntro')) return;
    await game.say('clem_lamp_intro');
    setFlag('lampIntro');
  },
};

export default { cliffs, stairs, lamproom };
