// Always-there controls: the big replay-speech button and the grown-ups'
// corner icon (press and hold for 3 seconds to open the parent menu).
import { stage } from './stage.js';
import { el, S, O, flash, tween } from './svg.js';
import { replay } from './speech.js';
import { say } from './dialogue.js';
import { sfx } from './sfx.js';
import { showWagon } from './inventory.js';
import { openParentMenu } from './parentMenu.js';
import { game } from './game.js';
import { AREAS } from '../data/areas.js';

let replayBtn = null, gear = null, travelBtn = null, mode = 'title', travelWanted = false;
const RING = 2 * Math.PI * 30;

export function initUI() {
  replayBtn = S(`
    <circle r="44" fill="#ffd54a" stroke="${O}" stroke-width="5"/>
    <path d="M-22-9h12l14-13v44l-14-13h-12z" fill="${O}"/>
    <path d="M12-12q9 12 0 24M21-20q15 20 0 40" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <circle r="48" fill="transparent" pointer-events="all"/>`, { transform: 'translate(956,700)', class: 'hot', id: 'replay' }, stage.ui);
  replayBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); flash(replayBtn.firstElementChild, 'pulse', 300); replay(); });

  travelBtn = S(`<circle r="38" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
    <circle cx="0" cy="-8" r="19" fill="#ff9d4a" stroke="${O}" stroke-width="3.500"/><path d="M0-27q-11 19 0 38q11-19 0-38z" fill="#ffd54a" stroke="${O}" stroke-width="2.500"/>
    <path d="M-10 9l4 9M10 9l-4 9" stroke="${O}" stroke-width="2.500"/><rect x="-8" y="17" width="16" height="11" rx="2.500" fill="#a8713f" stroke="${O}" stroke-width="3"/>
    <circle r="42" fill="transparent" pointer-events="all"/>`, { transform: 'translate(56,56)', class: 'hot', id: 'travel' }, stage.ui);
  travelBtn.style.display = 'none';
  travelBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!game.busy) { sfx('pop'); showTravelMap(); } });

  gear = S(`
    <circle r="24" fill="rgba(255,250,240,.55)" stroke="${O}" stroke-width="3"/>
    <path d="M0-13a13 13 0 1 0 .1 0zM0-6a6 6 0 1 1-.1 0z" fill="${O}" fill-rule="evenodd" opacity=".7"/>
    <path d="M0-19v6M0 13v6M-19 0h6M13 0h6M-13.400-13.400l4.200 4.200M9.200 9.200l4.200 4.200M-13.400 13.400l4.200-4.200M9.200-9.200l4.200-4.200" stroke="${O}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    <circle class="ring" r="30" fill="none" stroke="#ffd54a" stroke-width="7" stroke-dasharray="${RING}" stroke-dashoffset="${RING}" transform="rotate(-90)"/>
    <circle r="36" fill="transparent" pointer-events="all"/>`, { transform: 'translate(984,40)', class: 'hot', id: 'gear' }, stage.ui);
  const ring = gear.querySelector('.ring');
  let raf = 0, t0 = 0;
  const cancel = () => { cancelAnimationFrame(raf); raf = 0; ring.setAttribute('stroke-dashoffset', RING); };
  const tick = (now) => {
    const t = (now - t0) / 3000;
    ring.setAttribute('stroke-dashoffset', RING * (1 - Math.min(1, t)));
    if (t >= 1) { cancel(); openParentMenu(); } else raf = requestAnimationFrame(tick);
  };
  gear.addEventListener('pointerdown', (e) => { e.preventDefault(); cancel(); t0 = performance.now(); raf = requestAnimationFrame(tick); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) gear.addEventListener(ev, cancel);
}

/** 'title' | 'scene' | 'puzzle' — which controls are visible. */
export function uiMode(m) {
  mode = m;
  showWagon(mode === 'scene');
  replayBtn.style.display = mode === 'title' ? 'none' : '';
  setTravelButton(travelWanted);
}

