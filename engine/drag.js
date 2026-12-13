// Pointer-event drag helper for touch and mouse. A press that barely moves
// counts as a tap.
import { stage } from './stage.js';

/**
 * draggable(node, { onTap, onStart, onMove(dx, dy, pt), onDrop(pt) })
 * Returns a function that removes the behaviour.
 */
export function draggable(node, h) {
  node.style.cursor = 'grab';
  const down = (e) => {
    if (h.enabled && !h.enabled()) return;
    e.preventDefault();
    const p0 = stage.pt(e);
    let moved = false;
    try { node.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const p = stage.pt(ev), dx = p.x - p0.x, dy = p.y - p0.y;
      if (!moved && Math.hypot(dx, dy) < 12) return;
      if (!moved) { moved = true; if (h.onStart) h.onStart(); }
      h.onMove(dx, dy, p);
    };
    const up = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', up);
      try { node.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (moved) h.onDrop(stage.pt(ev)); else if (h.onTap) h.onTap();
    };
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
  };
  node.addEventListener('pointerdown', down);
  return () => node.removeEventListener('pointerdown', down);
}

/** Index of the rect [x,y,w,h] containing pt (grown by `pad`), nearest centre wins; -1 if none. */
export function hitRect(pt, rects, pad = 30) {
  let best = -1, bestD = Infinity;
  rects.forEach((r, i) => {
    if (!r) return;
    if (pt.x < r[0] - pad || pt.x > r[0] + r[2] + pad || pt.y < r[1] - pad || pt.y > r[1] + r[3] + pad) return;
    const d = Math.hypot(pt.x - (r[0] + r[2] / 2), pt.y - (r[1] + r[3] / 2));
    if (d < bestD) { bestD = d; best = i; }
  });
  return best;
}
