// O que a Rua Acesa mostra em cada página interna. O primeiro plano é o topo; os seguintes, um por passo do texto.
// Centros (x) das lojas: empório −17,1 · salão −10,1 · lancheria −4,7 · ferragem 2,9 · moda 10,6 · a sua 14,7+ · café 20.
import { STREET, type Vec3 } from "./cameraKeys";
import type { Icone } from "./icones";
import type { Papel } from "./pins";
import { LOTS } from "./street-layout";

export type Equipe = { x: number; z?: number; icone: Icone; papel?: Papel };
export type Plano = {
  pos: Vec3;
  tgt: Vec3;
  /** Quanto a cena vai para a direita do texto (0 a 0,3). */
  shift?: number;
  /** Lojas acesas (0 a 1). */
  lojas: Record<string, number>;
  noite?: number;
  gente?: number;
  /** Pedidos em partículas e as lojas que os recebem. */
  pedidos?: number;
  alvos?: string[];
  /** Outdoors da rua, um a um (0 a 1). */
  anuncios?: number;
  /** Câmera dentro da loja do visitante. */
  dentro?: number;
  /** Porta da loja do visitante (0 fechada, 1 aberta) e o pino da busca sobre ela. */
  porta?: number;
  pino?: number;
  /** O cliente: entra na loja, ou passa reto pela que está fechada. */
  guia?: { loja: string; fecha?: boolean; de?: number };
  /** Pins da equipe, parados na calçada. */
  equipe?: Equipe[];
};

const X = Object.fromEntries(LOTS.map((l) => [l.id, l.left + l.width / 2])) as Record<string, number>;
const Y = STREET.youX;
const TODAS = { emporio: 1, salao: 1, lancheria: 1, ferragem: 1, moda: 1, cafe: 0.9 };
const VOCE = { voce: 1 };
const DENTRO: Pick<Plano, "pos" | "tgt"> = { pos: [Y - 0.95, 1.95, 1.1], tgt: [Y - 0.1, 1.1, -4.4] };
/** De frente para uma loja, com o texto à esquerda. */
const diante = (x: number, dist = 14, y = 2.8, lado = -5): Pick<Plano, "pos" | "tgt" | "shift"> => ({ pos: [x + lado, y, dist], tgt: [x, 2.5, 0], shift: 0.22 });

export type RoteiroId = "solucoes" | "plataforma" | "apps" | "projetos" | "quem-somos" | "contato" | "templates";

