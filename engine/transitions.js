// Circle-wipe scene transition: a circle with a huge stroke acts as an iris.
import { stage } from './stage.js';
import { tween } from './svg.js';
import { sfx } from './sfx.js';

const FULL = 1400; // hole radius that uncovers the whole stage from any point
let hole = FULL;

function setHole(r) { hole = r; stage.wipe.setAttribute('r', r + 1500); }

/** Animate the iris to radius r around (cx,cy). Used for wipes and the spyglass view. */
export async function iris(r, cx = 512, cy = 384, ms = 420) {
  stage.wipe.setAttribute('cx', cx);
  stage.wipe.setAttribute('cy', cy);
  if (ms <= 0) { setHole(r); return; }
  const from = hole;
  await tween(ms, (t) => setHole(from + (r - from) * t));
}

/** open=false closes the iris onto (cx,cy); open=true opens it from there. */
export async function wipe(open, cx = 512, cy = 384, ms = 420) {
  if (ms > 0) sfx('whoosh');
  if (open) setHole(Math.min(hole, 0.01));
  await iris(open ? FULL : 0, cx, cy, ms);
}
