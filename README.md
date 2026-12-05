# Gatuno de Tênis 🎾🐱

Jogo de navegador do **Troféu Gatuno de Tênis 2026** da ATP – Amigos Tênis Prime.
Escolha um dos atletas e tente ganhar um ponto. Só um. Ele sempre rouba.

**Jogar:** https://alyssonmsa.github.io/game-gatuno-2026/

## Como jogar
- Deslize o dedo pra cima quando a bola chegar perto do seu jogador.
- A direção do dedo é a mira; deslize mais longo manda a bola mais funda.
- No computador: setas ← → miram e espaço rebate.

## Estrutura
- `index.html`: o jogo inteiro (HTML, CSS e JavaScript, sem dependências).
- `sprites/`: caricaturas recortadas (corpo inteiro e rosto) e a logo.
- `img/`: arquivos originais das caricaturas e da logo.

## Eleição Gatuno 2026 🗳️

**Votar:** https://alyssonmsa.github.io/game-gatuno-2026/eleicao/
**Auditoria e telão:** https://alyssonmsa.github.io/game-gatuno-2026/eleicao/auditoria.html
**Modo TV (vitrine automática):** https://alyssonmsa.github.io/game-gatuno-2026/eleicao/tv.html

Módulo de votação para eleger o Gatuno do Ano, na urna da **Justiça Gatuna**. A abertura e a tela inicial são com o celular deitado; a cabine funciona deitada ou em pé (a urna acompanha o celular). No iPhone, um "deslize pra cima" esconde as barras do Safari nas telas deitadas; no Android, o primeiro toque entra em tela cheia.

- **Eleitor:** vê o vídeo de abertura, a capa, entra na cabine e vota na urna (teclado, BRANCO, CORRIGE, CONFIRMA e os sons de urna). Cada aparelho tem um voto, que pode trocar até a votação acabar. "Conferir meu voto" mostra o comprovante.
- **Números na urna:** 01 em diante na ordem da lista (Moucherek é o **24**, Sandro fica com o último). Partido: **MIOUT**.
- **Sandro** aparece na urna com a candidatura **CONFISCADA**: não dá pra votar nele.
- **13 ou 22:** "Ah não! Aqui não é lugar de política!", com a bandeira do Brasil. Branco e nulo também não passam: o voto é obrigatório.
- **Auditoria** (`admin_gatuno` / `gatunoprime`): abre a votação pelo tempo escolhido, prorroga ou encerra, acompanha a apuração ao vivo e comanda o telão.
- **Telão** (pra TV): os candidatos ficam escondidos como gatos na sombra. A cada clique (→, espaço ou passador de slides), um gato vira o gatuno com o total de votos. No 2º lugar a turma de fora entra em volta do pódio; o 1º vem com rufar, coroa, confete e o Troféu Gatuno 2026.

### Modo TV
Vitrine automática pra TV deitada enquanto a votação está aberta, sem precisar de ninguém mexendo: vídeo de abertura, chamada pra votar com QR code e contagem regressiva, "Horário Gatuno Gratuito" com cada candidato (caricatura, número, slogan e atributos), uma urna votando sozinha, o Sandro confiscado e o jogo de tênis jogando sozinho dentro de um celular (o jogo tem um modo demonstração em `?demo=1`). Patrocinadores passam numa faixa embaixo. Um clique em "Iniciar" libera o som e a tela cheia; sem clique, começa mudo em 10 segundos. Se a auditoria estiver logada no mesmo navegador, mostra o total de votos (sem revelar quem está ganhando). Na hora do resultado, troque pro telão da auditoria.

### Quem não recebe voto
Na revelação, quem ficou com 0 votos aparece sem posição ("—", 0 votos) e nunca sobe no pódio: degrau sem dono fica vazio ("sem votos"). Se ninguém votar, a faixa diz "NINGUÉM VOTOU!". Empate de 4 ou mais no topo vira "EMPATE ENTRE N GATUNOS".

### Incluir outro atleta (jogo e eleição)
Os atletas ficam num cadastro só, `gatunos.js`, que o jogo e a eleição usam.
1. Caricatura sem fundo em `sprites/<id>.png` (corpo inteiro) e o rosto em `sprites/<id>_rosto.png` (256x256).
2. Uma entrada nova em `GATUNOS_BASE`, no `gatunos.js` (nome, slogan, cor, os 5 atributos e os roubos favoritos).

Pronto: aparece na grade do jogo, na urna, na apuração e no telão. O número na urna sai sozinho (01, 02…, pulando 13, 22 e os fixos, como o 24 do Moucherek).

### Colocar no ar com votos de verdade (Firebase)
Sem Firebase, o módulo roda em **modo demonstração**: os votos ficam só no navegador, bom pra ensaiar.

1. Crie um projeto em https://console.firebase.google.com (plano gratuito Spark).
2. **Authentication > Método de login**: ative **Anônimo** e **E-mail/senha**.
3. **Authentication > Usuários > Adicionar usuário**: e-mail `admin_gatuno@gatunoprime.app`, senha `gatunoprime`.
4. **Realtime Database > Criar banco** (qualquer região). Na aba **Regras**, cole o conteúdo de `firebase/database.rules.json` e publique.
5. **Configurações do projeto > Seus apps > Web (`</>`)**: registre o app e copie o objeto `firebaseConfig` (precisa ter `databaseURL`).
6. Cole esse objeto em `eleicao/config.js`, no lugar de `firebase: null`.
7. Em **Authentication > Configurações > Domínios autorizados**, confira se `alyssonmsa.github.io` está na lista.

### Vídeo, capa e troféu
Ficam em `eleicao/media/` e são apontados em `eleicao/config.js` (`midia`):
- `abertura.mp4`: vídeo de abertura (MP4 H.264, de preferência até ~30 MB).
- `capa.jpg`: Sandro com todos na quadra, com os patrocinadores.
- `trofeu.png`: réplica do Troféu Gatuno 2026 (recortada, sem fundo), que aparece no telão com o campeão.
- `somTecla` / `somConfirma`: gravações opcionais dos sons da urna (sem elas, os sons são sintetizados).

### Arquivos do módulo
- `eleicao/index.html`: urna do eleitor.
- `eleicao/auditoria.html`: login, controle da votação, apuração e telão.
- `gatunos.js` (na raiz): cadastro único dos atletas, usado pelo jogo e pela eleição.
- `eleicao/dados.js`: regras da urna (números automáticos, partido, cargo).
- `eleicao/config.js`: Firebase, login da auditoria e mídia.
- `firebase/database.rules.json`: regras de segurança (só vota com a urna aberta, cada um no próprio voto, só a auditoria lê os votos).

## Editar atletas
Em `gatunos.js` (vale pro jogo e pra eleição):
- `GATUNOS_BASE`: nome, slogan, cor, atributos da ficha técnica (0 a 100), roubos favoritos e falas de cada atleta.

No começo do script em `index.html`:
- `ROUBOS` e `ARBITRO`: falas dos roubos e respostas do árbitro.
