// Biscuit: ginger kitten, white-tipped tail, one white sock paw, slightly
// too-big green explorer hat with a daisy on it. Drawn facing the viewer with feet at (0,0).
// Rolly: the little red wagon that follows Biscuit around (no face: it is a wagon).
const O = '#5a3a22', G = '#f0913a', CREAM = '#fde3bf';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const BISCUIT = {
  id: 'biscuit',
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:-22px -28px">
    <path d="M-22-28q-48-2-46-58" fill="none" stroke="${O}" stroke-width="23" stroke-linecap="round"/>
    <path d="M-22-28q-48-2-46-58" fill="none" stroke="${G}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-67.500-70q-.8-8-.5-16" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/>
  </g>
  <ellipse cx="-17" cy="-8" rx="16" ry="10" fill="${G}" ${st}/>
  <ellipse cx="17" cy="-8" rx="16" ry="10" fill="${G}" ${st}/>
  <path d="M-34-14q-9-62 34-66q43 4 34 66q-34 12-68 0z" fill="${G}" ${st}/>
  <ellipse cx="0" cy="-36" rx="20" ry="25" fill="${CREAM}"/>
  <ellipse cx="-35" cy="-44" rx="10" ry="19" transform="rotate(18 -35 -44)" fill="${G}" ${st}/>
  <g class="p-arm" style="transform-origin:32px -58px">
    <ellipse cx="36" cy="-44" rx="10" ry="19" transform="rotate(-18 36 -44)" fill="${G}" ${st}/>
    <path d="M32.500-36q9 14 15 2q2-8-3-12z" fill="#fff" ${st}/>
  </g>
  <g class="p-head" style="transform-origin:0px -80px">
    <ellipse cx="0" cy="-112" rx="52" ry="43" fill="${G}" ${st}/>
    <path d="M-50-108q8-3 14 0M-49-98q7-2 12 1M50-108q-8-3-14 0M49-98q-7-2-12 1" fill="none" stroke="#c96d1f" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="0" cy="-97" rx="25" ry="17" fill="${CREAM}"/>
    <g class="p-eyes" style="transform-origin:0px -117px">
      <ellipse cx="-21" cy="-117" rx="7.500" ry="10.500" fill="#3a2412"/><circle cx="-18.500" cy="-121" r="3.200" fill="#fff"/>
      <ellipse cx="21" cy="-117" rx="7.500" ry="10.500" fill="#3a2412"/><circle cx="23.500" cy="-121" r="3.200" fill="#fff"/>
    </g>
    <ellipse cx="-34" cy="-101" rx="8" ry="5" fill="#f7a58c" opacity=".7"/><ellipse cx="34" cy="-101" rx="8" ry="5" fill="#f7a58c" opacity=".7"/>
    <path d="M-6-105h12l-6 7z" fill="#e8707a" ${st} stroke-width="2.500"/>
    <path class="p-mouth-closed" d="M-11-94q5.500 7 11 0q5.500 7 11 0" fill="none" ${st} stroke-width="3.500"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-90" rx="10" ry="8.500" fill="#7a2f2f" ${st} stroke-width="3.500"/><ellipse cx="0" cy="-86" rx="5.500" ry="3.500" fill="#f58a9a"/></g>
    <path d="M-28-96l-26-4M-28-91l-25 5M28-96l26-4M28-91l25 5" stroke="${O}" stroke-width="2.500" stroke-linecap="round" opacity=".6"/>
    <g class="p-hat" transform="rotate(-9 0 -150)">
      <ellipse cx="0" cy="-143" rx="66" ry="14" fill="#4f9d52" ${st}/>
      <path d="M-40-146q-2-48 40-48q42 0 40 48z" fill="#62b865" ${st}/>
      <path d="M-40-150q40 9 80 0" fill="none" stroke="#2f6b3a" stroke-width="9"/>
      <circle cx="0" cy="-194" r="5" fill="#2f6b3a"/>
      <g class="p-daisy" transform="translate(6,-174) scale(1.25)"><ellipse cx="0" cy="-9" rx="5.500" ry="8" transform="rotate(0)" fill="#fffaf0" stroke="#5a3a22" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="0" cy="-9" rx="5.500" ry="8" transform="rotate(72)" fill="#fffaf0" stroke="#5a3a22" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="0" cy="-9" rx="5.500" ry="8" transform="rotate(144)" fill="#fffaf0" stroke="#5a3a22" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="0" cy="-9" rx="5.500" ry="8" transform="rotate(216)" fill="#fffaf0" stroke="#5a3a22" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="0" cy="-9" rx="5.500" ry="8" transform="rotate(288)" fill="#fffaf0" stroke="#5a3a22" stroke-width="2.5" stroke-linejoin="round"/><circle r="5.500" fill="#ffd54a" stroke="#5a3a22" stroke-width="2.5"/></g>
    </g>
    <g class="p-ear" style="transform-origin:-36px -138px"><path d="M-52-136l2-38 30 22z" fill="${G}" ${st}/><path d="M-45-142l1.500-19 15 11z" fill="#f9b7b0"/></g>
    <g class="p-ear" style="transform-origin:36px -138px"><path d="M52-136l-2-38-30 22z" fill="${G}" ${st}/><path d="M45-142l-1.500-19-15 11z" fill="#f9b7b0"/></g>
  </g>
</g>`,
};

// Drawn with its wheels on y=0, handle reaching toward +x (toward Biscuit).
export const ROLLY = `
  <path d="M40-30q26-6 34-26" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
  <rect x="-44" y="-44" width="88" height="30" rx="7" fill="#e2473b" ${st}/>
  <rect x="-44" y="-44" width="88" height="9" rx="4.500" fill="#f4786a" ${st}/>
  <circle cx="-26" cy="-11" r="11" fill="#fff3d6" ${st}/><circle cx="-26" cy="-11" r="3.500" fill="#f6c94a"/>
  <circle cx="26" cy="-11" r="11" fill="#fff3d6" ${st}/><circle cx="26" cy="-11" r="3.500" fill="#f6c94a"/>`;
