import {chart, ship, emblem, repeat, rose, svg} from './engraving.js';
import {back, compass, card, sea} from './instruments.js';
import {voyage, play, advance, predict, effects, events, sign, phase} from './tide.js';
import {muted, toggle, sound} from './sound.js';

const $ = selector => document.querySelector(selector);
const scene = $('#scene');
const guide = $('dialog');
let state;
let screen = 'title';

function resize() {
  $('#stage').style.transform = `scale(${Math.min(innerWidth/1280, innerHeight/720)})`;
}
resize();
window.addEventListener('resize', resize);
$('#chart').innerHTML = chart();

function controls() {
  $('nav').innerHTML = `<button data-act="mute" aria-label="${muted?'Unmute':'Mute'} (M)" title="Sound · M">${emblem(muted?'mute':'volume')}</button>
    <button data-act="help" aria-label="How to play" title="How to play">?</button>`;
}
controls();
guide.innerHTML = `<h2 id="guide">Captain’s handbook</h2>
  <p>The Corsair plays first. Pick one card to answer. Both ships draw back to five. Win <b>7 clashes</b> or sink the Corsair to claim victory.</p>
  <p><b>Flood (+)</b> favors higher ranks. <b>Ebb (−)</b> favors lower ranks. At <b>Slack (0)</b>, the lead suit wins first, then the rank nearest 5. A tie costs neither ship anything.</p>
  <p>Each win scores <b>1 point</b> and deals <b>2 hull damage</b>, or <b>3</b> if the winning card matches the lead. The lead cycles Anchor → Shell → Star → Wave each round.</p>
  <p>After scoring, add both arrows and stop at ±3. Events replace both arrows. The first listed event takes priority. Events have no suit.</p>
  <div class="events">${events.map((name,i)=>`<span>${emblem(name)}<b>${name}</b> ${effects[i]}${i===1?' (0 → −3)':''}</span>`).join('')}</div>
  <p><b>1–5</b> Play &nbsp; <b>Space</b> Confirm &nbsp; <b>R</b> Restart &nbsp; <b>M</b> Sound &nbsp; <b>Esc</b> Close</p>
  <button class="action" data-act="close" autofocus>Understood</button>`;

function landing(result) {
  screen = result || 'title';
  const win = result === 'victory';
  const label = win ? 'Victory' : 'Defeat';
  const end = result && (state.you.hull === 0 || state.rival.hull === 0 ? (win?'The Corsair has sunk':'Your ship has sunk') : (win?'You reached seven points':'The Corsair reached seven points'));
  scene.innerHTML = `<section class="landing ${screen}">
    ${sea(result && !win)}
    <div class="frame"></div>
    <div class="fleet">${ship('#2a7b76')}${ship('#b84a39',true)}</div>
    <div class="crest">${svg('-110 -110 220 220',rose(101))}${emblem(win?'Star':result?'Wave':'Anchor')}</div>
    <div class="eyebrow">${result?'Tidebound &nbsp; ◆ &nbsp; Round '+state.round:'A nautical card duel'}</div>
    <h1>${result?label:'Tidebound'}</h1>
    <p class="motto">${result?end:'Win 7 clashes or sink the rival ship'}</p>
    <div class="rules">${result ? `<div><b>You</b>${state.you.hull}/15 Hull</div>
      <div><b>${state.you.score} &nbsp;–&nbsp; ${state.rival.score}</b>Final score</div>
      <div><b>Corsair</b>${state.rival.hull}/15 Hull</div>` :
      `<div><b>↓ Ebb</b>Low card wins</div>
       <div><b>◇ Slack</b>Suit, then closest to 5</div>
       <div><b>↑ Flood</b>High card wins</div>`}</div>
    <button class="action start" data-act="start">${result?'Play again':'Set sail'} <span>➜</span></button>
    <button class="link" data-act="${result?'title':'help'}">${result?'Return to title':'How to play'}</button>
    <div class="hotkeys"><kbd>Space</kbd> ${result?'Play again':'Start'} &nbsp; ◆ &nbsp; <kbd>M</kbd> Sound</div>
  </section>`;
  if (result) sound(result);
}

function shipPanel(crew) {
  const player = crew === 'you';
  const {score, hull} = state[crew];
  return `<section class="panel ${crew}">
    ${ship(player?'#2a7b76':'#b84a39',!player)}
    <h2>${player?'You':'Corsair'}</h2>
    <div class="stats"><strong>Hull</strong><b>${hull}<small>/15</small></b></div>
    <div class="hull">${repeat(15,i=>`<i class="${i<hull?'full':''}"></i>`)}</div>
    <div class="stats"><strong>Score</strong><b>${score}<small>/7</small></b></div>
    <div class="points">${repeat(7,i=>`<i class="${i<score?'full':''}"></i>`)}</div>
  </section>`;
}

