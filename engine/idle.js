// Inactivity timer: after 15 s a gentle hint, after 30 s a spoken nudge.
let t1 = null, t2 = null, soft = null, strong = null;

export const idle = {
  onReset: null,
  /** set(softHint, strongHint): handlers for 15 s and 30 s of no input. */
  set(a, b) { soft = a; strong = b; this.reset(); },
  reset() {
    clearTimeout(t1); clearTimeout(t2);
    if (this.onReset) this.onReset();
    t1 = setTimeout(() => soft && soft(), 15000);
    t2 = setTimeout(() => strong && strong(), 30000);
  },
};

document.addEventListener('pointerdown', () => idle.reset(), true);
