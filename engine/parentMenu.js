// Parent / teacher menu: grade tier, captions, volume, reset, jump to area.
import { game } from './game.js';
import { stage } from './stage.js';
import { saveState, freshState } from './save.js';
import { speechSettings, stopSpeech } from './speech.js';
import { setSfxVolume, sfx } from './sfx.js';
import { AREAS } from '../data/areas.js';

const TIERS = [[1, 'Kindergarten'], [2, '1st grade'], [3, '2nd grade']];

export function applySettings() {
  const s = game.state.settings;
  speechSettings.captions = s.captions;
  speechSettings.volume = s.volume;
  speechSettings.trim = s.trim !== false;
  setSfxVolume(s.volume);
  stage.captions.classList.toggle('off', !s.captions);
}

export function openParentMenu() {
  stopSpeech();
  const box = stage.parent, st = game.state;
  const draw = () => {
    box.innerHTML = `<div class="pm">
      <button class="close" data-a="close">Close</button>
      <h1>Grown-ups' menu</h1>
      <h2>Grade level</h2>
      <div class="row">${TIERS.map(([n, name]) => `<button data-tier="${n}" class="${st.tier === n ? 'sel' : ''}">${name}</button>`).join('')}</div>
      <div class="cols">
        <div><h2>Captions</h2>
          <div class="row"><button data-cap="1" class="${st.settings.captions ? 'sel' : ''}">On</button><button data-cap="0" class="${st.settings.captions ? '' : 'sel'}">Off</button></div></div>
        <div><h2>Recorded voices</h2>
          <div class="row"><button data-trim="1" class="${st.settings.trim !== false ? 'sel' : ''}">Skip silence</button><button data-trim="0" class="${st.settings.trim !== false ? '' : 'sel'}">Play in full</button></div></div>
      </div>
      <h2>Volume</h2>
      <div class="row"><input type="range" min="0" max="1" step="0.05" value="${st.settings.volume}" data-vol></div>
      <h2>Jump to an area</h2>
      <div class="row">${AREAS.map((a, i) => `<button data-area="${i}" ${a.ready ? '' : 'disabled'}>${a.name}</button>`).join('')}</div>
      <h2>Progress</h2>
      <div class="row"><button class="warn" data-a="reset">Reset progress</button></div>
      <small>Grade changes apply from the next puzzle. Jumping or resetting returns to the title screen.</small>
    </div>`;
  };
  draw();
  box.hidden = false;
  box.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.tier) { st.tier = +b.dataset.tier; }
    else if (b.dataset.cap) { st.settings.captions = b.dataset.cap === '1'; }
    else if (b.dataset.trim) { st.settings.trim = b.dataset.trim === '1'; }
    else if (b.dataset.area) {
      const a = AREAS[+b.dataset.area];
      st.scene = a.scene; Object.assign(st.flags, a.flags || {});
      (a.inv || []).forEach((id) => { if (!st.inv.includes(id)) st.inv.push(id); });
      saveState(st); location.reload(); return;
    } else if (b.dataset.a === 'reset') {
      if (b.dataset.sure) {
        const f = freshState(); f.tier = st.tier; f.settings = st.settings;
        game.state = f; game.flags = f.flags;   // so the autosave on page-hide keeps the fresh state
        saveState(f); location.reload(); return;
      }
      b.dataset.sure = '1'; b.textContent = 'Tap again to erase all progress'; return;
    } else if (b.dataset.a === 'close') { box.hidden = true; box.innerHTML = ''; saveState(st); return; }
    saveState(st); applySettings(); draw();
  };
  box.oninput = (e) => {
    if (e.target.matches('[data-vol]')) { st.settings.volume = +e.target.value; applySettings(); }
  };
  box.onchange = (e) => { if (e.target.matches('[data-vol]')) { saveState(st); sfx('chime'); } };
}