export const ROTEIROS: Record<RoteiroId, Plano[]> = {
  // /solucoes: três jeitos de vender, depois a loja do visitante
  solucoes: [
    { pos: [-6, 4.4, 24], tgt: [1, 3.4, 0], shift: 0.2, noite: 0.35, lojas: { emporio: 0.9, lancheria: 0.95, ferragem: 0.95, moda: 0.95, cafe: 0.6 }, gente: 0.5, guia: { loja: "lancheria" } },
    { ...diante(X.ferragem), lojas: { ferragem: 1, emporio: 0.9 }, gente: 0.4, guia: { loja: "ferragem" }, alvos: ["ferragem", "lancheria", "moda"] },
    { ...diante(X.lancheria), lojas: { lancheria: 1, ferragem: 0.5 }, gente: 0.5, guia: { loja: "lancheria" }, pedidos: 0.7 },
    { ...diante(X.moda), lojas: { moda: 1, ferragem: 0.4, cafe: 0.4 }, gente: 0.5, guia: { loja: "moda" }, pedidos: 0.9 },
    { ...diante(Y), lojas: { ...VOCE, moda: 0.7, cafe: 0.5 }, gente: 0.6, porta: 1, pino: 1, guia: { loja: "voce" } },
  ],
  // /plataforma: vender, receber, organizar por dentro e crescer
  plataforma: [
    { pos: [4, 4, 22], tgt: [12, 3.4, 0], shift: 0.2, noite: 0.6, lojas: { ...VOCE, moda: 0.9, cafe: 0.6, ferragem: 0.5 }, porta: 1, gente: 0.4, guia: { loja: "voce" }, alvos: ["lancheria", "voce", "moda"] },
    { pos: [-4, 4.2, 25], tgt: [3, 3.2, 0], shift: 0.22, lojas: { emporio: 0.9, lancheria: 1, ferragem: 1, moda: 1 }, porta: 1, gente: 0.4, guia: { loja: "ferragem" } },
    { ...diante(Y, 13), lojas: { ...VOCE, moda: 0.8, cafe: 0.4 }, porta: 1, pino: 1, pedidos: 1, gente: 0.6, guia: { loja: "voce" } },
    { ...DENTRO, shift: 0.12, lojas: { ...VOCE, moda: 0.6 }, porta: 1, dentro: 1, pedidos: 0.5 },
    { pos: [-12, 15, 40], tgt: [-2, 8, -3], shift: 0.16, lojas: { ...TODAS, ...VOCE }, porta: 1, pino: 1, anuncios: 1, gente: 1, pedidos: 0.6 },
  ],
  // /apps: a rotina do salão se organiza
  apps: [
    { ...diante(X.salao, 17, 3.2, -6), noite: 0.5, lojas: { salao: 0.55, lancheria: 0.5, emporio: 0.4 }, gente: 0.6, equipe: [-1.6, -0.6, 0.5, 1.5].map((d) => ({ x: X.salao + d, z: 1.6 + (d % 1) * 0.5, icone: "duvida" as const, papel: "cliente" as const })), alvos: ["salao"] },
    { ...diante(X.salao, 13), lojas: { salao: 1, lancheria: 0.4 }, gente: 0.2, guia: { loja: "salao" }, equipe: [{ x: X.salao - 2, z: 1.5, icone: "agenda", papel: "cliente" }] },
    { ...DENTRO, shift: 0.12, lojas: { ...VOCE }, porta: 1, dentro: 1 },
    { pos: [-19, 8, 27], tgt: [-8, 5.6, 0], shift: 0.2, lojas: { emporio: 0.9, salao: 1, lancheria: 1, ferragem: 0.7 }, anuncios: 0.75, gente: 0.9, pedidos: 0.6, guia: { loja: "salao" }, equipe: [{ x: X.salao - 1.2, icone: "megafone" }] },
    { ...diante((X.salao + X.lancheria) / 2, 16, 3), lojas: { emporio: 0.8, salao: 1, lancheria: 1, ferragem: 0.6 }, gente: 0.5, equipe: [{ x: X.salao + 0.2, icone: "celular" }, { x: X.salao + 2.4, icone: "agenda" }, { x: X.lancheria + 0.9, icone: "pacote" }, { x: X.lancheria + 2.4, icone: "certo" }] },
  ],
  // /projetos: as lojas do bairro acesas
  projetos: [{ pos: [-15, 3.4, 23], tgt: [-6, -0.9, 0], shift: 0.16, noite: 0.8, lojas: { ...TODAS, ...VOCE }, porta: 1, anuncios: 0.6, gente: 0.9, guia: { loja: "lancheria" } }],
  // /quem-somos: quem acende a rua (a equipe na calçada)
  "quem-somos": [{
    ...diante(Y - 1.2, 15, 3, -5.5), noite: 0.25, lojas: { ...VOCE, moda: 0.8, cafe: 0.7, ferragem: 0.4 }, porta: 1, pino: 1, gente: 0.3,
    equipe: [{ x: Y - 3.1, icone: "lapis", z: 2.1 }, { x: Y - 2.1, icone: "codigo" }, { x: Y + 2, icone: "megafone" }, { x: Y + 3.2, icone: "lupa" }],
  }],
  // /contato: a sua porta, com o letreiro acendendo
  contato: [{ ...diante(Y, 12.5, 2.6, -4.5), lojas: { ...VOCE, moda: 0.35, cafe: 0.45 }, porta: 1, pino: 1, gente: 0.3, guia: { loja: "voce" }, pedidos: 0.35, alvos: ["voce"] }],
  // /templates: a rua inteira como galeria
  templates: [{ pos: [-4, 6, 30], tgt: [2, 5, 0], shift: 0.16, noite: 0.6, lojas: { ...TODAS, ...VOCE }, porta: 1, anuncios: 1, gente: 0.8, guia: { loja: "moda" } }],
};
