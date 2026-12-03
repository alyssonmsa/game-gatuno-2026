/* =========================================================
   Camada de dados da eleição.
   Mesma interface para o Firebase (eleição de verdade) e para o modo
   demonstração (localStorage, só neste navegador).

   Estrutura no Realtime Database:
     eleicao/config      { status, abertaEm, encerraEm }        (todos leem, só a auditoria grava)
     eleicao/votos/$uid  { c: idDoCandidato, t: horaDoServidor } (cada eleitor grava o seu; só a auditoria lê todos)
     eleicao/revelacao   { passo, ranking, preparadoEm }         (só a auditoria)
   ========================================================= */
import CFG from './config.js';
import { IDS_VALIDOS } from './dados.js';

const FB = 'https://www.gstatic.com/firebasejs/13.4.0/';
const LOCAL_VOTO = 'gatuno_eleicao_meu_voto';

// cópia local do voto: mostra "meu voto" na hora e serve de trava simples (cookie + localStorage)
export function guardarVotoLocal(v){
  try { v ? localStorage.setItem(LOCAL_VOTO, JSON.stringify(v)) : localStorage.removeItem(LOCAL_VOTO); } catch(e){}
  document.cookie = v ? `gatuno_voto=${v.c}; max-age=${60*60*24*60}; path=/; SameSite=Lax`
                      : 'gatuno_voto=; max-age=0; path=/';
}
export function votoLocal(){
  try { return JSON.parse(localStorage.getItem(LOCAL_VOTO)) || null; } catch(e){ return null; }
}

// promessa com limite de tempo (rede lenta não pode travar a tela pra sempre)
export function comTempo(p, ms, nome = 'operação'){
  let t; return Promise.race([p, new Promise((_, rej) => t = setTimeout(() => rej(new Error(nome + ': tempo esgotado')), ms))]).finally(() => clearTimeout(t));
}

export async function abrirStore({ eleitor = false } = {}){
  return CFG.firebase ? firebaseStore(eleitor) : demoStore();
}

/* ---------------- Firebase ---------------- */
async function firebaseStore(eleitor){
  const [{ initializeApp }, D, A] = await Promise.all([
    import(FB + 'firebase-app.js'), import(FB + 'firebase-database.js'), import(FB + 'firebase-auth.js'),
  ]);
  const app = initializeApp(CFG.firebase);
  const db = D.getDatabase(app);
  // initializeAuth sem o módulo de popup/redirect do Google: carrega menos e não abre o iframe de login
  const auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] });
  const R = p => D.ref(db, 'eleicao/' + p);

  let offset = 0;
  D.onValue(D.ref(db, '.info/serverTimeOffset'), s => offset = s.val() || 0);

  // login do eleitor em segundo plano: a página não espera por ele
  const estadoPronto = comTempo(auth.authStateReady(), 6000, 'login salvo').catch(() => {});
  let loginEleitor = null;
  const garantirEleitor = () => loginEleitor ??= (async () => {
    await estadoPronto;
    if (!auth.currentUser) await comTempo(A.signInAnonymously(auth), 20000, 'login anônimo');
    return auth.currentUser;
  })().catch(e => { loginEleitor = null; throw e; });
  if (eleitor) garantirEleitor().catch(e => console.warn('[eleicao]', e.message));
  else await estadoPronto;

  const isAdmin = u => !!(u && u.email && u.email.toLowerCase() === CFG.adminEmail.toLowerCase());
  const sub = (p, cb) => D.onValue(R(p), s => cb(s.val()), e => console.warn('[eleicao]', p, e.message));

  return {
    modo:'firebase',
    agora: () => Date.now() + offset,
    get meuId(){ return auth.currentUser?.uid || null; },

    onConfig: cb => sub('config', cb),

    // segue o voto deste aparelho assim que o login anônimo estiver pronto
    onMeuVoto(cb){
      let parar = () => {}, uid = null;
      const fim = A.onAuthStateChanged(auth, u => {
        if ((u?.uid || null) === uid) return;
        parar(); uid = u?.uid || null; parar = () => {};
        if (uid) parar = sub('votos/' + uid, v => { guardarVotoLocal(v); cb(v); });
      });
      return () => { fim(); parar(); };
    },
    async votar(c){
      if (!IDS_VALIDOS.includes(c)) throw new Error('candidato inválido');
      await garantirEleitor();
      await D.set(R('votos/' + auth.currentUser.uid), { c, t: D.serverTimestamp() });
      const v = { c, t: Date.now() + offset }; guardarVotoLocal(v); return v;
    },

    // auditoria
    onAdmin(cb){ return A.onAuthStateChanged(auth, u => cb(isAdmin(u))); },
    async entrarAdmin(usuario, senha){
      const email = usuario.includes('@') ? usuario : (usuario.trim().toLowerCase() === CFG.adminUsuario ? CFG.adminEmail : usuario + '@invalido');
      try { await A.signInWithEmailAndPassword(auth, email, senha); }
      catch(e){ throw new Error('Usuário ou senha incorretos.'); }
      if (!isAdmin(auth.currentUser)){ await A.signOut(auth); throw new Error('Este usuário não é da auditoria.'); }
    },
    sairAdmin: () => A.signOut(auth),
    salvarConfig: cfg => D.set(R('config'), cfg),
    onVotos: cb => sub('votos', v => cb(v || {})),
    zerarVotos: () => D.remove(R('votos')),
    async votosDeTeste(n){
      const up = {};
      for (let i = 0; i < n; i++) up['teste_' + Math.random().toString(36).slice(2, 10)] = { c: pesado(), t: Date.now() + offset };
      await D.update(R('votos'), up);
    },
    salvarRevelacao: r => D.set(R('revelacao'), r),
    onRevelacao: cb => sub('revelacao', cb),
  };
}

