// Puzzle framework. Every puzzle module is a template with a common interface:
//   id, rounds, intro (line id), startStep?, speaker? (who gives the instructions),
//   actors?: [{ def, x, y, scale }]   extra puppets shown during the puzzle
//   background()            -> SVG markup behind the puzzle
//   generate(tier, step)    -> builds and stores a fresh round from the banks
//   mount(layer, api)       -> draws the round; calls api.answer(value) on each try;
//                              returns { wrong(a), step(a), scaffold(level), celebrate(), nudge() }
//   prompt(roundIndex)      -> the instruction: segments, or { segs, after(say) }
//   check(answer)           -> true (round solved) | 'more' (right, keep going) | false
//   hint(level)             -> { segs, after?(say) }  level 1 = spoken hint,
//                              2 = stronger scaffold, 3 = only the right choice is left
// `after(say)` lets a line continue as a timed sequence (count aloud, flash sounds);
// say(segs, who?) resolves false as soon as the child does something else.
// The framework owns rounds, misses, hints, adaptive difficulty and celebration.
// There is no way to fail: every round ends in success.
import { game } from './game.js';
import { stage } from './stage.js';
import { el, S, O, pick, sparkles, wait } from './svg.js';
import { createPuppet } from './puppet.js';
import { speak, stopSpeech, setReplay, setVoice } from './speech.js';
import { say, L } from './dialogue.js';
import { sfx } from './sfx.js';
import { idle } from './idle.js';
import { saveState } from './save.js';
import { uiMode } from './ui.js';
import { setSceneVisible, armIdle } from './scenes.js';
import { BISCUIT } from '../characters/biscuit.js';

const registry = {};
export function registerPuzzles(list) { list.forEach((p) => { registry[p.id] = p; }); }

const CHEERS = ['biscuit_cheer_01', 'biscuit_cheer_02', 'biscuit_cheer_03', 'biscuit_cheer_04'];
const OOPS = ['biscuit_oops_01', 'biscuit_oops_02', 'biscuit_oops_03'];
const STAR = 'M0-20L6-7 20-6 9 4 12 18 0 11-12 18-9 4-20-6-6-7Z';
const ABORT = Symbol('abort');

/** Run a puzzle. Resolves true if completed, false if the child left early. */
export async function runPuzzle(id) {
  const P = registry[id];
  const layer = stage.puzzle;
  const tier = game.state.tier, key = `${id}:${tier}`;
  const who = P.speaker || 'biscuit';
  let step = game.state.steps[key] || P.startStep || 1;
  let streak = 0, missRounds = 0, aborted = false, pending = null, seq = 0;

  game.inPuzzle = true;
  setSceneVisible(false);
  uiMode('puzzle');
  layer.textContent = '';
  S(P.background(), {}, layer);
  const savedTalkers = { ...game.talkers };
  const extras = (P.actors || []).map((a) => {
    if (a.def.voice) setVoice(a.def.id, a.def.voice);
    const p = createPuppet(a.def, layer).setPos(a.x, a.y, a.scale || 1);
    game.talkers[a.def.id] = p;
    return p;
  });
  const roundLayer = el('g', {}, layer);
  const stars = [];
  for (let i = 0; i < P.rounds; i++) {
    stars.push(el('path', { d: STAR, transform: `translate(984,${118 + i * 50})`, fill: 'rgba(255,255,255,.55)', stroke: O, 'stroke-width': 3 }, layer));
  }
  const helper = createPuppet(BISCUIT, layer).setPos(84, 756, 0.62);
  helper.node.addEventListener('pointerdown', () => { sfx('boing'); helper.react('bounce'); });
  game.talkers.biscuit = helper;
  const exit = S(`<circle r="38" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M16 0h-30M-2-14l-14 14 14 14" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    { transform: 'translate(56,56)', class: 'hot' }, layer);
  exit.addEventListener('pointerdown', (e) => { e.preventDefault(); aborted = true; seq++; sfx('pop'); stopSpeech(); if (pending) pending(ABORT); });

  // Speak a line (segments or { segs, after }) as a cancellable sequence.
  // `pre` is a short lead-in always spoken by Biscuit.
  const talk = async (line, pre) => {
    const my = ++seq;
    const h = Array.isArray(line) ? { segs: line } : line;
    const sayAs = (w, segs) => (my === seq ? speak(w, segs) : Promise.resolve(false));
    let lead = pre || [];
    if (lead.length && who !== 'biscuit') { if (!(await sayAs('biscuit', lead))) return; lead = []; }
    const segs = [...lead, ...(h.segs || [])];
    if (segs.length && !(await sayAs(who, segs))) return;
    if (h.after) await h.after((s, w = who) => sayAs(w, s));
  };

  const api = {
    answer(a) { if (pending) pending(a); },
    say: (segs, w = 'biscuit') => { seq++; return speak(w, segs); },
    sparkle: (x, y) => sparkles(stage.fx, x, y),
    tier, round: 0,
  };

  for (let r = 0; r < P.rounds && !aborted; r++) {
    game.round = P.generate(tier, step);   // also exposed for the Scrapbook and debugging
    api.round = r;
    roundLayer.textContent = '';
    const view = P.mount(roundLayer, api);
    const prompt = () => talk(P.prompt(r));
    api.replay = prompt;
    setReplay(prompt);
    idle.set(() => view.nudge && view.nudge(), prompt);
    if (r === 0) talk(P.prompt(0), [L(P.intro)]); else prompt();
    let level = 0, misses = 0, notes = 0;
    for (;;) {
      const a = await new Promise((res) => { pending = res; });
      pending = null;
      if (a === ABORT) break;
      seq++;
      const res = P.check(a);
      if (res === true) break;
      if (res === 'more') {            // a correct step in a multi-step round
        level = 0;
        stopSpeech();
        sfx('note', notes++);
        if (view.step) view.step(a);
        continue;
      }
      // ---- a miss: silly, kind reaction and a hint that gets stronger ----
      misses++;
      level = Math.min(level + 1, 3);
      sfx('oops');
      helper.react('tilt');
      if (view.wrong) view.wrong(a);
      if (view.scaffold) view.scaffold(level);
      talk(P.hint(level), [L(pick(OOPS))]);
    }
    if (aborted) break;
    // ---- success ----
    stopSpeech();
    sfx('chime'); sfx('sparkle');
    stars[r].setAttribute('fill', '#ffd54a');
    sparkles(stage.fx, 984, 118 + r * 50, 6, 40);
    helper.react('bounce');
    if (view.celebrate) await view.celebrate();
    await speak('biscuit', [L(pick(CHEERS))], { noReplay: true });
    if (misses === 0) { streak++; missRounds = 0; if (streak >= 3 && step < 3) { step++; streak = 0; } }
    else { streak = 0; missRounds++; if (missRounds >= 2 && step > 1) { step--; missRounds = 0; } }
  }

  game.state.steps[key] = step;
  saveState(game.state);
  setReplay(null);
  if (!aborted) {
    roundLayer.textContent = '';
    sfx('tada');
    sparkles(stage.fx, 512, 330, 14, 220);
    helper.react('dance');
    extras.forEach((p) => p.react('bounce'));
    await say('biscuit_meowtastic');
    await wait(300);
  }
  helper.destroy();
  extras.forEach((p) => p.destroy());
  layer.textContent = '';
  game.talkers = savedTalkers;
  game.inPuzzle = false;
  setSceneVisible(true);
  uiMode('scene');
  armIdle();
  return !aborted;
}
