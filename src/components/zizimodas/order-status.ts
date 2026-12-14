/** Situações de um pedido no painel da Zizi Modas, usadas no navegador e no servidor. */

export const ORDER_STATUSES = ["novo", "separando", "pendencia", "pronto", "entregue", "cancelado"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderMode = "entrega" | "retirada";

export const isOpen = (status: OrderStatus) => status !== "entregue" && status !== "cancelado";

export function statusLabel(status: OrderStatus, mode: OrderMode) {
  if (status === "pronto") return mode === "entrega" ? "Saiu para entrega" : "Pronto para retirar";
  if (status === "entregue") return mode === "entrega" ? "Entregue" : "Retirado";
  return { novo: "Novo", separando: "Separando", pendencia: "Com pendência", cancelado: "Cancelado" }[status];
}

/** O que cada situação quer dizer, para quem está atendendo. */
export function statusHint(status: OrderStatus, mode: OrderMode) {
  return {
    novo: "Chegou agora. Ninguém respondeu ainda.",
    separando: "Cliente confirmou; as peças estão sendo separadas.",
    pendencia: "Falta algo: tamanho em falta, troca de cor, pagamento ou resposta da cliente.",
    pronto: mode === "entrega" ? "As peças estão a caminho." : "Separado na loja esperando a cliente.",
    entregue: mode === "entrega" ? "A cliente recebeu." : "A cliente retirou.",
    cancelado: "Não vai sair.",
  }[status];
}

/** Próximo passo de um pedido em aberto, com o texto do botão. */
export function nextStep(status: OrderStatus, mode: OrderMode): { to: OrderStatus; label: string } | null {
  if (status === "novo" || status === "pendencia") return { to: "separando", label: status === "novo" ? "Confirmar e separar" : "Pendência resolvida" };
  if (status === "separando") return { to: "pronto", label: mode === "entrega" ? "Saiu para entrega" : "Pronto para retirar" };
  if (status === "pronto") return { to: "entregue", label: mode === "entrega" ? "Marcar como entregue" : "Marcar como retirado" };
  return null;
}

export const NOTE_PANEL_MAX = 400;
