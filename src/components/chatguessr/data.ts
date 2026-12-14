/* Conteúdo e mapa da sala do ChatGuessr.
   Cada formulário do site vira um objeto da sala (um "hotspot"). */

export const SITE = "https://chatguessr.app";

/** Paleta Film Noir + acentos Sin City do Moodboard. */
export const NOIR = {
  red: "#c80910",
  redDark: "#8e0306",
  yellow: "#ffd25f",
  yellowDark: "#c09e47",
  green: "#538b4e",
  greenDark: "#3c6d40",
  ink: "#111113",
  paper: "#ecece8",
  white: "#f4f4f1",
} as const;

export type WallId = "estante" | "mesa" | "quadro";
export const WALLS: WallId[] = ["estante", "mesa", "quadro"];

/** Rotação da câmera para olhar cada parede (a câmera fica no centro da sala). */
export const WALL_YAW: Record<WallId, number> = {
  estante: Math.PI / 2,
  mesa: 0,
  quadro: -Math.PI / 2,
};

/** Posição e rotação de cada parede. Dentro dela, +z aponta para o centro da sala. */
export const ROOM = 6;
export const WALL_TRANSFORM: Record<WallId, { position: [number, number, number]; rotY: number }> = {
  mesa: { position: [0, 0, -ROOM], rotY: 0 },
  estante: { position: [-ROOM, 0, 0], rotY: Math.PI / 2 },
  quadro: { position: [ROOM, 0, 0], rotY: -Math.PI / 2 },
};

export type HotspotId =
  | "maquina"
  | "telefone"
  | "radio"
  | "tv"
  | "pasta"
  | "quadro"
  | "carimbos"
  | "arquivo"
  | "livros"
  | "globo";

export type Hotspot = {
  id: HotspotId;
  wall: WallId;
  /** Ponto que a câmera mira, em coordenadas da parede. */
  focus: [number, number, number];
  /** Distância da câmera até o ponto, ao longo da normal da parede. */
  distance: number;
  /** Deslocamento lateral da câmera (abre espaço para o painel). */
  shift?: number;
  label: string;
  verb: string;
};

export const HOTSPOTS: Hotspot[] = [
  // Parede da escrivaninha: telefone e máquina no centro, a pasta do caso entre eles.
  { id: "telefone", wall: "mesa", focus: [-1.35, 1.2, 0.85], distance: 2.1, shift: 0.6, label: "Telefone", verb: "Escolher o canal" },
  { id: "pasta", wall: "mesa", focus: [0, 1.5, 1.1], distance: 2.2, shift: 0.55, label: "Pasta do caso", verb: "Começar a partida" },
  { id: "maquina", wall: "mesa", focus: [1.2, 1.3, 0.85], distance: 2.3, shift: 0.7, label: "Máquina de escrever", verb: "Deixar um recado" },
  { id: "radio", wall: "mesa", focus: [-4.1, 1.5, 0.5], distance: 2.3, shift: 0.7, label: "Rádio amador", verb: "Entrar com a Twitch" },
  { id: "tv", wall: "mesa", focus: [4.05, 1.5, 0.5], distance: 2.3, shift: 0.7, label: "TV dos campeonatos", verb: "Ver os campeonatos" },
  { id: "quadro", wall: "quadro", focus: [0, 2.85, 0.1], distance: 3.6, shift: 1.2, label: "Quadro dos suspeitos", verb: "Escolher o jogo" },
  { id: "carimbos", wall: "quadro", focus: [0.9, 1.05, 2.3], distance: 2.0, shift: 0.5, label: "Carimbos", verb: "Escolher a dificuldade" },
  { id: "arquivo", wall: "estante", focus: [3.75, 1.7, 0.5], distance: 2.5, shift: 0.35, label: "Arquivo de casos", verb: "Ver o ranking" },
  { id: "livros", wall: "estante", focus: [-0.3, 2.6, 0.3], distance: 2.8, shift: 0.9, label: "Estante", verb: "Perguntas frequentes" },
  { id: "globo", wall: "estante", focus: [1.35, 2.0, 0.35], distance: 1.9, shift: 0.5, label: "Globo", verb: "Trocar o idioma" },
];

