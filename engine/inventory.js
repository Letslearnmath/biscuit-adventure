// Rolly the wagon: the inventory at the bottom of the screen.
// Items are dragged from the wagon onto hotspots that accept them.
import { game } from './game.js';
import { stage } from './stage.js';
import { el, S, O, tween, pick, flash, sparkles } from './svg.js';
import { draggable } from './drag.js';
import { dropTarget } from './hotspots.js';
import { saveState } from './save.js';
import { sfx } from './sfx.js';
import { ITEMS } from '../data/items.js';

const WX = 512, WY = 702;              // centre of the wagon bar on the stage
const SLOTS = [-108, 0, 108];          // item slot centres, relative to the wagon
const ITEM_S = 0.6, ITEM_Y = -28;     // item art is a 100 x 100 box, shown 62 units square

// Rolly drawn as an item bar: a wagon bed seen from the side with three
// cream-coloured wells, so items sit against the wagon and not over the scene.
const WAGON = `
  <path d="M176-14q40-8 46-46" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
  <circle cx="223" cy="-64" r="10" fill="#f6c94a" stroke="${O}" stroke-width="4"/>
  <circle cx="-118" cy="42" r="21" fill="#fff3d6" stroke="${O}" stroke-width="5"/><circle cx="-118" cy="42" r="7" fill="#f6c94a" stroke="${O}" stroke-width="3"/>
  <circle cx="118" cy="42" r="21" fill="#fff3d6" stroke="${O}" stroke-width="5"/><circle cx="118" cy="42" r="7" fill="#f6c94a" stroke="${O}" stroke-width="3"/>
  <rect x="-178" y="-42" width="356" height="84" rx="20" fill="#e2473b" stroke="${O}" stroke-width="5"/>
  <path d="M-160-35h320" stroke="#f4786a" stroke-width="7" stroke-linecap="round"/>
  ${SLOTS.map((x) => `<rect x="${x - 46}" y="-30" width="92" height="64" rx="14" fill="#fff3d6" stroke="${O}" stroke-width="3.500"/>`).join('')}`;

let wagon = null, wagonArt = null, itemLayer = null;

export function initInventory() {
  wagon = el('g', { id: 'wagon', transform: `translate(${WX},${WY})` }, stage.ui);
  wagonArt = S(WAGON, {}, wagon);
  itemLayer = el('g', {}, wagon);      // items sit in the wells, on top of the wagon
  renderInventory();
}

export const hasItem = (id) => game.state.inv.includes(id);

export function renderInventory() {
  itemLayer.textContent = '';
  game.state.inv.forEach((id, i) => {
    const item = ITEMS[id];
    if (!item) return;
    const x0 = SLOTS[i % SLOTS.length] - 50 * ITEM_S, y0 = ITEM_Y;
    const g = S(`${item.art}<rect width="100" height="100" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, itemLayer);
    const put = (dx, dy, s = ITEM_S) => g.setAttribute('transform', `translate(${x0 + dx},${y0 + dy}) scale(${s})`);
    put(0, 0);
    let dx = 0, dy = 0;
    draggable(g, {
      onTap() { sfx('pop'); if (!game.busy) game.run(() => game.say(item.line)); },
      onStart() { sfx('pop'); },
      onMove(mx, my) { dx = mx; dy = my - 20; put(dx - 19, dy - 19, 1); },   // grows to full size while dragged
      onDrop(pt) {
        const h = dropTarget(id, pt);
        if (h && !game.busy) {
          put(0, 0);
          game.run(() => h.accepts[id](game));
        } else {
          sfx('boing');
          tween(260, (t) => put(dx * (1 - t), dy * (1 - t)));
          if (!game.busy) game.run(() => game.say(pick(['biscuit_nothere_01', 'biscuit_nothere_02'])));
        }
      },
    });
  });
}

/** Give Biscuit an item: it flies from (x,y) into the wagon. */
export async function addItem(id, from = { x: 512, y: 300 }) {
  if (hasItem(id)) return;
  const slot = game.state.inv.length;
  const tx = WX + SLOTS[slot % SLOTS.length] - 50 * ITEM_S, ty = WY + ITEM_Y;
  const fly = S(ITEMS[id].art, {}, stage.fx);
  sfx('chime');
  sparkles(stage.fx, from.x, from.y, 8);
  await tween(700, (t) => {
    const x = from.x - 50 + (tx - from.x + 50) * t, y = from.y - 50 + (ty - from.y + 50) * t - Math.sin(t * Math.PI) * 120;
    fly.setAttribute('transform', `translate(${x},${y}) scale(${1.3 - (1.3 - ITEM_S) * t})`);
  });
  fly.remove();
  game.state.inv.push(id);
  saveState(game.state);
  renderInventory();
  sfx('rattle');
  flash(wagonArt, 'shake', 400);
}

export function removeItem(id) {
  game.state.inv = game.state.inv.filter((k) => k !== id);
  saveState(game.state);
  renderInventory();
}

/** The wagon bar rolls a little to the right and back, with a tiny bump. */
export function wiggleWagon(ms = 800) {
  if (!wagon) return Promise.resolve();
  return tween(ms, (t) => wagon.setAttribute('transform', `translate(${WX + Math.sin(t * Math.PI * 2) * 14},${WY - Math.abs(Math.sin(t * Math.PI * 4)) * 4})`), (t) => t);
}
export function showWagon(on) { if (wagon) wagon.style.display = on ? '' : 'none'; }
