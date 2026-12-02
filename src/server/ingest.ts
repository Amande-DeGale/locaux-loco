/**
 * Bot d'ingestion — remplit la table listing depuis un flux JSON autorisé.
 * Dédoublonnage par sourceUrl. Pas de scrape de plateformes interdites.
 */
import { eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { getDb, isDatabaseConfigured, schema } from "../db";
import type { TypeLogement } from "../db/schema";

export type IngestItem = {
  titre: string;
  description?: string | null;
  type?: string | null;
  loyer?: number | null;
  chambres?: number | null;
  ville?: string | null;
  mrc?: string | null;
  codePostal?: string | null;
  animaux?: "oui" | "non" | "non_precise" | "non précisé" | null;
  sourceNom?: string | null;
  sourceUrl?: string | null;
  photos?: string[] | null;
};

export type IngestResult = {
  inserted: number;
  updated: number;
  skipped: number;
  errors: string[];
};

const TYPES: TypeLogement[] = [
  "appartement",
  "maison",
  "duplex",
  "chalet",
  "chambre",
  "condo",
];

function normType(t?: string | null): TypeLogement | null {
  if (!t) return null;
  const x = t.toLowerCase().trim();
  return (TYPES.find((v) => v === x) as TypeLogement | undefined) ?? null;
}

function normAnimaux(
  a?: string | null,
): "oui" | "non" | "non_precise" {
  if (a === "oui" || a === "non") return a;
  return "non_precise";
}

/** Compte système pour les annonces importées par bot (owner_id obligatoire). */
export async function ensureBotUser(): Promise<string> {
  if (!isDatabaseConfigured()) throw new Error("DATABASE_URL manquante");
  const db = getDb();
  const email = "bot-ingest@locaux-loco.internal";
  const [existing] = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(eq(schema.user.email, email))
    .limit(1);
  if (existing) return existing.id;

  const id = `usr_bot_${nanoid(10)}`;
  const now = new Date();
  await db.insert(schema.user).values({
    id,
    name: "Bot Ingestion LOCAUX LOCO",
    email,
    emailVerified: true,
    role: "gestionnaire",
    locale: "fr-CA",
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function ingestItems(items: IngestItem[]): Promise<IngestResult> {
  if (!isDatabaseConfigured()) throw new Error("DATABASE_URL manquante");
  const db = getDb();
  const ownerId = await ensureBotUser();
  const result: IngestResult = { inserted: 0, updated: 0, skipped: 0, errors: [] };
  const now = new Date();

  for (const raw of items) {
    try {
      const titre = (raw.titre ?? "").trim();
      if (titre.length < 3) {
        result.skipped += 1;
        continue;
      }
      const sourceUrl = raw.sourceUrl?.trim() || null;
      const sourceNom = (raw.sourceNom ?? "Flux partenaire").trim() || "Flux partenaire";

      if (sourceUrl) {
        const [found] = await db
          .select({ id: schema.listing.id })
          .from(schema.listing)
          .where(eq(schema.listing.sourceUrl, sourceUrl))
          .limit(1);

        if (found) {
          await db
            .update(schema.listing)
            .set({
              titre,
              description: raw.description?.trim() || null,
              typeLogement: normType(raw.type),
              loyerMensuelCad:
                typeof raw.loyer === "number" && Number.isFinite(raw.loyer)
                  ? Math.round(raw.loyer)
                  : null,
              chambres:
                typeof raw.chambres === "number" && Number.isFinite(raw.chambres)
                  ? Math.round(raw.chambres)
                  : null,
              ville: raw.ville?.trim() || null,
              mrcRegion: raw.mrc?.trim() || null,
              codePostal: raw.codePostal?.trim() || null,
              animauxStatut: normAnimaux(raw.animaux),
              photos: raw.photos ?? [],
              sourceNom,
              statut: "active",
              estDemo: false,
              updatedAt: now,
              publishedAt: now,
            })
            .where(eq(schema.listing.id, found.id));
          result.updated += 1;
          continue;
        }
      }

      const id = `lst_${nanoid(12)}`;
      await db.insert(schema.listing).values({
        id,
        ownerId,
        titre,
        description: raw.description?.trim() || null,
        typeLogement: normType(raw.type),
        loyerMensuelCad:
          typeof raw.loyer === "number" && Number.isFinite(raw.loyer)
            ? Math.round(raw.loyer)
            : null,
        chambres:
          typeof raw.chambres === "number" && Number.isFinite(raw.chambres)
            ? Math.round(raw.chambres)
            : null,
        ville: raw.ville?.trim() || null,
        mrcRegion: raw.mrc?.trim() || null,
        codePostal: raw.codePostal?.trim() || null,
        animauxStatut: normAnimaux(raw.animaux),
        photos: raw.photos ?? [],
        statut: "active",
        estDemo: false,
        sourceNom,
        sourceUrl,
        publishedAt: now,
        updatedAt: now,
      });
      result.inserted += 1;
    } catch (e) {
      result.errors.push(e instanceof Error ? e.message : String(e));
    }
  }

  return result;
}

/** Charge un flux JSON distant (URL que tu configures, partenaire autorisé). */
export async function pullAuthorizedFeed(feedUrl: string): Promise<IngestResult> {
  const res = await fetch(feedUrl, {
    headers: { Accept: "application/json", "User-Agent": "LocauxLocoIngest/1.0" },
  });
  if (!res.ok) {
    throw new Error(`Feed HTTP ${res.status}`);
  }
  const data = (await res.json()) as unknown;
  const items = Array.isArray(data)
    ? data
    : Array.isArray((data as { items?: unknown }).items)
      ? (data as { items: IngestItem[] }).items
      : null;
  if (!items) throw new Error("Le feed doit être un tableau JSON ou { items: [] }");
  return ingestItems(items as IngestItem[]);
}

export async function countActiveListings(): Promise<number> {
  if (!isDatabaseConfigured()) return 0;
  const db = getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(schema.listing)
    .where(eq(schema.listing.statut, "active"));
  return row?.count ?? 0;
}
