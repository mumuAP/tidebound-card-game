export const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
export const svg = (box, body, cls='') => `<svg aria-hidden="true" class="${cls}" viewBox="${box}">${body}</svg>`;

const images = {
  Anchor: `<circle cx="50" cy="17" r="10" fill="none" stroke-width="7"/>
    <path d="M46 25H54L56 68Q69 66 78 53L69 50L91 40L90 65L84 60Q77 79 56 84L50 93L44 84Q23 79 16 60L10 65L9 40L31 50L22 53Q31 66 44 68Z"/>
    <path d="M25 31H75V39H25Z"/><circle cx="25" cy="35" r="5"/><circle cx="75" cy="35" r="5"/>
    <path d="M50 29V77M22 62Q30 76 46 78M26 34H74" class="etch"/>`,
  Shell: `<path d="M50 88L34 91L31 82Q6 63 6 43Q5 32 14 30Q14 19 25 19Q30 10 40 13Q50 4 60 13Q70 10 75 19Q86 19 86 30Q95 32 94 43Q94 62 69 82L66 91Z"/>
    <g class="etch" stroke-width="3">${repeat(7,i=>`<path d="M${13+i*12.33} ${[32,21,15,12,15,21,32][i]} Q${14+12*i} 48 ${42+2.7*i} 80"/>`)}
    <path d="M28 81Q50 87 72 81"/></g>`,
  Star: `<path d="M14 14L50 33L86 14L67 50L86 86L50 67L14 86L33 50Z"/>
    <circle cx="50" cy="50" r="32" fill="none" stroke-width="2"/>
    <path d="M50 2L60 39L98 50L60 61L50 98L40 61L2 50L40 39Z" stroke="var(--ivory)" stroke-width="2"/>
    ${repeat(4,i=>`<path transform="rotate(${90*i} 50 50)" d="M50 11V50L42 40Z" class="cut"/>`)}`,
  Wave: `<path d="M3 70C35 66 27 12 68 15Q90 16 94 42C85 33 79 37 78 42C61 37 58 62 87 63L96 61Q89 78 66 74Q47 65 35 73Q16 81 3 70Z"/>
    <path d="M8 82Q22 88 38 80Q50 74 65 81Q78 87 93 77Q83 94 62 89Q50 84 38 89Q18 96 8 82"/>
    <path class="etch" d="M20 69C46 57 39 21 74 22M34 66Q42 61 50 43M78 69Q47 59 66 36"/>
    <circle cx="23" cy="38" r="4"/><circle cx="32" cy="25" r="3"/><circle cx="12" cy="50" r="2"/>`,
  Lighthouse: `<path d="M37 42H63L71 84H29ZM30 34H70V40H30ZM31 19L50 6L69 19ZM38 21H62V33H38Z"/>
    <path d="M33 23L4 15V37L33 31M67 23L96 15V37L67 31M15 89H85V94H15Z"/>
    <path class="cut" d="M38 56L62 45L64 54L36 66ZM45 23H55V32H45ZM44 84V72H56V84Z"/>`,
  Maelstrom: repeat(5,i=>`<path transform="rotate(${i*72} 50 50)" d="M50 3Q99 13 81 58Q70 84 44 64Q78 72 75 38Q72 17 50 3Z"/>`),
  'High Swell': `<path d="M50 4L15 42L41 32V59H59V32L85 42Z"/>${repeat(3,i=>`<path d="M6 ${58+12*i}q11 9 22 0t22 0t22 0t22 0v7q-11 -9 -22 0t-22 0t-22 0t-22 0Z"/>`)}`,
  'Dead Calm': `<path d="M20 54A30 30 0 0 1 80 54Z"/>${repeat(4,i=>`<path stroke-width="4" d="M${6+i*9} ${60+8*i}h${88-i*18}"/>`)}`,
  volume: '<path d="M10 37H29L52 17V83L29 63H10Z"/><path fill="none" stroke-width="8" d="M63 33Q80 50 63 67M75 20Q105 50 75 80"/>',
  mute: '<path d="M10 37H29L52 17V83L29 63H10Z"/><path stroke-width="8" d="M63 35L92 65M63 65L92 35"/>',
  wheel: `<g fill="none" stroke-width="6"><circle cx="50" cy="50" r="32"/><circle cx="50" cy="50" r="9"/>${repeat(8,i=>`<path transform="rotate(${i*45} 50 50)" d="M50 42V4M46 5H54"/>`)}</g>`
};
export const emblem = name => svg('0 0 100 100',`<g fill="currentColor" stroke="currentColor" stroke-linejoin="round">${images[name]}</g>`,'icon');

export function rose(radius) {
  return `<g transform="scale(${radius/100})" stroke="currentColor" fill="none">
    <circle r="74"/><circle r="70"/><circle r="55"/>
    ${repeat(16,i=>`<g transform="rotate(${i*22.5}) scale(${i%2?.55:i%4?.78:1})">
      <path d="M0 -100L12 -12L0 0L-12 -12Z"/><path fill="currentColor" d="M0 -100V0L-12 -12Z"/></g>`)}
    <circle r="12" fill="currentColor"/></g>`;
}

