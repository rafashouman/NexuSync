import "server-only";

import { MongoClient, type Db } from "mongodb";

const LEAD_COLLECTIONS = ["leads", "pilot_leads", "tarot_leads", "daemon_runs", "quote_requests", "lanchonete_pedidos", "ferragem_pedidos", "luzinete_agendamentos", "salao_agendamentos", "estilo_pedidos", "zizi_pedidos"];

type MongoGlobal = typeof globalThis & {
  __nexusyncMongo?: Promise<Db>;
};

async function connect(): Promise<Db> {
  const uri =
    process.env.MONGODB_URI ||
    (process.env.NODE_ENV === "development"
      ? "mongodb://127.0.0.1:27017"
      : undefined);
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }
  if (!process.env.MONGODB_URI) {
    console.warn(
      "MONGODB_URI is not configured; using local MongoDB at 127.0.0.1:27017 for development."
    );
  }

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "nexusync");

  // TTL: o Mongo remove sozinho os documentos após `deleteAfter` (retenção LGPD).
  await Promise.all([
    ...LEAD_COLLECTIONS.map((name) =>
      db
        .collection(name)
        .createIndex({ deleteAfter: 1 }, { expireAfterSeconds: 0 })
    ),
    db.collection("pilot_leads").createIndex({ createdAt: -1 }),
    db.collection("quote_requests").createIndex({ createdAt: -1 }),
    db.collection("lanchonete_pedidos").createIndex({ requestId: 1 }, { unique: true }),
    db.collection("lanchonete_pedidos").createIndex({ createdAt: -1 }),
    db.collection("ferragem_pedidos").createIndex({ requestId: 1 }, { unique: true }),
    db.collection("ferragem_pedidos").createIndex({ createdAt: -1 }),
    db.collection("salao_agendamentos").createIndex({ resource: 1, date: 1, active: 1 }),
    db.collection("salao_agendamentos").createIndex({ requestId: 1 }, { unique: true }),
    // Catálogo do dono: código (SKU) único, que é a chave do estoque; ordem da lista do painel.
    db.collection("ferragem_produtos").createIndex({ sku: 1 }, { unique: true }),
    db.collection("ferragem_produtos").createIndex({ active: 1, position: 1 }),
    // Estilo Fazendense: pedido único por envio (toque repetido não duplica), lista do painel e ordem do catálogo.
    db.collection("estilo_pedidos").createIndex({ requestId: 1 }, { unique: true }),
    db.collection("estilo_pedidos").createIndex({ createdAt: -1 }),
    db.collection("estilo_produtos").createIndex({ active: 1, position: 1 }),
    // Zizi Modas: mesma ideia da Estilo Fazendense.
    db.collection("zizi_pedidos").createIndex({ requestId: 1 }, { unique: true }),
    db.collection("zizi_pedidos").createIndex({ createdAt: -1 }),
    db.collection("zizi_pecas").createIndex({ active: 1, position: 1 }),
    // Um horário só pode ter uma reserva ativa.
    db.collection("luzinete_agendamentos").createIndex(
      { date: 1, time: 1 },
      { unique: true, partialFilterExpression: { active: true } },
    ),
    db.collection("leaderboard").createIndex({ gameId: 1, score: -1 }),
  ]);

  return db;
}

export function getDb(): Promise<Db> {
  const globalState = globalThis as MongoGlobal;
  if (!globalState.__nexusyncMongo) {
    globalState.__nexusyncMongo = connect().catch((error) => {
      globalState.__nexusyncMongo = undefined;
      throw error;
    });
  }
  return globalState.__nexusyncMongo;
}
