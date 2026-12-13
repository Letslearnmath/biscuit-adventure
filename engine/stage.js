// The fixed 4:3 stage (1024 x 768 units), scaled to fit and letterboxed.
export const W = 1024, H = 768;
const $ = (id) => document.getElementById(id);

export const stage = {
  root: $('stage'), svg: $('svg'),
  scene: $('L-scene'), puzzle: $('L-puzzle'), ui: $('L-ui'), fx: $('L-fx'),
  wipe: $('wipe'), captions: $('captions'), parent: $('parent'),
  /** Convert a pointer event to stage units. */
  pt(e) {
    const r = this.svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  },
};

function fit() {
  const w = Math.min(window.innerWidth, (window.innerHeight * W) / H);
  stage.root.style.width = `${w}px`;
  stage.root.style.height = `${(w * H) / W}px`;
  stage.root.style.fontSize = `${(w / W) * 16}px`; // HTML overlays scale with the stage via em
}

export function initStage() {
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 250));
  // Tablet hardening: no zoom, no menus, no selection, no rubber-banding.
  const stop = (e) => e.preventDefault();
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dblclick', 'selectstart', 'dragstart']) {
    document.addEventListener(ev, stop, { passive: false });
  }
  document.addEventListener('touchmove', (e) => { if (!e.target.closest || !e.target.closest('.pm')) e.preventDefault(); }, { passive: false });
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('paused', document.hidden));
}
