// Circle-wipe scene transition: a circle with a huge stroke acts as an iris.
import { stage } from './stage.js';
import { tween } from './svg.js';
import { sfx } from './sfx.js';

const FULL = 1400; // hole radius that uncovers the whole stage

function setHole(r) { stage.wipe.setAttribute('r', r + 1500); }

/** open=false closes the iris onto (cx,cy); open=true opens it from there. */
export async function wipe(open, cx = 512, cy = 384, ms = 420) {
  stage.wipe.setAttribute('cx', cx);
  stage.wipe.setAttribute('cy', cy);
  if (ms > 0) sfx('whoosh');
  if (ms <= 0) { setHole(open ? FULL : 0); return; }
  await tween(ms, (t) => setHole(open ? t * FULL : (1 - t) * FULL));
}
