// Scene manager. A scene is data:
//   { art(game) -> SVG markup, ui:'scene'|'title', ground, scale,
//     entries:{ default:[x,dir], <fromSceneId>:[x,dir] },   // where Biscuit appears
//     actors:[{ def, x, y, scale, slot, when?(game) }], hotspots:[...],
//     area:'village', outdoor:true   // which area this is; outdoor scenes show the balloon button
//     update(root, game)   // sync art with quest flags
//     next(game)           // id of the hotspot to hint at when idle
//     onEnter(game, from)  // optional scripted arrival }
// Art may contain <g id="slot-biscuit"> / other slots to control layering.
import { game } from './game.js';
import { stage } from './stage.js';
import { el, S, clamp, tween } from './svg.js';
import { createPuppet } from './puppet.js';
import { mountHotspots, unmountHotspots, refreshHotspots, showGlow } from './hotspots.js';
import { wipe } from './transitions.js';
import { uiMode, setTravelButton } from './ui.js';
import { idle } from './idle.js';
import { saveState } from './save.js';
import { stopSpeech, setVoice } from './speech.js';
import { sfx } from './sfx.js';
import { wiggleWagon } from './inventory.js';
import { BISCUIT, ROLLY } from '../characters/biscuit.js';

const defs = {};
let cur = null, puppets = [];

export function registerScenes(map) { Object.assign(defs, map); }
export const currentScene = () => (cur ? cur.id : null);

export function refreshScene() {
  if (!cur) return;
  if (cur.def.update) cur.def.update(game.root, game);
  refreshHotspots();
  setTravelButton(!!cur.def.outdoor && !!game.flags.balloonTravel);
}

function teardown() {
  puppets.forEach((p) => p.destroy());
  puppets = [];
  unmountHotspots();
  stage.scene.textContent = '';
  game.biscuit = null; game.actors = {}; game.talkers = {}; game.root = null;
}

export async function gotoScene(id, from = cur ? cur.id : null) {
  const def = defs[id];
  if (!def) { console.warn('Unknown scene', id); return; }
  stopSpeech();
  if (cur) {
    const b = game.biscuit;
    await wipe(false, b ? clamp(b.x, 60, 964) : 512, b ? b.y - 70 : 384);
    teardown();
  } else await wipe(false, 512, 384, 0);

  cur = { id, def };
  const root = game.root = S(def.art(game), { id: `scene-${id}` }, stage.scene);

  for (const a of def.actors || []) {
    if (a.when && !a.when(game)) continue;
    if (a.def.voice) setVoice(a.def.id, a.def.voice);
    const slot = (a.slot && root.querySelector(a.slot)) || root;
    const p = createPuppet(a.def, slot).setPos(a.x, a.y, a.scale || 1).face(a.dir || 1);
    game.actors[a.def.id] = game.talkers[a.def.id] = p;
    puppets.push(p);
  }

  let bx = 512, by = 384;
  if (def.entries) {
    const [x, dir] = def.entries[from] || def.entries.default;
    const slot = root.querySelector('#slot-biscuit') || el('g', {}, root);
    const s = def.scale || 0.8;
    const rolly = S(ROLLY, {}, slot);
    const b = createPuppet(BISCUIT, slot).setPos(x, def.ground, s).face(dir);
    let rx = x - dir * 86 * s, nudge = 0, hopY = 0;
    const placeRolly = (d) => rolly.setAttribute('transform', `translate(${(rx + nudge).toFixed(1)},${(def.ground + hopY).toFixed(1)}) scale(${s * d},${s})`);
    placeRolly(dir);
    b.follow = (px, d) => { rx += (px - d * 86 * s - rx) * 0.18; placeRolly(d); };
    b.node.addEventListener('pointerdown', () => { sfx('boing'); b.react('bounce'); });
    b.rollRolly = (ms) => tween(ms, (t) => { nudge = Math.sin(t * Math.PI * 2) * 16 * s; hopY = -Math.abs(Math.sin(t * Math.PI * 4)) * 5 * s; placeRolly(b.dir); }, (t) => t);
    game.biscuit = game.talkers.biscuit = b;
    puppets.push(b);
    bx = x; by = def.ground - 70;
  }

  if (def.update) def.update(root, game);
  mountHotspots(def, root);
  if (def.area) { game.currentArea = def.area; game.flags[`visited_${def.area}`] = true; }
  setTravelButton(!!def.outdoor && !!game.flags.balloonTravel);
  uiMode(def.ui || 'scene');
  if (def.ui !== 'title') { game.state.scene = id; saveState(game.state); }
  armIdle();
  await wipe(true, bx, by);
  if (def.onEnter) await def.onEnter(game, from);
}

/** Rolly squeaks and rolls back and forth a little: the small wagon behind Biscuit and the wagon bar together. */
game.rollRolly = async () => {
  sfx('squeak'); setTimeout(() => sfx('squeak'), 380);
  await Promise.all([game.biscuit && game.biscuit.rollRolly ? game.biscuit.rollRolly(800) : null, wiggleWagon(800)]);
};

/** Idle hints for exploring: glow the next useful hotspot, then a spoken nudge. */
export function armIdle() {
  idle.set(
    () => { if (cur && cur.def.next) { const h = cur.def.next(game); if (h) showGlow(h); } },
    () => { if (cur && cur.def.ui !== 'title' && cur.def.next && cur.def.next(game)) game.run(() => game.say('biscuit_nudge_01')); },
  );
}

/** Hide/show the scene while a puzzle covers the stage. */
export function setSceneVisible(on) { stage.scene.style.display = on ? '' : 'none'; }
