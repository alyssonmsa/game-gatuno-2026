/* =========================================================
   GATUNOS — cadastro único dos atletas.
   O jogo de tênis (index.html) e a eleição (eleicao/) leem daqui.

   PRA INCLUIR UM ATLETA:
   1) sprites/<id>.png        caricatura inteira, sem fundo (altura ~660 px)
      sprites/<id>_rosto.png  rosto quadrado, 256x256
   2) Uma entrada nova na lista abaixo (id em minúsculas, sem acento).
   Pronto: aparece no jogo, na urna, na apuração e no telão.

   Campos:
   nome, titulo (slogan), cor (cor do avatar no jogo)
   ficha     atributos de 0 a 100 (jogo e gráfico da urna)
   roubos    roubos favoritos no jogo: fora, linha, segundaBola, placar,
             naoPronto, celular, pombo, caibra, rede
   frases    opcional, fala própria pra um roubo. Ex.: { fora:'FORA! Juro!' }
   numeroUrna   opcional, número fixo na urna (os outros são automáticos)
   confiscado   true = aparece na urna mas não recebe voto (Sandro)
   ========================================================= */
globalThis.GATUNOS_ATRIBUTOS = [
  ['gatunagem', 'Gatunagem',    'Gatun.'],
  ['pompex',    'Saque Pompex', 'Pompex'],
  ['facao',     'Facão',        'Facão'],
  ['footfault', 'Foot Fault',   'F. Fault'],
  ['balao',     'Balão',        'Balão'],
];

globalThis.GATUNOS_BASE = [
  { id:'afonso', nome:'Afonso', titulo:'Forehand apoiado na perna esquerda', cor:'#d9b42a',
    ficha:{ gatunagem:100, pompex:60, facao:10, footfault:76, balao:70 },
    roubos:['naoPronto', 'fora'],
    frases:{ naoPronto:'Peraí, eu tava na perna errada! Repete… e o ponto é meu.' } },

  { id:'bodo', nome:'Bodo', titulo:'Rouba de set inteiro', cor:'#2b2b2b',
    ficha:{ gatunagem:100, pompex:10, facao:98, footfault:50, balao:10 },
    roubos:['placar', 'segundaBola'],
    frases:{ placar:'Ponto? Isso aí já foi o set inteiro. Meu.' } },

  { id:'ezon', nome:'Ezon', titulo:'Claramente com problemas de vista', cor:'#c8202f',
    ficha:{ gatunagem:100, pompex:88, facao:100, footfault:51, balao:80 },
    roubos:['fora', 'linha'],
    frases:{ fora:'FORA! Eu vi… acho que vi. Vi sim. FORA!' } },

  { id:'luciano', nome:'Luciano', titulo:'Só ganha de Leo Tito', cor:'#1f8a8a',
    ficha:{ gatunagem:100, pompex:100, facao:70, footfault:51, balao:100 },
    roubos:['caibra', 'celular'],
    frases:{ celular:'Peraí, é o Leo Tito Pateta. Ponto meu.' } },

  { id:'moucherek', nome:'Moucherek', titulo:'Formiga? Leva tudo pro …', cor:'#2b3f8f', numeroUrna:'24',
    ficha:{ gatunagem:100, pompex:70, facao:20, footfault:80, balao:20 },
    roubos:['segundaBola', 'placar'],
    frases:{ segundaBola:'Levo tudo pro buraco. Inclusive o ponto.' } },

  { id:'neskau', nome:'Neskau', titulo:'Sabor que alimenta', cor:'#a4d22e',
    ficha:{ gatunagem:100, pompex:100, facao:50, footfault:10, balao:100 },
    roubos:['caibra', 'pombo'],
    frases:{ caibra:'Hipoglicemia! Preciso de um Neskau. Ponto meu.' } },

  { id:'patrick', nome:'Patrick', titulo:'Não rouba ponto, subtrai de forma elegante', cor:'#5d6b2f',
    ficha:{ gatunagem:100, pompex:30, facao:80, footfault:25, balao:37 },
    roubos:['placar', 'linha'],
    frases:{ placar:'Eu não roubei. Subtraí. Com elegância.', linha:'Ajustei a linha com bom gosto. Fora.' } },

  { id:'ricardo', nome:'Ricardo', titulo:'Se tiver juiz não joga', cor:'#2f6fd6',
    ficha:{ gatunagem:100, pompex:25, facao:92, footfault:80, balao:21 },
    roubos:['fora', 'rede', 'celular'],
    frases:{ fora:'Sem juiz, quem decide sou eu: FORA.' } },

  { id:'rodrigo', nome:'Rodrigo', titulo:'Pisa na linha e jura que não pisou', cor:'#b3121b',
    ficha:{ gatunagem:100, pompex:62, facao:50, footfault:100, balao:19 },
    roubos:['linha', 'naoPronto'],
    frases:{ linha:'Pisei na linha? Foi a linha que pisou em mim. Fora.', naoPronto:'Peraí, tava ajeitando o pé atrás da linha. Repete… o ponto é meu.' } },

  { id:'sandro', nome:'Sandro', titulo:'Ensinou todo mundo a gatunagem', cor:'#3b4a55', confiscado:true,
    ficha:{ gatunagem:100, pompex:100, facao:0, footfault:100, balao:100 },
    roubos:['linha', 'segundaBola', 'pombo', 'rede'],
    frases:{ linha:'Quem você acha que ensinou a linha a andar? Fora.' } },
];

// patrocinadores: logo em sprites/patrocinadores/<logo>.png e a cor de fundo da placa (jogo e Modo TV)
globalThis.PATROCINADORES_BASE = [
  { nome:'Arena Fitness',   logo:'arena-fitness', fundo:'#000000' },
  { nome:'Bem Família',     logo:'bem-familia',   fundo:'#ffffff' },
  { nome:"Bob's",           logo:'bobs',          fundo:'#ffffff' },
  { nome:'Edeconsil',       logo:'edeconsil',     fundo:'#ffffff' },
  { nome:'Emive',           logo:'emive',         fundo:'#f8f8f8' },
  { nome:'Hortix',          logo:'hortix',        fundo:'#ffffff' },
  { nome:'Med Surgery',     logo:'med-su',        fundo:'#ffffff' },
  { nome:'Oftalmo Centro',  logo:'oftalmo',       fundo:'#ffffff' },
  { nome:'Silveira Inc.',   logo:'silveira',      fundo:'#f7f7f7' },
];
