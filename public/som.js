// Sons criados na hora pelo navegador, sem arquivos de audio.
const Som = (() => {
  let ctx, ligado = true;
  try { ligado = localStorage.coupSom !== '0'; } catch {}
  const abrir = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } if (ctx && ctx.state === 'suspended') ctx.resume(); };
  addEventListener('pointerdown', abrir); addEventListener('keydown', abrir);
  function nota(f, em, dur, vol = .12, tipo = 'triangle', ate) {
    const t = ctx.currentTime + em, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
  }
  function sopro(em, dur, vol, freq) {
    const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start(ctx.currentTime + em);
  }
  const SONS = {
    carta: () => sopro(0, .13, .35, 2400),
    dar: () => [0, .14, .28].forEach(t => sopro(t, .12, .35, 2200)),
    moeda: () => { nota(1318, 0, .16, .07); nota(1976, .06, .28, .07); },
    vez: () => { nota(587, 0, .3, .13); nota(880, .13, .5, .13); },
    declara: () => { nota(294, 0, .2, .1); nota(440, .09, .26, .1); },
    bloqueio: () => { nota(165, 0, .35, .22, 'square', 90); sopro(0, .18, .4, 700); },
    duvida: () => { nota(220, 0, .5, .12, 'sawtooth', 330); nota(233, 0, .5, .1, 'sawtooth', 350); },
    verdade: () => [523, 659, 784].forEach((f, i) => nota(f, .5 + i * .09, .4, .1)),
    blefe: () => [392, 370, 349, 262].forEach((f, i) => nota(f, .5 + i * .13, .3, .13, 'sawtooth')),
    perde: () => { sopro(0, .35, .6, 500); nota(196, .05, .6, .16, 'triangle', 73); },
    fim: () => [523, 523, 523, 698, 880, 1046].forEach((f, i) => nota(f, [0, .12, .24, .36, .54, .72][i], .5, .13)),
    tique: () => nota(1000, 0, .05, .06, 'square'),
  };
  return {
    toca(k) { if (ligado && ctx && ctx.state === 'running') SONS[k](); },
    get ligado() { return ligado; },
    troca() { ligado = !ligado; try { localStorage.coupSom = ligado ? '1' : '0'; } catch {} abrir(); return ligado; },
  };
})();
