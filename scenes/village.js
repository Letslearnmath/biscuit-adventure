// Maple Hollow Village (hub): Village Square, Post Office, Maple Street.
// Everything here is data for the engine: art, actors, hotspots, quest logic.
import { S, anim, tween, wait, pick, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, removeItem, hasItem } from '../engine/inventory.js';
import { PIP } from '../characters/pip.js';
import { BEA } from '../characters/bea.js';
import { O, st, cloud, maple, tuft, envelope, house, parcel } from './parts.js';

const hop = [{ transform: 'translateY(0)' }, { transform: 'translateY(-18px)' }, { transform: 'translateY(0)' }];
const quip = (game, id, chance = 0.34) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };

// =====================================================================
//  Shared quest logic
// =====================================================================
async function talkToPip(game) {
  const pip = game.actors.pip;
  if (!flag('talkedPip')) {
    await game.say(['pip_intro_01', 'pip_intro_02', 'pip_intro_03', 'biscuit_pip_yes']);
    setFlag('talkedPip');
  } else if (flag('mailSortDone') && flag('houseNumbersDone')) {
    if (!flag('hasCoastMap')) {
      if (pip) pip.react('dance');
      await game.say(['pip_map_01', 'pip_map_02']);
      await addItem('coastMap', { x: 330, y: 360 });
      setFlag('hasCoastMap');
      game.biscuit.react('dance');
      await game.say('biscuit_map_got');
    } else await game.say('pip_after');
  } else await game.say(flag('mailSortDone') ? 'pip_remind_parcels' : 'pip_remind_sort');
}

async function playMailSort(game) {
  if (!flag('talkedPip')) await talkToPip(game);
  if (flag('mailSortDone')) await game.say('biscuit_more_letters');
  const done = await game.puzzle('mailSort');
  if (done && !flag('mailSortDone')) {
    setFlag('mailSortDone');
    if (game.actors.pip) game.actors.pip.react('bounce');
    await game.say('pip_sort_done');
    await talkToPip(game);
  }
}

async function playHouseNumbers(game) {
  if (!flag('talkedPip')) return game.say('biscuit_cart_early');
  if (flag('houseNumbersDone')) await game.say('biscuit_more_parcels');
  const done = await game.puzzle('houseNumbers');
  if (done && !flag('houseNumbersDone')) {
    setFlag('houseNumbersDone');
    game.biscuit.react('dance');
    await game.say(['biscuit_cart_done', 'biscuit_tell_pip']);
  }
}

// Bea's honey stand opens once Rosie has asked for honey (Meadow Hills quest).
async function visitBea(game) {
  if (!flag('honeyRequested')) return game.say('biscuit_bea_closed');
  const bea = game.actors.bea;
  if (!flag('talkedBea')) {
    if (bea) bea.react('wave');
    await game.say(['bea_intro_01', 'bea_intro_02']);
    setFlag('talkedBea');
    return;
  }
  if (flag('beeCountDone')) await game.say('biscuit_more_bees');
  const done = await game.puzzle('beeCount');
  if (done && !flag('beeCountDone')) {
    setFlag('beeCountDone');
    if (bea) bea.react('dance');
    await game.say('bea_done');
    await addItem('honey', { x: 790, y: 440 });
    setFlag('hasHoney');
    game.biscuit.react('dance');
    await game.say('biscuit_honey_got');
  }
}

