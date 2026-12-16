// Boot: wire the engine together, register content, show the title screen.
import { game } from './game.js';
import { initStage, stage } from './stage.js';
import { loadState, saveState } from './save.js';
import { onFlagChange, flag, setFlag } from './quests.js';
import { say } from './dialogue.js';
import { registerLines } from './dialogue.js';
import { onTalk, unlockSpeech, isSpeaking } from './speech.js';
import { startPreload } from './preload.js';
import { sfx, unlockAudio } from './sfx.js';
import { registerScenes, gotoScene, refreshScene } from './scenes.js';
import { registerPuzzles, runPuzzle } from './puzzles.js';
import { initInventory } from './inventory.js';
import { initUI } from './ui.js';
import { applySettings } from './parentMenu.js';
import { idle } from './idle.js';

// ---- content (add new locations here; the engine needs no changes) ----
import commonLines from '../data/dialogue/common.js';
import villageLines from '../data/dialogue/village.js';
import cliffsLines from '../data/dialogue/cliffs.js';
import skyLines from '../data/dialogue/sky.js';
import meadowLines from '../data/dialogue/meadow.js';
import underLines from '../data/dialogue/under.js';
import gardenLines from '../data/dialogue/garden.js';
import { title } from '../scenes/title.js';
import { intro } from '../scenes/intro.js';
import villageScenes from '../scenes/village.js';
import cliffsScenes from '../scenes/cliffs.js';
import skyScenes from '../scenes/sky.js';
import meadowScenes from '../scenes/meadow.js';
import underScenes from '../scenes/under.js';
import gardenScenes from '../scenes/garden.js';
import mailSort from '../puzzles/mailSort.js';
import houseNumbers from '../puzzles/houseNumbers.js';
import stairSteps from '../puzzles/stairSteps.js';
import signalLight from '../puzzles/signalLight.js';
import sandbagBalance from '../puzzles/sandbagBalance.js';
import cloudMap from '../puzzles/cloudMap.js';
import openSign from '../puzzles/openSign.js';
import recipeCards from '../puzzles/recipeCards.js';
import makeChange from '../puzzles/makeChange.js';
import beeCount from '../puzzles/beeCount.js';
import trackBuilder from '../puzzles/trackBuilder.js';
import stationSigns from '../puzzles/stationSigns.js';
import glowFlowers from '../puzzles/glowFlowers.js';

registerLines(commonLines);
registerLines(villageLines);
registerLines(cliffsLines);
registerLines(skyLines);
registerLines(meadowLines);
registerLines(underLines);
registerLines(gardenLines);
registerScenes({ title, intro, ...villageScenes, ...cliffsScenes, ...skyScenes, ...meadowScenes, ...underScenes, ...gardenScenes });
registerPuzzles([mailSort, houseNumbers, stairSteps, signalLight, sandbagBalance, cloudMap, openSign, recipeCards, makeChange, beeCount, trackBuilder, stationSigns, glowFlowers]);

// ---- game context ----
game.state = loadState();
game.flags = game.state.flags;
game.say = say;
game.sfx = sfx;
game.goto = gotoScene;
game.puzzle = runPuzzle;
game.flag = flag;
game.setFlag = setFlag;
/** Run a scripted sequence; taps on story hotspots are ignored until it ends. */
game.run = async (fn) => {
  if (game.busy) return;
  game.busy = true;
  try { await fn(); } catch (e) { console.error(e); } finally { game.busy = false; idle.reset(); }
};

initStage();
initInventory();
initUI();
applySettings();
onTalk((who, on) => { const p = game.talkers[who]; if (p) p.talk(on); if (!on) idle.reset(); });
idle.blocked = () => (game.busy && !game.inPuzzle) || isSpeaking() || !stage.parent.hidden;
onFlagChange(refreshScene);

// ---- title screen: the first tap unlocks audio and speech (needed on iPad) ----
// A press that began on the settings icon (or inside the parent menu) is never a "tap to play":
// after a 3-second hold the menu covers the icon, so the release lands somewhere else.
let started = false, pressOnMenu = false;
const onMenu = (t) => !!(t && t.closest && (t.closest('#gear') || t.closest('#parent')));
document.addEventListener('pointerdown', (e) => { pressOnMenu = onMenu(e.target) || !stage.parent.hidden; }, true);
function start(e) {
  if (started || pressOnMenu || !stage.parent.hidden || onMenu(e.target)) return;
  started = true;
  unlockAudio();
  unlockSpeech();
  startPreload();   // download every recording in the background
  sfx('tada');
  if (game.biscuit === null && game.actors.biscuit) game.actors.biscuit.react('dance');
  game.run(async () => {
    await new Promise((r) => setTimeout(r, 500));
    // a brand-new game opens with the story of why Biscuit sets out
    const fresh = !game.flags.introSeen && !game.flags.introDone;
    await gotoScene(fresh ? 'intro' : game.state.scene || 'square', 'title');
  });
}
stage.root.addEventListener('click', start);
// Audio contexts can be suspended when the app is backgrounded; any tap wakes them.
document.addEventListener('pointerup', () => { if (started) unlockAudio(); });
window.addEventListener('pagehide', () => saveState(game.state));

gotoScene('title');

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
window.__game = game; // handy for debugging in the console