/** Show Ollie's balloon button (outdoor scenes, once fast travel is earned). */
export function setTravelButton(on) {
  const was = travelBtn.style.display === 'none';
  travelWanted = on;
  travelBtn.style.display = on && mode === 'scene' ? '' : 'none';
  return was && travelBtn.style.display === '';   // true when it has just appeared
}

/** Ollie's balloon map: a picture map of the world. Tap a visited place to fly there. */
export function showTravelMap() {
  const here = game.currentArea;
  const open = (a) => a.ready && !!game.flags[`visited_${a.id}`];
  const at = (id) => AREAS.find((a) => a.id === id).map;
  const route = ['village', 'cliffs', 'sky', 'meadow', 'under', 'garden'].map(at);
  const place = (a) => {
    const [x, y] = a.map, ok = open(a);
    return `<g data-area="${ok ? a.id : ''}" class="${ok ? 'hot' : ''}" transform="translate(${x},${y})">
      <circle r="56" fill="${ok ? '#fffaf0' : '#e9e2d2'}" stroke="${a.id === here ? '#62b865' : O}" stroke-width="${a.id === here ? 10 : 5}" ${ok ? '' : 'stroke-dasharray="9 8"'}/>
      ${ok ? `<g transform="translate(-44,-44) scale(.88)">${a.icon}</g>` : `<g fill="#fff" stroke="#c9bfa8" stroke-width="3"><ellipse cx="-14" cy="6" rx="24" ry="14"/><ellipse cx="16" cy="4" rx="26" ry="16"/><ellipse cx="0" cy="-10" rx="22" ry="15"/></g><text y="14" text-anchor="middle" font-size="40" fill="#b8ab96">?</text>`}
      <text y="80" text-anchor="middle" font-size="15" fill="${O}" stroke="#f6e7c4" stroke-width="4" paint-order="stroke">${ok ? a.name : ''}</text>
      <circle r="62" fill="transparent" pointer-events="all"/></g>`;
  };
  const balloon = `<circle cx="0" cy="-16" r="17" fill="#ff9d4a" stroke="${O}" stroke-width="3.500"/><path d="M0-33q-10 17 0 34q10-17 0-34z" fill="#ffd54a" stroke="${O}" stroke-width="2.500"/>
    <path d="M-9-1l4 8M9-1l-4 8" stroke="${O}" stroke-width="2.500"/><rect x="-7" y="6" width="14" height="10" rx="2.500" fill="#a8713f" stroke="${O}" stroke-width="3"/>`;
  const g = S(`<rect width="1024" height="768" fill="rgba(29,21,48,.6)" pointer-events="all"/>
    <g transform="translate(112,84)">
      <rect x="-14" y="-14" width="828" height="588" rx="34" fill="#a8713f" stroke="${O}" stroke-width="7"/>
      <clipPath id="mapclip"><rect width="800" height="560" rx="22"/></clipPath>
      <g clip-path="url(#mapclip)">
        <rect width="800" height="560" fill="#7cc8f2"/>
        <path d="M-10 150q120-50 300-30t330-10q70 30 60 110q-20 60 10 130q20 80-30 150q-60 60-180 40H-10z" fill="#c4e8a6" stroke="${O}" stroke-width="4"/>
        <path d="M704 190q16-10 32 0t32 0M716 330q16-10 32 0t32 0M690 470q16-10 32 0t32 0M640 520q16-10 32 0t32 0" fill="none" stroke="#e6f6ff" stroke-width="5" stroke-linecap="round"/>
        <path d="M-10 330q110-40 210 10q60 40 70 120q-10 80-60 110H-10z" fill="#3d2a63" opacity=".9"/>
        ${[[30, 360], [70, 510], [200, 380], [230, 520], [40, 440], [250, 450]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.500" fill="#fff8d6"/>`).join('')}
        <path d="M330 520q40-110 100-70q40-90 110-50q60-40 110 40q20 40 10 80z" fill="#9ed67a" stroke="${O}" stroke-width="3"/>
        <path d="M60 300q14-40 40-10q20-50 50-6" fill="none" stroke="#8fc97a" stroke-width="5" stroke-linecap="round"/>
        <rect width="800" height="150" fill="#bfe6ff" opacity=".0"/>
        <g fill="#fff" stroke="#d6e9f5" stroke-width="3"><ellipse cx="120" cy="60" rx="90" ry="30"/><ellipse cx="300" cy="120" rx="110" ry="34"/><ellipse cx="410" cy="130" rx="130" ry="36"/><ellipse cx="560" cy="110" rx="110" ry="32"/><ellipse cx="700" cy="56" rx="90" ry="28"/><ellipse cx="420" cy="40" rx="100" ry="30"/></g>
        <path d="M${route.map((p) => p.join(' ')).join('L')}" fill="none" stroke="#c8553d" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/>
        <g transform="translate(730,500)"><circle r="34" fill="#fffaf0" stroke="${O}" stroke-width="4"/><path d="M0-26l8 26-8 26-8-26z" fill="#e2473b" stroke="${O}" stroke-width="2.500"/><path d="M-26 0l26-8 26 8-26 8z" fill="#f6c94a" stroke="${O}" stroke-width="2.500"/></g>
        ${AREAS.map(place).join('')}
        <g id="map-balloon" transform="translate(${at(here || 'village')[0] + 44},${at(here || 'village')[1] - 44})" pointer-events="none"><g class="bob">${balloon}</g></g>
      </g>
      <g data-close="1" class="hot" transform="translate(796,6)"><circle r="34" fill="#f7b0a3" stroke="${O}" stroke-width="5"/><path d="M-12-12l24 24M12-12l-24 24" stroke="${O}" stroke-width="8" stroke-linecap="round"/><circle r="40" fill="transparent" pointer-events="all"/></g></g>`,
    {}, stage.fx);
  sfx('whoosh');
  game.say('biscuit_travel');
  let flying = false;
  g.addEventListener('pointerdown', async (e) => {
    e.preventDefault();
    if (flying) return;
    const t = e.target.closest('[data-area],[data-close]');
    if (!t) return;
    const id = t.getAttribute('data-area');
    if (t.hasAttribute('data-close') || id === here) { sfx('pop'); g.remove(); return; }
    if (!id) { sfx('oops'); return; }
    flying = true;
    sfx('tada');
    const b = g.querySelector('#map-balloon'), [x0, y0] = at(here || 'village'), [x1, y1] = at(id);
    await tween(900, (k) => b.setAttribute('transform', `translate(${x0 + 44 + (x1 - x0) * k},${y0 - 44 + (y1 - y0) * k - Math.sin(Math.PI * k) * 40})`));
    g.remove();
    game.run(() => game.goto(AREAS.find((a) => a.id === id).scene, 'balloon'));
  });
}

/**
 * Show a big picture card over the scene (e.g. "more adventures coming soon",
 * "The End"), speak a line, and wait for a tap. `art` is SVG markup in a
 * 200 x 230 box.
 */
export async function showCard(art, lineId) {
  const g = S(`<rect width="1024" height="768" fill="rgba(29,21,48,.6)"/>
    <g transform="translate(312,200)"><rect x="-40" y="-40" width="480" height="400" rx="36" fill="#fffaf0" stroke="${O}" stroke-width="7"/>
      <g transform="translate(100,0)">${art}</g>
      <g class="pulse" style="transform-origin:200px 290px"><circle cx="200" cy="290" r="44" fill="#62b865" stroke="${O}" stroke-width="5"/>
        <path d="M180 290l14 15 28-32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g></g>`,
    { class: 'hot' }, stage.fx);
  sfx('chime');
  const tapped = new Promise((res) => setTimeout(() => g.addEventListener('pointerdown', (e) => { e.preventDefault(); res(); }), 700));
  if (lineId) say(lineId);
  await tapped;
  sfx('pop');
  g.remove();
}
