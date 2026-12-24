const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dorme = ms => new Promise(r => setTimeout(r, ms));
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Dados do jogo ---------- */
const PODER = {
  'Duque': ['Pega 3 moedas', 'Bloqueia Ajuda Externa'], 'Assassino': ['Paga 3 e elimina uma carta', ''],
  'Capitão': ['Toma 2 moedas de alguém', 'Bloqueia extorsão'], 'Embaixador': ['Troca cartas com o baralho', 'Bloqueia extorsão'],
  'Condessa': ['', 'Bloqueia o assassinato'],
};
const A = {
  renda: { nome: 'Renda', curto: '+1 moeda', quer: 'pega 1 moeda' },
  ajuda: { nome: 'Ajuda Externa', curto: '+2 moedas', quer: 'quer pegar 2 moedas do tesouro', bloq: ['Duque'] },
  golpe: { nome: 'Golpe de Estado', curto: 'Paga 7', custo: 7, alvo: 1, quer: 'dá um Golpe de Estado' },
  taxar: { nome: 'Taxar', papel: 'Duque', curto: '+3 moedas', quer: 'quer pegar 3 moedas do tesouro' },
  assassinar: { nome: 'Assassinar', papel: 'Assassino', curto: 'Paga 3', custo: 3, alvo: 1, quer: 'quer eliminar uma carta', bloq: ['Condessa'] },
  extorquir: { nome: 'Extorquir', papel: 'Capitão', curto: 'Toma 2', alvo: 1, quer: 'quer tomar 2 moedas', bloq: ['Capitão', 'Embaixador'] },
  trocar: { nome: 'Trocar', papel: 'Embaixador', curto: 'Novas cartas', quer: 'quer trocar cartas' },
};
const artigo = r => (r === 'Condessa' ? 'a ' : 'o ') + r;

/* ---------- Estado ---------- */
let ws, S, fim = 0, alvo = null, fica = [], ultSeq = -1, caiu = false, tenta = 0, parou = false;
let ultEv = 0, fila = [], rodando = false, cena = null, distribui = false, ultTique = 0;
const brilho = {}; // efeitos curtos por jogador
const guarda = {
  get() { try { return JSON.parse(localStorage.coup || 'null'); } catch { return null; } },
  set(v) { try { v ? localStorage.coup = JSON.stringify(v) : localStorage.removeItem('coup'); } catch {} },
};
let nome = ''; try { nome = localStorage.coupNome || ''; } catch {}
const convite = (new URLSearchParams(location.search).get('sala') || '').toUpperCase().slice(0, 5);

/* ---------- Conexao ---------- */
const tx = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); else aviso('Sem conexão. Tentando voltar…'); };
let tt; function aviso(m) { $('#toast').textContent = m; clearTimeout(tt); tt = setTimeout(() => $('#toast').textContent = '', 3500); }
function conecta() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  ws.onopen = () => {
    tenta = 0; caiu = false; const s = guarda.get();
    if (s && (!convite || convite === s.code || S)) tx({ t: 'resume', code: s.code, token: s.token }); else inicio();
  };
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'joined') { guarda.set({ code: m.code, token: m.token }); history.replaceState(null, '', '?sala=' + m.code); }
    if (m.t === 'gone') { guarda.set(null); S = null; fila = []; inicio(); }
    if (m.t === 'error') aviso(m.msg);
    if (m.t === 'replaced') { parou = true; tela('aviso', `<div class="convite">${mascara(2)}<h2>Jogo aberto em outra aba</h2><button class="principal" data-do="recarrega">Jogar aqui</button></div>`); }
    if (m.t === 'state') recebe(m);
  };
  ws.onclose = () => {
    if (parou) return; caiu = true;
    if (S) desenha(); else tela('aviso', `<div class="convite">${mascara(1)}<h2>Abrindo o salão…</h2><p>Se ninguém jogou há pouco, pode levar até um minuto.</p></div>`);
    setTimeout(conecta, Math.min(8000, 800 * 2 ** tenta++));
  };
}
const minha = m => m && m.game && m.game.waiting.includes(m.you);
function recebe(m) {
  const antes = S, g = m.game, era = antes && antes.game;
  S = m; fim = m.left == null ? 0 : Date.now() + m.left;
  if (g) {
    const topo = g.events.length ? g.events.at(-1).n : 0;
    const nova = antes && (!era || (era.phase === 'over' && g.phase !== 'over') || topo < ultEv);
    if (!antes) ultEv = topo;
    if (nova) { ultEv = 0; fila = []; distribui = true; Som.toca('dar'); setTimeout(() => distribui = false, 1300); }
    for (const e of g.events) if (e.n > ultEv) { ultEv = e.n; fila.push(e); }
    if (g.seq !== ultSeq || nova) { ultSeq = g.seq; alvo = null; fica = []; }
    if (minha(m) && !(minha(antes) && era.seq === g.seq)) { Som.toca('vez'); try { navigator.vibrate && navigator.vibrate(60); } catch {} }
  }
  document.title = minha(m) ? '● Sua vez | Coup' : 'Coup online';
  toca(); desenha();
}

