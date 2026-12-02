/* =========================================================
   CANDIDATOS DA ELEIÇÃO GATUNO 2026

   PRA INCLUIR UM CANDIDATO NOVO:
   1) Coloque a caricatura sem fundo em sprites/<id>.png (corpo inteiro)
      e o rosto em sprites/<id>_rosto.png (quadrado, 256x256).
   2) Acrescente uma linha em CANDIDATOS abaixo (id em minúsculas, sem acento).
   Pronto: urna, apuração e telão se ajustam sozinhos.

   NÚMEROS NA URNA: saem sozinhos, 01, 02, 03… na ordem da lista abaixo
   (Sandro fica com o último). Quem tiver "numero" fixo mantém o dele.
   13 e 22 nunca são usados: na urna eles dão "Aqui não é lugar de política!".

   Atributos: os mesmos do jogo de tênis (index.html, FICHAS).
   ========================================================= */
export const CARGO = 'Gatuno do Ano';
export const PARTIDO = { sigla:'MIOUT', nome:'MIOUT' };
export const NUMEROS_POLITICOS = ['13', '22'];

export const ATRIBUTOS = [
  ['gatunagem', 'Gatunagem',   'Gatun.'],
  ['pompex',    'Saque Pompex','Pompex'],
  ['facao',     'Facão',       'Facão'],
  ['footfault', 'Foot Fault',  'F. Fault'],
  ['balao',     'Balão',       'Balão'],
];

export const CANDIDATOS = [
  { id:'afonso',    nome:'Afonso',    titulo:'Forehand apoiado na perna esquerda',          ficha:{ gatunagem:100, pompex:60,  facao:10,  footfault:76,  balao:70 } },
  { id:'bodo',      nome:'Bodo',      titulo:'Rouba de set inteiro',                         ficha:{ gatunagem:100, pompex:10,  facao:98,  footfault:50,  balao:10 } },
  { id:'ezon',      nome:'Ezon',      titulo:'Claramente com problemas de vista',            ficha:{ gatunagem:100, pompex:88,  facao:100, footfault:51,  balao:80 } },
  { id:'luciano',   nome:'Luciano',   titulo:'Só ganha de Leo Tito',                         ficha:{ gatunagem:100, pompex:100, facao:70,  footfault:51,  balao:100 } },
  { id:'moucherek', nome:'Moucherek', titulo:'Formiga? Leva tudo pro …', numero:'24',        ficha:{ gatunagem:100, pompex:70,  facao:20,  footfault:80,  balao:20 } },
  { id:'neskau',    nome:'Neskau',    titulo:'Sabor que alimenta',                           ficha:{ gatunagem:100, pompex:100, facao:50,  footfault:10,  balao:100 } },
  { id:'patrick',   nome:'Patrick',   titulo:'Não rouba ponto, subtrai de forma elegante',   ficha:{ gatunagem:100, pompex:30,  facao:80,  footfault:25,  balao:37 } },
  { id:'ricardo',   nome:'Ricardo',   titulo:'Se tiver juiz não joga',                       ficha:{ gatunagem:100, pompex:25,  facao:92,  footfault:80,  balao:21 } },
];

export const SANDRO = { id:'sandro', nome:'Sandro', titulo:'Ensinou todo mundo a gatunagem', confiscado:true,
  ficha:{ gatunagem:100, pompex:100, facao:0, footfault:100, balao:100 } };

// todos que aparecem na urna, na ordem de navegação (Sandro por último)
export const NA_URNA = [...CANDIDATOS, SANDRO];

// numeração automática: 01, 02, 03… pulando os fixos e os números "políticos"
{
  const usados = new Set([...NA_URNA.map(c => c.numero).filter(Boolean), ...NUMEROS_POLITICOS]);
  let n = 1;
  for (const c of NA_URNA){
    if (c.numero) continue;
    while (usados.has(String(n).padStart(2, '0'))) n++;
    c.numero = String(n).padStart(2, '0'); usados.add(c.numero); n++;
  }
}
for (const c of NA_URNA){ c.corpo ??= `../sprites/${c.id}.png`; c.rosto ??= `../sprites/${c.id}_rosto.png`; }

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
