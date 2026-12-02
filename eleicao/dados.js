/* =========================================================
   CANDIDATOS DA ELEIÇÃO GATUNO 2026
   Mesmos atletas e atributos do jogo de tênis (index.html, GATUNOS e FICHAS).
   Se mudar um atributo lá, mude aqui também.
   numero: o que o eleitor digita na urna (2 dígitos).
   Sandro aparece na urna, mas a candidatura dele foi confiscada.
   ========================================================= */
export const CARGO = 'Gatuno do Ano';
export const PARTIDO = { sigla:'PGT', nome:'Partido dos Gatunos de Tênis' };

export const ATRIBUTOS = [
  ['gatunagem', 'Gatunagem',   'Gatun.'],
  ['pompex',    'Saque Pompex','Pompex'],
  ['facao',     'Facão',       'Facão'],
  ['footfault', 'Foot Fault',  'F. Fault'],
  ['balao',     'Balão',       'Balão'],
];

export const CANDIDATOS = [
  { id:'afonso',    numero:'31', nome:'Afonso',    titulo:'Forehand apoiado na perna esquerda',          cor:'#d9b42a', ficha:{ gatunagem:100, pompex:60,  facao:10,  footfault:76,  balao:70 } },
  { id:'bodo',      numero:'24', nome:'Bodo',      titulo:'Rouba de set inteiro',                         cor:'#8a8a8a', ficha:{ gatunagem:100, pompex:10,  facao:98,  footfault:50,  balao:10 } },
  { id:'ezon',      numero:'39', nome:'Ezon',      titulo:'Claramente com problemas de vista',            cor:'#c8202f', ficha:{ gatunagem:100, pompex:88,  facao:100, footfault:51,  balao:80 } },
  { id:'luciano',   numero:'62', nome:'Luciano',   titulo:'Só ganha de Leo Tito',                         cor:'#1f8a8a', ficha:{ gatunagem:100, pompex:100, facao:70,  footfault:51,  balao:100 } },
  { id:'moucherek', numero:'47', nome:'Moucherek', titulo:'Formiga? Leva tudo pro …',                     cor:'#2b3f8f', ficha:{ gatunagem:100, pompex:70,  facao:20,  footfault:80,  balao:20 } },
  { id:'neskau',    numero:'99', nome:'Neskau',    titulo:'Sabor que alimenta',                           cor:'#a4d22e', ficha:{ gatunagem:100, pompex:100, facao:50,  footfault:10,  balao:100 } },
  { id:'patrick',   numero:'56', nome:'Patrick',   titulo:'Não rouba ponto, subtrai de forma elegante',   cor:'#5d6b2f', ficha:{ gatunagem:100, pompex:30,  facao:80,  footfault:25,  balao:37 } },
  { id:'ricardo',   numero:'71', nome:'Ricardo',   titulo:'Se tiver juiz não joga',                       cor:'#2f6fd6', ficha:{ gatunagem:100, pompex:25,  facao:92,  footfault:80,  balao:21 } },
];

export const SANDRO = { id:'sandro', numero:'01', nome:'Sandro', titulo:'Ensinou todo mundo a gatunagem', cor:'#3b4a55', confiscado:true,
  ficha:{ gatunagem:100, pompex:100, facao:0, footfault:100, balao:100 } };

// todos que aparecem na urna, na ordem de navegação (Sandro por último)
export const NA_URNA = [...CANDIDATOS, SANDRO];

for (const c of NA_URNA){ c.corpo = `../sprites/${c.id}.png`; c.rosto = `../sprites/${c.id}_rosto.png`; }

export const porId = id => NA_URNA.find(c => c.id === id) || null;
export const porNumero = n => NA_URNA.find(c => c.numero === n) || null;
export const IDS_VALIDOS = CANDIDATOS.map(c => c.id);

/* estado efetivo da eleição a partir da config salva e do relógio do servidor
   config: { status:'fechada'|'aberta'|'encerrada', abertaEm, encerraEm } */
export function estado(cfg, agora){
  if (!cfg || !cfg.status || cfg.status === 'fechada') return 'fechada';
  if (cfg.status === 'aberta') return agora < (cfg.encerraEm || 0) ? 'aberta' : 'encerrada';
  return 'encerrada';
}

export function relogio(ms){
  ms = Math.max(0, ms);
  const s = Math.floor(ms/1000), h = Math.floor(s/3600), m = Math.floor(s%3600/60), ss = s%60;
  const p = n => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(ss)}` : `${p(m)}:${p(ss)}`;
}

/* ranking a partir dos votos { uid: { c, t } }. Empate divide a posição. */
export function apurar(votos){
  const tot = Object.fromEntries(IDS_VALIDOS.map(id => [id, 0]));
  for (const v of Object.values(votos || {})) if (v && tot[v.c] != null) tot[v.c]++;
  const lista = CANDIDATOS.map(c => ({ id:c.id, votos:tot[c.id] }))
    .sort((a, b) => b.votos - a.votos || porId(a.id).nome.localeCompare(porId(b.id).nome));
  lista.forEach((r, i) => r.pos = i && lista[i-1].votos === r.votos ? lista[i-1].pos : i + 1);
  return lista;
}
