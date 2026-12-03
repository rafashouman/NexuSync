// Em que pacote do site cada peça entra. Para usar uma peça que está "fora", tire-a da lista e posicione-a em
// src/components/rua/world/ambiente.ts (ou numa "cena" do Blender).

/** Peças que o site ainda não usa: não são baixadas pelo visitante. */
export const FORA = [
  "veic_ambulancia_01", "let_hospital_01", "let_bar_01", "let_chinesa_01", "let_pizza_02", "let_base_01", "let_cafe_01", "let_pizza_01", "let_street_main_02",
  "fach_escritorios_02", "fach_escritoriospequenos_02", "fach_lancheria_cerveja_01", "fach_lancheria_garrafa_01",
  "rua_1", "rua_3", "rua_4", "rua_5", "rua_7", "rua_8", "rua_10_estaciona", "rua_12_large",
  "rua_semaforo_carros_02", "rua_semaforo_carros_03", "rua_semaforo_pedestres_01", "cres_outdoor_01", "cres_outdoor_02",
];

/** Só se um arquivo vier com duas cores do mesmo andar no mesmo lugar: qual fica, ex. { fach_salao_01: "nome_no_blender" }. */
export const ANDAR_ESCOLHIDO = {};

/** Peças de interior que já aparecem na calçada (mesinhas, caixas). O resto do interior espera as lojas montadas. */
const NA_CALCADA = ["int_lancheria_mesa_01", "int_lancheria_cadeira_01", "int_ferragem_caixa_01", "int_ferragem_caixa_03"];

/** Peças de dentro da loja do visitante (src/components/rua/world/efeitos.ts, montarInterior): só no pacote da home. */
const NA_LOJA = ["int_loja_balcao_02", "int_mercado_prateleira_01"];

/** Pacote de saída ("base" = todas as páginas) ou null quando o site não usa a peça. */
export function destino(pasta, peca) {
  if (FORA.includes(peca)) return null;
  if (NA_CALCADA.includes(peca)) return "base";
  if (NA_LOJA.includes(peca)) return "home";
  if (peca.startsWith("int_")) return null; // interiores: quando as partes internas das lojas estiverem montadas
  // só a home: outdoors, prédios altos e o que está na pasta home e as páginas não usam
  if (peca.startsWith("cres_") || peca.startsWith("fach_escritorios") || /^rua_(barrier|cameraseguranca|lata|saco|semaforo)/.test(peca) || peca.startsWith("rua_papel")) return "home";
  // fachadas, letreiros, calçada, ladrilhos e carros servem a todas as páginas
  if (/^(fach|let|rua|veic|calc|fundo)_/.test(peca)) return "base";
  return pasta;
}
