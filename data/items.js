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
  honey: {
    name: 'Honey Jar',
    line: 'item_honey',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round">
      <rect x="26" y="34" width="48" height="52" rx="12" fill="#f6a52c"/><rect x="24" y="20" width="52" height="16" rx="5" fill="#fffaf0"/>
      <path d="M50 46l12 7v14l-12 7-12-7v-14z" fill="#ffd54a"/>
    </g>`,
  },
  muffin: {
    name: 'Carrot Muffin',
    line: 'item_muffin',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round">
      <path d="M28 56h44l-7 32H35z" fill="#f08aa6"/><path d="M38 58l3 28M50 58v28M62 58l-3 28" fill="none" stroke-width="2.500"/>
      <path d="M22 56q-4-18 12-22q4-16 20-14q16 0 20 16q12 6 6 20z" fill="#e8a85a"/>
      <path d="M44 26q4-10 12-6q-2 10-12 6z" fill="#ff8a3a"/><path d="M52 18q2-8 8-8" fill="none" stroke="#6dbb5a"/>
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