// =====================================================================
//  Village Square
// =====================================================================
const squareArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  <g class="pulse" style="transform-origin:890px 92px;animation-duration:3s"><circle cx="890" cy="92" r="74" fill="url(#glowGold)"/><circle cx="890" cy="92" r="40" fill="#ffd54a" stroke="#f6a52c" stroke-width="4"/></g>
  ${cloud(70, 1, 90, 20)}${cloud(150, 0.7, 120, 75)}${cloud(40, 0.8, 105, 50)}
  <path d="M0 430q150-90 300-30q160-80 330-10q170-70 394 20v130H0z" fill="#b5e09a"/>
  ${maple(40, 452, 1.1, 1)}${maple(500, 446, 0.95, 2)}${maple(650, 440, 1.05, 0.5)}${maple(990, 462, 1.15, 3)}
  <path d="M0 478q512-44 1024 0v290H0z" fill="#8fd16f"/>
  <ellipse cx="540" cy="668" rx="560" ry="140" fill="url(#cobble)" stroke="#d9c08a" stroke-width="4"/>

  <!-- post office -->
  <path d="M240 172v-46" stroke="${O}" stroke-width="5"/><path d="M212 140h50l-8-7m8 7l-8 7" fill="none" ${st}/>
  <g id="vane"><path d="M226 112q-18-14-12-28q10 6 16 20z" fill="#f6b23c" ${st} stroke-width="3"/><ellipse cx="240" cy="113" rx="17" ry="12" fill="#c8553d" ${st} stroke-width="3"/>
    <circle cx="255" cy="100" r="9" fill="#c8553d" ${st} stroke-width="3"/><path d="M250 92q2-8 5-2q3-7 6 1z" fill="#e2473b" ${st} stroke-width="2"/><path d="M263 99l10 3-10 4z" fill="#f6c94a" ${st} stroke-width="2"/><circle cx="257" cy="98" r="1.800" fill="${O}"/></g>
  <path d="M62 284L240 170L418 284Z" fill="#c8553d" ${st} stroke-width="5"/>
  <path d="M120 250h240M160 224h160M198 198h84" stroke="#a8412e" stroke-width="4" stroke-linecap="round"/>
  <rect x="88" y="280" width="304" height="252" rx="6" fill="#fbe7c1" ${st} stroke-width="5"/>
  <rect x="186" y="298" width="108" height="58" rx="10" fill="#3f6fc4" ${st}/>${envelope(240, 327, 0, 1.5)}
  <path d="M198 532v-108q0-42 42-42q42 0 42 42v108z" fill="#4a8fd6" ${st} stroke-width="5"/><circle cx="268" cy="468" r="6" fill="#f6c94a" ${st} stroke-width="2.500"/>
  ${[112, 308].map((x) => `<rect x="${x}" y="398" width="64" height="74" rx="8" fill="#bfe6ff" ${st}/><path d="M${x + 32} 398v74M${x} 435h64" stroke="${O}" stroke-width="3"/>
    <rect x="${x - 6}" y="472" width="76" height="18" rx="4" fill="#a8713f" ${st} stroke-width="3"/>
    <circle cx="${x + 8}" cy="468" r="8" fill="#ff7a9a"/><circle cx="${x + 32}" cy="465" r="8" fill="#ffd54a"/><circle cx="${x + 56}" cy="468" r="8" fill="#ff7a9a"/>`).join('')}

  <!-- mailbox -->
  <rect x="434" y="520" width="12" height="62" fill="#8a5a34" ${st} stroke-width="3"/>
  <g id="mailbox"><path d="M408 526v-34q0-24 32-24q32 0 32 24v34z" fill="#3f6fc4" ${st}/><rect x="420" y="490" width="40" height="8" rx="4" fill="#1d2f5a"/><path d="M472 500h10v-16" fill="none" stroke="#e2473b" stroke-width="5" stroke-linecap="round"/></g>

  <!-- fountain -->
  <ellipse cx="590" cy="572" rx="124" ry="38" fill="#cfd8dc" ${st}/>
  <ellipse cx="590" cy="565" rx="106" ry="28" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="3"/>
  <rect x="578" y="476" width="24" height="90" fill="#cfd8dc" ${st}/><ellipse cx="590" cy="476" rx="46" ry="13" fill="#dfe7ea" ${st}/>
  <path class="flow" d="M590 468q-44-54-58 96M590 468q44-54 58 96" fill="none" stroke="#d6f1ff" stroke-width="5" stroke-dasharray="10 14" stroke-linecap="round"/>
  <g id="fish" style="opacity:0"><path d="M-14 0l-16-11v22z" fill="#f6a52c" ${st} stroke-width="2.500"/><ellipse cx="2" cy="0" rx="20" ry="11" fill="#ff8a3a" ${st} stroke-width="2.500"/><circle cx="12" cy="-3" r="2.500" fill="${O}"/></g>

  <!-- Bea's Honey Stand (closed on the first visit) -->
  <rect x="704" y="372" width="12" height="190" fill="#a8713f" ${st} stroke-width="3"/><rect x="864" y="372" width="12" height="190" fill="#a8713f" ${st} stroke-width="3"/>
  <rect x="692" y="482" width="196" height="84" rx="6" fill="#e8b25a" ${st}/>
  <path d="M722 510l12-7 12 7v14l-12 7-12-7zM772 524l12-7 12 7v14l-12 7-12-7zM824 506l12-7 12 7v14l-12 7-12-7z" fill="#f6c94a" stroke="#c98f2c" stroke-width="3"/>
  ${[728, 762, 796].map((x) => `<rect x="${x}" y="452" width="24" height="30" rx="6" fill="#f6a52c" ${st} stroke-width="3"/><rect x="${x + 2}" y="446" width="20" height="8" rx="2" fill="#fffaf0" ${st} stroke-width="2.500"/>`).join('')}
  <path d="M678 384L702 330H878L902 384Z" fill="#ffd54a" ${st}/>
  <path d="M724 330L706 384h36l10-54zM796 330l-6 54h36l-2-54zM852 330l14 54h36L878 330z" fill="#fffaf0" opacity=".85"/>
  <path d="M678 384q18 16 37 0q19 16 37 0q19 16 38 0q18 16 37 0q19 16 37 0q19 16 38 0" fill="none" ${st}/>
  <g id="bea-sign" class="sway" style="transform-origin:836px 386px;animation-duration:3s"><path d="M812 388v20M860 388v20" stroke="${O}" stroke-width="3"/>
    <rect x="792" y="406" width="88" height="58" rx="8" fill="#fffaf0" ${st}/>
    <text x="836" y="430" text-anchor="middle" font-size="17" fill="${O}">Back</text><text x="836" y="452" text-anchor="middle" font-size="17" fill="${O}">soon!</text></g>
  <g id="bea-hive"><path d="M822 482q-10-22 4-38q4-22 22-24q18 2 22 24q14 16 4 38z" fill="#f6b23c" ${st} stroke-width="3"/><path d="M826 468h44M828 452h40" stroke="#d98a2c" stroke-width="3" stroke-linecap="round"/><ellipse cx="848" cy="474" rx="7" ry="6" fill="${O}"/></g>
  <g id="slot-bea"></g>

  <!-- signpost to the coast -->
  <rect x="944" y="474" width="12" height="130" fill="#8a5a34" ${st} stroke-width="3"/>
  <path d="M900 480h70l24 21-24 21h-70z" fill="#f6e2c0" ${st}/><path d="M914 502q8-9 16 0t16 0 16 0" fill="none" stroke="#4ab0e8" stroke-width="5" stroke-linecap="round"/>
  <g id="pinned-map" transform="translate(918,530) scale(0.5)"><path d="M14 22q36-12 72 0v60q-36-12-72 0z" fill="#f6e2c0" ${st} stroke-width="6"/><path d="M22 42q9-8 18 0t18 0 18 0" fill="none" stroke="#4ab0e8" stroke-width="6"/><circle cx="50" cy="24" r="7" fill="#e2473b"/></g>

  <!-- singing flowerpot -->
  <g id="flower"><path d="M330 600v-44" stroke="#4f9d52" stroke-width="6" stroke-linecap="round"/><path d="M330 580q-18-4-20-18q16 0 20 14z" fill="#62b865" ${st} stroke-width="3"/>
    <g id="flower-head">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="330" cy="528" rx="9" ry="13" transform="rotate(${a} 330 546)" fill="#ff7a9a" ${st} stroke-width="3"/>`).join('')}
      <circle cx="330" cy="546" r="14" fill="#ffd54a" ${st} stroke-width="3"/><circle cx="325" cy="543" r="2" fill="${O}"/><circle cx="335" cy="543" r="2" fill="${O}"/>
      <path class="p-mouth-closed" d="M325 551q5 4 10 0" fill="none" stroke="${O}" stroke-width="2.500" stroke-linecap="round"/><ellipse class="p-mouth-open" cx="330" cy="552" rx="4" ry="5" fill="#7a2f2f"/></g></g>
  <path d="M306 600h48l-7 38h-34z" fill="#d9774a" ${st}/><rect x="300" y="592" width="60" height="14" rx="5" fill="#e88a5a" ${st}/>

  <g id="slot-biscuit"></g>
  ${tuft(140, 690, 0.3)}${tuft(820, 742, 1.1)}${tuft(40, 740, 1.6)}`;

