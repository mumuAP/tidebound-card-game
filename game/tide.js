export const suits = ['Anchor', 'Shell', 'Star', 'Wave'];
export const events = ['Lighthouse', 'Maelstrom', 'High Swell', 'Dead Calm'];
export const effects = ['Hold this tide', 'Reverse the tide', 'Force +3 Flood', 'Set to 0 Slack'];
export const sign = n => n > 0 ? '+' + n : String(n);
export const phase = n => n > 0 ? 'Flood' : n < 0 ? 'Ebb' : 'Slack';
export const rule = n => n > 0 ? 'High card wins' : n < 0 ? 'Low card wins' : 'Suit, then nearest 5';

function deck() {
  const cards = suits.flatMap((name, suit) => Array.from({length: 9}, (_, i) => ({
    name, suit, rank: i + 1, push: suit % 2 ? 1 : -1
  })));
  events.forEach((name, event) => cards.push({name, event, rank: [5, 1, 9, 5][event]}));
  for (let i = cards.length - 1; i; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

// The compass stays fixed during comparison. Both wakes arrive together afterward.
// A beacon protects the current heading even against another event.
export function drift(tide, a, b) {
  const has = index => a.event === index || b.event === index;
  if (has(0)) return tide;
  if (has(1)) return -tide || -3;
  if (has(2)) return 3;
  if (has(3)) return 0;
  return Math.max(-3, Math.min(3, tide + a.push + b.push));
}

export function strength(card, tide, lead) {
  if (tide) return Math.sign(tide) * (card.rank - 5);
  return (card.suit === lead ? 5 : 0) - Math.abs(5 - card.rank);
}

export function predict(state, card) {
  const {tide, lead, rival} = state;
  const other = rival.play;
  const delta = strength(card, tide, lead) - strength(other, tide, lead);
  const winner = delta > 0 ? 'you' : delta < 0 ? 'rival' : null;
  const hit = !winner ? 0 : (delta > 0 ? card : other).suit === lead ? 3 : 2;
  return {winner, hit, next: drift(tide, card, other)};
}

function draw(state) {
  if (!state.pile.length) state.pile = deck();
  return state.pile.pop();
}

function commitCard(state, ship, index) {
  ship.play = ship.hand[index];
  ship.hand[index] = draw(state);
}

function openRound(state) {
  const {rival, tide, lead} = state;
  state.round++;
  state.result = null;
  state.you.play = null;
  // The rival commits before seeing your response. Save useful events for close calls.
  const value = card => strength(card, tide, lead) + (card.suit === lead ? .8 : 0)
    + Math.random() * 2.4 - (card.event != null ? .35 : 0);
  const values = rival.hand.map(value);
  commitCard(state, rival, values.indexOf(Math.max(...values)));
}

export function voyage() {
  const state = {pile: deck(), round: 0, tide: 2, lead: Math.floor(Math.random() * 4)};
  for (const crew of ['you', 'rival']) {
    state[crew] = {hull: 15, score: 0, hand: Array.from({length: 5}, () => draw(state))};
  }
  openRound(state);
  return state;
}

export function play(state, index) {
  if (state.result || !state.you.hand[index]) return;
  commitCard(state, state.you, index);
  const result = state.result = predict(state, state.you.play);
  const {winner, hit} = result;
  if (!winner) return;
  const loser = state[winner === 'you' ? 'rival' : 'you'];
  loser.hull = Math.max(0, loser.hull - hit);
  if (++state[winner].score >= 7 || loser.hull === 0) state.champion = winner;
}

export function advance(state) {
  if (!state.result || state.champion) return;
  state.tide = state.result.next;
  state.lead = (state.lead + 1) % suits.length;
  openRound(state);
}