/* ---------- Lances animados ---------- */
async function toca() {
  if (rodando) return; rodando = true;
  while (fila.length) { const e = fila.shift(); if (!document.hidden && S && S.game) await lance(e); }
  rodando = false; cena = null; if (S) desenha();
}
async function lance(e) {
  const espera = ms => dorme(fila.length > 5 ? ms / 2 : ms);
  const mostra = c => { cena = c; desenha(); };
  if (e.type === 'declare') Som.toca('declara');
  if (e.type === 'block') { brilho[e.by] = ['bloqueia', Date.now()]; Som.toca('bloqueio'); }
  if (e.type === 'coins') { Som.toca('moeda'); voa(e.from ? '#lugar-' + e.from : '#tesouro', e.to ? '#lugar-' + e.to : '#tesouro', e.count); await espera(350); }
  if (e.type === 'challenge') {
    Som.toca('duvida'); Som.toca(e.ok ? 'verdade' : 'blefe');
    mostra(`<div class="cena duvida ${e.ok ? 'ok' : 'nao'}"><p class="grito">${N(e.by)}: “Duvido!”</p>${carta(e.role, 'gira')}<p class="carimbo">${e.ok ? 'Era verdade' : 'Era blefe'}</p></div>`);
    await espera(2300);
  }
  if (e.type === 'lose') {
    Som.toca('perde'); brilho[e.who] = ['perdeu', Date.now()];
    if (e.who === S.you && !calmo) app.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], 380);
    mostra(`<div class="cena perde">${carta(e.role, 'rasga')}<p class="legenda">${N(e.who)} ${e.out ? 'está fora do baile' : 'perdeu ' + artigo(e.role)}</p></div>`);
    await espera(1700);
  }
  if (e.type === 'blocked') { mostra(`<div class="cena">${carta(e.role)}<p class="legenda">${N(e.by)} bloqueou</p></div>`); await espera(1100); }
  if (e.type === 'exchange') { Som.toca('dar'); voa('#lugar-' + e.by, '#baralho', 2, 1); await espera(500); }
  if (e.type === 'win') { Som.toca('fim'); if (!calmo) confete(); }
}
function voa(de, para, n, cartas) {
  const a = $(de), b = $(para); if (!a || !b || calmo) return;
  const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
  for (let i = 0; i < Math.min(n, 7); i++) {
    const c = document.createElement('div'); c.className = cartas ? 'voa-carta' : 'voa-moeda'; c.innerHTML = cartas ? retrato() : icone('moeda'); $('#voo').append(c);
    const x0 = p.x + p.width / 2 - 14, y0 = p.y + p.height / 2 - 14, x1 = q.x + q.width / 2 - 14, y1 = q.y + q.height / 2 - 14;
    c.animate([
      { transform: `translate(${x0}px,${y0}px) scale(.5)`, opacity: 0 },
      { transform: `translate(${(x0 + x1) / 2 + (i % 3 - 1) * 22}px,${(y0 + y1) / 2 - 46}px) scale(1.25) rotateY(180deg)`, opacity: 1, offset: .5 },
      { transform: `translate(${x1}px,${y1}px) scale(.6) rotateY(360deg)`, opacity: .2 },
    ], { duration: 700, delay: i * 75, easing: 'ease-in-out', fill: 'both' }).onfinish = () => c.remove();
  }
}
function confete() {
  const cores = ['#efbf57', '#d6503f', '#37b5a3', '#f6ecd6', '#7a4380'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i'); c.className = 'confete'; c.style.background = cores[i % 5]; $('#voo').append(c);
    const x = Math.random() * innerWidth, d = (Math.random() - .5) * 180;
    c.animate([{ transform: `translate(${x}px,-20px) rotate(0)` }, { transform: `translate(${x + d}px,${innerHeight + 30}px) rotate(${720 * (Math.random() + .5)}deg) rotateX(900deg)` }],
      { duration: 2200 + Math.random() * 1800, delay: Math.random() * 700, easing: 'cubic-bezier(.2,.5,.6,1)', fill: 'both' }).onfinish = () => c.remove();
  }
}

