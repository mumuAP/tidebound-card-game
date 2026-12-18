import {svg, repeat, rose, emblem} from './engraving.js';
import {sign, phase, rule, suits, effects} from './tide.js';

// The pointer and all seven labels share the same half-circle.
const bearing = level => level * (180 / 6);

function dialMark(level, current) {
  const angle = bearing(level);
  const selected = level === current;
  const ink = selected ? '#13293d' : '#fff3cc';
  return `<g transform="rotate(${angle}) translate(0 -96) rotate(${-angle})">
    ${selected ? '<circle r="18" fill="#f6d384"/>' : ''}
    <text y="7" text-anchor="middle" font-size="22" font-weight="bold" fill="${ink}">${sign(level)}</text>
  </g>`;
}

export function compass({tide, lead}) {
  const heading = bearing(tide);
  const captionSize = tide === 0 ? 14 : 17;
  const ring = (r, color, width) => `<circle r="${r}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  const description = `Tide ${sign(tide)}, ${phase(tide)}. ${rule(tide)}. ${suits[lead]} leads.`;
  return `<div class="dial" role="img" aria-label="${description}">
    ${svg('-155 -155 310 310',`
      ${repeat(8,i=>`<path transform="rotate(${i*45})" d="M-8 -126L-5 -148L0 -154L5 -148L8 -126" fill="url(#brass)" stroke="#693e18" stroke-width="2"/>`)}
      <circle r="141" fill="#102739" stroke="#613d19" stroke-width="3"/>
      ${ring(134,'url(#brass)',14)}${ring(138,'#fff1ad',1.5)}${ring(130,'#7b4f19',1.6)}
      ${repeat(12,i=>`<g transform="rotate(${i*30+15})"><circle cy="-134" r="3" fill="#7d541e"/><path d="M-1 -132L1 -136" stroke="#ffdf91"/></g>`)}
      ${ring(124,'#ffdc8d',1)}
      ${repeat(120,i=>`<path transform="rotate(${i*3})" d="M0 -121v${i%5?5:10}" stroke="#e5c27f" stroke-width="${i%5?1:2}"/>`)}
      <g color="#eec475" opacity=".17">${rose(85)}</g>
      <g fill="none" stroke-width="5">
        <path stroke="#d86750" d="M-76 0 A76 76 0 0 1 -8 -75"/>
        <path stroke="#52b5a5" d="M76 0 A76 76 0 0 0 8 -75"/>
      </g>
      ${repeat(7, index => dialMark(index - 3, tide))}
      <g class="needle" style="transform:rotate(${heading}deg)">
        <path d="M0 -81L10 0L0 30L-10 0Z" fill="#e79f34" stroke="#ffea9a" stroke-width="1.4"/>
        <path d="M0 -81L-10 0L0 0Z" fill="#fff2b5"/>
        <circle r="13" fill="url(#brass)" stroke="#613d19" stroke-width="2"/><circle r="6" fill="#15293a"/>
      </g>
      <g text-anchor="middle" font-family="Georgia,serif" font-weight="bold">
        <g font-size="14" transform="translate(0 41)">
          <text x="-91" fill="#ff9177">EBB</text>
          <text x="88" fill="#72d9c6">FLOOD</text>
        </g>
        <text y="54" font-size="21" letter-spacing="1.6" fill="#ffe3a0">${phase(tide).toUpperCase()}</text>
        <text y="76" font-size="${captionSize}" fill="#fff6e1">${rule(tide)}</text>
      </g><path d="M-32 90H32M0 85L5 90L0 95L-5 90Z" stroke="#c59b43" fill="#c59b43"/>`)}
    <div class="lead">${emblem(suits[lead])} ${suits[lead]} lead</div>
  </div>`;
}

export function card(c, index) {
  const hand = index != null;
  const tag = hand ? 'button' : 'div';
  const title = c.event == null ? sign(c.push) + ' tide' : effects[c.event];
  return `<${tag} class="card suit${c.suit ?? 4}" ${hand?`data-index="${index}" aria-label="${index+1}. ${c.name} ${c.rank}, ${title}"`:''}>
    <span class="rank">${c.rank}</span>
    <span class="shift">${c.event == null ? (c.push>0?'↑':'↓')+'1':'✦'}</span>
    <span class="art">${emblem(c.name)}</span><span class="name">${c.name}</span>
    ${hand?`<span class="key">${index+1}</span>`:''}
  </${tag}>`;
}

export const back = `<div class="back">${svg('-40 -55 80 110',`<rect x="-34" y="-49" width="68" height="98" rx="3" stroke="currentColor" fill="none"/>
  <path d="M0 -47L32 0L0 47L-32 0Z" fill="#13293d" stroke="currentColor"/>${rose(33)}
  ${repeat(4,i=>`<g transform="scale(${i%2?1:-1} ${i>1?1:-1})"><path d="M10 43H28V16Z" fill="none" stroke="currentColor"/><circle cx="22" cy="36" r="2" fill="currentColor"/></g>`)}`)}</div>`;

function gull(index) {
  // Keep both flocks clear of the title crest and inside the horizon.
  const edge = index % 2 === 0 ? 60 : 765;
  const x = edge + (173 * index) % 438;
  const y = 72 + (113 * index) % 104;
  const size = .5 + .27 * (index % 4);
  return `<path transform="translate(${x} ${y}) scale(${size})"
    d="M-17 0Q-6 -2 0 7Q7 -1 20 2Q7 4 0 12Q-7 3 -17 0" fill="#13293d" opacity=".78"/>`;
}

export function sea(storm) {
  const swell = 'q28 25 64 0t64 0'.repeat(12);
  const palette = storm
    ? ['#86685a', '#605963', '#474758', '#33394a', '#242e40', '#13293d']
    : ['#67988c', '#41847d', '#25696a', '#1c505b', '#17394b', '#13293d'];
  const foam = repeat(5, row => {
    const opacity = (.38 - row * .072).toFixed(3);
    return `<path d="M0 ${6 * (row + 1)}${swell}" fill="none" stroke="#ffe8ac" opacity="${opacity}" stroke-width="1.3"/>`;
  });
  return svg('0 0 1280 720',`<g transform="translate(640 290)" opacity=".105" fill="#aa6c21">
    ${repeat(48,i=>`<path transform="rotate(${i*7.5})" d="M0 0L-22 -790H22Z"/>`)}</g>
    ${repeat(13, gull)}
    ${repeat(palette.length, i => `<g transform="translate(${-140+(i*65)%125} ${475+i*43})">
      <path d="M0 0${swell}v270H0Z" fill="${palette[i]}" stroke="#f5dca0" stroke-width="2"/>
      ${foam}
    </g>`)}`,'sea');
}
