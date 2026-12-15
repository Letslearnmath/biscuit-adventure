// Auto-save to localStorage. The game still runs if storage is unavailable.
const KEY = 'biscuit-lantern-festival-v1';

export function freshState() {
  return { v: 1, tier: 1, scene: 'square', flags: {}, inv: [], steps: {}, settings: { captions: true, volume: 0.8, trim: true } };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.v === 1) return { ...freshState(), ...s, settings: { ...freshState().settings, ...(s.settings || {}) } };
    }
  } catch (e) { /* private mode or corrupt save: start fresh */ }
  return freshState();
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}
