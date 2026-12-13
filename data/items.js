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
};
