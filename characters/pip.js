// Pip the Pangolin, postmaster. Rounded scales, blue postal cap. Feet at (0,0).
const O = '#5a3a22', CREAM = '#f6e2c0';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const PIP = {
  id: 'pip',
  voice: { pitch: 1.0, rate: 0.9 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:48px -18px">
    <path d="M44-6q78 0 92-74q-8-20-26-4q-6 40-66 44z" fill="url(#scales)" ${st}/>
  </g>
  <path d="M-64 0q-12-118 64-124q76 6 64 124z" fill="url(#scales)" ${st}/>
  <path d="M-36 0q-6-84 36-90q42 6 36 90z" fill="${CREAM}" ${st}/>
  <ellipse cx="-56" cy="-56" rx="12" ry="22" transform="rotate(16 -56 -56)" fill="#b9793f" ${st}/>
  <g class="p-arm" style="transform-origin:54px -72px">
    <ellipse cx="56" cy="-56" rx="12" ry="22" transform="rotate(-16 56 -56)" fill="#b9793f" ${st}/>
  </g>
  <g class="p-head" style="transform-origin:0px -118px">
    <g class="p-ear" style="transform-origin:-40px -152px"><circle cx="-42" cy="-156" r="10" fill="#b9793f" ${st}/></g>
    <g class="p-ear" style="transform-origin:40px -152px"><circle cx="42" cy="-156" r="10" fill="#b9793f" ${st}/></g>
    <ellipse cx="0" cy="-146" rx="46" ry="38" fill="url(#scales)" ${st}/>
    <path d="M-30-150q0 44 30 60q30-16 30-60q-30-14-60 0z" fill="${CREAM}" ${st}/>
    <g class="p-eyes" style="transform-origin:0px -146px">
      <circle cx="-17" cy="-146" r="6.500" fill="#3a2412"/><circle cx="-15" cy="-148.500" r="2.300" fill="#fff"/>
      <circle cx="17" cy="-146" r="6.500" fill="#3a2412"/><circle cx="19" cy="-148.500" r="2.300" fill="#fff"/>
    </g>
    <ellipse cx="-27" cy="-134" rx="6" ry="4" fill="#f2a58e" opacity=".7"/><ellipse cx="27" cy="-134" rx="6" ry="4" fill="#f2a58e" opacity=".7"/>
    <ellipse cx="0" cy="-110" rx="7" ry="5" fill="${O}"/>
    <path class="p-mouth-closed" d="M-8-100q8 6 16 0" fill="none" ${st} stroke-width="3.500"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-98" rx="7" ry="5.500" fill="#7a2f2f" ${st} stroke-width="3"/></g>
    <path d="M-40-166q40-40 80 0z" fill="#3f6fc4" ${st}/>
    <path d="M-44-166h62q20 2 26 13h-88z" fill="#2f55a0" ${st}/>
    <circle cx="0" cy="-182" r="7" fill="#f6c94a" ${st} stroke-width="3"/>
  </g>
</g>`,
};
