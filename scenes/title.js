// Title screen: "Tap to Play!" (the tap also unlocks audio on iPad/iOS).
import { BISCUIT } from '../characters/biscuit.js';
import { O } from './parts.js';

const lantern = (x, y, s, c, delay) => `<g transform="translate(${x},${y}) scale(${s})"><g class="bob" style="animation-delay:-${delay}s;animation-duration:${3 + delay}s">
  <circle r="46" fill="url(#glowGold)" class="twinkle" style="animation-delay:-${delay}s"/>
  <rect x="-16" y="-22" width="32" height="44" rx="11" fill="${c}" stroke="${O}" stroke-width="3"/>
  <path d="M-16-8h32M-16 8h32" stroke="${O}" stroke-width="2" opacity=".5"/><rect x="-8" y="-28" width="16" height="7" rx="2" fill="${O}"/><rect x="-8" y="21" width="16" height="7" rx="2" fill="${O}"/></g></g>`;

const stars = Array.from({ length: 26 }, (_, i) => `<circle class="twinkle" cx="${(i * 197) % 1024}" cy="${(i * 83) % 300 + 10}" r="${1.5 + (i % 3)}" fill="#fff8d6" style="animation-delay:-${(i % 7) * 0.4}s"/>`).join('');

export const title = {
  ui: 'title',
  actors: [{ def: BISCUIT, x: 250, y: 706, scale: 1.5 }],
  art: () => `
    <rect width="1024" height="768" fill="url(#skyEve)"/>${stars}
    <path d="M0 560q180-110 380-40t340-30 304 20v258H0z" fill="#5b3f86"/>
    <path d="M0 640q260-80 520-20t504-30v178H0z" fill="#3d2a63"/>
    ${lantern(90, 140, 1, '#ff9d4a', 0.5)}${lantern(300, 330, 0.8, '#ffd54a', 1.2)}${lantern(480, 420, 1.1, '#ff7a6a', 0.2)}
    ${lantern(930, 150, 1.1, '#ffd54a', 1.8)}${lantern(880, 420, 0.9, '#ff9d4a', 0.9)}${lantern(40, 430, 0.7, '#ff7a6a', 1.5)}
    <text x="620" y="170" text-anchor="middle" font-size="128" fill="#ffd54a" stroke="${O}" stroke-width="12" stroke-linejoin="round" paint-order="stroke">Biscuit</text>
    <text x="620" y="250" text-anchor="middle" font-size="50" fill="#fff3d6" stroke="${O}" stroke-width="8" stroke-linejoin="round" paint-order="stroke">and the Lantern Festival</text>
    <g class="pulse" style="transform-origin:680px 470px">
      <circle cx="680" cy="470" r="96" fill="#ffd54a" stroke="${O}" stroke-width="7"/>
      <path d="M652 418v104l86-52z" fill="#fffaf0" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>
    </g>
    <text x="680" y="640" text-anchor="middle" font-size="56" fill="#fff3d6" stroke="${O}" stroke-width="8" stroke-linejoin="round" paint-order="stroke">Tap to Play!</text>
    <text x="1010" y="754" text-anchor="end" font-size="15" fill="#fff3d6" opacity=".75">Grown-ups: hold the gear (top right) for 3 seconds for settings</text>`,
};
