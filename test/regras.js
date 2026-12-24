const assert = require('assert'), { Game, ACTIONS, ROLES } = require('../game');
const mk = (hands, coins) => { // a joga primeiro
  const g = new Game(hands.map((_, i) => ({ id: 'abcdef'[i], name: 'abcdef'[i] })), 'a');
  g.players.sort((x, y) => x.id < y.id ? -1 : 1); g.turn = 0;
  g.deck = ROLES.flatMap(r => [r, r, r]);
  g.players.forEach((p, i) => { p.coins = coins?.[i] ?? 2; p.cards = hands[i].map(r => { g.deck.splice(g.deck.indexOf(r), 1); return { role: r, dead: false }; }); });
  return g;
};
const go = (g, id, m) => assert(g.move(id, { seq: g.seq, ...m }), `recusou ${id} ${JSON.stringify(m)} em ${g.phase}`);
const no = (g, id, m) => assert(!g.move(id, { seq: g.seq, ...m }));
const lives = p => p.cards.filter(c => !c.dead).length;
const D = 'Duque', S = 'Assassino', C = 'Capitão', E = 'Embaixador', X = 'Condessa';
let g;
// Blefe pego no assassinato: moedas voltam
g = mk([[D, D], [C, C], [E, E]], [3, 2, 2]); go(g, 'a', { action: 'assassinar', target: 'b' }); assert.equal(g.p('a').coins, 0);
go(g, 'c', { type: 'challenge' }); go(g, 'a', { card: 0 }); assert.equal(g.p('a').coins, 3); assert.equal(g.turn, 1);
// Alvo duvida errado e ainda sofre o assassinato: perde as duas
g = mk([[S, D], [C, C], [E, E]], [3, 2, 2]); go(g, 'a', { action: 'assassinar', target: 'b' }); go(g, 'b', { type: 'challenge' }); go(g, 'b', { card: 0 });
assert.equal(g.phase, 'block'); go(g, 'b', { type: 'pass' }); assert.equal(lives(g.p('b')), 0); assert.equal(g.turn, 2);
// Bloqueio blefado da Condessa: perde as duas
g = mk([[S, D], [C, C], [E, E]], [3, 2, 2]); go(g, 'a', { action: 'assassinar', target: 'b' }); go(g, 'b', { type: 'pass' }); go(g, 'c', { type: 'pass' });
no(g, 'c', { type: 'block', role: X }); no(g, 'b', { type: 'block', role: D }); go(g, 'b', { type: 'block', role: X }); go(g, 'a', { type: 'challenge' }); go(g, 'b', { card: 1 }); assert.equal(lives(g.p('b')), 0);
// Bloqueio aceito: moedas gastas
g = mk([[S, D], [X, C], [E, E]], [3, 2, 2]); go(g, 'a', { action: 'assassinar', target: 'b' }); go(g, 'b', { type: 'pass' }); go(g, 'c', { type: 'pass' }); go(g, 'b', { type: 'block', role: X });
go(g, 'a', { type: 'pass' }); go(g, 'c', { type: 'pass' }); assert.equal(g.p('a').coins, 0); assert.equal(lives(g.p('b')), 2);
// Ajuda bloqueada por qualquer um; duvida errada custa carta
g = mk([[S, D], [X, C], [D, E]]); go(g, 'a', { action: 'ajuda' }); go(g, 'c', { type: 'block', role: D }); go(g, 'b', { type: 'challenge' }); go(g, 'b', { card: 0 });
assert.equal(g.p('a').coins, 2); assert.equal(g.turn, 1);
// Extorsao com alvo de 1 moeda; golpe obrigatorio; clique velho
g = mk([[C, D], [X, C]], [2, 1]); const old = g.seq; go(g, 'a', { action: 'extorquir', target: 'b' }); assert(!g.move('b', { seq: old, type: 'pass' })); go(g, 'b', { type: 'pass' }); go(g, 'b', { type: 'pass' });
assert.equal(g.p('a').coins, 3); assert.equal(g.p('b').coins, 0);
g = mk([[C, D], [X, C]], [10, 1]); no(g, 'a', { action: 'renda' }); no(g, 'a', { action: 'golpe', target: 'a' }); no(g, 'a', { action: 'constructor' }); go(g, 'a', { action: 'golpe', target: 'b' }); assert.equal(g.p('a').coins, 3);
// Troca
g = mk([[E, D], [X, C]]); go(g, 'a', { action: 'trocar' }); go(g, 'b', { type: 'pass' }); assert.equal(g.view('b').options, null); no(g, 'a', { keep: [0, 0] }); no(g, 'a', { keep: [0, 9] }); go(g, 'a', { keep: [2, 3] }); assert.equal(g.deck.length, 11);
// Milhares de partidas ao acaso: sempre 15 cartas, sem travar e sem vazar carta
const pick = a => a[Math.floor(Math.random() * a.length)];
for (let n = 0; n < 5000; n++) {
  const N = 2 + n % 5; g = new Game(Array.from({ length: N }, (_, i) => ({ id: 'p' + i, name: 'p' + i })));
  if (N === 2) assert.deepEqual(g.players.map(p => p.coins), [1, 2]);
  let k = 0;
  while (g.phase !== 'over') {
    assert(++k < 5000, 'travou'); assert(g.waiting.length); const id = pick(g.waiting), seq = g.seq, r = Math.random();
    let ok = false;
    if (g.phase === 'action') ok = g.move(id, { seq, action: pick(Object.keys(ACTIONS)), target: pick(g.players).id });
    else if (r < .3) ok = g.move(id, { seq, type: 'challenge' });
    else if (r < .6 && g.phase === 'block') ok = g.move(id, { seq, type: 'block', role: pick(ACTIONS[g.pend.action].blockers) });
    if (!ok && (g.phase !== 'action' || r < .1)) assert(g.auto(id));
    assert(g.events.every(e => e.type !== 'exchange' || Object.keys(e).length === 3)); assert(g.events.length <= 14);
    const opt = g.phase === 'exchange' ? 2 : 0;
    assert.equal(g.deck.length + g.players.length * 2 + opt, 15); assert(g.players.every(p => p.coins >= 0 && p.coins <= 12));
    if (g.phase !== 'over') for (const p of g.view('p0').players) if (p.id !== 'p0') assert(p.cards.every(c => c.dead || c.role === null));
  }
}
console.log('regras: ok (casos específicos + 5000 partidas)');