export const hotspotById = (id: HotspotId) => HOTSPOTS.find((h) => h.id === id)!;

export type GameId =
  | "quem-escreveu"
  | "qual-emote"
  | "suspeito"
  | "sequencia"
  | "panelinha"
  | "falsificado"
  | "oculto"
  | "linha-do-tempo";

export type Game = { id: GameId; name: string; text: string; tag: string };

export const GAMES: Game[] = [
  { id: "quem-escreveu", name: "Quem escreveu?", tag: "Caso nº 1", text: "Uma mensagem do chat e quatro nicks. Descubra quem escreveu." },
  { id: "qual-emote", name: "Qual emote?", tag: "Caso nº 2", text: "Uma frase com o emote escondido. Ache qual foi usado." },
  { id: "suspeito", name: "O suspeito", tag: "Caso nº 3", text: "Seis frases da mesma pessoa e seis palpites. Cada erro solta uma pista nova." },
  { id: "sequencia", name: "Sequência", tag: "Caso nº 4", text: "Quem escreveu? sem fim: 10 segundos por pergunta e 3 vidas. Três acertos seguidos devolvem uma vida." },
  { id: "panelinha", name: "Panelinha", tag: "Caso nº 5", text: "Alguém marcou alguém no chat. Descubra quem marcou quem." },
  { id: "falsificado", name: "Falsificado", tag: "Caso nº 6", text: "Três mensagens com autor, uma com o autor errado. Ache a falsa." },
  { id: "oculto", name: "Oculto", tag: "Caso nº 7", text: "Uma frase do chat com partes faltando. Escolha as palavras certas." },
  { id: "linha-do-tempo", name: "Linha do tempo", tag: "Caso nº 8", text: "Mensagens fora de ordem. Coloque da mais antiga para a mais nova." },
];

export type Difficulty = "facil" | "medio" | "dificil";
export const DIFFICULTIES: { id: Difficulty; name: string; points: number; color: string; darkColor: string }[] = [
  { id: "facil", name: "Fácil", points: 25, color: NOIR.green, darkColor: NOIR.greenDark },
  { id: "medio", name: "Médio", points: 50, color: NOIR.yellow, darkColor: NOIR.yellowDark },
  { id: "dificil", name: "Difícil", points: 100, color: NOIR.red, darkColor: NOIR.redDark },
];

/** Canais que aparecem no ranking público do site. */
export const CHANNELS = ["aNamiYami", "rkrutzmann", "gshiba", "caue", "brooonooow"];

export const RANKING_TABS = ["Geral", ...GAMES.map((g) => g.name)];

export const TOP_PLAYERS = [
  { nick: "CorreaBrunoo", pts: 1800 },
  { nick: "aNamiYami", pts: 1650 },
  { nick: "rkrutzmann", pts: 700 },
  { nick: "ur4fa", pts: 500 },
  { nick: "brooonooow", pts: 450 },
];

export const TOP_LIVES = [
  { nick: "@aNamiYami", pts: 1650 },
  { nick: "@rkrutzmann", pts: 1450 },
  { nick: "@gshiba", pts: 700 },
  { nick: "@caue", pts: 500 },
  { nick: "@brooonooow", pts: 450 },
];

/** Campeonato (TV): 8 vagas. As sete primeiras vêm dos nomes que já aparecem no ranking. */
export const TV_TABS = ["Criar sala", "Entrar na sala", "Moderação", "Assistir", "Sair"] as const;
export const BRACKET_POOL = ["CorreaBrunoo", "aNamiYami", "rkrutzmann", "ur4fa", "brooonooow", "gshiba", "caue"];
export const BRACKET_SIZE = 8;

