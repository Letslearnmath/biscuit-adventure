// Bea the Bee, honey-stand keeper. Round, fuzzy, tiny gingham kerchief.
// She hovers: the puppet's (0,0) is the ground below her.
const O = '#5a3a22';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const BEA = {
  id: 'bea',
  voice: { pitch: 1.3, rate: 1.08 },
  markup: `
<g class="bob" style="animation-duration:1.600s">
<g class="p-breathe">
  <g class="p-wing" style="transform-origin:-18px -112px"><ellipse cx="-44" cy="-134" rx="30" ry="18" transform="rotate(30 -44 -134)" fill="#e6f6ff" opacity=".85" ${st} stroke-width="3"/></g>
  <g class="p-wing" style="transform-origin:18px -112px"><ellipse cx="44" cy="-134" rx="30" ry="18" transform="rotate(-30 44 -134)" fill="#e6f6ff" opacity=".85" ${st} stroke-width="3"/></g>
  <path d="M0-28l-8-14h16z" fill="${O}"/>
  <ellipse cx="0" cy="-78" rx="44" ry="40" fill="#ffd23f" ${st}/>
  <path d="M-36-56q36 16 72 0M-42-74q42 16 84 0" fill="none" stroke="#5a3a22" stroke-width="11" stroke-linecap="round"/>
  <ellipse cx="-42" cy="-76" rx="8" ry="13" fill="#5a3a22"/><g class="p-arm" style="transform-origin:40px -84px"><ellipse cx="42" cy="-76" rx="8" ry="13" fill="#5a3a22"/></g>
  <g class="p-head" style="transform-origin:0px -106px">
    <path d="M-14-150q-6-18-18-20M14-150q6-18 18-20" fill="none" ${st} stroke-width="3.500"/><circle cx="-33" cy="-171" r="5" fill="${O}"/><circle cx="33" cy="-171" r="5" fill="${O}"/>
    <circle cx="0" cy="-126" r="32" fill="#ffd23f" ${st}/>
    <g class="p-eyes" style="transform-origin:0px -130px">
      <ellipse cx="-12" cy="-130" rx="6" ry="8" fill="#3a2412"/><circle cx="-10" cy="-133" r="2.300" fill="#fff"/>
      <ellipse cx="12" cy="-130" rx="6" ry="8" fill="#3a2412"/><circle cx="14" cy="-133" r="2.300" fill="#fff"/>
    </g>
    <ellipse cx="-22" cy="-118" rx="6" ry="4" fill="#ff9d7a" opacity=".8"/><ellipse cx="22" cy="-118" rx="6" ry="4" fill="#ff9d7a" opacity=".8"/>
    <path class="p-mouth-closed" d="M-7-114q7 6 14 0" fill="none" ${st} stroke-width="3.500"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-112" rx="7" ry="6" fill="#7a2f2f" ${st} stroke-width="3"/></g>
    <path d="M-30-140q30-22 60 0q-4-22-30-24q-26 2-30 24z" fill="#e2473b" ${st} stroke-width="3"/>
    <path d="M-18-150l8-8M-4-154l6-8M10-154l8-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  </g>
</g></g>`,
};

/** A small worker bee, about 60 units wide, centred on (0,0). Used in Bee Count. */
export const beeArt = (s = 1) => `<g transform="scale(${s})" stroke="${O}" stroke-width="${(s < 0.7 ? 1.8 : 3) / s}" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="-8" cy="-18" rx="14" ry="9" transform="rotate(-24 -8 -18)" fill="#e6f6ff" opacity=".9"/><ellipse cx="10" cy="-18" rx="14" ry="9" transform="rotate(24 10 -18)" fill="#e6f6ff" opacity=".9"/>
  <ellipse cx="0" cy="0" rx="26" ry="18" fill="#ffd23f"/><path d="M-6-17v34M8-16v32" stroke="#5a3a22" stroke-width="${s < 0.7 ? 5 : 7}"/>
  <circle cx="17" cy="-4" r="2.800" fill="#3a2412" stroke="none"/></g>`;
