// Captain Clementine the Capybara, lighthouse keeper. Stout and calm, yellow
// rain hat, striped scarf. Feet at (0,0).
const O = '#5a3a22', FUR = '#b98a5a', DARK = '#8a6238', LIGHT = '#e0bf90';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const CLEMENTINE = {
  id: 'clementine',
  voice: { pitch: 0.75, rate: 0.85 },
  markup: `
<g class="p-breathe">
  <ellipse cx="-28" cy="-8" rx="20" ry="10" fill="${DARK}" ${st}/><ellipse cx="28" cy="-8" rx="20" ry="10" fill="${DARK}" ${st}/>
  <path d="M-68-12q-14-102 68-110q82 8 68 110q-68 16-136 0z" fill="${FUR}" ${st}/>
  <ellipse cx="0" cy="-48" rx="38" ry="36" fill="${LIGHT}"/>
  <ellipse cx="-66" cy="-58" rx="13" ry="24" transform="rotate(14 -66 -58)" fill="${FUR}" ${st}/>
  <g class="p-arm" style="transform-origin:62px -76px"><ellipse cx="66" cy="-58" rx="13" ry="24" transform="rotate(-14 66 -58)" fill="${FUR}" ${st}/></g>
  <path d="M26-104l12 48h-24l-6-44z" fill="#2f4f8f" ${st}/><path d="M22-78h17M24-66h17" stroke="#fff" stroke-width="5"/>
  <g class="p-head" style="transform-origin:0px -112px">
    <path d="M-52-168q0-18 52-18q52 0 52 18v36q0 30-52 30q-52 0-52-30z" fill="${FUR}" ${st}/>
    <path d="M-38-142h76v18q0 16-38 16q-38 0-38-16z" fill="#c99c6c" ${st} stroke-width="3"/>
    <ellipse cx="0" cy="-138" rx="15" ry="9" fill="${O}"/><circle cx="-6" cy="-138" r="2.200" fill="#b98a5a"/><circle cx="6" cy="-138" r="2.200" fill="#b98a5a"/>
    <g class="p-eyes" style="transform-origin:0px -158px">
      <circle cx="-33" cy="-158" r="6" fill="#3a2412"/><circle cx="-31" cy="-160" r="2" fill="#fff"/>
      <circle cx="33" cy="-158" r="6" fill="#3a2412"/><circle cx="35" cy="-160" r="2" fill="#fff"/>
    </g>
    <path d="M-42-166q9-5 18-1M42-166q-9-5-18-1" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    <path class="p-mouth-closed" d="M-10-120q10 6 20 0" fill="none" ${st} stroke-width="3.500"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-119" rx="10" ry="6.500" fill="#7a2f2f" ${st} stroke-width="3"/></g>
    <path d="M-50-114q50 20 100 0v16q-50 20-100 0z" fill="#2f4f8f" ${st}/><path d="M-30-103l4 15M-8-98l1 15M14-98l-2 15M36-104l-4 15" stroke="#fff" stroke-width="5"/>
    <path d="M-74-176q74 26 148 0q-10-14-28-18h-92q-18 4-28 18z" fill="#f6b91f" ${st}/>
    <path d="M-46-188q0-42 46-42q46 0 46 42z" fill="#ffd23f" ${st}/>
    <g class="p-ear" style="transform-origin:-44px -180px"><circle cx="-48" cy="-186" r="11" fill="${DARK}" ${st}/></g>
    <g class="p-ear" style="transform-origin:44px -180px"><circle cx="48" cy="-186" r="11" fill="${DARK}" ${st}/></g>
  </g>
</g>`,
};