/* ---------- Pecas da tela ---------- */
const jog = id => S.game.players.find(p => p.id === id);
const N = id => id === S.you ? 'Você' : esc(jog(id)?.name || '');
const vivas = p => p ? p.cards.filter(c => !c.dead).length : 0;
const classe = r => 'c-' + (r || 'verso').toLowerCase().replace('ã', 'a');
function carta(r, extra = '', attr = '') {
  const t = attr ? 'button' : 'div';
  return `<${t} class="carta ${classe(r)} ${extra}" ${attr}>${retrato(r)}${r ? `<b>${r}</b>` : ''}</${t}>`;
}
const moedas = n => `<span class="moedas" aria-label="${n} moedas">${icone('moeda')}${n}</span>`;
const efeito = id => brilho[id] && Date.now() - brilho[id][1] < 1300 ? brilho[id][0] : '';
const btnIcone = (d, ic, txt, r = '') => `<button class="redondo" data-do="${d}" aria-label="${txt}" title="${txt}">${icone(ic)}${r}</button>`;
const botoesTopo = () => btnIcone('som', Som.ligado ? 'som' : 'mudo', Som.ligado ? 'Desligar som' : 'Ligar som') + btnIcone('regras', 'livro', 'Como jogar');

let vista = ''; const cache = {};
function tela(v, html) { // troca a tela inteira
  if (vista === v && cache.tela === html) return;
  for (const k in cache) delete cache[k];
  vista = v; cache.tela = html; document.body.dataset.vista = v.split(':')[0]; app.innerHTML = html;
}
function poe(id, html) { // atualiza so o pedaco que mudou, para nao repetir animacao
  if (cache[id] === html) return; const e = document.getElementById(id); if (e) { cache[id] = html; e.innerHTML = html; }
}

