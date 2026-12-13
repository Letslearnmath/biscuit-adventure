// Ollie the Otter, balloon pilot. Sleek, goggles pushed up on his forehead,
// red scarf. Feet at (0,0).
const O = '#5a3a22', FUR = '#8a5a3c', DARK = '#6e4429', CREAM = '#f0d9b5';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const OLLIE = {
  id: 'ollie',
  voice: { pitch: 1.25, rate: 1.0 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:-30px -16px"><path d="M-30-30q-56 10-66-34q10-10 20 2q8 20 46 6z" fill="${DARK}" ${st}/></g>
  <ellipse cx="-18" cy="-8" rx="17" ry="10" fill="${DARK}" ${st}/><ellipse cx="18" cy="-8" rx="17" ry="10" fill="${DARK}" ${st}/>
  <path d="M-40-10q-10-112 40-124q50 12 40 124q-40 12-80 0z" fill="${FUR}" ${st}/>
  <ellipse cx="0" cy="-54" rx="24" ry="42" fill="${CREAM}"/>
  <ellipse cx="-40" cy="-66" rx="10" ry="22" transform="rotate(16 -40 -66)" fill="${FUR}" ${st}/>
  <g class="p-arm" style="transform-origin:38px -84px"><ellipse cx="40" cy="-66" rx="10" ry="22" transform="rotate(-16 40 -66)" fill="${FUR}" ${st}/></g>
  <path d="M-20-112l-30 26 10 12 28-22z" fill="#e2473b" ${st}/>
  <g class="p-head" style="transform-origin:0px -122px">
    <g class="p-ear" style="transform-origin:-38px -178px"><circle cx="-40" cy="-182" r="10" fill="${DARK}" ${st}/></g>
    <g class="p-ear" style="transform-origin:38px -178px"><circle cx="40" cy="-182" r="10" fill="${DARK}" ${st}/></g>
    <ellipse cx="0" cy="-154" rx="48" ry="40" fill="${FUR}" ${st}/>
    <ellipse cx="0" cy="-142" rx="31" ry="23" fill="${CREAM}"/>
    <g class="p-eyes" style="transform-origin:0px -160px">
      <circle cx="-19" cy="-160" r="6.500" fill="#3a2412"/><circle cx="-17" cy="-162.500" r="2.300" fill="#fff"/>
      <circle cx="19" cy="-160" r="6.500" fill="#3a2412"/><circle cx="21" cy="-162.500" r="2.300" fill="#fff"/>
    </g>
    <ellipse cx="0" cy="-149" rx="9" ry="6" fill="${O}"/>
    <path d="M-30-142l-24-5M-30-136l-23 4M30-142l24-5M30-136l23 4" stroke="${O}" stroke-width="2.500" stroke-linecap="round" opacity=".6"/>
    <path class="p-mouth-closed" d="M-11-136q5.500 7 11 0q5.500 7 11 0" fill="none" ${st} stroke-width="3.500"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-132" rx="10" ry="8" fill="#7a2f2f" ${st} stroke-width="3"/><rect x="-5" y="-139" width="10" height="5" rx="1.500" fill="#fff"/></g>
    <path d="M-48-176q48-14 96 0" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M-48-176q48-14 96 0" fill="none" stroke="#a8713f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="-17" cy="-184" r="13" fill="#9be7ff" ${st}/><circle cx="17" cy="-184" r="13" fill="#9be7ff" ${st}/>
    <path d="M-22-189q4-4 8-2M12-189q4-4 8-2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M-44-120q44 16 88 0v14q-44 16-88 0z" fill="#e2473b" ${st}/>
  </g>
</g>`,
};
