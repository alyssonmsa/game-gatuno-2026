/* =========================================================
   ELEIÇÃO GATUNO 2026: candidatos e regras da urna.
   Os atletas vêm de ../gatunos.js (cadastro único, o mesmo do jogo).
   Números na urna: automáticos 01, 02, 03… na ordem do cadastro, pulando
   13 e 22 ("Aqui não é lugar de política!") e os números fixos (numeroUrna).
   ========================================================= */
import '../gatunos.js';   // cadastro único dos atletas (o mesmo do jogo de tênis)

export const CARGO = 'Gatuno do Ano';
export const PARTIDO = { sigla:'MIOUT', nome:'MIOUT' };
export const NUMEROS_POLITICOS = ['13', '22'];

export const ATRIBUTOS = globalThis.GATUNOS_ATRIBUTOS;
export const PATROCINADORES = globalThis.PATROCINADORES_BASE || [];
const BASE = globalThis.GATUNOS_BASE.map(g => ({ id:g.id, nome:g.nome, titulo:g.titulo, cor:g.cor, ficha:g.ficha, numero:g.numeroUrna, confiscado:!!g.confiscado, corpo:g.corpo, rosto:g.rosto }));
// concorrem todos menos o confiscado; o confiscado (Sandro) aparece por último na urna
export const CANDIDATOS = BASE.filter(c => !c.confiscado);
export const SANDRO = BASE.find(c => c.confiscado) || null;

// todos que aparecem na urna, na ordem de navegação (Sandro por último)
export const NA_URNA = SANDRO ? [...CANDIDATOS, SANDRO] : [...CANDIDATOS];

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
for (const c of NA_URNA){ c.corpo = c.corpo ? '../' + c.corpo : `../sprites/${c.id}.png`; c.rosto = c.rosto ? '../' + c.rosto : `../sprites/${c.id}_rosto.png`; }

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
  // empate divide a posição; quem não teve voto fica sem posição (pos = null)
  lista.forEach((r, i) => r.pos = !r.votos ? null : i && lista[i-1].votos === r.votos ? lista[i-1].pos : i + 1);
  return lista;
}
