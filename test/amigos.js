// Coloca adversarios automaticos numa sala, para testar sozinho:
// node test/amigos.js CODIGO [quantos] [endereco]
const WebSocket = require('ws');
const [, , code, n = 3, url = 'ws://localhost:3000'] = process.argv;
const pick = a => a[Math.floor(Math.random() * a.length)];
for (const name of ['Bia', 'Caio', 'Duda', 'Edu', 'Fabi'].slice(0, +n)) {
  const ws = new WebSocket(url);
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', code, name })));
  ws.on('close', () => console.log(name, 'saiu'));
  ws.on('message', b => {
    const m = JSON.parse(b), g = m.game;
    if (m.t === 'error') console.log(name, m.msg);
    if (!g || !g.waiting.includes(m.you)) return;
    const me = g.players.find(p => p.id === m.you), foes = g.players.filter(p => p.alive && p.id !== m.you);
    const live = me.cards.map((c, i) => i).filter(i => !me.cards[i].dead);
    let mv = Math.random() < 0.12 && g.phase !== 'block' ? { type: 'challenge' } : { type: 'pass' };
    if (g.phase === 'action') mv = me.coins >= 7 ? { action: 'golpe', target: pick(foes).id }
      : { action: pick(me.coins >= 3 ? ['taxar', 'assassinar', 'extorquir'] : ['renda', 'ajuda', 'taxar', 'extorquir']), target: pick(foes).id };
    if (g.phase === 'lose') mv = { card: pick(live) };
    if (g.phase === 'exchange') mv = { keep: live.map((_, i) => i) };
    setTimeout(() => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'move', seq: g.seq, ...mv })), Number(process.env.PRESSA || 1200));
  });
}
setTimeout(() => process.exit(0), 30 * 60000);
