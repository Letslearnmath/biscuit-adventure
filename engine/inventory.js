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

const WX = 512, WY = 704;              // wagon position on the stage
const SLOTS = [-120, 0, 120];          // item slot centres, relative to the wagon
const ITEM_Y = -108, ITEM_S = 0.8;     // item art is a 100x100 box

const WAGON = `
  <path d="M196-8q44-8 52-52" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
  <circle cx="250" cy="-66" r="10" fill="#f6c94a" stroke="${O}" stroke-width="4"/>
  <rect x="-204" y="-30" width="408" height="58" rx="14" fill="#e2473b" stroke="${O}" stroke-width="5"/>
  <rect x="-204" y="-30" width="408" height="15" rx="7.5" fill="#f4786a" stroke="${O}" stroke-width="5"/>
  <path d="M-150 4h300" stroke="#b8322a" stroke-width="5" stroke-linecap="round"/>
  <g><circle cx="-128" cy="34" r="27" fill="#fff3d6" stroke="${O}" stroke-width="5"/><circle cx="-128" cy="34" r="9" fill="#f6c94a" stroke="${O}" stroke-width="3"/></g>
  <g><circle cx="128" cy="34" r="27" fill="#fff3d6" stroke="${O}" stroke-width="5"/><circle cx="128" cy="34" r="9" fill="#f6c94a" stroke="${O}" stroke-width="3"/></g>`;

let wagon = null, itemLayer = null;

export function initInventory() {
  wagon = el('g', { id: 'wagon', transform: `translate(${WX},${WY})` }, stage.ui);
  itemLayer = el('g', {}, wagon);      // items sit behind the wagon's front panel
  S(WAGON, {}, wagon);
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
      onMove(mx, my) { dx = mx; dy = my; put(dx, dy, 1); },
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
  flash(wagon.lastChild, 'shake', 400);
}

export function removeItem(id) {
  game.state.inv = game.state.inv.filter((k) => k !== id);
  saveState(game.state);
  renderInventory();
}

export function showWagon(on) { if (wagon) wagon.style.display = on ? '' : 'none'; }
