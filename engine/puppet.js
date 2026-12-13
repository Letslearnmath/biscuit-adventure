// SVG puppets. A character definition is { id, markup } where the markup is
// drawn with its feet at (0,0) and uses these part classes:
//   p-breathe (whole figure), p-head, p-eyes, p-ear, p-tail, p-arm,
//   p-mouth-closed, p-mouth-open
// The puppet adds idle life (breathing, blinks, ear twitches, tail swishes),
// a talking mouth, tap reactions and hop-walking.
import { el, rand, pick, flash } from './svg.js';
import { sfx } from './sfx.js';

export function createPuppet(def, parent) {
  const root = el('g', { class: 'puppet' }, parent);
  const flip = el('g', {}, root);
  const react = el('g', { class: 'p-react' }, flip);
  react.innerHTML = def.markup;
  const ears = [...react.querySelectorAll('.p-ear')];
  let x = 0, y = 0, s = 1, dir = 1, alive = true, talkT = null, walkId = 0;
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); };

  const place = (dy = 0) => {
    root.setAttribute('transform', `translate(${x.toFixed(1)},${(y + dy).toFixed(1)}) scale(${s})`);
    flip.setAttribute('transform', `scale(${dir},1)`);
  };
  const blink = () => {
    react.classList.add('blink');
    later(() => react.classList.remove('blink'), 130);
    later(blink, rand(2000, 6000));
  };
  const twitch = () => {
    if (ears.length) flash(pick(ears), 'twitch', 360);
    later(twitch, rand(4000, 9000));
  };
  later(blink, rand(800, 3000));
  later(twitch, rand(2000, 6000));

  const p = {
    node: root, who: def.id, follow: null,
    get x() { return x; }, get y() { return y; }, get dir() { return dir; }, get scale() { return s; },
    setPos(nx, ny, ns = s) { x = nx; y = ny; s = ns; place(); return p; },
    face(d) { dir = d < 0 ? -1 : 1; place(); return p; },
    /** Hold a pose class on the figure, e.g. sleep(true) keeps the eyes shut. */
    sleep(on) { react.classList.toggle('asleep', !!on); return p; },
    /** Mouth flaps while `on` is true. */
    talk(on) {
      clearInterval(talkT); talkT = null;
      react.classList.remove('mouth-open');
      if (on && alive) talkT = setInterval(() => react.classList.toggle('mouth-open', Math.random() > 0.35), 150);
    },
    /** 'bounce' | 'dance' | 'tilt' | 'wave' */
    react(kind) {
      if (kind === 'tilt') return flash(react, 'tilt', 1000);
      if (kind === 'wave') return flash(react, 'wave', 1500);
      return flash(react, `react-${kind}`, kind === 'dance' ? 1300 : 500);
    },
    /** Hop-walk to x. Resolves when there (or when another walk replaces it). */
    walkTo(tx, speed = 430) {
      const my = ++walkId, x0 = x, dist = Math.abs(tx - x0);
      if (dist < 6) return Promise.resolve();
      p.face(tx - x0);
      const ms = (dist / speed) * 1000, hops = Math.max(1, Math.round(dist / 70));
      let lastHop = -1;
      return new Promise((res) => {
        const t0 = performance.now();
        const tick = (now) => {
          if (!alive || my !== walkId) return res();
          const t = Math.min(1, (now - t0) / ms);
          x = x0 + (tx - x0) * t;
          const ph = t * hops, hop = Math.floor(ph);
          if (hop !== lastHop && t < 1) { lastHop = hop; sfx('step'); }
          place(-Math.abs(Math.sin(ph * Math.PI)) * 16 * s);
          if (p.follow) p.follow(x, dir);
          if (t < 1) requestAnimationFrame(tick); else { place(); res(); }
        };
        requestAnimationFrame(tick);
      });
    },
    destroy() {
      alive = false; clearInterval(talkT);
      timers.forEach(clearTimeout); timers.clear();
      root.remove();
    },
  };
  place();
  return p;
}
