"use server";

import { randomInt } from "node:crypto";
import { headers } from "next/headers";
import { getCatalog } from "@/lib/zizi-catalog";
import { getDb } from "@/lib/mongodb";
import { MAX_QTY, PHONE_MAX, STORE, TEXT_MAX, storeWhatsApp } from "@/components/zizimodas/catalog";
import { cartLines, type Customer, cartTotal, customerErrors, orderMessage, phoneDigits } from "@/components/zizimodas/order";

const COLLECTION = "zizi_pedidos";
const MAX_LINES = 30;
const RATE_LIMIT = 6;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const DAY_IN_MS = 24 * 60 * 60 * 1000;
// Sem 0/O e 1/I, para o código ser ditado sem confusão.
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

const attempts = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  attempts.set(ip, recent);
  if (attempts.size > 5000) attempts.clear();
  return recent.length > RATE_LIMIT;
}

const newCode = () => `ZZ-${Array.from({ length: 5 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("")}`;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

function parseCustomer(value: unknown): Customer {
  const raw = (value ?? {}) as Record<string, unknown>;
  return {
    name: text(raw.name, TEXT_MAX),
    phone: text(raw.phone, PHONE_MAX),
    receive: raw.receive === "entrega" || raw.receive === "retirada" ? raw.receive : null,
    address: raw.receive === "entrega" ? text(raw.address, TEXT_MAX) : "",
    note: text(raw.note, TEXT_MAX),
  };
}

export type ZiziOrderResult =
  | { ok: true; code: string; url: string }
  /** `url` vem quando o pedido é válido mas não pôde ser gravado: ainda dá para enviar pelo WhatsApp. */
  | { ok: false; error: string; url?: string };

/** Grava o pedido do carrinho e devolve o link do WhatsApp da loja já com o código. Preços sempre do catálogo, nunca do navegador. */
export async function sendZiziOrder(input: { requestId: string; items: unknown; customer: unknown; website: string }): Promise<ZiziOrderResult> {
  const invalid = { ok: false as const, error: "Não conseguimos ler o pedido. Atualize a página e tente de novo." };
  if (!input || typeof input !== "object") return invalid;
  // Campo oculto: robôs preenchem, pessoas não.
  if (typeof input.website === "string" && input.website.length > 0) return invalid;
  if (typeof input.requestId !== "string" || !/^[a-z0-9-]{10,64}$/.test(input.requestId)) return invalid;
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > MAX_LINES) return invalid;

  const items = [];
  for (const raw of input.items as { slug?: unknown; color?: unknown; size?: unknown; qty?: unknown }[]) {
    const qty = Number(raw?.qty);
    if (typeof raw?.slug !== "string" || typeof raw.color !== "string" || typeof raw.size !== "string" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return invalid;
    items.push({ slug: raw.slug, color: raw.color, size: raw.size, qty });
  }
  const lines = cartLines(items, await getCatalog());
  if (lines.length !== items.length) {
    return { ok: false, error: "Uma peça da sacola mudou no catálogo. Tire ela e ponha de novo." };
  }

  const customer = parseCustomer(input.customer);
  if (Object.keys(customerErrors(customer)).length) return { ok: false, error: "Confira seus dados e a forma de receber." };
  const fallback = storeWhatsApp(orderMessage(lines, customer));

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return { ok: false, error: "Muitos pedidos em pouco tempo. Envie direto pelo WhatsApp.", url: fallback };

  const { total, unpriced } = cartTotal(lines);
  try {
    const db = await getDb();
    const now = Date.now();
    // O mesmo `requestId` (toque repetido, rede que caiu na volta) não cria um segundo pedido.
    const saved = await db.collection(COLLECTION).findOneAndUpdate(
      { requestId: input.requestId },
      {
        $setOnInsert: {
          requestId: input.requestId,
          code: newCode(),
          items: lines.map(({ product, item }) => ({ slug: product.slug, name: product.name, color: item.color, size: item.size, qty: item.qty, price: product.price })),
          customer: { name: customer.name, phone: phoneDigits(customer.phone) },
          mode: customer.receive,
          address: customer.receive === "entrega" ? customer.address : null,
          note: customer.note,
          total,
          unpriced,
          status: "novo",
          panelNote: "",
          history: [{ status: "novo", at: new Date(now) }],
          createdAt: new Date(now),
          deleteAfter: new Date(now + STORE.retentionDays * DAY_IN_MS),
        },
      },
      { upsert: true, returnDocument: "after" },
    );
    if (!saved) throw new Error("Order was not returned after upsert.");
    const code = String(saved.code);
    return { ok: true, code, url: storeWhatsApp(orderMessage(lines, customer, code)) };
  } catch (error) {
    console.error("Could not save the clothing store order.", error);
    return { ok: false, error: "Não conseguimos registrar o pedido agora, mas você ainda pode enviá-lo pelo WhatsApp.", url: fallback };
  }
}
