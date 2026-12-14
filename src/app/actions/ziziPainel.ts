"use server";

import { ObjectId } from "mongodb";
import { headers } from "next/headers";
import { updateTag } from "next/cache";
import sharp from "sharp";
import { NOTE_PANEL_MAX, ORDER_STATUSES, type OrderMode, type OrderStatus } from "@/components/zizimodas/order-status";
import { fromInput, type AdminProduct, type FieldErrors, type ProductInput } from "@/components/zizimodas/product-form";
import { checkCredentials, endSession, hasSession, panelConfigured, startSession } from "@/lib/zizi-auth";
import { CATALOG_TAG, listAdminProducts, moveAdminProduct, saveAdminProduct, savePhoto, setAdminProductActive } from "@/lib/zizi-catalog";
import { getDb } from "@/lib/mongodb";

const MAX_FAILURES = 5;
const FAILURE_WINDOW_MS = 5 * 60 * 1000;
const LIST_LIMIT = 300;
const COLLECTION = "zizi_pedidos";
/** A foto chega já reduzida pelo navegador; o limite segura arquivos enviados por fora do painel. */
const PHOTO_MAX_BYTES = 4 * 1024 * 1024;
const PHOTO_MAX_SIDE = 1600;

const failures = new Map<string, number[]>();

export type PanelOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  createdAt: number;
  updatedAt: number;
  customer: { name: string; phone: string };
  mode: OrderMode;
  address: string | null;
  items: { name: string; slug: string; color: string; size: string; qty: number; price: number | null }[];
  note: string;
  panelNote: string;
  total: number;
  unpriced: number;
  history: { status: OrderStatus; at: number }[];
};

/** `expirou`: a sessão acabou. `sumiu`: o pedido ou produto não existe mais. */
export type PanelResult = "ok" | "expirou" | "sumiu";

const asStatus = (value: unknown): OrderStatus => ORDER_STATUSES.find((status) => status === value) ?? "novo";

export async function loginZizi(user: string, password: string): Promise<{ ok: boolean; error?: string }> {
  if (!panelConfigured()) return { ok: false, error: "O acesso ao painel ainda não foi configurado no servidor." };
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
  const now = Date.now();
  const recent = (failures.get(ip) ?? []).filter((t) => now - t < FAILURE_WINDOW_MS);
  if (recent.length >= MAX_FAILURES) return { ok: false, error: "Muitas tentativas. Aguarde alguns minutos." };
  if (typeof user !== "string" || typeof password !== "string" || !checkCredentials(user.trim(), password)) {
    if (failures.size > 5000) failures.clear();
    failures.set(ip, [...recent, now]);
    return { ok: false, error: "Login ou senha incorretos." };
  }
  failures.delete(ip);
  await startSession();
  return { ok: true };
}

export async function logoutZizi() {
  await endSession();
}

// ---------- pedidos ----------

/** Devolve `null` sem sessão válida; lança erro se o banco não responder. */
export async function listZiziOrders(): Promise<PanelOrder[] | null> {
  if (!(await hasSession())) return null;
  const db = await getDb();
  const docs = await db.collection(COLLECTION).find({}).sort({ createdAt: -1 }).limit(LIST_LIMIT).toArray();
  return docs.map((doc) => {
    const history = ((doc.history ?? []) as { status: unknown; at: Date }[]).map((entry) => ({ status: asStatus(entry.status), at: entry.at.getTime() }));
    const items = (doc.items ?? []) as PanelOrder["items"];
    return {
      id: doc._id.toString(),
      code: String(doc.code),
      status: asStatus(doc.status),
      createdAt: (doc.createdAt as Date).getTime(),
      updatedAt: history.at(-1)?.at ?? (doc.createdAt as Date).getTime(),
      customer: { name: String(doc.customer?.name ?? ""), phone: String(doc.customer?.phone ?? "") },
      mode: doc.mode === "entrega" ? "entrega" : "retirada",
      address: typeof doc.address === "string" ? doc.address : null,
      items: items.map((item) => ({ name: String(item.name), slug: String(item.slug), color: String(item.color), size: String(item.size ?? ""), qty: Number(item.qty), price: item.price ?? null })),
      note: String(doc.note ?? ""),
      panelNote: String(doc.panelNote ?? ""),
      total: Number(doc.total ?? 0),
      unpriced: Number(doc.unpriced ?? 0),
      history,
    };
  });
}

