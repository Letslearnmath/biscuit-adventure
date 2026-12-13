// Areas for the parent menu's "jump to" list. `flags` and `inv` are what a
// player would already have on arriving there. Set ready:true as areas are built.
export const AREAS = [
  { name: 'Maple Hollow Village', scene: 'square', ready: true, flags: { introDone: true } },
  { name: 'Seaside Cliffs', scene: 'cliffs', ready: true, flags: { introDone: true, talkedPip: true, mailSortDone: true, houseNumbersDone: true, hasCoastMap: true, cliffsOpen: true } },
  { name: 'Sky Islands', ready: false },
  { name: 'Meadow Hills', ready: false },
  { name: 'Under the Hills', ready: false },
  { name: 'The Night Garden', ready: false },
];
