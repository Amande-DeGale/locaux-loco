/**
 * Connexion PostgreSQL.
 * Sans DATABASE_URL, les appels serveur échouent explicitement (pas de fausse base).
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let client: ReturnType<typeof postgres> | null = null;
let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url && url.length > 0 ? url : null;
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

export function getDb() {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error(
      "DATABASE_URL manquante. Configure PostgreSQL (ex. Neon) avant d'utiliser la plateforme officielle.",
    );
  }
  if (!db) {
    client = postgres(url, { max: 10, prepare: false });
    db = drizzle(client, { schema });
  }
  return db;
}

export { schema };
