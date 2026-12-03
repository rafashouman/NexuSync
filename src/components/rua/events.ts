/** Window events between the page UI and the 3D street (kept free of three.js imports). */
export const PULSE_EVENT = "rua:pulse";
export const ATTEMPT_EVENT = "rua:attempt";
/** Final da home: 1 acende a fachada do visitante (botão em foco/hover ou seção à vista), 0 apaga. */
export const LIGHT_EVENT = "rua:light";
/** Recibo das soluções: qual formato está escolhido ("catalogo", "cardapio", "loja-virtual"); a rua acende as lojas desse tipo. */
export const FOCUS_EVENT = "rua:focus";
/** "Acenda a Rua": detail = { active, lit } (loja em destaque e as que o visitante já acendeu). */
export const SHOP_EVENT = "rua:shop";
export type ShopDetail = { active: string; lit: string[] };
/** Clique numa fachada 3D no capítulo "Acenda a Rua": detail = id da loja. */
export const PICK_EVENT = "rua:pick";
/** Nome digitado no letreiro da fachada do visitante: detail = texto ("" volta a "SEU NEGÓCIO"). */
export const SIGN_EVENT = "rua:sign";
/** A rua está mesmo na tela (WebGL no ar). */
export const READY_EVENT = "rua:ready";

/** O nome digitado segue para o formulário de contato por aqui (nunca pela URL: ela vai para o analytics). */
export const EMPRESA_KEY = "nexusync:empresa";
