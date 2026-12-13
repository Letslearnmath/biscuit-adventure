// Inventory items. Art is drawn in a 100 x 100 box. `line` is spoken on tap.
const O = '#5a3a22';

export const ITEMS = {
  coastMap: {
    name: 'Coast Map',
    line: 'item_coastmap',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round">
      <path d="M14 22q36-12 72 0v60q-36-12-72 0z" fill="#f6e2c0"/>
      <path d="M22 42q9-8 18 0t18 0 18 0" fill="none" stroke="#4ab0e8" stroke-width="4"/>
      <path d="M30 60l10 10m0-10l-10 10" fill="none" stroke="#e2473b" stroke-width="4.500"/>
      <path d="M46 66q12-12 28-4" fill="none" stroke-dasharray="3 6"/>
    </g>`,
  },
  spyglass: {
    name: 'Spyglass',
    line: 'item_spyglass',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round" transform="rotate(-35 50 50)">
      <rect x="8" y="39" width="34" height="22" rx="4" fill="#c98f2c"/><rect x="38" y="35" width="30" height="30" rx="4" fill="#f6c94a"/>
      <rect x="64" y="30" width="26" height="40" rx="5" fill="#c98f2c"/><path d="M90 35v30" stroke="#9be7ff" stroke-width="6" stroke-linecap="round"/>
    </g>`,
  },
  lantern: {
    name: 'Lantern',
    line: 'item_lantern',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round">
      <path d="M38 22q12-18 24 0" fill="none"/><rect x="30" y="22" width="40" height="10" rx="3" fill="#5b6b7a"/>
      <rect x="32" y="32" width="36" height="46" rx="8" fill="#ffe9a0"/><path d="M50 42q9 11 0 26q-9-15 0-26z" fill="#ff9d4a" stroke-width="2.500"/>
      <rect x="28" y="78" width="44" height="10" rx="3" fill="#5b6b7a"/>
    </g>`,
  },
};