// A broadside woodcut. Each panel of canvas has its own seams, rigging and pennant.
function sail(x,y,w,h) {
  return `<g transform="translate(${x} ${y}) scale(${w/60} ${h/40})">
    <path d="M-34 -1H34" stroke-width="2.4"/>
    <path d="M-29 0H29Q17 21 30 39Q2 30 -33 42Q-23 21 -29 0" fill="url(#canvas)" stroke-width="1.6"/>
    <path d="M-26 2H26Q17 19 26 36Q0 28 -30 39Q-21 19 -26 2" fill="none" stroke-width=".8"/>
    ${repeat(8,i=>`<path d="M${-20+i*6} 3q${4-i*2} 16 ${-2-i} ${i<3?33:29}" stroke-width=".55" opacity=".6" fill="none"/>`)}
    ${repeat(7,i=>`<path d="M${16+i} ${6+i*4}l${8-i} -4" stroke-width=".8"/>`)}
  </g>`;
}
export function ship(color, flip=false) {
  return svg('0 0 280 211',`<g transform="${flip?'translate(280) scale(-1 1)':''}" stroke="#13293d" fill="#13293d" stroke-linejoin="round">
    <path fill="none" d="M12 133L99 53L122 26L187 54L253 150M36 162L64 76L160 165L121 28L54 163L184 49L216 159M131 161L183 47L267 132M185 48L242 147M62 67L125 29"/>
    <path d="M19 132L88 170M208 160L269 130M121 22V167M184 44V164M64 63V169" stroke-width="3"/>
    ${[[121,22],[184,44],[64,63]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 0C-12 -10 -20 7 -43 -3L-32 5L-46 9C-21 20 -12 2 0 13Z" fill="${color}"/>`).join('')}
    <path fill="url(#canvas)" d="M189 60L260 137L222 145Q222 104 189 60M229 124L245 141L231 144ZM60 81L19 128L53 141Q44 116 60 81"/>
    ${sail(65,81,38,27)}${sail(63,111,49,37)}
    ${sail(180,65,41,28)}${sail(181,97,59,46)}
    ${sail(120,42,41,26)}${sail(120,71,60,33)}${sail(120,108,71,44)}
    <g transform="translate(116 128) scale(.16)" style="color:${color}">${rose(100)}</g>
    <path d="M38 142L82 149L89 159Q138 166 193 155L200 149L245 143L225 164L214 185Q149 207 60 183L42 173Z"/>
    <path fill="none" stroke="#ecc37b" stroke-width="2" d="M43 149L79 155L86 164Q144 174 233 152M49 166Q131 192 225 162M57 176Q130 198 215 177"/>
    ${repeat(14,i=>`<path d="M${58+i*11} ${168-((i-7)**2)*.17}v5h5v-5Z" fill="#ebc473"/>`)}
    <path fill="${color}" d="M23 189Q43 180 68 186T114 186T160 186T206 186T259 184Q230 202 157 198L59 197Z"/>
    ${repeat(25,i=>`<path stroke="${i%3===0?'#ffefcb':'#13293d'}" d="M${15+(i*71)%219} ${188+i%16}h${12+(i*17)%26}"/>`)}
  </g>`,'ship');
}

function coast(x,y,rotation) {
  const shore = 'M-30 -40L262 -38L267 5L240 23L215 21L201 40L175 38L153 64L164 70L142 104L118 99L99 118L94 150L63 159L56 191L23 202L-27 271Z';
  return `<g transform="translate(${x} ${y}) rotate(${rotation})" stroke="#49605a">
    ${repeat(4,i=>`<path d="${shore}" transform="scale(${1+i*.065})" fill="none" stroke-width=".9" stroke-dasharray="${i>1?'3 3':'none'}"/>`)}
    <path d="${shore}" fill="#96aaa0" stroke-width="2"/>
    ${repeat(30,i=>`<path d="M${i*83%145} ${i*71%98}l10 -16l5 9l5 -4l9 13l-16 -4l-4 3l1 -13Z" fill="#647d73" stroke-width=".6"/>`)}
    <path d="M135 148l16 -22l14 1l-10 25l-12 7ZM201 82l8 -11l3 9Z" fill="#8b9e88"/></g>`;
}
export function chart() {
  return svg('0 0 1280 720',`<defs>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".52" numOctaves="3" stitchTiles="stitch"/></filter>
    <linearGradient id="canvas" x2="1" y2=".3"><stop stop-color="#bf955c"/><stop offset=".32" stop-color="#fff7d9"/><stop offset=".7" stop-color="#f9e6b6"/><stop offset="1" stop-color="#bd9157"/></linearGradient>
    <linearGradient id="brass" x2=".8" y2="1"><stop stop-color="#865016"/><stop offset=".24" stop-color="#feda84"/><stop offset=".48" stop-color="#b37d2b"/><stop offset=".77" stop-color="#f1c467"/><stop offset="1" stop-color="#99601d"/></linearGradient>
    <pattern id="grid" width="81" height="81" patternUnits="userSpaceOnUse"><path d="M0 81V0H81" fill="none" stroke="#695f42"/><path d="M36 40H44M40 36V44" stroke="#695f42"/></pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#grid)" opacity=".27"/>
    <g opacity=".43">${coast(0,43,0)}${coast(1280,720,180)}${coast(0,720,-90)}${coast(1280,0,90)}</g>
    <g opacity=".22" color="#71471c" stroke="currentColor">
    ${[[174,579],[1117,155],[640,343]].map(([x,y],i)=>`<g transform="translate(${x} ${y})">
    ${repeat(12,j=>`<path d="M-1460 0H1460" transform="rotate(${j*15})" stroke-width=".7"/>`)}${rose([104,86,370][i])}</g>`).join('')}</g>
    <path d="M0 394Q289 565 292 273T662 215T996 505T1280 256" stroke="#ac4d33" stroke-dasharray="5 7" stroke-width="2" fill="none" opacity=".38"/>
    <rect width="100%" height="100%" filter="url(#grain)" opacity=".32" style="mix-blend-mode:multiply"/>`);
}
