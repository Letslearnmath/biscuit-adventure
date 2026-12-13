// The six areas of the world. Used by the parent menu ("jump to") and by
// Ollie's balloon map (fast travel between visited areas).
//   scene: where you land   ready: is it built yet
//   flags / inv: what a player already has on first arriving (for "jump to")
//   icon: picture for the balloon map, drawn in a 100 x 100 box
const O = '#5a3a22';
const s = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const VILLAGE = { introDone: true, talkedPip: true, mailSortDone: true, houseNumbersDone: true, hasCoastMap: true, cliffsOpen: true, visited_village: true };
const CLIFFS = { ...VILLAGE, seenCliffs: true, talkedClem: true, stairStepsDone: true, lampIntro: true, signalLightDone: true, hasSpyglass: true, hasLantern: true, skyOpen: true, visited_cliffs: true };

const SKY = { ...CLIFFS, talkedOllie: true, sandbagDone: true, mapIntro: true, cloudMapDone: true, balloonTravel: true, visited_sky: true };

const MEADOW = { ...SKY, talkedRosie: true, openSignDone: true, recipeDone: true, changeDone: true, honeyRequested: true, talkedBea: true, beeCountDone: true, hasHoney: true, honeyGiven: true, hasMuffin: true, muffinGiven: true, visited_meadow: true };
const UNDER = { ...MEADOW, lanternHung: true, talkedMoe: true, trackDone: true, signsDone: true, gardenOpen: true, visited_under: true };

export const AREAS = [
  { id: 'village', name: 'Maple Hollow Village', scene: 'square', ready: true, map: [170, 236], flags: { introDone: true },
    icon: `<rect x="44" y="58" width="6" height="26" fill="#8a5a34" ${s}/><circle cx="34" cy="46" r="18" fill="#f08a2c" ${s}/><circle cx="58" cy="44" r="18" fill="#e8622c" ${s}/><circle cx="46" cy="28" r="20" fill="#f6b23c" ${s}/><path d="M60 62l16-14 16 14v24H60z" fill="#fbe7c1" ${s}/><path d="M56 64l20-18 20 18" fill="none" stroke="#c8553d" stroke-width="6" stroke-linecap="round"/>` },
  { id: 'cliffs', name: 'Seaside Cliffs', scene: 'cliffs', ready: true, map: [640, 262], flags: VILLAGE,
    icon: `<path d="M6 84q12-10 24 0t24 0 24 0 16 0" fill="none" stroke="#4ab0e8" stroke-width="6" stroke-linecap="round"/><path d="M36 80L42 30h16l6 50z" fill="#fffaf0" ${s}/><path d="M40 46h20l1 12H39z" fill="#e2473b"/><rect x="40" y="16" width="20" height="16" rx="3" fill="#ffe9a0" ${s}/><path d="M36 18l14-12 14 12z" fill="#e2473b" ${s}/>` },
  { id: 'sky', name: 'Sky Islands', scene: 'dock', ready: true, map: [410, 96], flags: CLIFFS, inv: ['spyglass', 'lantern'],
    icon: `<circle cx="50" cy="38" r="30" fill="#ff9d4a" ${s}/><path d="M50 8q-18 30 0 60q18-30 0-60z" fill="#ffd54a" ${s} stroke-width="3"/><path d="M34 64l6 14M66 64l-6 14" stroke="${O}" stroke-width="3"/><rect x="38" y="76" width="24" height="16" rx="3" fill="#a8713f" ${s}/>` },
  { id: 'meadow', name: 'Meadow Hills', scene: 'meadow', ready: true, map: [470, 404], flags: SKY, inv: ['spyglass', 'lantern'],
    icon: `<path d="M4 76q24-30 48-10t44-14v40H4z" fill="#8fd16f" ${s}/><circle cx="76" cy="26" r="13" fill="#ffd54a" ${s}/><rect x="26" y="44" width="40" height="26" rx="5" fill="#3fb5b0" ${s}/><rect x="32" y="50" width="18" height="10" rx="2" fill="#fffaf0" ${s} stroke-width="3"/><circle cx="36" cy="72" r="6" fill="#333"/><circle cx="58" cy="72" r="6" fill="#333"/>` },
  { id: 'under', name: 'Under the Hills', scene: 'burrow', ready: true, map: [300, 462], flags: MEADOW, inv: ['spyglass', 'lantern'],
    icon: `<path d="M6 86q44-76 88 0z" fill="#8fd16f" ${s}/><path d="M32 86V62q0-20 18-20t18 20v24z" fill="#2a2030" ${s}/><circle cx="50" cy="60" r="12" fill="#fff3b0"/><rect x="45" y="52" width="10" height="16" rx="4" fill="#ffb347" ${s} stroke-width="3"/>` },
  { id: 'garden', name: 'The Night Garden', scene: 'garden', ready: true, map: [130, 440], flags: UNDER, inv: ['spyglass'],
    icon: `<circle cx="50" cy="50" r="46" fill="#2b2260"/><circle cx="72" cy="26" r="10" fill="#fff3b0"/><circle cx="24" cy="22" r="2" fill="#fff"/><circle cx="40" cy="14" r="1.500" fill="#fff"/><path d="M50 88V58" stroke="#4f9d52" stroke-width="6" stroke-linecap="round"/>
      <circle cx="50" cy="48" r="18" fill="#ffd54a" opacity=".5"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="36" rx="7" ry="11" transform="rotate(${a} 50 48)" fill="#ff9ec4" ${s} stroke-width="2.500"/>`).join('')}<circle cx="50" cy="48" r="7" fill="#ffd54a" ${s} stroke-width="2.500"/>` },
];
