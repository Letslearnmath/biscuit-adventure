// Always-there controls: the big replay-speech button and the grown-ups'
// corner icon (press and hold for 3 seconds to open the parent menu).
import { stage } from './stage.js';
import { el, S, O, flash } from './svg.js';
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

/** Ollie's balloon map: tap a visited area to fly there. */
export function showTravelMap() {
  const here = game.currentArea;
  const cell = (a, i) => {
    const x = 60 + (i % 3) * 190, y = 70 + Math.floor(i / 3) * 190, open = a.ready && game.flags[`visited_${a.id}`];
    return `<g data-area="${open ? a.id : ''}" class="${open ? 'hot' : ''}" transform="translate(${x},${y})">
      <circle cx="70" cy="70" r="76" fill="${open ? '#e6f6ff' : '#e4dccf'}" stroke="${a.id === here ? '#62b865' : O}" stroke-width="${a.id === here ? 11 : 5}"/>
      ${open ? `<g transform="translate(14,14) scale(1.12)">${a.icon}</g>` : `<text x="70" y="96" text-anchor="middle" font-size="76" fill="#b8ab96">?</text>`}
      <circle cx="70" cy="70" r="80" fill="transparent" pointer-events="all"/></g>`;
  };
  const g = S(`<rect width="1024" height="768" fill="rgba(29,21,48,.6)" pointer-events="all"/>
    <g transform="translate(182,110)"><rect width="660" height="500" rx="40" fill="#fffaf0" stroke="${O}" stroke-width="7"/>
      ${AREAS.map(cell).join('')}
      <g data-close="1" class="hot" transform="translate(640,20)"><circle r="34" fill="#f7b0a3" stroke="${O}" stroke-width="5"/><path d="M-12-12l24 24M12-12l-24 24" stroke="${O}" stroke-width="8" stroke-linecap="round"/><circle r="40" fill="transparent" pointer-events="all"/></g></g>`,
    {}, stage.fx);
  sfx('whoosh');
  game.say('biscuit_travel');
  g.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const t = e.target.closest('[data-area],[data-close]');
    if (!t) return;
    const id = t.getAttribute('data-area');
    if (t.hasAttribute('data-close') || id === here) { sfx('pop'); g.remove(); return; }
    if (!id) { sfx('oops'); return; }
    g.remove();
    sfx('tada');
    game.run(() => game.goto(AREAS.find((a) => a.id === id).scene, 'balloon'));
  });
}

/**
 * Show a big picture card over the scene (e.g. "more adventures coming soon"),
 * speak a line, and wait for a tap. `art` is SVG markup in a 300 x 200 box.
 */
export async function showCard(art, lineId) {
  const g = S(`<rect width="1024" height="768" fill="rgba(29,21,48,.6)"/>
    <g transform="translate(312,200)"><rect x="-40" y="-40" width="480" height="400" rx="36" fill="#fffaf0" stroke="${O}" stroke-width="7"/>
      <g transform="translate(50,0)">${art}</g>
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
