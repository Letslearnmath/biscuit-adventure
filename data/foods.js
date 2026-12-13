// Food pictures for Recipe Cards and Make Change, each in a 100 x 100 box.
// name / plural are the words used on order cards (kept short and decodable
// where possible).
import { PICS } from './pictures.js';

const apple = (c) => `<path d="M50 30q-4-12 4-18" fill="none"/><path d="M50 30q-26-12-32 14q-4 30 18 44q8 4 14 0q6 4 14 0q22-14 18-44q-6-26-32-14z" fill="${c}"/><path d="M56 16q10-8 18-2q-8 10-18 2z" fill="#6dbb5a"/>`;

export const FOODS = {
  apple: { name: 'apple', plural: 'apples', color: 'red', art: apple('#e2473b') },
  gapple: { name: 'apple', plural: 'apples', color: 'green', art: apple('#7ed67e') },
  egg: { name: 'egg', plural: 'eggs', art: `<path d="M50 12q-26 8-28 44q0 30 28 32q28-2 28-32q-2-36-28-44z" fill="#fff6e6"/><path d="M38 36q4-10 12-12" fill="none" stroke="#fff" stroke-width="5"/>` },
  nut: { name: 'nut', plural: 'nuts', art: `<path d="M50 22v-10" fill="none"/><path d="M28 44q0 34 22 44q22-10 22-44z" fill="#d9a066"/><path d="M24 46q0-24 26-24t26 24z" fill="#8a5a34"/>` },
  bun: { name: 'bun', plural: 'buns', art: `<path d="M14 62q0-36 36-36t36 36q0 10-10 10H24q-10 0-10-10z" fill="#e8a85a"/><path d="M34 40q4 8 0 14M50 36q4 8 0 14M66 40q4 8 0 14" fill="none" stroke="#fffaf0" stroke-width="4"/>` },
  fig: { name: 'fig', plural: 'figs', art: `<path d="M50 14q-6 16-18 28q-12 14-4 30q8 14 22 14t22-14q8-16-4-30q-12-12-18-28z" fill="#7a4f8a"/><path d="M44 62q6 6 12 0" fill="none" stroke="#b08ac0" stroke-width="3"/>` },
  ham: { name: 'ham', plural: 'ham', art: `<path d="M74 36l14-12" stroke="#fff6e6" stroke-width="9"/><circle cx="90" cy="22" r="7" fill="#fff6e6"/><path d="M20 60q0-30 30-34q30 0 32 26q0 28-32 30q-30 0-30-22z" fill="#f08aa6"/><ellipse cx="52" cy="56" rx="14" ry="12" fill="#f8c6d2"/>` },
  jam: { name: 'jam', plural: 'jam', art: `<rect x="28" y="30" width="44" height="56" rx="10" fill="#c8324a"/><rect x="26" y="18" width="48" height="14" rx="4" fill="#f6c94a"/><rect x="36" y="48" width="28" height="20" rx="3" fill="#fffaf0"/>` },
  plum: { name: 'plum', plural: 'plums', art: `<path d="M50 28q2-10 10-14" fill="none"/><path d="M60 14q12-2 14 8q-10 4-14-8z" fill="#6dbb5a"/><circle cx="50" cy="58" r="30" fill="#8a5fb0"/><path d="M36 46q4-8 12-10" fill="none" stroke="#b9a0d6" stroke-width="5"/>` },
  cherries: { name: 'cherries', plural: 'cherries', art: `<path d="M34 62Q40 30 56 14Q62 34 70 58" fill="none"/><path d="M56 14q12-6 20 2q-10 8-20-2z" fill="#6dbb5a"/><circle cx="32" cy="68" r="18" fill="#e2473b"/><circle cx="70" cy="66" r="18" fill="#e2473b"/>` },
  fish: { name: 'fish', plural: 'fish', art: PICS.fish },
  chip: { name: 'chip', plural: 'chips', art: PICS.chip },
  carrot: { name: 'carrot', plural: 'carrots', art: `<path d="M44 28q-8-14 2-18q4 8 2 18zM52 26q4-14 14-10q-4 10-10 14z" fill="#6dbb5a"/><path d="M34 30q22-6 30 6q10 26-14 52q-26-24-16-58z" fill="#ff8a3a"/><path d="M40 46h12M44 62h10" fill="none" stroke="#d96a1f" stroke-width="3"/>` },
};

/** SVG markup for a food picture, top-left at (x,y), `size` units square. */
export function food(id, x = 0, y = 0, size = 100) {
  return `<g transform="translate(${x},${y}) scale(${size / 100})" stroke="#5a3a22" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${FOODS[id] ? FOODS[id].art : ''}</g>`;
}
