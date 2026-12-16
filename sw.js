// Service worker: makes the game installable and fully playable offline.
// Strategy: pre-cache the whole app on install, then serve from cache first
// and refresh each file in the background (updates show on the next launch).
// When you add a new file (scene, puzzle, data), add it to SHELL and bump VERSION.
const VERSION = 'v12-voice-preload';
const CACHE = 'biscuit-' + VERSION;
const SHELL = [
  './',
  'characters/bea.js',
  'characters/biscuit.js',
  'characters/clementine.js',
  'characters/fennimore.js',
  'characters/moe.js',
  'characters/ollie.js',
  'characters/pip.js',
  'characters/rosie.js',
  'css/style.css',
  'data/areas.js',
  'data/dialogue/cliffs.js',
  'data/dialogue/common.js',
  'data/dialogue/garden.js',
  'data/dialogue/meadow.js',
  'data/dialogue/sky.js',
  'data/dialogue/under.js',
  'data/dialogue/village.js',
  'data/foods.js',
  'data/items.js',
  'data/pictures.js',
  'data/voiceFiles.js',
  'data/words.js',
  'engine/dialogue.js',
  'engine/drag.js',
  'engine/game.js',
  'engine/hotspots.js',
  'engine/idle.js',
  'engine/inventory.js',
  'engine/main.js',
  'engine/parentMenu.js',
  'engine/preload.js',
  'engine/puppet.js',
  'engine/puzzles.js',
  'engine/quests.js',
  'engine/save.js',
  'engine/scenes.js',
  'engine/sfx.js',
  'engine/speech.js',
  'engine/stage.js',
  'engine/svg.js',
  'engine/transitions.js',
  'engine/ui.js',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/icon.svg',
  'index.html',
  'manifest.json',
  'puzzles/beeCount.js',
  'puzzles/cloudMap.js',
  'puzzles/glowFlowers.js',
  'puzzles/houseNumbers.js',
  'puzzles/mailSort.js',
  'puzzles/makeChange.js',
  'puzzles/openSign.js',
  'puzzles/recipeCards.js',
  'puzzles/sandbagBalance.js',
  'puzzles/signalLight.js',
  'puzzles/stairSteps.js',
  'puzzles/stationSigns.js',
  'puzzles/trackBuilder.js',
  'scenes/cliffs.js',
  'scenes/garden.js',
  'scenes/intro.js',
  'scenes/meadow.js',
  'scenes/parts.js',
  'scenes/sky.js',
  'scenes/title.js',
  'scenes/under.js',
  'scenes/village.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('biscuit-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    // Recorded audio dropped into /audio/ is cached the first time it is fetched.
    const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(fresh); return hit; }
    return (await fresh) || new Response('', { status: 504, statusText: 'Offline' });
  }));
});