/** Nomes da chave na ordem sorteada; a oitava vaga é de quem entrar na sala. */
export function bracketNames(order: number[], joined: boolean) {
  const pool = [...BRACKET_POOL, joined ? "VOCÊ" : "vaga aberta"];
  return order.map((i) => pool[i]);
}

export const FAQ: { q: string; a: string; color: string }[] = [
  { q: "O que é o ChatGuessr?", a: "Um jogo de adivinhação feito com mensagens reais do chat de lives da Twitch. É independente, sem ligação com a Twitch.", color: NOIR.red },
  { q: "Preciso instalar alguma coisa?", a: "Não. Roda no navegador, no computador ou no celular.", color: "#2d2d32" },
  { q: "De onde vêm as mensagens?", a: "Do histórico público do chat, importado de serviços abertos de logs. Comandos, links, bots e frases que entregam a resposta ficam de fora.", color: NOIR.yellowDark },
  { q: "O canal que eu quero não aparece.", a: "Disque o nome do canal no telefone e escolha um jogo. Se ainda não tivermos o chat dele, o histórico público é importado na hora. Pedir um canal novo exige entrar com a Twitch.", color: "#3f3f45" },
  { q: "Preciso entrar com a Twitch para jogar?", a: "Não. Dá para jogar sem conta. Só as partidas com login contam para o ranking.", color: NOIR.green },
  { q: "Como funciona a pontuação?", a: "Cada acerto vale 25 pontos no fácil, 50 no médio e 100 no difícil. No O suspeito, cada tentativa que sobra conta como acerto.", color: "#252529" },
  { q: "O que muda entre fácil, médio e difícil?", a: "Alternativas mais parecidas, mais opções, menos pistas ou mais partes escondidas, conforme o jogo.", color: NOIR.redDark },
  { q: "O que é o duelo?", a: "Uma partida 1 contra 1 com as mesmas perguntas e o mesmo tempo. Ganha quem fizer mais pontos; no empate, quem respondeu mais rápido.", color: "#4a4a50" },
  { q: "Como funcionam os campeonatos?", a: "O streamer cria um campeonato do próprio canal, o chat se inscreve, a chave é sorteada e cada partida é um duelo.", color: NOIR.yellowDark },
  { q: "Sair no meio da partida conta?", a: "No modo solo, sair, recarregar ou fechar a aba encerra a partida como desistência. Valem só os acertos até ali.", color: "#2b2b30" },
  { q: "Quais dados vocês guardam?", a: "Mensagens públicas do chat (nick, texto, data, emotes). De quem entra com a Twitch: login, nome, foto, cor do nick, partidas e pontos. O login não pede e-mail.", color: NOIR.greenDark },
  { q: "O ChatGuessr está pronto?", a: "Está em beta aberto. O ranking pode ser zerado em atualizações do beta.", color: NOIR.red },
];

export type Lang = "pt" | "en" | "es" | "fr";
export const LANGS: { id: Lang; name: string; lon: number }[] = [
  { id: "pt", name: "Português", lon: -50 },
  { id: "en", name: "English", lon: -2 },
  { id: "es", name: "Español", lon: -4 },
  { id: "fr", name: "Français", lon: 2 },
];

