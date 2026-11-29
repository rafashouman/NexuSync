import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS, type Product } from "@/components/ferragem/catalog-data";
import type { AdminProduct } from "@/components/ferragem/product-form";
import { getDb } from "@/lib/mongodb";

/**
 * Catálogo da Total Lar no MongoDB (`ferragem_produtos`, um documento por produto, `_id` = slug).
 * A lista de `catalog-data.ts` é a carga inicial e o plano B: sem banco (build local, queda), a loja mostra ela.
 * O site lê com cache; salvar no painel chama `updateTag(CATALOG_TAG)` e a loja atualiza na hora.
 * Depois de um deploy, o cache recomeça da carga do build e se renova em até um minuto.
 */
export const CATALOG_TAG = "ferragem-produtos";
const COLLECTION = "ferragem_produtos";

type ProductDoc = Omit<Product, "slug"> & { _id: string; active: boolean; position: number; updatedAt: Date };

const toProduct = (doc: ProductDoc): Product => {
  const { _id, active, position, updatedAt, ...rest } = doc;
  void active; void position; void updatedAt;
  return { slug: _id, ...rest };
};

const collection = async () => (await getDb()).collection<ProductDoc>(COLLECTION);

/** Produtos ativos, na ordem do painel. Nunca falha: sem banco, devolve a lista do código. */
export async function getCatalog(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");
  try {
    const docs = await (await collection()).find({ active: true }).sort({ position: 1 }).toArray();
    if (docs.length) return docs.map(toProduct);
    // Banco vazio e nunca cadastrado: mostra a lista do código. Se todos foram desativados, a loja fica vazia de propósito.
    if (!(await (await collection()).estimatedDocumentCount())) return PRODUCTS;
    return [];
  } catch {
    return PRODUCTS;
  }
}

export async function getCatalogProduct(slug: string) {
  return (await getCatalog()).find((product) => product.slug === slug);
}

/** Primeira abertura do painel: grava a lista do código como ponto de partida. */
async function seedIfEmpty() {
  const products = await collection();
  if (await products.estimatedDocumentCount()) return;
  const now = new Date();
  await products.insertMany(
    PRODUCTS.map(({ slug, ...rest }, position) => ({ _id: slug, ...rest, active: true, position, updatedAt: now })),
    { ordered: false },
  ).catch(() => undefined); // outra aba pode ter semeado ao mesmo tempo
}

/** Todos os produtos, ativos e inativos, para o painel. Sem cache. */
export async function listAdminProducts(): Promise<AdminProduct[]> {
  await seedIfEmpty();
  const docs = await (await collection()).find({}).sort({ position: 1 }).toArray();
  return docs.map((doc) => ({ ...toProduct(doc), active: doc.active, position: doc.position, updatedAt: doc.updatedAt.getTime() }));
}

export async function adminSkus(): Promise<Set<string>> {
  try {
    const docs = await (await collection()).find({}, { projection: { sku: 1 } }).toArray();
    if (docs.length) return new Set(docs.map((doc) => doc.sku));
  } catch { /* sem banco: usa o código */ }
  return new Set(PRODUCTS.map((product) => product.sku));
}

export type SaveResult = "ok" | "slug-em-uso" | "sku-em-uso" | "sumiu";

/** Cria (`isNew`) ou atualiza. Slug e código não mudam depois de criados: são o link do produto e a chave do estoque. */
export async function saveAdminProduct(product: Product, isNew: boolean): Promise<SaveResult> {
  const products = await collection();
  const { slug, ...fields } = product;
  const now = new Date();
  if (isNew) {
    if (await products.findOne({ _id: slug }, { projection: { _id: 1 } })) return "slug-em-uso";
    if (await products.findOne({ sku: fields.sku }, { projection: { _id: 1 } })) return "sku-em-uso";
    const last = await products.find({}).sort({ position: -1 }).limit(1).next();
    await products.insertOne({ _id: slug, ...fields, active: true, position: (last?.position ?? -1) + 1, updatedAt: now });
    return "ok";
  }
  const current = await products.findOne({ _id: slug });
  if (!current) return "sumiu";
  const { sku: _sku, ...editable } = fields;
  void _sku;
  const unset: Record<string, ""> = {};
  for (const key of ["listPrice", "badge", "image", "heavy"] as const) if (!(key in editable)) unset[key] = "";
  await products.updateOne({ _id: slug }, { $set: { ...editable, updatedAt: now }, ...(Object.keys(unset).length ? { $unset: unset } : {}) });
  return "ok";
}

export async function setAdminProductActive(slug: string, active: boolean): Promise<boolean> {
  const result = await (await collection()).updateOne({ _id: slug }, { $set: { active, updatedAt: new Date() } });
  return result.matchedCount > 0;
}