export async function setZiziOrderStatus(id: string, status: OrderStatus): Promise<PanelResult> {
  if (!(await hasSession())) return "expirou";
  if (typeof id !== "string" || !ObjectId.isValid(id) || !ORDER_STATUSES.includes(status)) return "sumiu";
  const db = await getDb();
  const result = await db
    .collection(COLLECTION)
    .updateOne({ _id: new ObjectId(id) }, { $set: { status }, $push: { history: { status, at: new Date() } } } as never);
  return result.matchedCount ? "ok" : "sumiu";
}

/** Anotação interna da loja (dia da entrega, pago no Pix, troca de tamanho…). O cliente não vê. */
export async function setZiziPanelNote(id: string, note: string): Promise<PanelResult> {
  if (!(await hasSession())) return "expirou";
  if (typeof id !== "string" || !ObjectId.isValid(id) || typeof note !== "string") return "sumiu";
  const db = await getDb();
  const result = await db.collection(COLLECTION).updateOne({ _id: new ObjectId(id) }, { $set: { panelNote: note.trim().slice(0, NOTE_PANEL_MAX) } });
  return result.matchedCount ? "ok" : "sumiu";
}

export async function deleteZiziOrder(id: string): Promise<PanelResult> {
  if (!(await hasSession())) return "expirou";
  if (typeof id !== "string" || !ObjectId.isValid(id)) return "sumiu";
  const db = await getDb();
  const result = await db.collection(COLLECTION).deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount ? "ok" : "sumiu";
}

// ---------- produtos ----------

export async function listZiziProducts(): Promise<AdminProduct[] | null> {
  if (!(await hasSession())) return null;
  return listAdminProducts();
}

export type ProductSaveResult =
  | { ok: true; slug: string }
  | { ok: false; reason: "expirou" | "sumiu" | "erro"; errors?: FieldErrors; message?: string };

/** Cria ou atualiza um produto. Ao salvar, a loja passa a mostrar a mudança na próxima visita. */
export async function saveZiziProduct(input: ProductInput, isNew: boolean): Promise<ProductSaveResult> {
  if (!(await hasSession())) return { ok: false, reason: "expirou" };
  if (!input || typeof input !== "object") return { ok: false, reason: "erro", message: "Formulário inválido." };
  const { product, errors } = fromInput(input);
  if (!product) return { ok: false, reason: "erro", errors };
  const result = await saveAdminProduct(product, Boolean(isNew));
  if (result === "slug-em-uso") return { ok: false, reason: "erro", errors: { slug: "Já existe um produto com esse link." } };
  if (result === "sumiu") return { ok: false, reason: "sumiu" };
  updateTag(CATALOG_TAG);
  return { ok: true, slug: product.slug };
}

export async function setZiziProductActive(slug: string, active: boolean): Promise<PanelResult> {
  if (!(await hasSession())) return "expirou";
  if (typeof slug !== "string" || typeof active !== "boolean") return "sumiu";
  if (!(await setAdminProductActive(slug, active))) return "sumiu";
  updateTag(CATALOG_TAG);
  return "ok";
}

export async function moveZiziProduct(slug: string, direction: number): Promise<PanelResult> {
  if (!(await hasSession())) return "expirou";
  if (typeof slug !== "string" || (direction !== -1 && direction !== 1)) return "sumiu";
  if (!(await moveAdminProduct(slug, direction))) return "sumiu";
  updateTag(CATALOG_TAG);
  return "ok";
}

export type PhotoUploadResult = { ok: true; src: string } | { ok: false; reason: "expirou" | "erro"; message: string };

/** Recebe uma foto, confere que é imagem de verdade, reduz para no máximo 1600 px e grava em WebP. */
export async function uploadZiziPhoto(form: FormData): Promise<PhotoUploadResult> {
  if (!(await hasSession())) return { ok: false, reason: "expirou", message: "Sua sessão acabou. Entre de novo." };
  const file = form.get("foto");
  if (!(file instanceof File) || file.size === 0) return { ok: false, reason: "erro", message: "Escolha uma foto." };
  if (file.size > PHOTO_MAX_BYTES) return { ok: false, reason: "erro", message: "Foto grande demais. Use uma de até 4 MB." };
  try {
    const { data, info } = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: PHOTO_MAX_SIDE, height: PHOTO_MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    return { ok: true, src: await savePhoto(data, info.width, info.height) };
  } catch (error) {
    console.error("Could not process the store photo.", error);
    return { ok: false, reason: "erro", message: "Não deu para ler essa foto. Tente outra (JPG, PNG ou WebP)." };
  }
}