/** Rótulos flutuantes no cenário 3D (conforme páginas 5 e 6 do Moodboard). */
export const FLOATING_LABELS: Record<Lang, Record<HotspotId, string[]>> = {
  pt: {
    telefone: ["CANAL DA LIVE"],
    pasta: ["PASTA DO CASO"],
    maquina: ["DEIXE UM RECADO"],
    radio: ["LOGIN TWITCH"],
    tv: ["CAMPEONATOS"],
    quadro: ["QUADRO DOS SUSPEITOS"],
    carimbos: ["DIFICULDADE", "DO CASO"],
    arquivo: ["CASOS"],
    livros: ["ARQUIVO (FAQ)"],
    globo: ["IDIOMA"],
  },
  en: {
    telefone: ["STREAM CHANNEL"],
    pasta: ["CASE FILE"],
    maquina: ["LEAVE A NOTE"],
    radio: ["TWITCH LOGIN"],
    tv: ["TOURNAMENTS"],
    quadro: ["SUSPECTS BOARD"],
    carimbos: ["CASE", "DIFFICULTY"],
    arquivo: ["CASES"],
    livros: ["ARCHIVES (FAQ)"],
    globo: ["LANGUAGE"],
  },
  es: {
    telefone: ["CANAL EN VIVO"],
    pasta: ["CARPETA DEL CASO"],
    maquina: ["DEJA UN MENSAJE"],
    radio: ["LOGIN TWITCH"],
    tv: ["CAMPEONATOS"],
    quadro: ["TABLERO DE SOSPECHOSOS"],
    carimbos: ["DIFICULTAD", "DEL CASO"],
    arquivo: ["CASOS"],
    livros: ["ARCHIVO (FAQ)"],
    globo: ["IDIOMA"],
  },
  fr: {
    telefone: ["CHAÎNE LIVE"],
    pasta: ["DOSSIER DU CAS"],
    maquina: ["LAISSE UN MOT"],
    radio: ["CONNEXION TWITCH"],
    tv: ["TOURNOIS"],
    quadro: ["TABLEAU DES SUSPECTS"],
    carimbos: ["DIFFICULTÉ", "DU CAS"],
    arquivo: ["AFFAIRES"],
    livros: ["ARCHIVES (FAQ)"],
    globo: ["LANGUE"],
  },
};

/** Textos da interface da sala nos quatro idiomas do site. */
export const UI: Record<Lang, {
  titlePrefix: string;
  titleAccent: string;
  sub: string;
  estante: string;
  mesa: string;
  quadro: string;
  prev: string;
  next: string;
  hint: string;
  back: string;
  sound: string;
  objects: string;
  loading: string;
}> = {
  pt: {
    titlePrefix: "Quem escreveu isso no ",
    titleAccent: "chat?",
    sub: "Escolha um canal da Twitch e um jogo. As mensagens são reais.",
    estante: "Estante",
    mesa: "Escrivaninha",
    quadro: "Quadro do caso",
    prev: "Parede anterior",
    next: "Próxima parede",
    hint: "Clique nos objetos em destaque na sala",
    back: "Voltar para a sala",
    sound: "Som",
    objects: "Objetos desta parede",
    loading: "Acendendo o abajur…",
  },
  en: {
    titlePrefix: "Who wrote this in ",
    titleAccent: "chat?",
    sub: "Pick a Twitch channel and a game. The messages are real.",
    estante: "Bookshelf",
    mesa: "Desk",
    quadro: "Case board",
    prev: "Previous wall",
    next: "Next wall",
    hint: "Click the highlighted objects in the room",
    back: "Back to the room",
    sound: "Sound",
    objects: "Objects on this wall",
    loading: "Turning on the lamp…",
  },
  es: {
    titlePrefix: "¿Quién escribió esto en el ",
    titleAccent: "chat?",
    sub: "Elige un canal de Twitch y un juego. Los mensajes son reales.",
    estante: "Estantería",
    mesa: "Escritorio",
    quadro: "Tablero del caso",
    prev: "Pared anterior",
    next: "Siguiente pared",
    hint: "Haz clic en los objetos destacados de la sala",
    back: "Volver a la sala",
    sound: "Sonido",
    objects: "Objetos de esta pared",
    loading: "Encendiendo la lámpara…",
  },
  fr: {
    titlePrefix: "Qui a écrit ça dans le ",
    titleAccent: "chat ?",
    sub: "Choisis une chaîne Twitch et un jeu. Les messages sont réels.",
    estante: "Bibliothèque",
    mesa: "Bureau",
    quadro: "Tableau d'enquête",
    prev: "Mur précédent",
    next: "Mur suivant",
    hint: "Clique sur les objets mis en valeur dans la pièce",
    back: "Retour à la pièce",
    sound: "Son",
    objects: "Objets de ce mur",
    loading: "On allume la lampe…",
  },
};
