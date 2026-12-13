// Reusable bits of scenery, returned as SVG markup strings.
export const O = '#5a3a22';
export const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

/** A drifting cloud. dur = seconds to cross the sky, delay = head start in seconds. */
export function cloud(y, s, dur, delay) {
  return `<g transform="translate(0,${y}) scale(${s})"><g class="drift" style="animation-duration:${dur}s;animation-delay:-${delay}s" fill="#fff">
    <ellipse cx="0" cy="0" rx="60" ry="24"/><ellipse cx="-34" cy="8" rx="34" ry="18"/><ellipse cx="36" cy="8" rx="38" ry="18"/><ellipse cx="6" cy="-16" rx="30" ry="20"/></g></g>`;
}

/** A maple tree with a gently swaying crown; (x,y) is the base of the trunk. */
export function maple(x, y, s = 1, delay = 0) {
  const blobs = [[-30, -96, 36, '#f08a2c'], [30, -98, 38, '#e8622c'], [0, -132, 42, '#f6b23c']];
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-9" y="-72" width="18" height="76" rx="5" fill="#8a5a34" ${st}/>
    <g class="sway" style="transform-origin:0px -70px;animation-delay:-${delay}s">
      ${blobs.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r + 2}" fill="${O}"/>`).join('')}
      ${blobs.map(([cx, cy, r, c]) => `<circle cx="${cx}" cy="${cy}" r="${r - 2}" fill="${c}"/>`).join('')}
    </g></g>`;
}

/** A tuft of swaying grass. */
export function tuft(x, y, delay = 0) {
  return `<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:-${delay}s;animation-duration:2.6s">
    <path d="M${x - 12} ${y}q2-18-4-26M${x} ${y}q0-22 2-32M${x + 12} ${y}q-2-18 6-24" fill="none" stroke="#5fae4a" stroke-width="5" stroke-linecap="round"/></g>`;
}

/** A small envelope centred on (x,y). */
export function envelope(x, y, rot = 0, s = 1) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-22" y="-14" width="44" height="28" rx="3" fill="#fffaf0" stroke="${O}" stroke-width="2.500"/><path d="M-22-13L0 4 22-13" fill="none" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/></g>`;
}

/** A simple house front; (x,y) is the bottom centre of the wall. */
export function house(x, y, w, h, wall, roof) {
  return `<path d="M${x - w / 2 - 22} ${y - h + 6}L${x} ${y - h - 96}L${x + w / 2 + 22} ${y - h + 6}Z" fill="${roof}" ${st} stroke-width="5"/>
    <rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="6" fill="${wall}" ${st} stroke-width="5"/>`;
}

/** A parcel box centred on (x,y). */
export function parcel(x, y, w = 50, h = 38, rot = 0) {
  return `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="#d9a066" stroke="${O}" stroke-width="3"/><path d="M0 ${-h / 2}v${h}" stroke="#b9793f" stroke-width="6"/></g>`;
}
