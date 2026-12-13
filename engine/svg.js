// Small SVG, timing and random helpers shared by the whole game.
export const NS = 'http://www.w3.org/2000/svg';
export const O = '#5a3a22'; // storybook outline colour

/** Create an SVG element with attributes, optionally appended to a parent. */
export function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}

/** Turn an SVG markup string into a <g> holding it. */
export function S(markup, attrs = {}, parent) {
  const g = el('g', attrs, parent);
  g.innerHTML = markup;
  return g;
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const rand = (a, b) => a + Math.random() * (b - a);
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** requestAnimationFrame tween. step(t) gets eased 0..1. */
export function tween(ms, step, ease = (t) => t * t * (3 - 2 * t)) {
  return new Promise((res) => {
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      step(ease(t));
      if (t < 1) requestAnimationFrame(tick); else res();
    };
    requestAnimationFrame(tick);
  });
}

/**
 * Web Animations helper for SVG parts. `origin` is a CSS transform-origin
 * relative to the element's own box (e.g. '50% 100%'). Resolves when done;
 * quietly skips the motion on browsers without the API.
 */
export function anim(node, keyframes, opts = {}) {
  const { origin = '50% 50%', ...timing } = opts;
  if (!node || !node.animate) return wait(timing.duration || 0);
  node.style.transformBox = 'fill-box';
  node.style.transformOrigin = origin;
  const a = node.animate(keyframes, { duration: 500, easing: 'ease-in-out', ...timing });
  return new Promise((res) => { a.onfinish = a.oncancel = res; });
}

/** Add a CSS animation class for a while, then remove it. */
export function flash(node, cls, ms) {
  if (!node) return wait(0);
  node.classList.remove(cls);
  void node.getBoundingClientRect();
  node.classList.add(cls);
  return wait(ms).then(() => node.classList.remove(cls));
}

/** Burst of sparkles at a point in a layer. */
export function sparkles(layer, x, y, n = 8, spread = 70) {
  const cols = ['#ffd54a', '#fff3b0', '#ff9ec4', '#9be7ff'];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, d = rand(spread * 0.4, spread);
    const wrap = el('g', { transform: `translate(${x + Math.cos(a) * d},${y + Math.sin(a) * d})` }, layer);
    const s = el('path', { d: 'M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4Z', fill: pick(cols), class: 'spark' }, wrap);
    s.style.animationDelay = `${i * 30}ms`;
    setTimeout(() => wrap.remove(), 1100);
  }
}