/* ---------- Entrada e sala ---------- */
const leque = () => `<div class="leque" aria-hidden="true">${['Embaixador', 'Duque', 'Condessa', 'Assassino', 'Capitão'].map(r => carta(r)).join('')}</div>`;
function inicio() {
  tela('inicio', `<main class="entrada">${leque()}<h1 class="logo">Coup</h1><p class="lema">Um baile de máscaras onde todo mundo mente.</p>
  <section class="convite"><label>Seu nome<input id="nome" maxlength="14" autocomplete="nickname" value="${esc(nome)}"></label>
  ${convite ? `<input id="cod" type="hidden" value="${esc(convite)}"><button class="principal" data-do="join">Entrar na sala ${esc(convite)}</button><button class="papel" data-do="create">Criar outra sala</button>`
    : `<button class="principal" data-do="create">Criar sala</button><label>Recebeu um código?<span class="junto"><input id="cod" maxlength="5" autocapitalize="characters" autocomplete="off" placeholder="K7M2P"><button class="papel" data-do="join">Entrar</button></span></label>`}</section>
  <nav class="rodape">${botoesTopo()}</nav></main>`);
}
const comecar = t => {
  const on = S.members.filter(m => m.on).length;
  return S.host === S.you ? `<button class="principal" data-do="start" ${on < 2 ? 'disabled' : ''}>${on < 2 ? 'Esperando mais gente' : t}</button>`
    : `<p class="espera">Esperando ${esc(S.members.find(m => m.id === S.host)?.name || '')} começar</p>`;
};
const topo = () => `<h1 class="logo">Coup</h1><span class="cresce">${caiu ? '<em role="alert">Reconectando…</em>' : ''}</span>${btnIcone('copia', 'convite', 'Copiar link da sala ' + S.code)}${btnIcone('log', 'lista', 'Histórico')}${botoesTopo()}${btnIcone('leave', 'sair', 'Sair da sala')}`;
function sala() {
  tela('sala', `<header class="topo" id="topo"></header><main class="salao" id="salao"></main>`);
  poe('topo', topo());
  const vagos = Array.from({ length: 6 - S.members.length }, () => '<li class="vago"><span></span>Lugar vago</li>').join('');
  poe('salao', `<section class="convite bilhete"><p>Código da sala</p><strong class="codigo">${S.code}</strong><button class="papel" data-do="copia">${icone('convite')} Copiar link do convite</button></section>
  <h2>Convidados <small>${S.members.length} de 6</small></h2>
  <ul class="convidados">${S.members.map(m => `<li class="${m.on ? '' : 'off'}">${mascara(m.mask)}<b>${esc(m.name)}</b><small>${m.on ? [m.id === S.you && 'você', m.id === S.host && 'anfitrião'].filter(Boolean).join(', ') || 'pronto' : 'caiu'}</small></li>`).join('')}${vagos}</ul>${comecar('Começar o baile')}`);
}

