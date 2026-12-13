// Inactivity timer: after 15 s a gentle hint, after 30 s a spoken nudge.
// The clock restarts on every touch and whenever speech ends, never fires
// while something is being said or a scripted sequence is running, and the
// spoken nudge happens at most once until the player touches the screen again.
let t1 = null, t2 = null, soft = null, strong = null, spoken = false;

function fire(which) {
  if (idle.blocked && idle.blocked()) {          // busy or talking: check again shortly
    const again = setTimeout(() => fire(which), 4000);
    if (which === 1) t1 = again; else t2 = again;
    return;
  }
  if (which === 1) { if (soft) soft(); return; }
  if (spoken) return;
  spoken = true;
  if (strong) strong();
}

export const idle = {
  onReset: null,
  blocked: null,   // () => true while hints must wait (set at boot)
  /** set(softHint, strongHint): handlers for 15 s and 30 s of no input. */
  set(a, b) { soft = a; strong = b; spoken = false; this.reset(); },
  /** Restart the clock. Only a real touch (user = true) allows another spoken nudge. */
  reset(user = false) {
    clearTimeout(t1); clearTimeout(t2);
    if (user) spoken = false;
    if (user && this.onReset) this.onReset();
    t1 = setTimeout(() => fire(1), 15000);
    t2 = setTimeout(() => fire(2), 30000);
  },
};

document.addEventListener('pointerdown', () => idle.reset(true), true);
