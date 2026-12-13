// Sky Islands: Balloon Dock (a floating island) and the Cloud Sea.
import { S, el, anim, tween, wait, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { flag, setFlag } from '../engine/quests.js';
import { showCard } from '../engine/ui.js';
import { OLLIE } from '../characters/ollie.js';
import { BISCUIT } from '../characters/biscuit.js';
import { O, st, cloud, tuft } from './parts.js';

const quip = (game, id, chance = 0.34) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const cat = (game) => game.biscuit || game.actors.biscuit;
const DEFS = `<defs><linearGradient id="skyHigh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fe0"/><stop offset="1" stop-color="#cfeeff"/></linearGradient></defs>`;
const puffs = (y, pts) => `<g fill="#fff">${pts.map(([x, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('')}</g>`;
const islet = (x, y, s, delay) => `<g transform="translate(${x},${y}) scale(${s})"><g class="bob" style="animation-delay:-${delay}s;animation-duration:4s">
  <path d="M-60 0q60 26 120 0q-14 40-60 56q-46-16-60-56z" fill="#b9793f" ${st}/><ellipse cx="0" cy="0" rx="62" ry="13" fill="#8fd16f" ${st}/>
  <rect x="-4" y="-30" width="8" height="30" fill="#8a5a34" ${st} stroke-width="3"/><circle cx="0" cy="-40" r="18" fill="#6dbb5a" ${st}/></g></g>`;
// Ollie's patchwork balloon envelope, centred on (0,0) with radius r
const envelope = (r) => `<circle r="${r}" fill="#ff9d4a" ${st} stroke-width="6"/>
  <path d="M0-${r}q-${r * 0.6} ${r} 0 ${r * 2}q${r * 0.6}-${r} 0-${r * 2}z" fill="#ffd54a" ${st}/>
  <path d="M-${r * 0.94}-${r * 0.3}q${r * 0.94} ${r * 0.3} ${r * 1.88} 0M-${r * 0.94} ${r * 0.3}q${r * 0.94} ${r * 0.3} ${r * 1.88} 0" fill="none" stroke="${O}" stroke-width="4"/>
  <path d="M-${r * 0.7}-${r * 0.62}l${r * 0.3} ${r * 0.2}-${r * 0.14} ${r * 0.32}-${r * 0.34}-${r * 0.1}z" fill="#7cc8f2" ${st}/>
  <path d="M${r * 0.42} ${r * 0.34}l${r * 0.26}-${r * 0.1} ${r * 0.04} ${r * 0.34}-${r * 0.3} ${r * 0.08}z" fill="#62b865" ${st}/>
  <path d="M-${r * 0.3} ${r * 0.52}l${r * 0.3} ${r * 0.08}-${r * 0.06} ${r * 0.28}-${r * 0.3}-${r * 0.06}z" fill="#ff7a9a" ${st}/>`;
const MEADOW_CARD = `<path d="M0 150q50-50 100-20t100-10v60H0z" fill="#8fd16f" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="150" cy="50" r="26" fill="#ffd54a" stroke="${O}" stroke-width="4"/><rect x="40" y="96" width="60" height="40" rx="6" fill="#e2473b" stroke="${O}" stroke-width="4"/>
  <circle cx="54" cy="140" r="9" fill="#333"/><circle cx="88" cy="140" r="9" fill="#333"/><rect x="52" y="84" width="36" height="14" rx="3" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
  <text x="100" y="222" text-anchor="middle" font-size="30" fill="${O}">More coming soon!</text>`;

// =====================================================================
//  Quest logic
// =====================================================================
async function talkToOllie(game) {
  if (!flag('talkedOllie')) {
    if (game.actors.ollie) game.actors.ollie.react('wave');
    await game.say(['ollie_intro_01', 'ollie_intro_02', 'ollie_intro_03', 'biscuit_ollie_yes']);
    setFlag('talkedOllie');
  } else if (!flag('sandbagDone')) await game.say('ollie_remind_bags');
  else if (!flag('cloudMapDone')) await game.say(game.biscuit ? 'ollie_hop_in' : 'ollie_remind_map');
  else await game.say('ollie_after');
}

async function playSandbags(game) {
  if (!flag('talkedOllie')) await talkToOllie(game);
  if (flag('sandbagDone')) await game.say('biscuit_more_bags');
  const done = await game.puzzle('sandbagBalance');
  if (done && !flag('sandbagDone')) {
    setFlag('sandbagDone');
    sfx('tada');
    if (game.actors.ollie) game.actors.ollie.react('dance');
    await game.say('ollie_bags_done');
    await game.goto('cloudsea');
  }
}

async function playCloudMap(game) {
  if (flag('cloudMapDone')) await game.say('biscuit_more_map');
  const done = await game.puzzle('cloudMap');
  if (done && !flag('cloudMapDone')) {
    setFlag('cloudMapDone');
    game.actors.ollie.react('dance'); cat(game).react('dance');
    await game.say('ollie_map_done');
    setFlag('balloonTravel');                 // the balloon button appears
    sfx('tada'); sparkles(stage.fx, 56, 56, 12, 70);
    await game.say('ollie_travel');
    await showCard(MEADOW_CARD, 'biscuit_meadow_soon');
  }
}

// =====================================================================
//  Balloon Dock
// =====================================================================
const dockArt = () => `${DEFS}
  <rect width="1024" height="768" fill="url(#skyHigh)"/>
  <circle cx="110" cy="90" r="70" fill="url(#glowGold)"/><circle cx="110" cy="90" r="36" fill="#ffe27a"/>
  ${cloud(330, 0.8, 130, 20)}${cloud(250, 0.55, 170, 110)}
  ${islet(330, 330, 0.8, 0.5)}${islet(930, 400, 1, 2)}
  ${puffs(600, [[80, 190, 70], [330, 220, 80], [640, 240, 70], [930, 220, 80]])}
  <!-- the rain cloud -->
  <g id="raincloud"><path d="M150 196q-30-2-26-28q4-22 30-20q6-30 40-30q28 0 36 22q30-8 42 18q26 0 24 22q-2 18-26 18z" fill="#fff" ${st}/>
    <circle cx="186" cy="160" r="3.500" fill="${O}"/><circle cx="214" cy="160" r="3.500" fill="${O}"/><path d="M190 172q10 8 20 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="174" cy="170" rx="8" ry="5" fill="#ffb3c1"/><ellipse cx="226" cy="170" rx="8" ry="5" fill="#ffb3c1"/></g>
  <!-- the bird -->
  <g id="skybird"><ellipse cx="930" cy="150" rx="18" ry="12" fill="#ffd54a" ${st} stroke-width="3"/><circle cx="944" cy="140" r="9" fill="#ffd54a" ${st} stroke-width="3"/>
    <path d="M952 139l10 3-10 4z" fill="#ff9d4a" ${st} stroke-width="2"/><circle cx="946" cy="138" r="1.800" fill="${O}"/><g id="skybird-wing"><path d="M918 148q10-16 26-2q-14 8-26 2z" fill="#f6b23c" ${st} stroke-width="3"/></g></g>
  <!-- island ground -->
  <path d="M0 592q512-40 1024 0v176H0z" fill="#8fd16f" ${st} stroke-width="5"/>
  ${[[210, 640, '#ff7a9a'], [540, 612, '#ffd54a'], [900, 660, '#c58af0'], [700, 700, '#ff7a9a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="${O}" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="2.500" fill="#fffaf0"/>`).join('')}
  <!-- windsock -->
  <rect x="116" y="430" width="8" height="170" fill="#8a5a34" ${st} stroke-width="3"/>
  <g id="windsock" class="sway" style="transform-origin:122px 440px;animation-duration:1.800s"><path d="M122 430l86 10v20l-86 10z" fill="#ff9d4a" ${st}/><path d="M150 433v34M180 437v26" stroke="#fffaf0" stroke-width="10"/></g>
  <!-- rope ladder back down to the cliffs -->
  <path d="M34 604v-30M70 604v-30M34 584h36" fill="none" stroke="#c9a15a" stroke-width="6" stroke-linecap="round"/>
  <!-- altimeter -->
  <rect x="876" y="500" width="8" height="100" fill="#5b6b7a" ${st} stroke-width="3"/><circle cx="880" cy="480" r="36" fill="#fffaf0" ${st}/>
  <path d="M858 496a28 28 0 0 1 44 0" fill="none" stroke="#62b865" stroke-width="6"/><g id="alt-needle"><path d="M880 482v-26" stroke="#e2473b" stroke-width="5" stroke-linecap="round"/></g><circle cx="880" cy="482" r="5" fill="${O}"/>
  <!-- Ollie's balloon -->
  <g id="dock-balloon"><g class="bob" style="animation-duration:3.400s">
    <path d="M560 356l66 96M740 356l-66 96" stroke="${O}" stroke-width="4"/>
    <g transform="translate(650,236)">${envelope(150)}</g>
    <rect x="606" y="446" width="88" height="62" rx="8" fill="#a8713f" ${st} stroke-width="5"/><path d="M606 466h88M606 488h88M628 446v62M650 446v62M672 446v62" stroke="${O}" stroke-width="2.500"/>
    <path d="M600 470q-10 14-4 30h16q6-16-4-30zM700 470q10 14 4 30h-16q-6-16 4-30z" fill="#d9b36c" ${st} stroke-width="3"/>
    <path d="M690 500q40 60 76 100" fill="none" stroke="#c9a15a" stroke-width="5"/></g></g>
  <path d="M758 604l14-14 10 20z" fill="#8a5a34" ${st} stroke-width="3"/>
  <g id="slot-ollie"></g>
  <g id="slot-biscuit"></g>
  ${tuft(260, 700, 0.6)}${tuft(980, 620, 1.4)}`;

async function rainSurprise(game, root) {
  const c = root.querySelector('#raincloud'), b = game.biscuit;
  const dx = b.x - 200, dy = (b.y - 330) - 160;
  await tween(700, (t) => c.setAttribute('transform', `translate(${dx * t},${dy * t})`));
  c.firstElementChild.setAttribute('fill', '#b9c2cc');
  sfx('rain');
  b.react('tilt');
  const drops = Array.from({ length: 12 }, (_, i) => ({ x: b.x - 60 + (i % 6) * 24, d: rand(0, 0.5), n: el('path', { d: 'M0 0v16', stroke: '#4ab0e8', 'stroke-width': 5, 'stroke-linecap': 'round', 'pointer-events': 'none' }, root) }));
  await tween(1500, (t) => drops.forEach((p) => { const k = ((t * 2.2 + p.d) % 1); p.n.setAttribute('transform', `translate(${p.x},${b.y - 280 + k * 250})`); p.n.style.opacity = k < 0.9 ? 0.9 : 0; }), (t) => t);
  drops.forEach((p) => p.n.remove());
  c.firstElementChild.setAttribute('fill', '#fff');
  quip(game, 'biscuit_rain', 0.5);
  await tween(700, (t) => c.setAttribute('transform', `translate(${dx * (1 - t)},${dy * (1 - t)})`));
  c.removeAttribute('transform');
}

async function birdSurprise(game, root) {
  const b = root.querySelector('#skybird'), wing = root.querySelector('#skybird-wing');
  const fly = (x0, y0, x1, y1, ms) => tween(ms, (t) => b.setAttribute('transform', `translate(${x0 + (x1 - x0) * t},${y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 50})`));
  wing.style.transformBox = 'fill-box'; wing.style.transformOrigin = '50% 100%';
  const flap = wing.animate ? wing.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(-1.2)' }], { duration: 160, iterations: Infinity, direction: 'alternate' }) : null;
  sfx('tweet');
  const top = flag('sandbagDone') ? -112 : -70;
  await fly(0, 0, -280, top, 900);              // land on top of the balloon
  if (flap) flap.pause();
  sfx('tweet'); await wait(350); sfx('tweet'); await wait(600);
  if (flap) flap.play();
  await fly(-280, top, 0, 0, 900);
  if (flap) flap.cancel();
  b.removeAttribute('transform');
}

async function windsockSurprise(game, root) {
  sfx('whoosh');
  await anim(root.querySelector('#windsock'), [{ transform: 'rotate(0deg) scaleX(1)' }, { transform: 'rotate(-24deg) scaleX(1.25)' }, { transform: 'rotate(10deg) scaleX(.9)' }, { transform: 'rotate(-14deg) scaleX(1.15)' }, { transform: 'rotate(0deg) scaleX(1)' }], { duration: 1300, origin: '0% 50%' });
}

const dock = {
  area: 'sky', outdoor: true,
  ground: 654, scale: 0.78,
  entries: { default: [150, 1], cloudsea: [520, -1] },
  actors: [{ def: OLLIE, x: 440, y: 652, scale: 0.92, slot: '#slot-ollie' }],
  art: dockArt,
  update(root) {
    const up = flag('sandbagDone');
    root.querySelector('#dock-balloon').setAttribute('transform', `translate(0,${up ? -36 : 6})`);
    root.querySelector('#alt-needle').setAttribute('transform', `rotate(${up ? 0 : -62} 880 482)`);
  },
  hotspots: [
    { id: 'raincloud', rect: [118, 104, 164, 104], surprise: rainSurprise },
    { id: 'bird', rect: [888, 106, 90, 80], surprise: birdSurprise },
    { id: 'windsock', rect: [84, 410, 136, 80], surprise: windsockSurprise },
    { id: 'balloon', rect: [520, 90, 260, 430], walkX: 560, do: (game) => (flag('sandbagDone') && !flag('cloudMapDone') ? game.goto('cloudsea') : playSandbags(game)) },
    { id: 'basket', rect: [596, 436, 108, 84], arrow: 'up', walkX: 560, when: () => flag('sandbagDone'), goto: 'cloudsea' },
    { id: 'ollie', rect: [372, 450, 136, 210], walkX: 300, do: talkToOllie },
    { id: 'toCliffs', rect: [8, 584, 100, 90], arrow: 'down', walkX: 52, goto: 'cliffs' },
  ],
  next() {
    if (!flag('talkedOllie')) return 'ollie';
    return flag('sandbagDone') ? 'basket' : 'balloon';
  },
  async onEnter(game) {
    if (flag('talkedOllie')) return;
    await game.biscuit.walkTo(300);
    await talkToOllie(game);
  },
};

// =====================================================================
//  Cloud Sea (riding in the balloon; Biscuit does not walk here)
// =====================================================================
const cloudseaArt = () => `${DEFS}
  <rect width="1024" height="768" fill="url(#skyHigh)"/>
  ${cloud(420, 1, 100, 10)}${cloud(300, 0.6, 150, 90)}${cloud(520, 0.7, 120, 60)}
  ${islet(860, 610, 0.7, 1)}
  <!-- rainbow -->
  <g id="rainbow">${['#e2473b', '#ff9d4a', '#ffd54a', '#62b865', '#4a8fd6', '#8a5fb0'].map((c, i) => `<path class="rb" d="M${700 + i * 14} 420a${150 - i * 14} ${150 - i * 14} 0 0 1 ${300 - i * 28} 0" fill="none" stroke="${c}" stroke-width="15"/>`).join('')}</g>
  ${puffs(430, [[700, 70, 30], [1000, 70, 30]])}
  <!-- the sleepy cloud -->
  <g transform="translate(560,-20)"><g id="sleepy"><path d="M118 184q-30-2-26-28q4-22 30-20q6-30 40-30q28 0 36 22q30-8 42 18q26 0 24 22q-2 18-26 18z" fill="#fff" ${st}/>
    <path d="M150 150q7 6 14 0M180 150q7 6 14 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/><ellipse id="sleepy-mouth" cx="172" cy="164" rx="5" ry="4" fill="${O}"/></g></g>
  <!-- the sheep cloud -->
  <g transform="translate(40,400)"><g id="sheep"><path d="M560 150q-26-2-22-26q4-20 28-18q6-28 38-28q26 0 34 20q28-6 38 18q24 0 22 20q-2 16-24 16z" fill="#fff" ${st}/>
    <ellipse cx="560" cy="126" rx="20" ry="24" fill="#5a4a42" ${st}/><ellipse cx="540" cy="112" rx="10" ry="5" fill="#5a4a42" ${st} stroke-width="3" transform="rotate(-30 540 112)"/><ellipse cx="580" cy="112" rx="10" ry="5" fill="#5a4a42" ${st} stroke-width="3" transform="rotate(30 580 112)"/>
    <circle cx="553" cy="122" r="3" fill="#fff"/><circle cx="567" cy="122" r="3" fill="#fff"/><path d="M554 136q6 4 12 0" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>
    <path d="M610 150v16M650 150v16" stroke="${O}" stroke-width="5" stroke-linecap="round"/></g></g>
  <!-- cloud signpost toward Meadow Hills -->
  <g id="meadow-sign">${puffs(250, [[930, 60, 24]])}<rect x="924" y="186" width="10" height="60" fill="#8a5a34" ${st} stroke-width="3"/><path d="M886 160h70l22 18-22 18h-70z" fill="#8fd16f" ${st}/></g>
  <!-- the balloon we are riding in -->
  <g class="bob" style="animation-duration:4s">
    <path d="M256 290l48 254M504 290l-38 254" stroke="${O}" stroke-width="5"/>
    <g transform="translate(380,140)">${envelope(190)}</g>
    <g id="slot-riders"></g>
    <rect x="290" y="544" width="190" height="110" rx="12" fill="#a8713f" ${st} stroke-width="5"/>
    <path d="M290 580h190M290 616h190M338 544v110M386 544v110M434 544v110" stroke="${O}" stroke-width="3"/><rect x="282" y="536" width="206" height="18" rx="9" fill="#c98f5a" ${st}/>
    <g id="cloudmap"><rect x="326" y="566" width="118" height="76" rx="6" fill="#fff6dc" ${st}/><ellipse cx="358" cy="592" rx="16" ry="8" fill="#9ccbff" stroke="${O}" stroke-width="2"/><ellipse cx="410" cy="618" rx="16" ry="8" fill="#ff9a9a" stroke="${O}" stroke-width="2"/>
      <path d="M344 624q30-30 76-28" fill="none" stroke="#e2473b" stroke-width="3" stroke-dasharray="5 5"/><path d="M414 590l8 6-9 4z" fill="#e2473b"/></g>
  </g>`;

async function sleepySurprise(game, root) {
  const s = root.querySelector('#sleepy'), mouth = root.querySelector('#sleepy-mouth');
  sfx('snore');
  mouth.setAttribute('ry', 9);
  anim(s, [{ transform: 'scale(1)' }, { transform: 'scale(1.08,1.12)' }, { transform: 'scale(1)' }, { transform: 'scale(1.08,1.12)' }, { transform: 'scale(1)' }], { duration: 2000 });
  await Promise.all([0, 1, 2].map(async (i) => {
    await wait(i * 420);
    const z = el('text', { 'font-size': 26 + i * 8, fill: '#fffaf0', stroke: O, 'stroke-width': 4, 'paint-order': 'stroke', 'pointer-events': 'none' }, root);
    z.textContent = 'z';
    await tween(1100, (t) => { z.setAttribute('x', 810 + i * 16 + t * 40); z.setAttribute('y', 110 - t * 70); z.style.opacity = 1 - t; });
    z.remove();
  }));
  mouth.setAttribute('ry', 4);
}
async function sheepSurprise(game, root) {
  sfx('baa');
  await anim(root.querySelector('#sheep'), [{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-22px) rotate(-6deg)' }, { transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-14px) rotate(5deg)' }, { transform: 'translateY(0) rotate(0deg)' }], { duration: 900, origin: '50% 100%' });
}
async function rainbowSurprise(game, root) {
  sfx('scale');
  const bands = [...root.querySelectorAll('.rb')];
  await Promise.all(bands.map(async (b, i) => { await wait(i * 100); const w = b.getAttribute('stroke-width'); b.setAttribute('stroke-width', 24); sparkles(stage.fx, 760 + i * 36, 330 - Math.sin((i / 5) * Math.PI) * 50, 2, 20); await wait(220); b.setAttribute('stroke-width', w); }));
}

const cloudsea = {
  area: 'sky', outdoor: true,
  actors: [
    { def: OLLIE, x: 338, y: 606, scale: 0.8, slot: '#slot-riders' },
    { def: BISCUIT, x: 432, y: 612, scale: 0.74, slot: '#slot-riders', dir: -1 },
  ],
  art: cloudseaArt,
  update(root) { root.querySelector('#meadow-sign').style.display = flag('cloudMapDone') ? '' : 'none'; },
  hotspots: [
    { id: 'rainbow', rect: [700, 270, 300, 160], surprise: rainbowSurprise },
    { id: 'sleepy', rect: [648, 80, 170, 100], surprise: sleepySurprise },
    { id: 'sheep', rect: [570, 472, 170, 100], surprise: sheepSurprise },
    { id: 'riders', rect: [280, 420, 210, 116], do: talkToOllie },
    { id: 'map', rect: [296, 548, 180, 106], do: playCloudMap },
    { id: 'toMeadow', rect: [880, 136, 110, 84], arrow: 'right', when: () => flag('cloudMapDone'), do: () => showCard(MEADOW_CARD, 'biscuit_meadow_soon') },
    { id: 'toDock', rect: [8, 584, 100, 90], arrow: 'down', goto: 'dock' },
  ],
  next() { return flag('cloudMapDone') ? 'toMeadow' : 'map'; },
  async onEnter(game) {
    if (flag('mapIntro')) return;
    await game.say('ollie_map_intro');
    setFlag('mapIntro');
  },
};

export default { dock, cloudsea };
