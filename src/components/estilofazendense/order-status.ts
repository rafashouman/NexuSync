/** Situações de um pedido no painel da Estilo Fazendense, usadas no navegador e no servidor. */

export const ORDER_STATUSES = ["novo", "confirmado", "pendencia", "entrega", "entregue", "cancelado"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderMode = "entrega" | "retirada";

export const isOpen = (status: OrderStatus) => status !== "entregue" && status !== "cancelado";

export function statusLabel(status: OrderStatus, mode: OrderMode) {
  if (status === "entrega") return mode === "entrega" ? "Entrega agendada" : "Pronto para retirar";
  if (status === "entregue") return mode === "entrega" ? "Entregue" : "Retirado";
  return { novo: "Novo", confirmado: "Confirmado", pendencia: "Com pendência", cancelado: "Cancelado" }[status];
}

/** O que cada situação quer dizer, para quem está atendendo. */
export function statusHint(status: OrderStatus, mode: OrderMode) {
  return {
    novo: "Chegou agora. Ninguém respondeu ainda.",
    confirmado: "Cliente confirmou: disponibilidade, valor e pagamento combinados.",
    pendencia: "Falta algo: cor em falta, pagamento, endereço ou resposta do cliente.",
    entrega: mode === "entrega" ? "Dia da entrega combinado com o cliente." : "Separado na loja esperando o cliente.",
    entregue: mode === "entrega" ? "O móvel chegou na casa do cliente." : "O cliente retirou.",
    cancelado: "Não vai sair.",
  }[status];
}

/** Próximo passo de um pedido em aberto, com o texto do botão. */
export function nextStep(status: OrderStatus, mode: OrderMode): { to: OrderStatus; label: string } | null {
  if (status === "novo" || status === "pendencia") return { to: "confirmado", label: status === "novo" ? "Confirmar pedido" : "Pendência resolvida" };
  if (status === "confirmado") return { to: "entrega", label: mode === "entrega" ? "Agendar entrega" : "Pronto para retirar" };
  if (status === "entrega") return { to: "entregue", label: mode === "entrega" ? "Marcar como entregue" : "Marcar como retirado" };
  return null;
}

export const NOTE_PANEL_MAX = 400;