/* ---------- Mesa ---------- */
function desenha() {
  if (!S) return; if (!S.game) return sala();
  const g = S.game, eu = jog(S.you), vez = g.waiting.includes(S.you), P = g.phase, d = g.pend;
  const i0 = Math.max(0, g.players.findIndex(p => p.id === S.you));
  const outros = [...g.players.slice(i0), ...g.players.slice(0, i0)].filter(p => p.id !== S.you);
  tela('mesa:' + g.players.map(p => p.id), `<header class="topo" id="topo"></header>
  <div class="jogo"><section class="rivais n${outros.length}" aria-label="Jogadores">${outros.map(p => `<div class="lugar" id="lugar-${p.id}"></div>`).join('')}</section>
  <section class="mesa" aria-label="Mesa"><div id="baralho"></div><div id="palco" aria-live="polite"></div><div id="tesouro">${icone('moeda')}${icone('moeda')}${icone('moeda')}<small>Tesouro</small></div></section>
  <section class="minha ${eu ? '' : 'plateia'}"><div id="recado" aria-live="polite"></div><div class="barra"><i id="bar"></i></div><div class="linha"><div class="eu" id="lugar-${S.you}"></div><div class="mao" id="mao"></div></div><div class="acoes" id="acoes"></div></section></div>
  <aside class="lado"><h2>Histórico</h2><div class="log" id="log"></div></aside>`);
  poe('topo', topo());
  poe('baralho', `<span class="monte">${retrato()}${retrato()}${retrato()}</span><small>${g.deck} cartas</small>`);

  for (const p of outros) {
    const e = document.getElementById('lugar-' + p.id), miravel = alvo && p.alive, on = S.members.some(m => m.id === p.id && m.on);
    e.className = `lugar ${p.id === g.turn && P !== 'over' ? 'turno' : ''} ${p.alive ? '' : 'fora'} ${miravel ? 'mira' : ''} ${efeito(p.id)}`;
    if (miravel) e.dataset.target = p.id; else delete e.dataset.target;
    const st = !p.alive ? 'Fora do baile' : !on ? 'Desconectado' : P !== 'over' && g.waiting.includes(p.id) ? '<span class="pensa">Pensando<i>.</i><i>.</i><i>.</i></span>' : '';
    poe('lugar-' + p.id, `${mascara(p.mask || 0)}<div class="quem"><b>${esc(p.name)}</b>${moedas(p.coins)}</div><div class="minis">${p.cards.map(c => `<span class="mini ${classe(c.role)} ${c.dead ? 'morta' : ''}" title="${c.role || 'Carta escondida'}">${c.role ? medalha(c.role) : retrato()}${c.role ? `<small>${c.role}</small>` : ''}</span>`).join('')}</div><div class="estado">${st}</div>`);
  }

  /* centro da mesa */
  const pra = d && d.target ? ` de ${d.target === S.you ? 'você' : N(d.target)}` : '';
  let palco = cena;
  if (!palco) {
    if (P === 'over') palco = `<div class="cena vence">${mascara(jog(g.winner).mask || 0)}<p class="legenda grande">${g.winner === S.you ? 'Você venceu o baile!' : N(g.winner) + ' venceu o baile!'}</p></div>`;
    else if (P === 'challenge') palco = `<div class="cena">${carta(A[d.action].papel, 'entra')}<p class="legenda"><b>${N(d.actor)}</b> ${A[d.action].quer}${pra}</p></div>`;
    else if (P === 'block') palco = `<div class="cena">${A[d.action].papel ? carta(A[d.action].papel) : `<span class="simbolo">${icone('moeda')}</span>`}<p class="legenda"><b>${N(d.actor)}</b> ${A[d.action].quer}${pra}</p></div>`;
    else if (P === 'blockChallenge') palco = `<div class="cena bloqueio">${carta(d.blockRole, 'entra')}<p class="legenda"><b>${N(d.blocker)}</b> bloqueia com ${artigo(d.blockRole)}</p></div>`;
    else if (P === 'lose') palco = `<div class="cena">${carta(null, 'treme')}<p class="legenda"><b>${N(g.waiting[0])}</b> ${vez ? 'escolhe' : 'está escolhendo'} a carta que vai perder</p></div>`;
    else if (P === 'exchange') palco = `<div class="cena">${carta('Embaixador')}<p class="legenda"><b>${N(g.waiting[0])}</b> ${vez ? 'escolhe' : 'está escolhendo'} novas cartas</p></div>`;
    else palco = `<div class="cena">${mascara(jog(g.turn).mask || 0)}<p class="legenda grande">${g.turn === S.you ? 'É a sua vez' : 'Vez de ' + N(g.turn)}</p></div>`;
  }
  poe('palco', palco);

  /* recado e botoes */
  let recado = '', acoes = '', mao = eu ? eu.cards.map((c, i) => carta(c.role, `${c.dead ? 'morta' : ''} ${distribui ? 'dar d' + i : ''} ${P === 'lose' && vez && !c.dead ? 'perigo' : ''}`, P === 'lose' && vez && !c.dead ? `data-lose="${i}"` : '')).join('') : '';
  const passa = t => `<button class="passar" data-m='{"type":"pass"}'>${t}</button>`, duvida = '<button class="perigoso" data-m=\'{"type":"challenge"}\'>Duvido!</button>';
  if (P === 'over') { recado = rodando ? 'As máscaras caem…' : g.winner === S.you ? 'Parabéns! Ninguém blefa como você.' : 'As máscaras caíram. Mais uma?'; acoes = rodando ? '' : comecar('Jogar de novo'); }
  else if (P === 'action' && vez) {
    if (alvo) { recado = `${A[alvo].nome}: escolha o alvo`; acoes = `<div class="resp">${outros.filter(p => p.alive).map(p => `<button class="alvo" data-target="${p.id}">${mascara(p.mask || 0)}${esc(p.name)}</button>`).join('')}<button class="passar" data-do="desmira">Voltar</button></div>`; }
    else {
      const obriga = eu.coins >= 10; recado = obriga ? 'Com 10 moedas, você precisa dar o golpe' : 'Sua vez! O que você vai fazer?';
      const b = k => { const a = A[k]; return `<button class="acao ${classe(a.papel)}" data-act="${k}" ${eu.coins < (a.custo || 0) || (obriga && k !== 'golpe') ? 'disabled' : ''}>${a.papel ? medalha(a.papel) : `<span class="simb">${k === 'golpe' ? icone('golpe') : icone('moeda') + (k === 'ajuda' ? icone('moeda') : '')}</span>`}<b>${a.nome}</b><small>${a.curto}</small></button>`; };
      acoes = `<div class="grade tres">${['renda', 'ajuda', 'golpe'].map(b).join('')}</div><p class="divisa"><span>Dizer que tem um personagem</span></p><div class="grade quatro">${['taxar', 'assassinar', 'extorquir', 'trocar'].map(b).join('')}</div>`;
    }
  } else if (P === 'challenge' && vez) { recado = `${N(d.actor)} diz ter ${artigo(A[d.action].papel)}. Você acredita?`; acoes = `<div class="resp">${duvida}${passa('Acredito')}</div>`; }
  else if (P === 'block' && vez) { recado = d.target === S.you ? 'Você é o alvo! Vai bloquear?' : 'Quer bloquear a Ajuda Externa?'; acoes = `<div class="resp">${A[d.action].bloq.map(r => `<button class="alvo" data-m='{"type":"block","role":"${r}"}'>${medalha(r)}Bloquear com ${artigo(r)}</button>`).join('')}${passa('Deixar passar')}</div>`; }
  else if (P === 'blockChallenge' && vez) { recado = `${N(d.blocker)} diz ter ${artigo(d.blockRole)}. Você acredita?`; acoes = `<div class="resp">${duvida}${passa('Aceitar bloqueio')}</div>`; }
  else if (P === 'lose' && vez) { recado = 'Toque na carta que você vai perder'; }
  else if (P === 'exchange' && vez) {
    const n = vivas(eu); recado = `Escolha ${n === 1 ? 'a carta que fica' : 'as 2 cartas que ficam'} com você`;
    mao = g.options.map((r, i) => carta(r, fica.includes(i) ? 'fica' : '', `data-keep="${i}" aria-pressed="${fica.includes(i)}"`)).join('');
    acoes = `<div class="resp"><button class="principal" data-do="keep" ${fica.length === n ? '' : 'disabled'}>Ficar com ${n === 1 ? 'esta' : 'estas'}</button></div>`;
  } else if (!eu) recado = 'Você está assistindo e entra na próxima partida';
  else if (!eu.alive) recado = 'Você está fora, mas pode assistir ao fim';
  else recado = 'Esperando ' + g.waiting.map(N).join(', ');
  poe('recado', `<p class="${vez ? 'chama' : ''}">${recado}</p>`);
  poe('mao', mao); $('#mao').className = 'mao' + (P === 'exchange' && vez ? ' quatro' : '');
  poe('acoes', acoes || (eu && eu.alive ? `<p class="dica">${vez ? '' : dica(g.seq)}</p>` : ''));
  if (eu) { poe('lugar-' + S.you, `${mascara(eu.mask || 0)}<b>${esc(eu.name)}</b>${moedas(eu.coins)}`); $('#lugar-' + S.you).className = `eu ${g.turn === S.you && P !== 'over' ? 'turno' : ''} ${efeito(S.you)}`; }
  const log = g.log.slice().reverse().map(l => `<div>${esc(l)}</div>`).join(''); poe('log', log); poe('log2', log);
  tique();
}
const DICAS = ['O Duque bloqueia a Ajuda Externa.', 'A Condessa bloqueia o assassinato.', 'Capitão e Embaixador bloqueiam a extorsão.', 'Cada personagem tem só 3 cartas no jogo.', 'O Golpe de Estado não tem defesa.', 'Quem duvida e erra perde uma carta.'];
const dica = s => 'Dica: ' + DICAS[Math.floor(s / 4) % DICAS.length];

