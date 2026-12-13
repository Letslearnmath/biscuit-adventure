// The shared game context. Engine modules and scene scripts all talk through
// this object; main.js fills it in at boot. Keeping it import-free avoids
// circular module dependencies.
export const game = {
  state: null,      // saved state: { v, tier, scene, flags, inv, steps, settings }
  flags: null,      // alias of state.flags
  biscuit: null,    // Biscuit's puppet in the current scene
  actors: {},       // other puppets in the current scene, by id
  talkers: {},      // who -> puppet whose mouth moves when that speaker talks
  root: null,       // current scene's root <g>
  busy: false,      // true while a scripted sequence is running
};
