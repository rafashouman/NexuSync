/**
 * Produtos de TESTE da Zizi Modas e Presentes: nomes, preços e medidas são fictícios, para a loja ver o catálogo funcionando.
 * A loja troca tudo pelo painel (fotos reais, preços e estoque dela). As peças seguem o tipo de roupa que a loja posta
 * no Instagram (@zizimodascol): alfaiataria, saia de poá, croppeds, shorts, vestidos e camisas do Brasil.
 *
 * `art` diz como desenhar a ilustração de teste de cada peça (scripts/gerar-artes-zizimodas.cjs). Não vai para o banco.
 * Sem imports: o gerador lê este arquivo direto.
 */
export type SeedColor = { name: string; hex: string; accent?: string };

export type SeedProduct = {
  slug: string;
  name: string;
  category: string;
  price: number;
  colors: SeedColor[];
  sizes: string[];
  badge?: string;
  description: string;
  details: [string, string][];
  art: { kind: string; pattern?: string };
};

const LETTERS = ["P", "M", "G", "GG"];
const FULL = ["PP", "P", "M", "G", "GG"];
const ONE = ["U"];

export const SEED: SeedProduct[] = [
  // ---------- vestidos
  {
    slug: "vestido-midi-floral-alcinha", name: "Vestido midi floral de alcinha", category: "vestidos", price: 189.9,
    colors: [{ name: "Marinho floral", hex: "#1F2A44", accent: "#F2B8C6" }, { name: "Off white floral", hex: "#F4EFE6", accent: "#D9737F" }],
    sizes: FULL, badge: "Novidade",
    description: "Vestido midi de alcinha com estampa floral, cintura marcada e saia fluida. Vai do almoço de domingo ao fim de tarde.",
    details: [["Tecido", "Viscose"], ["Comprimento", "Midi"], ["Forro", "Sim, no busto"]],
    art: { kind: "vestido-alcinha", pattern: "floral" },
  },
  {
    slug: "vestido-longo-ciganinha", name: "Vestido longo ciganinha", category: "vestidos", price: 219.9,
    colors: [{ name: "Terracota", hex: "#B5553C" }, { name: "Verde-oliva", hex: "#6B7442" }],
    sizes: LETTERS,
    description: "Longo de ombro a ombro com elástico no decote e na manga bufante. Fresco, solto e fácil de usar.",
    details: [["Tecido", "Viscolinho"], ["Comprimento", "Longo"], ["Decote", "Ombro a ombro com elástico"]],
    art: { kind: "vestido-ciganinha" },
  },
  {
    slug: "vestido-tubinho-canelado", name: "Vestido tubinho canelado", category: "vestidos", price: 129.9,
    colors: [{ name: "Preto", hex: "#1E1B1C" }, { name: "Vinho", hex: "#6E1F33" }, { name: "Caramelo", hex: "#A8683A" }],
    sizes: FULL,
    description: "Tubinho de malha canelada que veste o corpo sem apertar. Combina com tênis de dia e sandália à noite.",
    details: [["Tecido", "Malha canelada com elastano"], ["Comprimento", "Acima do joelho"], ["Modelagem", "Justa"]],
    art: { kind: "vestido-tubinho", pattern: "canelado" },
  },
  {
    slug: "vestido-chemise-linho", name: "Vestido chemise de linho", category: "vestidos", price: 239.9,
    colors: [{ name: "Areia", hex: "#D8C3A5" }, { name: "Azul-claro", hex: "#A9C3DA" }],
    sizes: LETTERS,
    description: "Chemise com botões na frente, bolsos e faixa para amarrar na cintura. Elegante sem esforço.",
    details: [["Tecido", "Linho misto"], ["Comprimento", "Midi"], ["Fechamento", "Botões"]],
    art: { kind: "vestido-chemise", pattern: "linho" },
  },
  {
    slug: "vestido-curto-poa", name: "Vestido curto de poá", category: "vestidos", price: 159.9,
    colors: [{ name: "Preto com poá branco", hex: "#1E1B1C", accent: "#FFFFFF" }, { name: "Vermelho com poá", hex: "#B3202E", accent: "#FFFFFF" }],
    sizes: FULL,
    description: "Vestido curto rodado de poá, com alcinha regulável. Um clássico que volta todo verão.",
    details: [["Tecido", "Crepe"], ["Comprimento", "Curto"], ["Alças", "Reguláveis"]],
    art: { kind: "vestido-curto", pattern: "poa" },
  },
  {
    slug: "vestido-longo-tomara-que-caia", name: "Vestido longo tomara que caia", category: "vestidos", price: 199.9,
    colors: [{ name: "Rosa-chá", hex: "#D9A5A0" }, { name: "Azul-serenity", hex: "#8FA9D1" }],
    sizes: LETTERS, badge: "Festa",
    description: "Longo tomara que caia com bojo e fenda lateral. Para casamento de dia, formatura e festa.",
    details: [["Tecido", "Crepe de seda"], ["Comprimento", "Longo com fenda"], ["Bojo", "Sim"]],
    art: { kind: "vestido-tomara", pattern: "cetim" },
  },
  // ---------- saias
  {
    slug: "saia-midi-poa", name: "Saia midi de poá", category: "saias", price: 149.9,
    colors: [{ name: "Branca com poá preto", hex: "#F7F4EF", accent: "#1E1B1C" }, { name: "Preta com poá branco", hex: "#1E1B1C", accent: "#FFFFFF" }],
    sizes: FULL, badge: "Queridinha",
    description: "Saia midi evasê de poá com cós alto. Fica linda com cropped, camiseta ou body.",
    details: [["Tecido", "Viscose"], ["Comprimento", "Midi"], ["Cós", "Alto com elástico atrás"]],
    art: { kind: "saia-midi", pattern: "poa" },
  },
  {
    slug: "saia-midi-transpassada", name: "Saia midi transpassada", category: "saias", price: 139.9,
    colors: [{ name: "Vinho", hex: "#6E1F33" }, { name: "Preto", hex: "#1E1B1C" }],
    sizes: LETTERS,
    description: "Saia midi com franzido lateral e transpasse que valoriza a cintura.",
    details: [["Tecido", "Malha suplex"], ["Comprimento", "Midi"], ["Detalhe", "Franzido lateral"]],
    art: { kind: "saia-transpassada" },
  },
  {
    slug: "saia-jeans-cargo", name: "Saia jeans cargo", category: "saias", price: 159.9,
    colors: [{ name: "Jeans médio", hex: "#4F6E99" }],
    sizes: ["36", "38", "40", "42", "44"],
    description: "Mini saia jeans com bolsos cargo nas laterais. Despojada e cheia de bolso.",
    details: [["Tecido", "Jeans com elastano"], ["Comprimento", "Curto"], ["Bolsos", "Cargo laterais"]],
    art: { kind: "saia-cargo", pattern: "jeans" },
  },
  {
    slug: "saia-plissada-midi", name: "Saia plissada midi", category: "saias", price: 169.9,
    colors: [{ name: "Rosê", hex: "#D69A9C" }, { name: "Verde-menta", hex: "#9CC9B4" }, { name: "Champanhe", hex: "#E3CFA8" }],
    sizes: ["P", "M", "G"],
    description: "Saia plissada midi com movimento e brilho leve. Cós de elástico, veste vários tamanhos.",
    details: [["Tecido", "Cetim plissado"], ["Comprimento", "Midi"], ["Cós", "Elástico"]],
    art: { kind: "saia-plissada", pattern: "plissado" },
  },
  // ---------- croppeds e blusas
  {
    slug: "cropped-corselet-floral", name: "Cropped corselet floral", category: "croppeds-e-blusas", price: 119.9,
    colors: [{ name: "Floral rosa", hex: "#F3E3E1", accent: "#C8506A" }],
    sizes: ["P", "M", "G"], badge: "Novidade",
    description: "Cropped corselet com barbatanas, decote coração e estampa floral delicada.",
    details: [["Tecido", "Tricoline"], ["Fechamento", "Zíper nas costas"], ["Bojo", "Não"]],
    art: { kind: "cropped-corselet", pattern: "floral" },
  },
  {
    slug: "cropped-frente-unica-vazado", name: "Cropped frente única vazado", category: "croppeds-e-blusas", price: 89.9,
    colors: [{ name: "Vinho", hex: "#6E1F33" }, { name: "Preto", hex: "#1E1B1C" }, { name: "Off white", hex: "#F4EFE6" }],
    sizes: ["P", "M", "G"],
    description: "Cropped frente única com vazado no decote e amarração no pescoço.",
    details: [["Tecido", "Malha canelada"], ["Amarração", "Pescoço"], ["Costas", "Abertas"]],
    art: { kind: "cropped-frente-unica" },
  },
  {
    slug: "cropped-listrado-amarracao", name: "Cropped listrado de amarrar", category: "croppeds-e-blusas", price: 99.9,
    colors: [{ name: "Listrado preto e branco", hex: "#FFFFFF", accent: "#1E1B1C" }, { name: "Listrado vermelho", hex: "#FFFFFF", accent: "#B3202E" }],
    sizes: ["P", "M", "G"],
    description: "Cropped frente única listrado, com amarração no pescoço. Para usar com short jeans ou saia.",
    details: [["Tecido", "Malha"], ["Amarração", "Pescoço"], ["Estampa", "Listras verticais"]],
    art: { kind: "cropped-amarrar", pattern: "listrado" },
  },
  {
    slug: "blusa-ombro-a-ombro", name: "Blusa ombro a ombro", category: "croppeds-e-blusas", price: 109.9,
    colors: [{ name: "Branca", hex: "#FBFAF7" }, { name: "Azul", hex: "#5E7FB3" }],
    sizes: FULL,
    description: "Blusa ombro a ombro com babado e manga curta. Leve para os dias quentes.",
    details: [["Tecido", "Laise de algodão"], ["Decote", "Ombro a ombro"], ["Manga", "Curta"]],
    art: { kind: "blusa-ombro" },
  },
  {
    slug: "camisa-de-cetim", name: "Camisa de cetim", category: "croppeds-e-blusas", price: 149.9,
    colors: [{ name: "Champanhe", hex: "#E3CFA8" }, { name: "Preta", hex: "#1E1B1C" }, { name: "Verde-esmeralda", hex: "#1F6B57" }],
    sizes: FULL,
    description: "Camisa de cetim com caimento solto e botões. Fica bem por dentro da calça de alfaiataria.",
    details: [["Tecido", "Cetim"], ["Manga", "Longa com punho"], ["Modelagem", "Ampla"]],
    art: { kind: "camisa", pattern: "cetim" },
  },
  {
    slug: "baby-look-brasil", name: "Baby look Brasil torcedora", category: "croppeds-e-blusas", price: 99.9,
    colors: [{ name: "Amarela", hex: "#F2C230", accent: "#1F7A3D" }, { name: "Azul", hex: "#1F4E9C", accent: "#F2C230" }],
    sizes: FULL, badge: "Torcida",
    description: "Baby look feminina nas cores do Brasil, com gola em V e acabamento contrastante. Para torcer com estilo.",
    details: [["Tecido", "Dry fit"], ["Gola", "V"], ["Modelagem", "Baby look"]],
    art: { kind: "camiseta" },
  },
  // ---------- conjuntos
  {
    slug: "conjunto-colete-e-calca-alfaiataria", name: "Conjunto colete e calça de alfaiataria", category: "conjuntos", price: 299.9,
    colors: [{ name: "Azul-serenity", hex: "#9DB4D6" }, { name: "Off white", hex: "#F4EFE6" }, { name: "Preto", hex: "#1E1B1C" }],
    sizes: FULL, badge: "Mais pedido",
    description: "Colete de alfaiataria com botões e calça pantalona de cintura alta. Usa junto ou separado.",
    details: [["Tecido", "Alfaiataria com elastano"], ["Peças", "Colete e calça"], ["Calça", "Pantalona com bolsos"]],
    art: { kind: "conjunto-colete-calca" },
  },
  {
    slug: "conjunto-cropped-e-saia-linho", name: "Conjunto cropped e saia de linho", category: "conjuntos", price: 229.9,
    colors: [{ name: "Areia", hex: "#D8C3A5" }, { name: "Verde-oliva", hex: "#6B7442" }],
    sizes: LETTERS,
    description: "Cropped de alcinha e saia midi com fenda, em linho. Leve e arrumado.",
    details: [["Tecido", "Linho misto"], ["Peças", "Cropped e saia"], ["Saia", "Midi com fenda"]],
    art: { kind: "conjunto-cropped-saia", pattern: "linho" },
  },
  {
    slug: "conjunto-camisa-e-short-estampado", name: "Conjunto camisa e short estampado", category: "conjuntos", price: 199.9,
    colors: [{ name: "Tropical", hex: "#F1E6D0", accent: "#2E7D5B" }],
    sizes: FULL,
    description: "Camisa de manga curta e short de cós elástico na mesma estampa. Conforto de férias.",
    details: [["Tecido", "Viscose"], ["Peças", "Camisa e short"], ["Short", "Cós com elástico"]],
    art: { kind: "conjunto-camisa-short", pattern: "tropical" },
  },
  {
    slug: "conjunto-trico-cropped-e-saia", name: "Conjunto tricô cropped e saia", category: "conjuntos", price: 249.9,
    colors: [{ name: "Bege", hex: "#D9C4A8" }, { name: "Rosê", hex: "#D69A9C" }],
    sizes: ["P", "M", "G"],
    description: "Cropped e saia midi de tricô com textura trançada. Para o fim de tarde mais fresco.",
    details: [["Tecido", "Tricô"], ["Peças", "Cropped e saia"], ["Textura", "Trançada"]],
    art: { kind: "conjunto-trico", pattern: "trico" },
  },
  // ---------- calças e shorts
  {
    slug: "short-alfaiataria-com-cinto", name: "Short de alfaiataria com cinto", category: "calcas-e-shorts", price: 119.9,
    colors: [{ name: "Bege", hex: "#D9C4A8" }, { name: "Preto", hex: "#1E1B1C" }],
    sizes: FULL,
    description: "Short de cintura alta com pregas e cinto encapado. Arrumado para o trabalho e para o passeio.",
    details: [["Tecido", "Alfaiataria"], ["Cintura", "Alta"], ["Acompanha", "Cinto"]],
    art: { kind: "short-alfaiataria" },
  },
  {
    slug: "short-jeans-cargo", name: "Short jeans cargo", category: "calcas-e-shorts", price: 129.9,
    colors: [{ name: "Jeans médio", hex: "#4F6E99" }, { name: "Jeans claro", hex: "#8EA9C9" }],
    sizes: ["36", "38", "40", "42", "44"],
    description: "Short jeans de cintura alta com bolsos cargo e barra desfiada.",
    details: [["Tecido", "Jeans com elastano"], ["Cintura", "Alta"], ["Bolsos", "Cargo laterais"]],
    art: { kind: "short-cargo", pattern: "jeans" },
  },
  {
    slug: "calca-pantalona-alfaiataria", name: "Calça pantalona de alfaiataria", category: "calcas-e-shorts", price: 179.9,
    colors: [{ name: "Preta", hex: "#1E1B1C" }, { name: "Off white", hex: "#F4EFE6" }, { name: "Caramelo", hex: "#A8683A" }],
    sizes: FULL,
    description: "Pantalona de cintura alta com pregas e caimento reto até o chão. Alonga a silhueta.",
    details: [["Tecido", "Alfaiataria com elastano"], ["Cintura", "Alta"], ["Barra", "Para usar com salto ou rasteira"]],
    art: { kind: "calca-pantalona" },
  },
  {
    slug: "calca-wide-leg-jeans", name: "Calça wide leg jeans", category: "calcas-e-shorts", price: 199.9,
    colors: [{ name: "Jeans escuro", hex: "#2F4468" }],
    sizes: ["36", "38", "40", "42", "44", "46"],
    description: "Calça jeans de perna larga e cintura alta, com cinco bolsos.",
    details: [["Tecido", "Jeans"], ["Modelagem", "Wide leg"], ["Cintura", "Alta"]],
    art: { kind: "calca-wide", pattern: "jeans" },
  },
  {
    slug: "calca-pantacourt-linho", name: "Calça pantacourt de linho", category: "calcas-e-shorts", price: 159.9,
    colors: [{ name: "Areia", hex: "#D8C3A5" }],
    sizes: LETTERS,
    description: "Pantacourt de linho com cós de elástico e amarração. Fresca para o calor.",
    details: [["Tecido", "Linho misto"], ["Comprimento", "Abaixo do joelho"], ["Cós", "Elástico com amarração"]],
    art: { kind: "calca-pantacourt", pattern: "linho" },
  },
  // ---------- alfaiataria
  {
    slug: "blazer-alongado", name: "Blazer alongado", category: "alfaiataria", price: 289.9,
    colors: [{ name: "Preto", hex: "#1E1B1C" }, { name: "Off white", hex: "#F4EFE6" }, { name: "Rosa-chá", hex: "#D9A5A0" }],
    sizes: FULL,
    description: "Blazer alongado de um botão, com ombreira leve e bolsos com lapela.",
    details: [["Tecido", "Alfaiataria"], ["Forro", "Sim"], ["Fechamento", "Um botão"]],
    art: { kind: "blazer" },
  },
  {
    slug: "colete-alfaiataria", name: "Colete de alfaiataria", category: "alfaiataria", price: 139.9,
    colors: [{ name: "Azul-serenity", hex: "#9DB4D6" }, { name: "Preto", hex: "#1E1B1C" }],
    sizes: FULL,
    description: "Colete acinturado com decote em V e botões. Usa como blusa ou por cima da camisa.",
    details: [["Tecido", "Alfaiataria com elastano"], ["Decote", "V"], ["Fechamento", "Botões"]],
    art: { kind: "colete" },
  },
  // ---------- macacões
  {
    slug: "macacao-pantalona-amarracao", name: "Macacão pantalona com amarração", category: "macacoes", price: 229.9,
    colors: [{ name: "Verde", hex: "#4F8F6B" }, { name: "Preto", hex: "#1E1B1C" }],
    sizes: LETTERS,
    description: "Macacão de alcinha com perna pantalona e faixa para amarrar. Uma peça e o look está pronto.",
    details: [["Tecido", "Duna"], ["Perna", "Pantalona"], ["Acompanha", "Faixa"]],
    art: { kind: "macacao" },
  },
  {
    slug: "macaquinho-floral", name: "Macaquinho floral", category: "macacoes", price: 139.9,
    colors: [{ name: "Floral azul", hex: "#EAF0F7", accent: "#3F6DB3" }],
    sizes: ["P", "M", "G"],
    description: "Macaquinho de alcinha com estampa floral, elástico na cintura e bolsos.",
    details: [["Tecido", "Viscose"], ["Cintura", "Elástico"], ["Bolsos", "Laterais"]],
    art: { kind: "macaquinho", pattern: "floral" },
  },
  // ---------- presentes
  {
    slug: "bolsa-baguete", name: "Bolsa baguete", category: "presentes", price: 119.9,
    colors: [{ name: "Caramelo", hex: "#A8683A" }, { name: "Preta", hex: "#1E1B1C" }, { name: "Vinho", hex: "#6E1F33" }],
    sizes: ONE, badge: "Presente",
    description: "Bolsa baguete de alça curta, com fecho de botão imantado.",
    details: [["Material", "Couro sintético"], ["Medidas", "26 × 14 × 6 cm"], ["Alça", "Curta, ajustável"]],
    art: { kind: "bolsa" },
  },
  {
    slug: "kit-lenco-e-brincos", name: "Kit presente lenço e brincos", category: "presentes", price: 79.9,
    colors: [{ name: "Estampado rosa", hex: "#F3D6D6", accent: "#C8506A" }],
    sizes: ONE,
    description: "Lenço de cetim estampado e par de brincos dourados, numa caixa com laço. Presente pronto.",
    details: [["Lenço", "Cetim, 70 × 70 cm"], ["Brincos", "Folheados"], ["Embalagem", "Caixa com laço"]],
    art: { kind: "kit-lenco" },
  },
  {
    slug: "colar-e-brincos-dourados", name: "Colar e brincos dourados", category: "presentes", price: 69.9,
    colors: [{ name: "Dourado", hex: "#C9A24B" }],
    sizes: ONE,
    description: "Colar de corrente com pingente de gota e brincos combinando. Delicado para usar todo dia.",
    details: [["Material", "Folheado a ouro"], ["Colar", "45 cm"], ["Embalagem", "Saquinho de presente"]],
    art: { kind: "colar" },
  },
];
