import "server-only";

import { Binary, ObjectId } from "mongodb";
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS, STORE, type Product } from "@/components/estilofazendense/catalog";
import type { AdminProduct } from "@/components/estilofazendense/product-form";
import { getDb } from "@/lib/mongodb";

/**
 * Catálogo da Estilo Fazendense no MongoDB (`estilo_produtos`, um documento por produto, `_id` = slug)
 * e as fotos enviadas pelo painel (`estilo_fotos`, WebP já reduzido, servido em /lojas/estilofazendense/fotos/<id>).
 * A lista de `catalog.ts` é a carga inicial e o plano B: sem banco (build local, queda), a loja mostra ela.
 * O site lê com cache; salvar no painel chama `updateTag(CATALOG_TAG)` e a loja atualiza na hora.
 */
export const CATALOG_TAG = "estilo-produtos";
const PRODUCTS_COLLECTION = "estilo_produtos";
const PHOTOS_COLLECTION = "estilo_fotos";
/** Foto enviada e não usada em nenhum produto some depois disso (formulário abandonado, foto trocada). */
const ORPHAN_PHOTO_MS = 6 * 60 * 60 * 1000;

type ProductDoc = Omit<Product, "slug"> & { _id: string; active: boolean; position: number; updatedAt: Date };
type PhotoDoc = { _id: ObjectId; data: Binary; contentType: string; width: number; height: number; bytes: number; createdAt: Date };

const toProduct = (doc: ProductDoc): Product => {
  const { _id, active, position, updatedAt, ...rest } = doc;
  void active; void position; void updatedAt;
  return { slug: _id, ...rest };
};

const products = async () => (await getDb()).collection<ProductDoc>(PRODUCTS_COLLECTION);
const photos = async () => (await getDb()).collection<PhotoDoc>(PHOTOS_COLLECTION);

/** Produtos ativos, na ordem do painel. Nunca falha: sem banco, devolve a lista do código. */
export async function getCatalog(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");
  try {
    const docs = await (await products()).find({}).sort({ position: 1 }).toArray();
    // Banco vazio e nunca cadastrado: mostra a lista do código.
    if (!docs.length) return PRODUCTS;
    // Produto novo no código que o banco ainda não tem entra no fim, até o painel gravar. Ocultos continuam ocultos.
    const known = new Set(docs.map((doc) => doc._id));
    return [...docs.filter((doc) => doc.active).map(toProduct), ...PRODUCTS.filter((p) => !known.has(p.slug))];
  } catch {
    return PRODUCTS;
  }
}

export async function getCatalogProduct(slug: string) {
  return (await getCatalog()).find((product) => product.slug === slug);
}

/** Abertura do painel: grava os produtos do código que o banco ainda não tem (todos, na primeira vez), no fim da lista. */
async function seedMissing() {
  const collection = await products();
  const docs = await collection.find({}, { projection: { _id: 1, position: 1 } }).toArray();
  const known = new Set(docs.map((doc) => doc._id));
  const missing = PRODUCTS.filter((p) => !known.has(p.slug));
  if (!missing.length) return;
  const start = docs.reduce((max, doc) => Math.max(max, doc.position), -1) + 1;
  const now = new Date();
  await collection
    .insertMany(
      missing.map(({ slug, ...rest }, i) => ({ _id: slug, ...rest, active: true, position: start + i, updatedAt: now })),
      { ordered: false },
    )
    .catch(() => undefined); // outra aba pode ter semeado ao mesmo tempo
}

/** Todos os produtos, ativos e ocultos, para o painel. Sem cache. */
export async function listAdminProducts(): Promise<AdminProduct[]> {
  await seedMissing();
  const docs = await (await products()).find({}).sort({ position: 1 }).toArray();
  return docs.map((doc) => ({ ...toProduct(doc), active: doc.active, position: doc.position, updatedAt: doc.updatedAt.getTime() }));
}

export type SaveResult = "ok" | "slug-em-uso" | "sumiu";

/** Cria (`isNew`) ou atualiza. O slug não muda depois de criado: é o link do produto, que já pode ter ido no WhatsApp. */
export async function saveAdminProduct(product: Product, isNew: boolean): Promise<SaveResult> {
  const collection = await products();
  const { slug, ...fields } = product;
  const now = new Date();
  if (isNew) {
    if (await collection.findOne({ _id: slug }, { projection: { _id: 1 } })) return "slug-em-uso";
    const last = await collection.find({}).sort({ position: -1 }).limit(1).next();
    await collection.insertOne({ _id: slug, ...fields, active: true, position: (last?.position ?? -1) + 1, updatedAt: now });
  } else {
    const unset: Record<string, ""> = {};
    if (!("badge" in fields)) unset.badge = "";
    const result = await collection.updateOne(
      { _id: slug },
      { $set: { ...fields, updatedAt: now }, ...(Object.keys(unset).length ? { $unset: unset } : {}) },
    );
    if (!result.matchedCount) return "sumiu";
  }
  await removeOrphanPhotos().catch((error) => console.error("Could not clean up store photos.", error));
  return "ok";
}

export async function setAdminProductActive(slug: string, active: boolean): Promise<boolean> {
  const result = await (await products()).updateOne({ _id: slug }, { $set: { active, updatedAt: new Date() } });
  return result.matchedCount > 0;
}

/** Troca o produto de lugar com o vizinho de cima (-1) ou de baixo (+1). */
export async function moveAdminProduct(slug: string, direction: -1 | 1): Promise<boolean> {
  const collection = await products();
  const list = await collection.find({}, { projection: { _id: 1, position: 1 } }).sort({ position: 1 }).toArray();
  const index = list.findIndex((doc) => doc._id === slug);
  const other = list[index + direction];
  if (index < 0) return false;
  if (!other) return true;
  // Reescreve as posições em sequência: corrige buracos e empates antigos.
  const order = list.map((doc) => doc._id);
  [order[index], order[index + direction]] = [order[index + direction], order[index]];
  await collection.bulkWrite(order.map((_id, position) => ({ updateOne: { filter: { _id }, update: { $set: { position } } } })));
  return true;
}

// ---------- fotos ----------

export async function savePhoto(data: Buffer, width: number, height: number): Promise<string> {
  const _id = new ObjectId();
  await (await photos()).insertOne({ _id, data: new Binary(data), contentType: "image/webp", width, height, bytes: data.length, createdAt: new Date() });
  return `${STORE.path}/fotos/${_id.toHexString()}`;
}

export async function readPhoto(id: string): Promise<{ data: Buffer; contentType: string } | null> {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const doc = await (await photos()).findOne({ _id: new ObjectId(id) });
  return doc ? { data: Buffer.from(doc.data.buffer), contentType: doc.contentType } : null;
}

/** Apaga as fotos enviadas que nenhum produto usa mais (depois de um tempo, para não pegar um formulário aberto). */
async function removeOrphanPhotos() {
  const prefix = `${STORE.path}/fotos/`;
  const used = new Set<string>();
  for (const doc of await (await products()).find({}, { projection: { photos: 1 } }).toArray()) {
    for (const photo of doc.photos ?? []) if (photo.src.startsWith(prefix)) used.add(photo.src.slice(prefix.length));
  }
  await (await photos()).deleteMany({
    createdAt: { $lt: new Date(Date.now() - ORPHAN_PHOTO_MS) },
    _id: { $nin: [...used].map((id) => new ObjectId(id)) },
  });
}
