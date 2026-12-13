// Rosie the Red Panda, food-truck chef. Ringed tail, chef's hat, apron with a
// bun on it. Feet at (0,0).
const O = '#5a3a22', FUR = '#d2603a', DARK = '#5a2e22', CREAM = '#fff3e0';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const ROSIE = {
  id: 'rosie',
  voice: { pitch: 1.15, rate: 1.0 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:34px -24px">
    <path d="M30-26q70 6 78-56q-6-22-26-8q-2 34-50 30z" fill="${FUR}" ${st}/>
    <path d="M62-28q14-4 22-14M82-44q10-8 14-20M96-72q4-8 2-16" fill="none" stroke="${CREAM}" stroke-width="8" stroke-linecap="round"/>
  </g>
  <ellipse cx="-18" cy="-8" rx="17" ry="10" fill="${DARK}" ${st}/><ellipse cx="18" cy="-8" rx="17" ry="10" fill="${DARK}" ${st}/>
  <path d="M-42-12q-10-98 42-106q52 8 42 106q-42 12-84 0z" fill="${FUR}" ${st}/>
  <ellipse cx="-44" cy="-60" rx="11" ry="22" transform="rotate(16 -44 -60)" fill="${DARK}" ${st}/>
  <g class="p-arm" style="transform-origin:42px -78px"><ellipse cx="44" cy="-60" rx="11" ry="22" transform="rotate(-16 44 -60)" fill="${DARK}" ${st}/></g>
  <path d="M-30-12v-64q30-12 60 0v64q-30 8-60 0z" fill="#fffaf0" ${st}/>
  <path d="M-14-40q0-14 14-14t14 14q0 5-5 5h-18q-5 0-5-5z" fill="#e8a85a" ${st} stroke-width="3"/>
  <g class="p-head" style="transform-origin:0px -112px">
    <g class="p-ear" style="transform-origin:-40px -166px"><path d="M-54-158l4-36 32 22z" fill="${FUR}" ${st}/><path d="M-46-164l2-18 16 11z" fill="${CREAM}"/></g>
    <g class="p-ear" style="transform-origin:40px -166px"><path d="M54-158l-4-36-32 22z" fill="${FUR}" ${st}/><path d="M46-164l-2-18-16 11z" fill="${CREAM}"/></g>
    <ellipse cx="0" cy="-144" rx="52" ry="40" fill="${FUR}" ${st}/>
    <path d="M-50-140q4 26 30 30q-2-26-30-30zM50-140q-4 26-30 30q2-26 30-30z" fill="${CREAM}"/>
    <ellipse cx="0" cy="-130" rx="24" ry="18" fill="${CREAM}"/>
    <ellipse cx="-20" cy="-164" rx="7" ry="5" fill="${CREAM}"/><ellipse cx="20" cy="-164" rx="7" ry="5" fill="${CREAM}"/>
    <g class="p-eyes" style="transform-origin:0px -150px">
      <ellipse cx="-20" cy="-150" rx="7" ry="8.500" fill="#3a2412"/><circle cx="-18" cy="-153" r="2.600" fill="#fff"/>
      <ellipse cx="20" cy="-150" rx="7" ry="8.500" fill="#3a2412"/><circle cx="22" cy="-153" r="2.600" fill="#fff"/>
    </g>
    <ellipse cx="0" cy="-137" rx="8" ry="5.500" fill="${O}"/>
    <path class="p-mouth-closed" d="M-10-125q5 6 10 0q5 6 10 0" fill="none" ${st} stroke-width="3.500"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-122" rx="9" ry="7.500" fill="#7a2f2f" ${st} stroke-width="3"/><ellipse cx="0" cy="-119" rx="5" ry="3" fill="#f58a9a"/></g>
    <path d="M-34-176h68v-16q22-10 14-34q-8-18-28-12q-10-18-28-12q-18-6-28 12q-20-6-28 12q-8 24 14 34z" fill="#fffaf0" ${st}/>
    <path d="M-34-184h68" stroke="#e6dcc8" stroke-width="4"/>
  </g>
</g>`,
};
