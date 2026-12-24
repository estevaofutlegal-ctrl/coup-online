// Regras do Coup. Sem rede e sem relogio: o servidor cuida disso.
const { randomInt } = require('crypto');
const ROLES = ['Duque', 'Assassino', 'Capitão', 'Embaixador', 'Condessa'];
const ACTIONS = {
  renda: { nome: 'Renda' },
  ajuda: { nome: 'Ajuda Externa', blockers: ['Duque'], anyBlock: true },
  golpe: { nome: 'Golpe de Estado', cost: 7, target: true },
  taxar: { nome: 'Taxar', role: 'Duque' },
  assassinar: { nome: 'Assassinar', role: 'Assassino', cost: 3, target: true, blockers: ['Condessa'] },
  extorquir: { nome: 'Extorquir', role: 'Capitão', target: true, blockers: ['Capitão', 'Embaixador'] },
  trocar: { nome: 'Trocar', role: 'Embaixador' },
};
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

class Game {
  constructor(people, starterId) {
    this.deck = shuffle(ROLES.flatMap(r => [r, r, r]));
    this.players = shuffle([...people]).map(p => ({
      id: p.id, name: p.name, mask: p.mask, coins: 2,
      cards: [0, 1].map(() => ({ role: this.deck.pop(), dead: false })),
    }));
    const s = this.players.findIndex(p => p.id === starterId);
    this.turn = s >= 0 ? s : 0;
    // Regra oficial para dois: quem comeca recebe so 1 moeda.
    if (this.players.length === 2) this.cur.coins = 1;
    this.seq = 0; this.log = []; this.events = []; this.nEv = 0; this.pend = null; this.winner = null;
    this.say(`${this.cur.name} começa.`);
    this.set('action', [this.cur.id]);
  }
  get cur() { return this.players[this.turn]; }
  p(id) { return this.players.find(p => p.id === id); }
  alive(p) { return !!p && p.cards.some(c => !c.dead); }
  others(id) { return this.players.filter(p => p.id !== id && this.alive(p)).map(p => p.id); }
  say(t) { this.log.push(t); if (this.log.length > 80) this.log.shift(); }
  // Lances publicos, na ordem, para a tela animar. Nunca incluir carta escondida aqui.
  ev(type, data) { this.events.push({ n: ++this.nEv, type, ...data }); if (this.events.length > 14) this.events.shift(); }
  // Moedas entre jogadores; null e o tesouro.
  pay(from, to, n) {
    if (!n) return;
    if (from) from.coins -= n;
    if (to) to.coins += n;
    this.ev('coins', { from: from ? from.id : null, to: to ? to.id : null, count: n });
  }
  set(phase, waiting) { this.phase = phase; this.waiting = waiting; this.seq++; }

  // Devolve true se a jogada foi aceita.
  move(id, m) {
    if (!m || m.seq !== this.seq || !this.waiting.includes(id)) return false;
    const me = this.p(id);
    if (this.phase === 'action') return this.declare(me, m);
    if (this.phase === 'lose') {
      const c = me.cards[m.card];
      if (!Number.isInteger(m.card) || !c || c.dead) return false;
      this.kill(me, c); return true;
    }
    if (this.phase === 'exchange') return this.finishExchange(me, m.keep);
    if (m.type === 'pass') {
      this.waiting = this.waiting.filter(x => x !== id);
      if (!this.waiting.length) this.allPassed();
      return true;
    }
    if (m.type === 'challenge' && this.phase !== 'block') { this.challenge(me); return true; }
    if (m.type === 'block' && this.phase === 'block') {
      if (!ACTIONS[this.pend.action].blockers.includes(m.role)) return false;
      this.pend.blocker = id; this.pend.blockRole = m.role;
      this.ev('block', { by: id, role: m.role });
      this.say(`${me.name} bloqueia dizendo ter ${m.role}.`);
      this.set('blockChallenge', this.others(id)); return true;
    }
    return false;
  }

