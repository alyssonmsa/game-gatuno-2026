/* =========================================================
   Sons sintetizados (Web Audio), sem arquivos.
   Urna: bipe curto de tecla e o "piriri" de fim de voto.
   Se quiser usar gravações reais, coloque os arquivos em media/ e
   aponte em config.js (midia.somTecla / midia.somConfirma).
   ========================================================= */
import CFG from './config.js';
let AC = null, OUT = null, NOISE = null, mudo = false;
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch(e){}

export function ac(){
  if (!AC){
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ return null; }
    OUT = AC.createDynamicsCompressor(); OUT.connect(AC.destination);
    NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
  }
  if (AC.state !== 'running') AC.resume().catch(() => {});
  return AC;
}
// o iPhone só libera áudio dentro de um toque
function destravar(){
  const a = ac(); if (!a) return;
  const b = a.createBufferSource(); b.buffer = a.createBuffer(1, 1, 22050); b.connect(a.destination); b.start(0);
  if (a.state === 'running') ['touchend','pointerup','click','keydown'].forEach(ev => document.removeEventListener(ev, destravar, true));
}
['touchend','pointerup','click','keydown'].forEach(ev => document.addEventListener(ev, destravar, true));
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });

export const setMudo = m => { mudo = m; try { localStorage.setItem('gatuno_mudo', m ? '1' : ''); } catch(e){} try { aplicarMusica(); } catch(e){} };
export const estaMudo = () => mudo;
try { mudo = localStorage.getItem('gatuno_mudo') === '1'; } catch(e){}

function tom(f, dur, { tipo='square', vol=.25, f2, atraso=0, lp=5000, ataque=.004 } = {}){
  if (mudo) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter(), t = a.currentTime + atraso;
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  fl.type = 'lowpass'; fl.frequency.value = lp;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.setValueAtTime(vol, t + dur*.7); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(fl).connect(g).connect(OUT); o.start(t); o.stop(t + dur + .05);
}
function ruido(dur, { vol=.3, filtro='bandpass', f=1000, q=1, ataque=.004, atraso=0, f2 } = {}){
  if (mudo) return; const a = ac(); if (!a) return;
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + atraso;
  s.buffer = NOISE; s.loop = true; fl.type = filtro; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(fl).connect(g).connect(OUT); s.start(t, Math.random()*.5); s.stop(t + dur + .05);
}

// gravações opcionais (config.js > midia.somTecla / midia.somConfirma)
const ARQ = { tecla: CFG.midia?.somTecla || null, confirma: CFG.midia?.somConfirma || null };
function arquivo(nome){
  if (!ARQ[nome] || mudo) return false;
  const au = new Audio(ARQ[nome]); au.play().catch(() => {}); return true;
}

