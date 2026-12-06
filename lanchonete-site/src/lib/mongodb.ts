import "server-only";

import { MongoClient, type Db } from "mongodb";

const LEAD_COLLECTIONS = ["lanchonete_pedidos"];

type MongoGlobal = typeof globalThis & {
  __lancheMongo?: Promise<Db>;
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
  const db = client.db(process.env.MONGODB_DB || "lanchonete");

  // TTL: o Mongo remove sozinho os documentos após `deleteAfter` (retenção LGPD).
  await Promise.all([
    ...LEAD_COLLECTIONS.map((name) =>
      db
        .collection(name)
        .createIndex({ deleteAfter: 1 }, { expireAfterSeconds: 0 })
    ),
    db.collection("lanchonete_pedidos").createIndex({ requestId: 1 }, { unique: true }),
    db.collection("lanchonete_pedidos").createIndex({ createdAt: -1 }),
  ]);

  return db;
}

export function getDb(): Promise<Db> {
  const globalState = globalThis as MongoGlobal;
  if (!globalState.__lancheMongo) {
    globalState.__lancheMongo = connect().catch((error) => {
      globalState.__lancheMongo = undefined;
      throw error;
    });
  }
  return globalState.__lancheMongo;
}
