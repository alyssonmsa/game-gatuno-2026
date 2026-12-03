/* =========================================================
   CONFIGURAÇÃO DA ELEIÇÃO GATUNO 2026
   =========================================================
   1) Crie um projeto no Firebase (console.firebase.google.com), plano gratuito Spark.
   2) Ative Authentication > Método de login: "Anônimo" e "E-mail/senha".
   3) Em Authentication > Usuários, crie o usuário da auditoria:
        e-mail: admin_gatuno@gatunoprime.app   senha: gatunoprime
   4) Crie o Realtime Database e cole as regras de firebase/database.rules.json.
   5) Em Configurações do projeto > Seus apps > Web, copie o objeto firebaseConfig
      e cole no lugar do null abaixo.

   Enquanto firebase for null, o módulo roda em MODO DEMONSTRAÇÃO:
   os votos ficam só neste navegador (bom pra ensaiar, não pra eleição de verdade).
   ========================================================= */
export default {
  firebase: {
    apiKey: "AIzaSyAMAnTN4nms94Zv8DqqEh_378SuydmWZF0",
    authDomain: "eleicao-gatuno.firebaseapp.com",
    databaseURL: "https://eleicao-gatuno-default-rtdb.firebaseio.com",
    projectId: "eleicao-gatuno",
    storageBucket: "eleicao-gatuno.firebasestorage.app",
    messagingSenderId: "1022756792517",
    appId: "1:1022756792517:web:f1f7a157936b975d8628ac",
  },

  // login da auditoria: o usuário digitado vira este e-mail no Firebase
  adminUsuario: 'admin_gatuno',
  adminEmail: 'admin_gatuno@gatunoprime.app',
  // só usada no modo demonstração (no Firebase, a senha fica no Authentication)
  demoSenha: 'gatunoprime',

  // duração sugerida ao abrir a votação (minutos)
  duracaoPadrao: 30,

  // arquivos da pasta eleicao/media/ (null = ainda não tem)
  midia: {
    video: 'media/abertura.mp4',   // chamada dos Gatunos e patrocinadores (null = sem vídeo)
    capa: 'media/capa.jpg',        // Sandro com todos na quadra (null = montagem com as caricaturas)
    trofeu: 'media/trofeu.png',    // réplica do Troféu Gatuno 2026, aparece no telão com o campeão
    somTecla: null,     // ex.: 'media/tecla.mp3'     (opcional: sem ele, o bipe é sintetizado)
    somConfirma: null,  // ex.: 'media/confirma.mp3'  (opcional)
  },
};