/* ---------- Regras ---------- */
$('#regras').innerHTML = `<div class="dlg-topo"><h2>Como jogar</h2><button class="redondo" data-do="fecha" aria-label="Fechar">✕</button></div>
<p>Você tem <b>duas cartas escondidas</b>. Perdeu as duas, saiu do baile. Vence quem sobrar.</p>
<p>Na sua vez, faça uma ação. Você pode dizer que tem <b>qualquer personagem</b>, mesmo sem ter. Se alguém duvidar, quem estiver errado perde uma carta.</p>
<ul class="papeis">${Object.entries(PODER).map(([r, [a, b]]) => `<li class="${classe(r)}">${medalha(r)}<div><b>${r}</b>${a ? `<span>${a}</span>` : ''}${b ? `<span class="def">${icone('escudo')}${b}</span>` : ''}</div></li>`).join('')}</ul>
<h3>Ações que não precisam de personagem</h3>
<ul class="livres"><li><b>Renda</b> pega 1 moeda.</li><li><b>Ajuda Externa</b> pega 2 moedas. O Duque bloqueia.</li><li><b>Golpe de Estado</b> custa 7 e elimina uma carta, sem defesa. Com 10 moedas ou mais, é obrigatório.</li></ul>
<p class="fino">Com só dois jogadores, quem começa recebe 1 moeda em vez de 2. Se o tempo acabar, o jogo faz a jogada mais simples por você.</p>`;

