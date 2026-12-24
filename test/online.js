// Quatro clientes de verdade contra o servidor, com queda e volta de um jogador.
const assert = require('assert'), { spawn } = require('child_process'), WebSocket = require('ws');
const PORT = 3987, srv = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT, SPEED: '0.02' }, stdio: ['ignore', 'pipe', 'inherit'] });
process.on('exit', () => srv.kill());
const guard = setTimeout(() => { console.error('online: travou'); process.exit(1); }, 40000);
const wait = async f => { while (!f()) await new Promise(r => setTimeout(r, 5)); };
function client(first, idle) {
  const c = { ws: new WebSocket('ws://localhost:' + PORT) };
  c.tx = o => c.ws.send(JSON.stringify(o));
  c.ws.on('open', () => c.tx(first));
  c.ws.on('message', b => { const m = JSON.parse(b); if (m.t === 'joined') Object.assign(c, m); if (m.t === 'error') c.err = m.msg; if (m.t === 'gone') c.gone = true;
    if (m.t === 'state') { c.s = m; const g = m.game;
      if (g && !idle && g.waiting.includes(m.you)) { const me = g.players.find(p => p.id === m.you), foe = g.players.find(p => p.alive && p.id !== m.you);
        const mv = { action: me.coins >= 7 ? { action: 'golpe', target: foe.id } : { action: 'taxar' }, lose: { card: me.cards.findIndex(x => !x.dead) }, exchange: { keep: [0, 1] } }[g.phase] || { type: 'pass' };
        setTimeout(() => c.ws.readyState === 1 && c.tx({ t: 'move', seq: g.seq, ...mv }), 5); } } });
  return c;
}
srv.stdout.once('data', async () => {
  const a = client({ t: 'create', name: 'Ana' }); await wait(() => a.s);
  const code = a.code, b = client({ t: 'join', code: code.toLowerCase(), name: 'Bia' }), c = client({ t: 'join', code, name: 'Caio' }, true), d = client({ t: 'join', code, name: 'Duda' });
  await wait(() => a.s.members.length === 4);
  const dup = client({ t: 'join', code, name: 'ana' }), bad = client({ t: 'join', code: 'ZZZZZ', name: 'x' }); await wait(() => dup.err && bad.err);
  b.tx({ t: 'start' }); a.tx({ t: 'start' }); await wait(() => c.s.game);
  const tok = c.token, id = c.s.you; c.ws.close(); await wait(() => a.s.members.some(m => !m.on));
  const c2 = client({ t: 'resume', code, token: tok }, true); await wait(() => c2.s); assert.equal(c2.s.you, id);
  d.tx({ t: 'leave' }); await wait(() => d.gone);
  await wait(() => a.s.game.phase === 'over'); assert.equal(a.s.members.length, 3);
  a.tx({ t: 'start' }); await wait(() => a.s.game.phase !== 'over'); assert.equal(a.s.game.players.length, 3);
  const aid = a.s.you; a.ws.close(); await wait(() => b.s.members.some(m => m.id === aid && !m.on)); assert.equal(b.s.host, aid);
  await wait(() => b.s.host !== aid);
  console.log('online: ok (sala, erros, queda, volta, saída, tempo, revanche, troca de dono)'); clearTimeout(guard); process.exit(0);
});