async function vaneSurprise(game, root) {
  const v = root.querySelector('#vane');
  sfx('creak');
  await anim(v, [1, -1, 1, -1, 1].map((s) => ({ transform: `scaleX(${s})` })), { duration: 900, origin: '50% 100%' });
  sfx('crow');
  await anim(v, [{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(-16deg) scale(1.25)' }, { transform: 'rotate(0deg) scale(1)' }], { duration: 800, origin: '50% 100%' });
}

async function mailboxSurprise(game, root) {
  const m = root.querySelector('#mailbox');
  await anim(m, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.05,.92)' }, { transform: 'scale(.94,1.14)' }], { duration: 600, origin: '50% 100%' });
  sfx('sneeze');
  anim(m, [{ transform: 'scale(.94,1.14)' }, { transform: 'scale(1.2,.8)' }, { transform: 'scale(1,1)' }], { duration: 500, origin: '50% 100%' });
  await wait(280);
  await Promise.all([0, 1, 2].map(async (i) => {
    const e = S(envelope(0, 0), { 'pointer-events': 'none' }, root);
    const dx = rand(-140, 160), top = rand(90, 170), spin = rand(-300, 300);
    await wait(i * 70);
    await tween(900, (t) => { e.setAttribute('transform', `translate(${440 + dx * t},${494 - top * Math.sin(Math.PI * t) + 90 * t}) rotate(${spin * t})`); e.style.opacity = t > 0.8 ? (1 - t) * 5 : 1; }, (t) => t);
    e.remove();
  }));
  quip(game, 'biscuit_blessyou');
}

async function fishSurprise(game, root) {
  const f = root.querySelector('#fish');
  sfx('splash');
  f.style.opacity = 1;
  await tween(950, (t) => f.setAttribute('transform', `translate(${530 + 120 * t},${566 - 170 * Math.sin(Math.PI * t)}) rotate(${-70 + 140 * t})`), (t) => t);
  f.style.opacity = 0;
  sfx('splash');
  sparkles(stage.fx, 650, 560, 5, 30);
}

async function flowerSurprise(game, root) {
  const fl = root.querySelector('#flower'), head = root.querySelector('#flower-head');
  fl.classList.add('mouth-open');
  sfx('note', 4);
  const note = S(`<path d="M0 0v-28l16-5v24" fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="-6" cy="1" rx="7" ry="5" fill="${O}"/><ellipse cx="10" cy="-8" rx="7" ry="5" fill="${O}"/>`, { 'pointer-events': 'none' }, root);
  tween(900, (t) => { note.setAttribute('transform', `translate(${352 + 20 * Math.sin(t * 6)},${520 - 70 * t})`); note.style.opacity = 1 - t; }).then(() => note.remove());
  await anim(head, [{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(1.2) rotate(-8deg)' }, { transform: 'scale(1.2) rotate(8deg)' }, { transform: 'scale(1) rotate(0deg)' }], { duration: 800, origin: '50% 100%' });
  fl.classList.remove('mouth-open');
}

const square = {
  area: 'village', outdoor: true,
  ground: 650, scale: 0.78,
  entries: { default: [150, 1], postoffice: [250, 1], street: [110, 1], cliffs: [900, -1] },
  art: squareArt,
  actors: [{ def: BEA, x: 760, y: 486, scale: 0.6, slot: '#slot-bea', dir: 1, when: () => flag('honeyRequested') }],
  update(root) {
    root.querySelector('#pinned-map').style.display = flag('cliffsOpen') ? '' : 'none';
    root.querySelector('#bea-sign').style.display = flag('honeyRequested') ? 'none' : '';
    root.querySelector('#bea-hive').style.display = flag('honeyRequested') ? '' : 'none';
  },
  hotspots: [
    { id: 'weathervane', rect: [196, 76, 90, 84], surprise: vaneSurprise },
    { id: 'mailbox', rect: [398, 460, 86, 124], surprise: mailboxSurprise },
    { id: 'fountain', rect: [476, 452, 228, 150], surprise: fishSurprise },
    { id: 'flowerpot', rect: [292, 520, 76, 120], surprise: flowerSurprise },
    { id: 'door', rect: [188, 372, 104, 164], walkX: 240, goto: 'postoffice' },
    { id: 'bea', rect: [680, 330, 220, 236], walkX: 640, do: visitBea },
    {
      id: 'signpost', rect: [892, 462, 112, 96], walkX: 880,
      do: (game) => game.say(flag('cliffsOpen') ? 'biscuit_signpost_after' : 'biscuit_signpost_locked'),
      accepts: {
        async coastMap(game) {
          await game.biscuit.walkTo(880);
          removeItem('coastMap');
          setFlag('cliffsOpen');
          sfx('tada');
          sparkles(stage.fx, 944, 520, 12, 90);
          game.biscuit.react('dance');
          await game.say('biscuit_signpost_open');
        },
      },
    },
    { id: 'toCliffs', rect: [918, 562, 100, 84], arrow: 'right', walkX: 930, when: () => flag('cliffsOpen'), goto: 'cliffs' },
    { id: 'toStreet', rect: [8, 566, 100, 90], arrow: 'left', walkX: 46, goto: 'street' },
  ],
  next() {
    if (flag('honeyRequested') && !flag('beeCountDone')) return 'bea';
    if (flag('honeyRequested')) return null;
    if (!flag('talkedPip')) return 'door';
    if (flag('mailSortDone') && !flag('houseNumbersDone')) return 'toStreet';
    if (!flag('hasCoastMap')) return 'door';
    return flag('cliffsOpen') ? 'toCliffs' : 'signpost';
  },
  async onEnter(game) {
    if (flag('introDone')) return;
    game.biscuit.react('wave');
    if (!flag('introSeen')) await game.say('biscuit_intro_01');
    await game.say('biscuit_intro_02');
    await game.rollRolly();                 // "Let's roll, Rolly!" -> the wagon squeaks and wiggles
    await game.say('biscuit_intro_03');
    setFlag('introDone');
  },
};

// =====================================================================
//  Post Office
// =====================================================================
const cubbyGrid = () => {
  let s = `<rect x="580" y="126" width="372" height="290" rx="12" fill="#8a5a34" ${st} stroke-width="5"/>`;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 594 + c * 88, y = 140 + r * 90;
    s += `<rect x="${x}" y="${y}" width="78" height="80" rx="6" fill="#5a3a22"/><g class="tidy">${envelope(x + 30, y + 58, -8, 0.9)}${envelope(x + 48, y + 56, 10, 0.9)}</g>`;
  }
  return s;
};
const mess = () => {
  const spots = [[640, 590, -20], [700, 610, 14], [760, 588, -6], [820, 612, 24], [880, 592, -30], [670, 560, 40], [740, 548, -14], [810, 556, 8], [870, 548, -40],
    [720, 520, 20], [790, 512, -24], [760, 480, 6], [150, 410, -18], [500, 404, 22], [610, 420, 60], [930, 430, -50]];
  return spots.map(([x, y, r]) => envelope(x, y, r, 1.25)).join('');
};

const postofficeArt = () => `
  <rect width="1024" height="560" fill="#f7e3c0"/>
  <rect y="386" width="1024" height="174" fill="#eccf9f"/><path d="M0 386h1024" stroke="#e2b98a" stroke-width="6"/>
  <rect x="56" y="110" width="160" height="180" rx="14" fill="url(#skyDay)" ${st} stroke-width="6"/><path d="M136 110v180M56 200h160" stroke="${O}" stroke-width="5"/>
  <path d="M60 294h152L420 660H40z" fill="#fff6c9" opacity=".28"/>
  ${[[120, 380], [200, 470], [150, 540], [260, 600], [90, 620]].map(([x, y], i) => `<circle class="twinkle" cx="${x}" cy="${y}" r="3" fill="#fffbe0" style="animation-delay:-${i * 0.5}s"/>`).join('')}
  <rect x="262" y="120" width="92" height="120" rx="6" fill="#3d2a63" ${st}/><circle cx="308" cy="176" r="34" fill="url(#glowGold)"/><rect x="296" y="158" width="24" height="36" rx="8" fill="#ff9d4a" ${st} stroke-width="3"/>
  <g id="lamp" class="sway" style="transform-origin:450px 0px;animation-duration:5s"><path d="M450 0v70" stroke="${O}" stroke-width="4"/><path d="M414 104q4-36 36-36q32 0 36 36z" fill="#62b865" ${st}/><circle cx="450" cy="108" r="9" fill="#ffe9a0" ${st} stroke-width="3"/></g>
  ${cubbyGrid()}
  <rect y="560" width="1024" height="208" fill="url(#planks)"/><path d="M0 560h1024" stroke="${O}" stroke-width="4"/>
  <g id="slot-pip"></g>
  <rect x="120" y="432" width="420" height="150" rx="10" fill="#b9793f" ${st} stroke-width="5"/>
  <path d="M150 470h360M150 540h360" stroke="#9a6030" stroke-width="4" stroke-linecap="round"/>
  <rect x="106" y="418" width="448" height="28" rx="12" fill="#d9a066" ${st} stroke-width="5"/>
  <g id="bell"><path d="M176 418q0-30 26-30q26 0 26 30z" fill="#f6c94a" ${st}/><circle cx="202" cy="386" r="6" fill="#f6c94a" ${st} stroke-width="3"/><rect x="168" y="414" width="68" height="8" rx="4" fill="#c98f2c" ${st} stroke-width="3"/></g>
  <g id="stamp-pad"><path d="M402 418l14-22h84l14 22z" fill="#fffaf0" ${st} stroke-width="3"/></g>
  <g id="stamper"><rect x="446" y="362" width="18" height="30" rx="6" fill="#a8412e" ${st} stroke-width="3"/><rect x="434" y="388" width="42" height="16" rx="4" fill="#5a3a22"/></g>
  <g id="mailmess">${mess()}</g>
  <g id="slot-biscuit"></g>`;

async function bellSurprise(game, root) {
  sfx('ding');
  if (game.actors.pip) game.actors.pip.react('bounce');
  await anim(root.querySelector('#bell'), [0, -16, 14, -10, 6, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 700, origin: '50% 100%' });
}
async function stamperSurprise(game, root) {
  const s = root.querySelector('#stamper'), pad = root.querySelector('#stamp-pad');
  await anim(s, [{ transform: 'translateY(0)' }, { transform: 'translateY(-34px) rotate(-10deg)' }, { transform: 'translateY(6px)' }], { duration: 380, origin: '50% 100%' });
  sfx('thud');
  while (pad.children.length > 5) pad.children[1].remove();
  S(`<path d="M0-9l2.600 6 6.400.600-4.800 4.200 1.500 6.400-5.700-3.400-5.700 3.400 1.500-6.400-4.800-4.200 6.400-.600z" fill="${pick(['#e2473b', '#4a8fd6', '#62b865', '#8a5fb0'])}"/>`,
    { transform: `translate(${rand(424, 492)},${rand(402, 412)}) scale(1,.6)` }, pad);
  await anim(s, [{ transform: 'translateY(6px)' }, { transform: 'translateY(0)' }], { duration: 200, origin: '50% 100%' });
}
async function lampSurprise(game, root) {
  sfx('creak');
  await anim(root.querySelector('#lamp'), [0, 24, -20, 14, -8, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1400, origin: '50% 0%' });
}

const postoffice = {
  area: 'village',
  ground: 664, scale: 0.9,
  entries: { default: [150, 1] },
  actors: [{ def: PIP, x: 330, y: 506, scale: 1.12, slot: '#slot-pip' }],
  art: postofficeArt,
  update(root) {
    const done = flag('mailSortDone');
    root.querySelector('#mailmess').style.display = done ? 'none' : '';
    root.querySelectorAll('.tidy').forEach((g) => { g.style.display = done ? '' : 'none'; });
  },
  hotspots: [
    { id: 'lamp', rect: [406, 0, 88, 122], surprise: lampSurprise },
    { id: 'bell', rect: [164, 370, 76, 60], surprise: bellSurprise },
    { id: 'stamper', rect: [404, 356, 110, 70], surprise: stamperSurprise },
    { id: 'pip', rect: [244, 268, 172, 152], walkX: 220, do: talkToPip },
    { id: 'cubbies', rect: [580, 126, 372, 300], walkX: 700, do: playMailSort },
    { id: 'toSquare', rect: [8, 580, 100, 90], arrow: 'left', walkX: 46, goto: 'square' },
  ],
  next() {
    if (!flag('talkedPip')) return 'pip';
    if (!flag('mailSortDone')) return 'cubbies';
    if (flag('houseNumbersDone') && !flag('hasCoastMap')) return 'pip';
    return 'toSquare';
  },
  async onEnter(game) {
    if (!flag('talkedPip') || (flag('mailSortDone') && flag('houseNumbersDone') && !flag('hasCoastMap'))) {
      await game.biscuit.walkTo(220);
      await talkToPip(game);
    }
  },
};

// =====================================================================
//  Maple Street
// =====================================================================
const streetArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${cloud(60, 0.9, 100, 10)}${cloud(130, 0.7, 130, 80)}
  <path d="M0 420q200-80 420-30t604-20v160H0z" fill="#b5e09a"/>
  ${maple(300, 470, 1, 0.7)}${maple(610, 470, 1.1, 2.2)}${maple(960, 480, 1.2, 1.4)}
  <path d="M0 486q512-30 1024 0v282H0z" fill="#8fd16f"/>
  ${house(150, 500, 200, 200, '#f9c0a8', '#c8553d')}
  <rect x="190" y="230" width="26" height="50" fill="#c8553d" ${st}/>
  ${[0, 1, 2].map((i) => `<g class="puff" style="transform-origin:203px 220px;animation-delay:-${i * 1.7}s"><circle cx="203" cy="216" r="12" fill="#fff" opacity=".8"/></g>`).join('')}
  <path d="M126 500v-76q0-26 26-26q26 0 26 26v76z" fill="#8a5fb0" ${st}/><rect x="74" y="330" width="52" height="52" rx="8" fill="#bfe6ff" ${st}/><rect x="182" y="330" width="52" height="52" rx="8" fill="#bfe6ff" ${st}/>
  ${house(450, 506, 220, 230, '#bfe0f5', '#4a7fc4')}
  <path d="M424 506v-76q0-26 26-26q26 0 26 26v76z" fill="#d98a2c" ${st}/>
  <rect x="404" y="296" width="92" height="76" rx="8" fill="#fff6c9" ${st}/>
  <g id="wincat"><path d="M428 372v-30q0-22 22-22q22 0 22 22v30z" fill="#9aa3b5" ${st} stroke-width="3"/><path d="M430 330l2-16 12 10zM470 330l-2-16-12 10z" fill="#9aa3b5" ${st} stroke-width="3"/>
    <circle cx="442" cy="342" r="3" fill="${O}"/><circle cx="458" cy="342" r="3" fill="${O}"/><path d="M446 350q4 4 8 0" fill="none" stroke="${O}" stroke-width="2.500" stroke-linecap="round"/>
    <g id="wincat-paw"><rect x="472" y="336" width="12" height="36" rx="6" fill="#9aa3b5" ${st} stroke-width="3"/></g></g>
  <path d="M400 372h100" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
  ${house(790, 500, 200, 190, '#fbe7a1', '#4f9d52')}
  <path d="M766 500v-76q0-26 26-26q26 0 26 26v76z" fill="#c8553d" ${st}/><rect x="714" y="340" width="52" height="52" rx="8" fill="#bfe6ff" ${st}/><rect x="820" y="340" width="52" height="52" rx="8" fill="#bfe6ff" ${st}/>
  <path d="M0 520h1024M0 548h1024" stroke="#fffaf0" stroke-width="7"/>
  ${Array.from({ length: 26 }, (_, i) => `<path d="M${10 + i * 40} 560v-44l9-10 9 10v44z" fill="#fffaf0" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`).join('')}
  <rect y="560" width="1024" height="208" fill="url(#cobble)"/><path d="M0 560h1024" stroke="#d9c08a" stroke-width="4"/>
  ${[0, 1, 2, 3, 4].map((i) => `<g class="tulip"><path d="M${70 + i * 40} 560v-30" stroke="#4f9d52" stroke-width="5" stroke-linecap="round"/><path d="M${58 + i * 40} 530q0-18 6-20l6 8 6-8q6 2 6 20q-12 10-24 0z" fill="${['#ff7a9a', '#ffd54a', '#ff9d4a', '#c58af0', '#ff7a6a'][i]}" ${st} stroke-width="3"/></g>`).join('')}
  <rect x="558" y="330" width="10" height="232" fill="#5b6b7a" ${st} stroke-width="3"/><path d="M546 330h34l-6-26h-22z" fill="#ffe9a0" ${st} stroke-width="3"/>
  <g id="bird"><ellipse cx="563" cy="290" rx="16" ry="12" fill="#4a8fd6" ${st} stroke-width="3"/><circle cx="574" cy="280" r="8" fill="#4a8fd6" ${st} stroke-width="3"/><path d="M581 279l9 3-9 3z" fill="#f6c94a" ${st} stroke-width="2"/><circle cx="576" cy="278" r="1.800" fill="${O}"/><path d="M549 290l-12-6 2 12z" fill="#3f6fc4" ${st} stroke-width="2.500"/></g>
  <!-- parcel cart -->
  <g id="cart"><path d="M630 606h150l-10 30H640z" fill="#a8713f" ${st}/><path d="M780 606l34-34" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="664" cy="640" r="15" fill="#fff3d6" ${st}/><circle cx="748" cy="640" r="15" fill="#fff3d6" ${st}/>
    <g id="cart-parcels">${parcel(662, 586, 54, 40)}${parcel(722, 588, 60, 36)}${parcel(690, 552, 52, 36, -6)}${parcel(748, 556, 40, 30, 8)}</g></g>
  <g id="slot-biscuit"></g>
  ${tuft(30, 704, 0.4)}${tuft(980, 600, 1.3)}`;

async function catSurprise(game, root) {
  sfx('mew');
  await anim(root.querySelector('#wincat-paw'), [0, -40, 10, -40, 10, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1100, origin: '50% 100%' });
}
async function birdSurprise(game, root) {
  const b = root.querySelector('#bird');
  sfx('tweet');
  await anim(b, hop, { duration: 260, origin: '50% 100%' });
  sfx('tweet');
  await anim(b, [{ transform: 'translate(0,0)' }, { transform: 'translate(60px,-90px) rotate(-20deg)' }, { transform: 'translate(-70px,-120px) rotate(10deg)' }, { transform: 'translate(0,0)' }], { duration: 1500 });
}
async function tulipSurprise(game, root) {
  const tulips = [...root.querySelectorAll('.tulip')];
  await Promise.all(tulips.map(async (t, i) => { await wait(i * 130); sfx('note', i); await anim(t, hop, { duration: 320, origin: '50% 100%' }); }));
}

const street = {
  area: 'village', outdoor: true,
  ground: 660, scale: 0.8,
  entries: { default: [880, -1] },
  art: streetArt,
  update(root) { root.querySelector('#cart-parcels').style.display = flag('houseNumbersDone') ? 'none' : ''; },
  hotspots: [
    { id: 'wincat', rect: [396, 288, 108, 92], surprise: catSurprise },
    { id: 'bird', rect: [528, 250, 80, 80], surprise: birdSurprise },
    { id: 'tulips', rect: [40, 494, 220, 70], surprise: tulipSurprise },
    { id: 'cart', rect: [616, 530, 204, 122], walkX: 560, do: playHouseNumbers },
    { id: 'toSquare', rect: [918, 566, 100, 84], arrow: 'right', walkX: 978, goto: 'square' },
  ],
  next() { return flag('talkedPip') && !flag('houseNumbersDone') ? 'cart' : 'toSquare'; },
};

export default { square, postoffice, street };