export const som = {
  // tecla da urna: bipe seco e curto
  tecla(){ if (arquivo('tecla')) return; tom(1000, .085, { tipo:'square', vol:.18, lp:3500, ataque:.002 }); },
  // fim de voto: o trinado rápido da urna ("piriri-piriri") e a nota final
  confirma(){
    try { musica.abaixar(1.6); } catch(e){}
    if (arquivo('confirma')) return;
    const a = [1175, 1568], passo = .062;
    for (let i = 0; i < 12; i++) tom(a[i % 2], passo*.9, { tipo:'square', vol:.16, lp:4200, atraso:i*passo, ataque:.002 });
    tom(1568, .42, { tipo:'square', vol:.16, lp:4200, atraso:12*passo });
  },
  // tecla bloqueada / candidatura confiscada
  erro(){ tom(196, .28, { tipo:'sawtooth', vol:.16, lp:900 }); tom(185, .28, { tipo:'square', vol:.1, lp:700, atraso:.3 }); },
  corrige(){ tom(700, .07, { tipo:'square', vol:.14, lp:3000 }); tom(520, .09, { tipo:'square', vol:.14, lp:3000, atraso:.08 }); },
  // 13 ou 22: "nã-não" de desaprovação
  politica(){ tom(660, .16, { tipo:'square', vol:.13, lp:2500 }); tom(440, .32, { tipo:'square', vol:.13, lp:2500, atraso:.18 }); },
  // carimbo de CONFISCADO
  carimbo(){ ruido(.12, { vol:.6, filtro:'lowpass', f:600 }); tom(90, .15, { tipo:'sine', vol:.5, f2:50 }); },
  virar(){ ruido(.14, { vol:.18, filtro:'bandpass', f:2400, q:.8, f2:900 }); },

  // telão
  rufar(seg = 2.4){
    if (mudo) return; const a = ac(); if (!a) return;
    const n = Math.floor(seg * 22);
    for (let i = 0; i < n; i++){
      const k = i / n;
      ruido(.05, { vol:.12 + k*.45, filtro:'bandpass', f:1400 - k*400, q:.7, atraso:i/22 + (i%2)*.008 });
    }
    ruido(.6, { vol:.9, filtro:'lowpass', f:300, atraso:seg });            // pratada final
    ruido(1.4, { vol:.5, filtro:'highpass', f:5000, atraso:seg, ataque:.002 });
  },
  revela(){ ruido(.35, { vol:.4, filtro:'bandpass', f:600, q:.6, f2:3200 }); tom(520, .18, { tipo:'triangle', vol:.3, f2:1040, atraso:.28 }); },
  ponto(){ tom(880, .05, { tipo:'square', vol:.05, lp:3000 }); },
  fanfarra(){
    const n = [[523,0],[659,.12],[784,.24],[1047,.36],[784,.6],[1047,.72]];
    n.forEach(([f, t]) => { tom(f, .22, { tipo:'sawtooth', vol:.12, lp:2600, atraso:t }); tom(f/2, .22, { tipo:'square', vol:.08, lp:1200, atraso:t }); });
    [523, 659, 784, 1047].forEach(f => tom(f, 1.3, { tipo:'sawtooth', vol:.09, lp:2400, atraso:.9 }));
  },
  plateia(seg = 3){ ruido(seg, { vol:.35, filtro:'bandpass', f:900, q:.5, ataque:.3 }); ruido(seg*.8, { vol:.2, filtro:'highpass', f:3000, ataque:.2 }); },
  // miado do Sandro (o mesmo do jogo de tênis)
  miau(){
    if (mudo) return; const a = ac(); if (!a) return;
    const um = (t0, dur, f0, fPico, fFim, vol) => {
      const out = a.createGain(); out.connect(OUT);
      out.gain.setValueAtTime(.0001, t0); out.gain.exponentialRampToValueAtTime(vol, t0 + .07);
      out.gain.setValueAtTime(vol, t0 + dur*.6); out.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 7; lg.gain.value = 14; lfo.connect(lg);
      const src = a.createGain();
      [['sawtooth', 1], ['square', 1.006]].forEach(([tipo, k]) => {
        const o = a.createOscillator(); o.type = tipo;
        o.frequency.setValueAtTime(f0*k, t0); o.frequency.linearRampToValueAtTime(fPico*k, t0 + dur*.35); o.frequency.exponentialRampToValueAtTime(fFim*k, t0 + dur);
        lg.connect(o.frequency); o.connect(src); o.start(t0); o.stop(t0 + dur + .05);
      });
      [[650, 1350, 560, 5, 3.2], [1900, 2900, 1100, 7, 2.2]].forEach(([fa, fb, fc, q, gg]) => {
        const f = a.createBiquadFilter(), fg = a.createGain(); f.type = 'bandpass'; f.Q.value = q; fg.gain.value = gg;
        f.frequency.setValueAtTime(fa, t0); f.frequency.linearRampToValueAtTime(fb, t0 + dur*.3); f.frequency.exponentialRampToValueAtTime(fc, t0 + dur);
        src.connect(f).connect(fg).connect(out);
      });
      lfo.start(t0); lfo.stop(t0 + dur + .05);
    };
    const t = a.currentTime; um(t, 1.05, 430, 820, 360, 1.4); um(t + 1.12, .55, 520, 900, 420, 1.1);
  },
};

/* =========================================================
   MÚSICA DE FUNDO: chiptune original, leve, em loop (8 compassos).
   Tudo sintetizado: melodia em onda de pulso, baixo em triângulo, chimbal de ruído.
   ========================================================= */
