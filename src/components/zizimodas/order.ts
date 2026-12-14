/** Pedido da sacola: linhas, total, validação da cliente e a mensagem do WhatsApp. Usado no navegador e no servidor. */
import { ONE_SIZE, STORE, money, type Product } from "./catalog";

export type CartItem = { slug: string; color: string; size: string; qty: number };
export type Receive = "entrega" | "retirada" | null;
export type Customer = { name: string; phone: string; receive: Receive; address: string; note: string };
export type CartLine = { product: Product; item: CartItem };

export const itemKey = (item: Pick<CartItem, "slug" | "color" | "size">) => `${item.slug}|${item.color}|${item.size}`;

/** Peça que saiu do catálogo (ou cor e tamanho que a loja tirou) some da sacola em vez de quebrar a página. */
export function cartLines(items: readonly CartItem[], catalog: readonly Product[]): CartLine[] {
  return items.flatMap((item) => {
    const product = catalog.find((p) => p.slug === item.slug);
    return product && product.colors.some((c) => c.name === item.color) && product.sizes.includes(item.size) ? [{ product, item }] : [];
  });
}

/** Soma só o que tem preço; o resto a loja confirma na conversa. */
export function cartTotal(lines: readonly CartLine[]) {
  let total = 0;
  let unpriced = 0;
  for (const { product, item } of lines) {
    if (product.price === null) unpriced += item.qty;
    else total += product.price * item.qty;
  }
  return { total: Math.round(total * 100) / 100, unpriced };
}

export const phoneDigits = (phone: string) => phone.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");

export function customerErrors(customer: Customer) {
  const errors: Partial<Record<"name" | "phone" | "receive" | "address", string>> = {};
  if (customer.name.trim().length < 2) errors.name = "Escreva seu nome.";
  if (!/^\d{10,11}$/.test(phoneDigits(customer.phone))) errors.phone = "Escreva o WhatsApp com DDD, como (41) 99999-9999.";
  if (!customer.receive) errors.receive = "Escolha entrega ou retirada.";
  if (customer.receive === "entrega" && customer.address.trim().length < 6) errors.address = "Escreva a rua, o número, o bairro e a cidade.";
  return errors;
}

/** A mensagem que chega escrita no WhatsApp da loja. Com `code`, o pedido já está no painel. */
export function orderMessage(lines: readonly CartLine[], customer: Customer, code?: string) {
  const items = lines
    .map(({ product, item }) => {
      const price = product.price === null ? "preço a confirmar" : money(product.price * item.qty);
      const size = item.size === ONE_SIZE ? "tamanho único" : `tamanho ${item.size}`;
      return `• ${item.qty}x ${product.name}, cor ${item.color.toLowerCase()}, ${size}: ${price}`;
    })
    .join("\n");
  const { total, unpriced } = cartTotal(lines);
  const receive =
    customer.receive === "entrega" ? `Entrega: ${customer.address.trim()}` : customer.receive === "retirada" ? "Retiro na loja" : "";
  const about = [
    `Total: ${money(total)}${unpriced ? " + peças com preço a confirmar" : ""}`,
    customer.name.trim() && `Nome: ${customer.name.trim()}`,
    receive,
    customer.note.trim() && `Observação: ${customer.note.trim()}`,
  ].filter(Boolean);
  return [
    `Olá, ${STORE.short}! Quero fazer ${code ? `o pedido ${code}` : "este pedido"}:`,
    items,
    about.join("\n"),
    "Pode confirmar se tem as peças, a entrega e a forma de pagamento?",
  ].join("\n\n");
}
