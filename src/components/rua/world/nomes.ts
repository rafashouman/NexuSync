// Regras de nome dos pacotes da Rua Acesa (docs/Rua Acesa — guia de assets e nomes.md).
// prefixo_grupo_nome_número · partes que o código controla com "__papel" · posições com "ponto_".
// As mesmas listas estão em tools/rua-blender/pacotes-lib.mjs (o teste scripts/test-rua-nomes.cjs confere).

export const PREFIXOS = ["fach", "int", "let", "calc", "rua", "veic", "pers", "anim", "cres", "fundo"] as const;
export const PAPEIS = ["vitrine", "letreiro", "porta", "luz", "placa", "tela", "roda"] as const;
/** Segmentos com fachada e interior: fach_<segmento>_01, int_<segmento>_01. */
export const SEGMENTOS = ["salao", "emporio", "lancheria", "ferragem", "moda", "voce", "pizzaria", "mercadinho", "papelaria", "cafe"] as const;
/** Capítulos da home, na ordem das chaves de câmera (cameraKeys.ts). */
export const CAPITULOS = ["hero", "dor", "solucoes", "rua", "metodo", "gestao", "crescimento", "projetos", "final"] as const;
export const PACOTES = ["base", "home", "catalogo", "cardapio", "loja"] as const;

export type Prefixo = (typeof PREFIXOS)[number];
export type Papel = (typeof PAPEIS)[number];
export type Segmento = (typeof SEGMENTOS)[number];
export type Pacote = (typeof PACOTES)[number];
export type Pagina = "home" | "catalogo" | "cardapio" | "loja-virtual";

/** Pacote próprio de cada página (além do base). */
export const PACOTE_DA_PAGINA: Record<Pagina, Pacote> = { home: "home", catalogo: "catalogo", cardapio: "cardapio", "loja-virtual": "loja" };

export type Nome = {
  /** Prefixo da peça (ou da peça dona da parte). */
  categoria: Prefixo | null;
  /** "__luz", "__vitrine"…: a parte que o código controla. */
  papel: Papel | null;
  /** Nome do ponto, sem "ponto_" (ex.: "pino", "lote_lancheria", "camera_hero"). */
  ponto: string | null;
  /** O nome sem o papel (a peça dona). */
  dono: string;
};

/**
 * Lê um nome de nó. Aceita o que o three.js faz com os nomes do Blender: o ponto some ("luz.001" vira "luz001")
 * e nomes repetidos ganham "_1", "_2".
 */
export function lerNome(nome: string): Nome {
  const n = nome.toLowerCase();
  if (n.startsWith("ponto_")) return { categoria: null, papel: null, ponto: n.slice(6).replace(/_?\d+$/, "").replace(/_$/, ""), dono: "" };
  const m = /^(.*?)__([a-z]+?)(?:_?\d+)?$/.exec(n);
  const papel = m && (PAPEIS as readonly string[]).includes(m[2]) ? (m[2] as Papel) : null;
  const dono = papel && m ? m[1] : n;
  const head = dono.split("_")[0];
  return { categoria: (PREFIXOS as readonly string[]).includes(head) ? (head as Prefixo) : null, papel, ponto: null, dono };
}

/**
 * A primeira peça que existir, na ordem dos candidatos. Candidato terminado em "_" é uma família:
 * "fach_lancheria_" acha fach_lancheria_01 (a de menor número, se houver várias).
 */
export function escolher(nomes: Iterable<string>, candidatos: (string | undefined | null)[]): string | null {
  const todos = [...nomes];
  for (const c of candidatos) {
    if (!c) continue;
    if (c.endsWith("_")) {
      const familia = todos.filter((n) => n.startsWith(c) && /^\d+$/.test(n.slice(c.length))).sort();
      if (familia.length) return familia[0];
    } else if (todos.includes(c)) return c;
  }
  return null;
}

/** Lefts (x da borda esquerda) de lojas lado a lado, centradas em x = 0. */
export function enfileirar(larguras: number[], vao: number): number[] {
  const total = larguras.reduce((s, w) => s + w, 0) + vao * Math.max(0, larguras.length - 1);
  let x = -total / 2;
  return larguras.map((w) => {
    const left = x;
    x += w + vao;
    return left;
  });
}