  declare(me, m) {
    if (!Object.hasOwn(ACTIONS, m.action)) return false;
    const a = ACTIONS[m.action];
    if (me.coins >= 10 && m.action !== 'golpe') return false;
    if (me.coins < (a.cost || 0)) return false;
    const t = a.target ? this.p(m.target) : null;
    if (a.target && (!this.alive(t) || t === me)) return false;
    this.ev('declare', { by: me.id, action: m.action, target: t ? t.id : null });
    this.pay(me, null, a.cost || 0);
    this.pend = { action: m.action, actor: me.id, target: t ? t.id : null };
    this.say(`${me.name}: ${a.nome}${t ? ` contra ${t.name}` : ''}${a.role ? `, dizendo ter ${a.role}` : ''}.`);
    if (a.role) this.set('challenge', this.others(me.id));
    else this.toBlock();
    return true;
  }
  toBlock() {
    const a = ACTIONS[this.pend.action];
    if (a.target && !this.alive(this.p(this.pend.target))) return this.next();
    if (a.blockers) this.set('block', a.anyBlock ? this.others(this.pend.actor) : [this.pend.target]);
    else this.resolve();
  }
  allPassed() {
    if (this.phase === 'challenge') this.toBlock();
    else if (this.phase === 'block') this.resolve();
    else { this.ev('blocked', { by: this.pend.blocker, role: this.pend.blockRole }); this.say('O bloqueio valeu.'); this.next(); }
  }
  challenge(ch) {
    const isBlock = this.phase === 'blockChallenge';
    const claimer = this.p(isBlock ? this.pend.blocker : this.pend.actor);
    const role = isBlock ? this.pend.blockRole : ACTIONS[this.pend.action].role;
    const card = claimer.cards.find(c => !c.dead && c.role === role);
    this.ev('challenge', { by: ch.id, who: claimer.id, role, ok: !!card });
    if (card) {
      this.say(`${ch.name} duvidou, mas ${claimer.name} tinha ${role} e trocou a carta.`);
      this.deck.push(card.role); shuffle(this.deck); card.role = this.deck.pop();
      this.lose(ch, isBlock ? 'next' : 'toBlock');
    } else {
      this.say(`${ch.name} duvidou e acertou: ${claimer.name} não tinha ${role}!`);
      if (!isBlock) this.pay(null, claimer, ACTIONS[this.pend.action].cost || 0);
      this.lose(claimer, isBlock ? 'resolve' : 'next');
    }
  }
  lose(p, then) {
    if (!this.alive(p)) return this[then]();
    this.then = then;
    this.set('lose', [p.id]);
    const live = p.cards.filter(c => !c.dead);
    if (live.length === 1) this.kill(p, live[0]);
  }
  kill(p, card) {
    card.dead = true;
    this.ev('lose', { who: p.id, role: card.role, out: !this.alive(p) });
    this.say(`${p.name} perdeu ${card.role}.`);
    if (!this.alive(p)) { p.coins = 0; this.say(`${p.name} está fora do jogo.`); }
    const left = this.players.filter(x => this.alive(x));
    if (left.length === 1) {
      this.winner = left[0].id; this.pend = null; this.ev('win', { who: left[0].id });
      this.say(`${left[0].name} venceu!`);
      return this.set('over', []);
    }
    this[this.then]();
  }
  resolve() {
    const { action, actor, target } = this.pend, me = this.p(actor), t = this.p(target);
    if (action === 'renda') this.pay(null, me, 1);
    if (action === 'ajuda') this.pay(null, me, 2);
    if (action === 'taxar') this.pay(null, me, 3);
    if (action === 'extorquir' && this.alive(t)) {
      const n = Math.min(2, t.coins); this.pay(t, me, n);
      this.say(`${me.name} tomou ${n} moeda${n === 1 ? '' : 's'} de ${t.name}.`);
    }
    if (action === 'golpe' || action === 'assassinar') return this.lose(t, 'next');
    if (action === 'trocar') {
      this.options = [...me.cards.filter(c => !c.dead).map(c => c.role), this.deck.pop(), this.deck.pop()];
      return this.set('exchange', [me.id]);
    }
    this.next();
  }
  finishExchange(me, keep) {
    const live = me.cards.filter(c => !c.dead);
    if (!Array.isArray(keep) || keep.length !== live.length || new Set(keep).size !== keep.length) return false;
    if (!keep.every(i => Number.isInteger(i) && i >= 0 && i < this.options.length)) return false;
    live.forEach((c, i) => { c.role = this.options[keep[i]]; });
    this.deck.push(...this.options.filter((_, i) => !keep.includes(i)));
    shuffle(this.deck); this.options = null; this.ev('exchange', { by: me.id });
    this.say(`${me.name} trocou cartas com o baralho.`);
    this.next(); return true;
  }
  next() {
    this.pend = null;
    do this.turn = (this.turn + 1) % this.players.length; while (!this.alive(this.cur));
    this.set('action', [this.cur.id]);
  }

  // Tempo esgotado: jogada neutra para quem ainda falta.
  auto(id) {
    const me = this.p(id), seq = this.seq;
    if (this.phase === 'action') {
      const o = this.others(id);
      return this.move(id, me.coins >= 10 ? { seq, action: 'golpe', target: o[randomInt(o.length)] } : { seq, action: 'renda' });
    }
    if (this.phase === 'lose') return this.move(id, { seq, card: me.cards.findIndex(c => !c.dead) });
    if (this.phase === 'exchange') return this.move(id, { seq, keep: me.cards.filter(c => !c.dead).map((_, i) => i) });
    return this.move(id, { seq, type: 'pass' });
  }
  // So o que este jogador pode saber.
  view(id) {
    const over = this.phase === 'over';
    return {
      phase: this.phase, seq: this.seq, waiting: this.waiting, turn: this.cur.id, winner: this.winner,
      pend: this.pend, log: this.log, events: this.events, deck: this.deck.length,
      options: this.phase === 'exchange' && this.waiting.includes(id) ? this.options : null,
      players: this.players.map(p => ({
        id: p.id, name: p.name, mask: p.mask, coins: p.coins, alive: this.alive(p),
        cards: p.cards.map(c => ({ dead: c.dead, role: c.dead || over || p.id === id ? c.role : null })),
      })),
    };
  }
}
module.exports = { Game, ROLES, ACTIONS };