function outcome(result, future=false) {
  const {winner, hit, next} = result;
  const who = winner === 'you' ? 'You win' : winner ? 'Corsair wins' : 'Draw';
  return `<b class="${winner||''}">${who}</b>${hit?` &nbsp; +1 score &nbsp; · &nbsp; −${hit} hull`:''}
    <span class="separator">◆</span> ${future?'Next':'Next tide'} &nbsp; <b>${phase(next)} ${sign(next)}</b>`;
}

function table() {
  const old = $('.needle')?.style.transform;
  screen = 'table';
  const {round, you, rival, pile, result, champion} = state;
  scene.innerHTML = `<header>
    <button data-act="title" title="Return to title">${emblem('wheel')} Tidebound</button>
    <strong>Round ${String(round).padStart(2,'0')}</strong>
    <button data-act="start" class="restart">↻ &nbsp;Restart <kbd>R</kbd></button>
  </header>
  <div class="opponent" aria-label="Corsair hand, five cards">${back.repeat(5)}</div>
  ${shipPanel('you')}${shipPanel('rival')}
  ${compass(state)}
  ${['you','rival'].map(crew=>`<div class="played ${crew} ${result?.winner===crew?'won':''}">
    <strong>${crew==='you'?'Your play':'Corsair’s play'}</strong>
    ${state[crew].play?card(state[crew].play):`<div class="slot">${emblem('wheel')}Play a card</div>`}
  </div>`).join('')}
  <div class="bar" aria-live="polite">
    ${result ? `<div>${outcome(result)}</div><button class="action" data-act="next">${champion?'View result':'Next round'} <kbd>Space</kbd></button>`
    : '<div id="hint"></div>'}
  </div>
  <div class="hand" ${result?'inert':''}>${you.hand.map(card).join('')}</div>
  <div class="legend"><b>Your hand</b><kbd>1</kbd> – <kbd>5</kbd> &nbsp; or click</div>
  <div class="deck">${back}<strong>Deck · ${pile.length}</strong></div>`;
  const needle = $('.needle');
  if (old && old !== needle.style.transform && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    needle.animate([{transform:old},{transform:needle.style.transform}], {duration:480,easing:'ease-out'});
  }
  if (!result) {
    preview();
    document.querySelectorAll('.hand button').forEach((button,i)=>{
      for (const event of ['mouseenter','focus']) button.addEventListener(event,()=>preview(i));
      for (const event of ['mouseleave','blur']) button.addEventListener(event,()=>preview());
    });
  }
}

function preview(i) {
  const hint = $('#hint');
  if (!hint) return;
  const c = state.you.hand[i];
  const other = state.rival.play;
  // Event IDs follow handbook priority. Lighthouse is zero, a valid event.
  const priority = Math.min(c?.event ?? Infinity, other.event ?? Infinity);
  const note = Number.isFinite(priority) ? `${events[priority]} · ${effects[priority]}` : '';
  hint.innerHTML = !c ? `<b>Choose your card</b><span class="separator">◆</span>${note || 'Hover to preview the clash'}` :
    `${note?note+' &nbsp; | &nbsp; ':''}${outcome(predict(state,c),true)}`;
}

function act(action, index) {
  if (action==='mute') { toggle(); controls(); return; }
  if (guide.open) {
    if (action==='close' || action==='next') guide.close();
    return;
  }
  if (action==='help') return guide.showModal();
  if (action==='title') return landing();
  if (action==='start' || (action==='next' && screen!=='table')) {
    state = voyage();
    sound('paper');
    table();
  } else if (action==='next' && state.result) {
    if (state.champion) return landing(state.champion==='you'?'victory':'defeat');
    advance(state);
    sound('tick');
    table();
  } else if (screen==='table' && index != null && !state.result) {
    play(state, Number(index));
    sound('paper');
    table();
  }
}
document.addEventListener('click', event=>{
  const button = event.target.closest('button');
  if (button) act(button.dataset.act, button.dataset.index);
});
document.addEventListener('keydown', e=>{
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
  const key = e.key.toLowerCase();
  if (key===' ') { e.preventDefault(); act('next'); }
  else if (key==='m') act('mute');
  else if (key==='r') act('start');
  else if (/^[1-5]$/.test(key)) act('play',Number(key)-1);
});
landing();