/* ---------------- Demonstração (localStorage) ---------------- */
function demoStore(){
  const K = { cfg:'gatuno_demo_config', votos:'gatuno_demo_votos', rev:'gatuno_demo_revelacao', id:'gatuno_demo_eleitor', adm:'gatuno_demo_admin' };
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } };
  const subs = {};                                   // chave -> Set de callbacks
  const avisar = k => (subs[k] || []).forEach(cb => cb(ler(k)));
  const gravar = (k, v) => { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); avisar(k); };
  // outras abas do mesmo navegador (ex.: urna numa aba, telão na outra)
  window.addEventListener('storage', e => { if (subs[e.key]) avisar(e.key); });
  const sub = (k, cb) => { (subs[k] ??= new Set()).add(cb); cb(ler(k)); return () => subs[k].delete(cb); };

  let id = localStorage.getItem(K.id);
  if (!id){ id = 'demo_' + Math.random().toString(36).slice(2, 10); localStorage.setItem(K.id, id); }
  const admSubs = new Set();
  const admin = () => sessionStorage.getItem(K.adm) === '1';

  return {
    modo:'demo',
    agora: () => Date.now(),
    meuId: id,
    onConfig: cb => sub(K.cfg, cb),
    onMeuVoto: cb => sub(K.votos, v => { const meu = (v || {})[id] || null; guardarVotoLocal(meu); cb(meu); }),
    async votar(c){
      if (!IDS_VALIDOS.includes(c)) throw new Error('candidato inválido');
      const cfg = ler(K.cfg);
      if (!cfg || cfg.status !== 'aberta' || Date.now() >= cfg.encerraEm) throw new Error('A votação não está aberta.');
      const v = { c, t: Date.now() }, all = ler(K.votos) || {}; all[id] = v; gravar(K.votos, all);
      guardarVotoLocal(v); return v;
    },
    onAdmin(cb){ admSubs.add(cb); cb(admin()); return () => admSubs.delete(cb); },
    async entrarAdmin(usuario, senha){
      if (usuario.trim().toLowerCase() !== CFG.adminUsuario || senha !== CFG.demoSenha) throw new Error('Usuário ou senha incorretos.');
      sessionStorage.setItem(K.adm, '1'); admSubs.forEach(cb => cb(true));
    },
    async sairAdmin(){ sessionStorage.removeItem(K.adm); admSubs.forEach(cb => cb(false)); },
    async salvarConfig(cfg){ gravar(K.cfg, cfg); },
    onVotos: cb => sub(K.votos, v => cb(v || {})),
    async zerarVotos(){ gravar(K.votos, null); guardarVotoLocal(null); },
    async votosDeTeste(n){
      const all = ler(K.votos) || {};
      for (let i = 0; i < n; i++) all['teste_' + Math.random().toString(36).slice(2, 10)] = { c: pesado(), t: Date.now() };
      gravar(K.votos, all);
    },
    async salvarRevelacao(r){ gravar(K.rev, r); },
    onRevelacao: cb => sub(K.rev, cb),
  };
}

// voto de teste com pesos diferentes, pra o ranking não sair todo empatado
const PESOS = IDS_VALIDOS.map((_, i) => 1 + ((i * 7) % 5));
function pesado(){
  let r = Math.random() * PESOS.reduce((a, b) => a + b, 0);
  for (let i = 0; i < PESOS.length; i++){ r -= PESOS[i]; if (r <= 0) return IDS_VALIDOS[i]; }
  return IDS_VALIDOS[0];
}
