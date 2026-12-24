const http = require('http'), fs = require('fs'), path = require('path');
const { randomInt, randomUUID } = require('crypto');
const { WebSocketServer } = require('ws');
const { Game } = require('./game');

const PORT = process.env.PORT || 3000;
const SPEED = Number(process.env.SPEED || 1); // usado so nos testes
const TIME = { action: 60, challenge: 20, block: 20, blockChallenge: 20, lose: 30, exchange: 45 };
const HOST_GRACE = 20000 * SPEED;
const rooms = new Map();

const FILES = { '/': 'index.html', '/estilo.css': 'estilo.css', '/arte.js': 'arte.js', '/som.js': 'som.js', '/jogo.js': 'jogo.js' };
const MIME = { html: 'text/html', css: 'text/css', js: 'text/javascript' };
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/saude') return res.end('ok');
  const file = Object.hasOwn(FILES, url) && FILES[url];
  if (!file) { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(__dirname, 'public', file), (e, b) => {
    if (e) { res.writeHead(500); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[file.split('.')[1]] + '; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(b);
  });
});
const wss = new WebSocketServer({ server, maxPayload: 2048 });

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const cleanName = n => String(n || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, 14);
function newCode() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let c; do c = Array.from({ length: 5 }, () => abc[randomInt(abc.length)]).join(''); while (rooms.has(c));
  return c;
}
const playing = r => r.game && r.game.phase !== 'over';

function sync(r) {
  // O dono tem um tempo para voltar (recarregar a pagina, trocar de app).
  if (!r.members.some(m => m.id === r.host && (m.ws || Date.now() - m.since < HOST_GRACE))) r.host = (r.members.find(m => m.ws) || r.members[0] || {}).id;
  schedule(r);
  const members = r.members.map(m => ({ id: m.id, name: m.name, mask: m.mask, on: !!m.ws }));
  for (const m of r.members) send(m.ws, {
    t: 'state', code: r.code, you: m.id, host: r.host, members,
    left: r.deadline ? Math.max(0, r.deadline - Date.now()) : null, total: r.total,
    game: r.game ? r.game.view(m.id) : null,
  });
}
function schedule(r) {
  if (!playing(r)) { clearTimeout(r.timer); r.deadline = null; r.seq = null; return; }
  // Quem saiu de vez nao segura a mesa.
  const gone = r.game.waiting.every(id => !r.members.some(m => m.id === id));
  if (r.seq === r.game.seq && r.gone === gone) return;
  r.seq = r.game.seq; r.gone = gone;
  clearTimeout(r.timer);
  r.total = (gone ? 1.5 : TIME[r.game.phase]) * 1000 * SPEED;
  r.deadline = Date.now() + r.total;
  r.timer = setTimeout(() => {
    const g = r.game, seq = g.seq;
    for (const id of [...g.waiting]) if (g.seq === seq) g.auto(id);
    sync(r);
  }, r.total);
}
function drop(r, id) {
  r.members = r.members.filter(m => m.id !== id);
  if (!r.members.length) { clearTimeout(r.timer); rooms.delete(r.code); } else sync(r);
}
function enter(ws, r, name) {
  const mask = [0, 1, 2, 3, 4, 5].find(i => !r.members.some(x => x.mask === i));
  const m = { id: randomUUID().slice(0, 8), token: randomUUID(), name, mask, ws };
  r.members.push(m); ws.room = r; ws.member = m;
  send(ws, { t: 'joined', code: r.code, token: m.token });
  sync(r);
}

wss.on('connection', ws => {
  ws.alive = true; ws.count = 0;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  ws.on('message', raw => {
    if (++ws.count > 60) return ws.close(); // zerado a cada 10 s
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return;
    const r = ws.room, me = ws.member;
    if (!r) {
      const code = String(m.code || '').toUpperCase();
      if (m.t === 'resume') {
        const room = rooms.get(code), mem = room && room.members.find(x => x.token === m.token);
        if (!mem) return send(ws, { t: 'gone' });
        if (mem.ws) { mem.ws.room = null; send(mem.ws, { t: 'replaced' }); mem.ws.close(); }
        mem.ws = ws; mem.since = null; ws.room = room; ws.member = mem;
        return sync(room);
      }
      const name = cleanName(m.name);
      if (m.t !== 'create' && m.t !== 'join') return;
      if (!name) return send(ws, { t: 'error', msg: 'Escreva seu nome.' });
      if (m.t === 'create') {
        if (rooms.size >= 500) return send(ws, { t: 'error', msg: 'Servidor cheio. Tente mais tarde.' });
        const room = { code: newCode(), members: [], game: null };
        rooms.set(room.code, room); return enter(ws, room, name);
      }
      const room = rooms.get(code);
      if (!room) return send(ws, { t: 'error', msg: 'Sala não encontrada. Confira o código.' });
      if (room.members.length >= 6) return send(ws, { t: 'error', msg: 'A sala já tem 6 pessoas.' });
      if (room.members.some(x => x.name.toLowerCase() === name.toLowerCase())) return send(ws, { t: 'error', msg: 'Já tem alguém com esse nome na sala.' });
      return enter(ws, room, name);
    }
    if (m.t === 'leave') { ws.room = null; ws.member = null; send(ws, { t: 'gone' }); return drop(r, me.id); }
    if (m.t === 'start') {
      if (me.id !== r.host || playing(r)) return;
      const on = r.members.filter(x => x.ws);
      if (on.length < 2) return send(ws, { t: 'error', msg: 'Precisa de pelo menos 2 pessoas.' });
      r.game = new Game(on, r.game && r.game.winner);
      r.seq = null; return sync(r);
    }
    if (m.t === 'move' && playing(r) && r.game.move(me.id, m)) sync(r);
  });
  ws.on('close', () => {
    const r = ws.room, me = ws.member;
    if (!r || !me || me.ws !== ws) return;
    me.ws = null; me.since = Date.now(); sync(r);
    if (me.id === r.host) setTimeout(() => { if (!me.ws && rooms.get(r.code) === r) sync(r); }, HOST_GRACE + 50);
  });
});

setInterval(() => { for (const ws of wss.clients) ws.count = 0; }, 10000).unref();
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
  // Fora da partida, 2 min desconectado libera o lugar; durante ela, 10 min.
  for (const r of [...rooms.values()]) for (const m of [...r.members])
    if (!m.ws && Date.now() - m.since > (playing(r) ? 600000 : 120000)) drop(r, m.id);
}, 25000).unref();

server.listen(PORT, () => console.log(`Coup rodando em http://localhost:${PORT}`));
