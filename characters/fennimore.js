// Fennimore the Firefly, garden lamplighter. Small and formal: tailcoat wing
// covers, bow tie, softly glowing tail. He hovers; (0,0) is the ground below.
const O = '#5a3a22', COAT = '#2f3f6f';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const FENNIMORE = {
  id: 'fennimore',
  voice: { pitch: 1.05, rate: 0.9 },
  markup: `
<g class="bob" style="animation-duration:2.200s">
<g class="p-breathe">
  <circle cx="0" cy="-42" r="54" fill="url(#glowGold)" class="twinkle"/>
  <g class="p-wing" style="transform-origin:-16px -118px"><ellipse cx="-42" cy="-128" rx="28" ry="15" transform="rotate(28 -42 -128)" fill="#e6f6ff" opacity=".8" ${st} stroke-width="3"/></g>
  <g class="p-wing" style="transform-origin:16px -118px"><ellipse cx="42" cy="-128" rx="28" ry="15" transform="rotate(-28 42 -128)" fill="#e6f6ff" opacity=".8" ${st} stroke-width="3"/></g>
  <ellipse cx="0" cy="-44" rx="22" ry="27" fill="#ffe27a" ${st}/><path d="M-18-52h36M-20-40h40" stroke="#f6b91f" stroke-width="3"/>
  <path d="M-30-62q-6-56 30-62q36 6 30 62q-14 14-20 36l-10-34-10 34q-6-22-20-36z" fill="${COAT}" ${st}/>
  <path d="M-12-118h24l-5 46h-14z" fill="#fffaf0" ${st} stroke-width="3"/>
  <path d="M0-112l-13-8v16zM0-112l13-8v16z" fill="#e2473b" ${st} stroke-width="3"/>
  <ellipse cx="-33" cy="-88" rx="7" ry="17" transform="rotate(14 -33 -88)" fill="${COAT}" ${st} stroke-width="3"/>
  <g class="p-arm" style="transform-origin:31px -102px"><ellipse cx="33" cy="-88" rx="7" ry="17" transform="rotate(-14 33 -88)" fill="${COAT}" ${st} stroke-width="3"/></g>
  <g class="p-head" style="transform-origin:0px -122px">
    <path d="M-12-170q-8-20-22-18M12-170q8-20 22-18" fill="none" ${st} stroke-width="3.500"/><circle cx="-35" cy="-188" r="4.500" fill="#ffe27a" ${st} stroke-width="2.500"/><circle cx="35" cy="-188" r="4.500" fill="#ffe27a" ${st} stroke-width="2.500"/>
    <circle cx="0" cy="-148" r="30" fill="#6a5a7a" ${st}/>
    <g class="p-eyes" style="transform-origin:0px -150px">
      <ellipse cx="-11" cy="-150" rx="8" ry="10" fill="#fff8d6"/><circle cx="-10" cy="-149" r="4" fill="#3a2412"/>
      <ellipse cx="11" cy="-150" rx="8" ry="10" fill="#fff8d6"/><circle cx="12" cy="-149" r="4" fill="#3a2412"/>
    </g>
    <circle cx="11" cy="-150" r="13" fill="none" stroke="#f6c94a" stroke-width="3"/><path d="M22-142q8 14 2 30" fill="none" stroke="#f6c94a" stroke-width="2"/>
    <path class="p-mouth-closed" d="M-7-132q7 5 14 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-131" rx="6" ry="5" fill="#3a1f2f" ${st} stroke-width="2.500"/></g>
  </g>
</g></g>`,
};