/* ---------- Relogio e cliques ---------- */
function tique() {
  const b = $('#bar'); if (!b || !S) return;
  const falta = fim ? fim - Date.now() : 0; b.style.transform = `scaleX(${fim ? Math.max(0, Math.min(1, falta / S.total)) : 0})`;
  const pressa = fim && falta < 6000 && minha(S); b.classList.toggle('pressa', !!pressa);
  const s = Math.ceil(falta / 1000); if (pressa && s > 0 && s !== ultTique) { ultTique = s; Som.toca('tique'); }
}
setInterval(tique, 250); setInterval(() => { if (ws && ws.readyState === 1) tx({ t: 'ping' }); }, 25000);
const mv = o => tx({ t: 'move', seq: S.game.seq, ...o });
async function copia() { const u = location.origin + '/?sala=' + S.code; try { await navigator.clipboard.writeText(u); aviso('Link copiado. Mande para seus amigos!'); } catch { prompt('Copie o link da sala:', u); } }
document.addEventListener('click', e => {
  if (e.target.tagName === 'DIALOG') return e.target.close();
  const b = e.target.closest('[data-do],[data-act],[data-target],[data-m],[data-lose],[data-keep]'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.act) { Som.toca('carta'); if (A[d.act].alvo) { alvo = d.act; desenha(); } else mv({ action: d.act }); }
  else if (d.target) { if (alvo) mv({ action: alvo, target: d.target }); }
  else if (d.m) mv(JSON.parse(d.m));
  else if (d.lose) mv({ card: +d.lose });
  else if (d.keep) { Som.toca('carta'); const i = +d.keep, n = vivas(jog(S.you)); fica = fica.includes(i) ? fica.filter(x => x !== i) : [...fica, i].slice(-n); desenha(); }
  else switch (d.do) {
    case 'create': case 'join': nome = $('#nome').value.trim(); if (!nome) { aviso('Escreva seu nome.'); $('#nome').focus(); return; }
      try { localStorage.coupNome = nome; } catch {} tx({ t: d.do, name: nome, code: $('#cod').value.trim() }); break;
    case 'start': tx({ t: 'start' }); break; case 'keep': mv({ keep: fica }); break; case 'desmira': alvo = null; desenha(); break;
    case 'copia': copia(); break; case 'regras': $('#regras').showModal(); break; case 'log': $('#historico').showModal(); break;
    case 'fecha': b.closest('dialog').close(); break; case 'recarrega': location.reload(); break;
    case 'som': { const on = Som.troca(); if (S) desenha(); else { b.innerHTML = icone(on ? 'som' : 'mudo'); b.title = on ? 'Desligar som' : 'Ligar som'; b.setAttribute('aria-label', b.title); } break; }
    case 'leave': if (!S.game || S.game.phase === 'over' || confirm('Sair da partida? Você não poderá voltar para esta mão.')) { history.replaceState(null, '', '/'); tx({ t: 'leave' }); } break;
  }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'cod') $('[data-do=join]').click(); if (e.target.id === 'nome') $('.convite .principal').click();
});
conecta();
