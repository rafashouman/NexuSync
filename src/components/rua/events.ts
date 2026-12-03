/** Window events between the page UI and the 3D street (kept free of three.js imports). */
export const PULSE_EVENT = "rua:pulse";
export const ATTEMPT_EVENT = "rua:attempt";
/** Final da home: 1 acende a fachada do visitante (botão em foco/hover ou seção à vista), 0 apaga. */
export const LIGHT_EVENT = "rua:light";
/** Recibo das soluções: qual formato está escolhido ("catalogo", "cardapio", "loja-virtual"); a rua acende as lojas desse tipo. */
export const FOCUS_EVENT = "rua:focus";