const BPM = 108, OITAVO = 60 / BPM / 2;
const N = null;
// melodia (notas MIDI, uma por colcheia; null = pausa/segura a anterior)
const MELODIA = [
  76,N,79,N,84,N,79,N,   81,N,79,76,N,N,74,N,   72,N,77,N,81,N,79,77,   74,N,76,77,79,N,N,N,
  76,79,84,N,83,N,79,N,  81,N,84,N,81,79,76,N,  77,N,81,N,79,N,76,74,   72,N,N,N,74,N,71,N,
];
const BAIXOS = [48, 45, 41, 43, 48, 45, 41, 43];   // Dó, Lá menor, Fá, Sol
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
let PULSO = null, musGain = null, musTimer = 0, musPasso = 0, musProx = 0, musVolume = .55;
let musLigada = (() => { try { return localStorage.getItem('gatuno_musica') !== 'off'; } catch(e){ return true; } })();
let musQuer = false;

function nota(f, t, dur, { tipo='square', vol=.05, lp=2400, pulso=false } = {}){
  const a = AC, o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter();
  if (pulso && PULSO) o.setPeriodicWave(PULSO); else o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  fl.type = 'lowpass'; fl.frequency.value = lp;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008);
  g.gain.setValueAtTime(vol, t + dur*.55); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(fl).connect(g).connect(musGain); o.start(t); o.stop(t + dur + .03);
}
function chimbal(t){
  const a = AC, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = NOISE; fl.type = 'highpass'; fl.frequency.value = 7000;
  g.gain.setValueAtTime(.012, t); g.gain.exponentialRampToValueAtTime(.0001, t + .035);
  s.connect(fl).connect(g).connect(musGain); s.start(t, Math.random()*.5); s.stop(t + .05);
}
function agendar(){
  const a = AC; if (!a || a.state !== 'running') return;
  if (musProx < a.currentTime) musProx = a.currentTime + .05;
  while (musProx < a.currentTime + .15){
    const i = musPasso % MELODIA.length, compasso = Math.floor(i / 8), t = musProx;
    const m = MELODIA[i];
    if (m != null){
      let seg = 1; while (seg < 3 && MELODIA[(i + seg) % MELODIA.length] == null) seg++;
      nota(hz(m), t, OITAVO * seg * .85, { pulso:true, vol:.045, lp:2600 });
    }
    const r = BAIXOS[compasso], b = [r, N, r + 12, N, r + 7, N, r + 12, N][i % 8];
    if (b != null) nota(hz(b), t, OITAVO * 1.6, { tipo:'triangle', vol:.09, lp:1200 });
    if (i % 2 === 1) chimbal(t);
    musPasso++; musProx += OITAVO;
  }
}
function aplicarMusica(){
  const tocar = musQuer && musLigada && !mudo;
  if (tocar && !musTimer){
    const a = ac(); if (!a) return;
    if (!musGain){
      musGain = a.createGain(); musGain.gain.value = musVolume; musGain.connect(OUT);
      const real = new Float32Array(32), imag = new Float32Array(32);
      for (let k = 1; k < 32; k++) imag[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * .25);   // pulso 25%
      PULSO = a.createPeriodicWave(real, imag);
    }
    musProx = 0; musTimer = setInterval(agendar, 30); agendar();
  } else if (!tocar && musTimer){
    clearInterval(musTimer); musTimer = 0;
  }
}
export const musica = {
  tocar(){ musQuer = true; aplicarMusica(); },
  parar(){ musQuer = false; aplicarMusica(); },
  get ligada(){ return musLigada; },
  alternar(){ musLigada = !musLigada; try { localStorage.setItem('gatuno_musica', musLigada ? 'on' : 'off'); } catch(e){} aplicarMusica(); return musLigada; },
  // abaixa a música enquanto toca um som importante (ex.: confirmação da urna)
  abaixar(seg = 1.8){
    if (!musGain || !AC) return; const t = AC.currentTime, g = musGain.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(musVolume*.2, t + .08);
    g.setValueAtTime(musVolume*.2, t + seg); g.linearRampToValueAtTime(musVolume, t + seg + .6);
  },
  atualizar: aplicarMusica,   // chamar quando o mudo mudar
};
