// Quest flags: tiny key/value store that saves and refreshes the scene on change.
import { game } from './game.js';
import { saveState } from './save.js';

const listeners = [];
export function onFlagChange(fn) { listeners.push(fn); }

export function flag(name) { return !!game.flags[name]; }

export function setFlag(name, value = true) {
  if (game.flags[name] === value) return;
  game.flags[name] = value;
  saveState(game.state);
  listeners.forEach((fn) => fn(name, value));
}
