// Background download of every recording, so each line plays instantly (and offline) once
// the game has been open for a while on Wi-Fi. The game never waits for this: it starts after
// the first tap, fetches two files at a time, and lines in the area you are in come first.
// The service worker saves each file it downloads (sw.js); files already saved are skipped,
// so after the first full run a launch only re-checks recordings that are still missing.
import { game } from './game.js';
import { voiceFiles } from '../data/voiceFiles.js';
import { noteRecording } from './speech.js';

const WORKERS = 2;
let queue = null;
export const preloadStatus = { total: 0, done: 0, saved: 0 };

// Lines in the current area first, then the lines every area shares, then words, numbers and
// letter sounds, then everything else.
function next() {
  let best = -1, rank = 9;
  for (let i = 0; i < queue.length && rank > 0; i++) {
    const a = queue[i].area;
    const r = a === game.currentArea ? 0 : a === 'common' ? 1 : a === 'shared' ? 2 : 3;
    if (r < rank) { rank = r; best = i; }
  }
  return best < 0 ? null : queue.splice(best, 1)[0];
}

async function getOne(file) {
  const url = `audio/${file}`;
  try {
    if (window.caches && await caches.match(url)) return true;        // already saved
    const r = await fetch(url);
    if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) return false;
    await r.arrayBuffer();                                              // let the download finish (the service worker saves it)
    return true;
  } catch (e) { return false; }
}

async function worker() {
  for (let item = next(); item; item = next()) {
    const ok = await getOne(item.file);
    preloadStatus.done++;
    if (ok) { preloadStatus.saved++; if (!item.file.includes('/')) noteRecording(item.file.replace(/\.mp3$/, '')); }
  }
}

// Wait (briefly) until the service worker controls the page, so the files are saved for offline play.
function swReady() {
  const sw = navigator.serviceWorker;
  if (!sw || location.protocol === 'file:' || sw.controller) return Promise.resolve();
  return new Promise((res) => { sw.addEventListener('controllerchange', res, { once: true }); setTimeout(res, 15000); });
}

/** Call once, after the first tap. Safe to call again (does nothing). */
export function startPreload(delayMs = 4000) {
  if (queue) return;
  const conn = navigator.connection;
  if (conn && conn.saveData) return;                                   // the device asked for less data use
  try { queue = voiceFiles(); } catch (e) { return; }
  preloadStatus.total = queue.length;
  setTimeout(() => swReady().then(() => { for (let i = 0; i < WORKERS; i++) worker(); }), delayMs);
}
