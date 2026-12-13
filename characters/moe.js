// Moe the Mole, tunnel digger. Velvet grey, hard hat with a lamp, tiny round
// glasses, big digging paws. Feet at (0,0).
const O = '#5a3a22', FUR = '#7d7f95', DARK = '#62647a';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const MOE = {
  id: 'moe',
  voice: { pitch: 0.85, rate: 0.84 },
  markup: `
<g class="p-breathe">
  <ellipse cx="-24" cy="-8" rx="20" ry="10" fill="#f2a9b4" ${st}/><ellipse cx="24" cy="-8" rx="20" ry="10" fill="#f2a9b4" ${st}/>
  <path d="M-60-10q-12-104 60-116q72 12 60 116q-60 14-120 0z" fill="${FUR}" ${st}/>
  <ellipse cx="0" cy="-44" rx="34" ry="32" fill="#9a9cb0"/>
  <path d="M-70-66q-18 6-16 26q10 8 22 0q10-14-6-26z" fill="#f2a9b4" ${st}/>
  <g class="p-arm" style="transform-origin:62px -76px"><path d="M70-66q18 6 16 26q-10 8-22 0q-10-14 6-26z" fill="#f2a9b4" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -104px">
    <ellipse cx="0" cy="-132" rx="50" ry="40" fill="${FUR}" ${st}/>
    <path d="M-22-128q22 44 44 0q-22-10-44 0z" fill="#9a9cb0"/>
    <ellipse cx="0" cy="-108" rx="12" ry="9" fill="#f2a9b4" ${st} stroke-width="3"/>
    <g class="p-eyes" style="transform-origin:0px -138px">
      <circle cx="-19" cy="-138" r="4.500" fill="#3a2412"/><circle cx="19" cy="-138" r="4.500" fill="#3a2412"/>
    </g>
    <circle cx="-19" cy="-138" r="12" fill="rgba(214,241,255,.45)" ${st} stroke-width="3"/><circle cx="19" cy="-138" r="12" fill="rgba(214,241,255,.45)" ${st} stroke-width="3"/><path d="M-7-138h14" stroke="${O}" stroke-width="3"/>
    <path d="M-26-118l-22-4M-26-112l-20 6M26-118l22-4M26-112l20 6" stroke="${O}" stroke-width="2.500" stroke-linecap="round" opacity=".6"/>
    <path class="p-mouth-closed" d="M-9-96q9 5 18 0" fill="none" ${st} stroke-width="3.500"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-94" rx="9" ry="7" fill="#7a2f2f" ${st} stroke-width="3"/><rect x="-5" y="-101" width="10" height="5" rx="1.500" fill="#fff"/></g>
    <path d="M-58-158q58 22 116 0q-8-12-20-16h-76q-12 4-20 16z" fill="#f6b91f" ${st}/>
    <path d="M-44-170q0-44 44-44q44 0 44 44z" fill="#ffd23f" ${st}/>
    <rect x="-13" y="-200" width="26" height="22" rx="6" fill="#8a8f9c" ${st} stroke-width="3"/><circle class="moe-lamp" cx="0" cy="-189" r="7" fill="#5b6b7a" ${st} stroke-width="3"/>
  </g>
</g>`,
};
