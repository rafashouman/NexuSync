import type { BagItem, Customer } from "./cart-store";
import { PRODUCTS, STORE, money, type ProductItem } from "./products";

export type BagLine = { product: ProductItem; item: BagItem };

export function bagLines(items: BagItem[]): BagLine[] {
  return items.flatMap((item) => {
    const product = PRODUCTS.find((p) => p.slug === item.slug);
    return product ? [{ product, item }] : [];
  });
}

export const bagTotal = (lines: BagLine[]) => lines.reduce((sum, { product, item }) => sum + product.price * item.qty, 0);

export function customerErrors(customer: Customer) {
  const errors: Partial<Record<"name" | "receive" | "address", string>> = {};
  if (customer.name.trim().length < 2) errors.name = "Escreva seu nome.";
  if (!customer.receive) errors.receive = "Escolha entrega ou retirada.";
  if (customer.receive === "entrega" && customer.address.trim().length < 6) errors.address = "Escreva a rua, o número e o bairro.";
  return errors;
}

/** A mensagem que chega escrita no WhatsApp da loja. Frete e pagamento a loja combina na conversa. */
export function orderMessage(lines: BagLine[], customer: Customer) {
  const items = lines
    .map(({ product, item }) => {
      const options = [item.size ? `tamanho ${item.size}` : "tamanho único", `cor ${item.color.toLowerCase()}`].join(", ");
      return `• ${item.qty}x ${product.name} (${product.code}), ${options}: ${money(product.price * item.qty)}`;
    })
    .join("\n");
  const receive =
    customer.receive === "entrega"
      ? `Entrega: ${customer.address.trim()}${customer.zip.trim() ? `, CEP ${customer.zip.trim()}` : ""}`
      : customer.receive === "retirada"
        ? "Retiro na loja"
        : "";
  const about = [
    `Total das peças: ${money(bagTotal(lines))}`,
    customer.name.trim() && `Nome: ${customer.name.trim()}`,
    receive,
    customer.note.trim() && `Observação: ${customer.note.trim()}`,
  ].filter(Boolean);
  return [
    `Olá, ${STORE.name}! Quero fazer este pedido:`,
    items,
    about.join("\n"),
    "Pode confirmar se tem as peças, o frete e a forma de pagamento?",
  ].join("\n\n");
}
