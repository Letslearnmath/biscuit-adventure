// Hotspot system. A hotspot is data:
//   { id, rect:[x,y,w,h], when?(game), arrow?:'left'|'right'|'up'|'down', walkX?, walk?:false,
//     surprise?(game, root)          -> tap-for-fun, fires instantly, never blocks
//     goto?:'sceneId' | say?:'lineId'|[ids] | puzzle?:'id' | do?(game)  -> the action
//     accepts?: { itemId: async (game) => {} }   -> items that can be dropped here }
// Later hotspots sit on top of earlier ones.
import { game } from './game.js';
import { el, S, clamp, O } from './svg.js';
import { hitRect } from './drag.js';
import { idle } from './idle.js';

let layer = null, def = null, live = [], glowEl = null;

export function mountHotspots(sceneDef, root) {
  def = sceneDef;
  layer = el('g', { class: 'hotspots' }, root);
  refreshHotspots();
}
export function unmountHotspots() { layer = null; def = null; live = []; glowEl = null; }

export function refreshHotspots() {
  if (!layer) return;
  layer.textContent = ''; glowEl = null;
  live = (def.hotspots || []).filter((h) => !h.when || h.when(game));
  for (const h of live) {
    const [x, y, w, hh] = h.rect;
    if (h.arrow) {
      S(`<g class="arrow"><path d="M-36-17h36v-23l42 40-42 40v-23h-36z" fill="#ffd54a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>`,
        { transform: `translate(${x + w / 2},${y + hh / 2}) rotate(${{ right: 0, left: 180, up: -90, down: 90 }[h.arrow] || 0})` }, layer);
    }
    const r = el('rect', { x, y, width: w, height: hh, fill: 'transparent', 'pointer-events': 'all', class: 'hot' }, layer);
    r.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(h); });
  }
}

async function tap(h) {
  if (h.surprise) {
    if (h.running) return;
    h.running = true;
    try { await h.surprise(game, game.root); } catch (e) { console.error(e); } finally { h.running = false; }
    return;
  }
  game.run(async () => {
    if (game.biscuit && h.walk !== false) {
      await game.biscuit.walkTo(h.walkX !== undefined ? h.walkX : clamp(h.rect[0] + h.rect[2] / 2, 70, 954));
    }
    if (h.do) await h.do(game);
    else if (h.say) await game.say(h.say);
    else if (h.goto) await game.goto(h.goto);
    else if (h.puzzle) await game.puzzle(h.puzzle);
  });
}

/** Which live hotspot accepts this item at this point? */
export function dropTarget(itemId, pt) {
  const i = hitRect(pt, live.map((h) => (h.accepts && h.accepts[itemId] ? h.rect : null)), 40);
  return i < 0 ? null : live[i];
}

export function showGlow(id) {
  clearGlow();
  const h = live.find((k) => k.id === id);
  if (!h || !layer) return;
  const [x, y, w, hh] = h.rect;
  glowEl = el('ellipse', { cx: x + w / 2, cy: y + hh / 2, rx: w / 2 + 12, ry: hh / 2 + 12, fill: 'url(#glowGold)', stroke: '#ffe066', 'stroke-width': 7, class: 'hintglow' });
  glowEl.style.transformBox = 'fill-box';
  glowEl.style.transformOrigin = '50% 50%';
  layer.insertBefore(glowEl, layer.firstChild);
}
export function clearGlow() { if (glowEl) { glowEl.remove(); glowEl = null; } }
idle.onReset = clearGlow;
