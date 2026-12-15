/**
 * API annonces — source de vérité = PostgreSQL.
 * Sans DATABASE_URL : erreur explicite, pas de résultats inventés.
 */
import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import { getDb, isDatabaseConfigured, schema } from "../db";
import type { TypeLogement } from "../db/schema";

export type ListingFilters = {
  q?: string;
  min?: number;
  max?: number;
  chambres?: number;
  type?: string;
  animaux?: string;
  secteur?: string;
  tri?: "prix" | "recent";
  page?: number;
  pageSize?: number;
};

export function assertDb() {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "La plateforme officielle exige DATABASE_URL. Les annonces ne sont plus servies hors base.",
    );
  }
}

// Même normalisation que le filtre côté client (data/listings.ts : norm).
function sansAccents(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export async function listPublishedListings(f: ListingFilters = {}) {
  assertDb();
  const db = getDb();
  const page = Math.max(1, f.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, f.pageSize ?? 24));
  const offset = (page - 1) * pageSize;

  const conditions = [eq(schema.listing.statut, "active")];

  if (f.min != null) conditions.push(gte(schema.listing.loyerMensuelCad, f.min));
  if (f.max != null) conditions.push(lte(schema.listing.loyerMensuelCad, f.max));
  if (f.chambres != null) conditions.push(gte(schema.listing.chambres, f.chambres));
  if (f.type) conditions.push(eq(schema.listing.typeLogement, f.type as TypeLogement));
  if (f.animaux === "oui") conditions.push(eq(schema.listing.animauxStatut, "oui"));
  if (f.animaux === "non") conditions.push(eq(schema.listing.animauxStatut, "non"));
  if (f.animaux === "non_precise" || f.animaux === "non précisé")
    conditions.push(eq(schema.listing.animauxStatut, "non_precise"));
  if (f.secteur) conditions.push(eq(schema.listing.mrcRegion, f.secteur));
  if (f.q?.trim()) {
    // Recherche insensible aux accents (comme le filtre côté client) :
    // on compare la requête sans accents aux colonnes passées par translate().
    const q = `%${sansAccents(f.q.trim())}%`;
    const col = (c: PgColumn) =>
      sql`translate(lower(coalesce(${c},'')), 'àâäéèêëîïôöùûüçÿñ', 'aaaeeeeiioouuucyn')`;
    conditions.push(
      sql`(${col(schema.listing.ville)} like ${q}
        or ${col(schema.listing.mrcRegion)} like ${q}
        or ${col(schema.listing.codePostal)} like ${q}
        or ${col(schema.listing.titre)} like ${q})`,
    );
  }

  const where = and(...conditions);
  // Tri déterministe (id en second critère) : sans ça, les ex aequo sur
  // publishedAt font se chevaucher les pages et des annonces disparaissent.
  const order =
    f.tri === "prix"
      ? [schema.listing.loyerMensuelCad, desc(schema.listing.id)]
      : [desc(schema.listing.publishedAt), desc(schema.listing.id)];

  const rows = await db
    .select()
    .from(schema.listing)
    .where(where)
    .orderBy(...order)
    .limit(pageSize)
    .offset(offset);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(schema.listing)
    .where(where);

  return { items: rows, total: count, page, pageSize };
}

export async function getListingById(id: string) {
  assertDb();
  const db = getDb();
  const [row] = await db.select().from(schema.listing).where(eq(schema.listing.id, id)).limit(1);
  return row ?? null;
}

/** Annonces actives par ids (pour les favoris et les fiches directes). */
export async function getListingsByIds(ids: string[]) {
  assertDb();
  const db = getDb();
  if (ids.length === 0) return [];
  return db
    .select()
    .from(schema.listing)
    .where(and(eq(schema.listing.statut, "active"), inArray(schema.listing.id, ids)));
}

/** Secteurs (MRC / régions) distincts des annonces actives, pour le filtre. */
export async function listSecteurs(): Promise<string[]> {
  assertDb();
  const db = getDb();
  const rows = await db
    .selectDistinct({ mrc: schema.listing.mrcRegion })
    .from(schema.listing)
    .where(
      and(
        eq(schema.listing.statut, "active"),
        sql`${schema.listing.mrcRegion} is not null`,
        sql`length(trim(${schema.listing.mrcRegion})) > 0`,
      ),
    );
  return rows
    .map((r) => r.mrc)
    .filter((x): x is string => !!x)
    .sort((a, b) => a.localeCompare(b, "fr"));
}

/**
 * Retire des annonces (statut "retiree") : elles disparaissent de la liste
 * publique, qui ne montre que les annonces actives. Idempotent : une annonce
 * déjà retirée reste retirée. Ne supprime rien.
 */
export async function retireListings(ids: string[]): Promise<{ retired: string[]; notFound: string[] }> {
  assertDb();
  const db = getDb();
  const now = new Date();
  const retired: string[] = [];
  const notFound: string[] = [];
  for (const id of ids) {
    const row = await getListingById(id);
    if (!row) {
      notFound.push(id);
      continue;
    }
    await db
      .update(schema.listing)
      .set({ statut: "retiree", updatedAt: now })
      .where(eq(schema.listing.id, id));
    retired.push(id);
  }
  return { retired, notFound };
}

export type CreateListingInput = {
  ownerId: string;
  titre: string;
  description?: string;
  typeLogement?: TypeLogement | null;
  loyerMensuelCad?: number | null;
  chambres?: number | null;
  ville?: string | null;
  mrcRegion?: string | null;
  codePostal?: string | null;
  animauxStatut?: "oui" | "non" | "non_precise";
  sourceUrl?: string | null;
  publish?: boolean;
};

export async function createListing(input: CreateListingInput) {
  assertDb();
  const db = getDb();
  const id = `lst_${nanoid(12)}`;
  const now = new Date();
  // Pour l'instant : publication visible immédiatement (paiement à brancher ensuite)
  const statut = input.publish ? "active" : "brouillon";

  await db.insert(schema.listing).values({
    id,
    ownerId: input.ownerId,
    titre: input.titre,
    description: input.description ?? null,
    typeLogement: input.typeLogement ?? null,
    loyerMensuelCad: input.loyerMensuelCad ?? null,
    chambres: input.chambres ?? null,
    ville: input.ville ?? null,
    mrcRegion: input.mrcRegion ?? null,
    codePostal: input.codePostal ?? null,
    animauxStatut: input.animauxStatut ?? "non_precise",
    statut,
    sourceNom: "Propriétaire LOCAUX LOCO",
    sourceUrl: input.sourceUrl ?? null,
    estDemo: false,
    publishedAt: input.publish ? now : null,
    updatedAt: now,
  });

  return getListingById(id);
}

export async function listUserFavorites(userId: string) {
  assertDb();
  const db = getDb();
  return db
    .select({ listing: schema.listing })
    .from(schema.favorite)
    .innerJoin(schema.listing, eq(schema.favorite.listingId, schema.listing.id))
    .where(eq(schema.favorite.userId, userId));
}

export async function toggleFavorite(userId: string, listingId: string) {
  assertDb();
  const db = getDb();
  const existing = await db
    .select()
    .from(schema.favorite)
    .where(and(eq(schema.favorite.userId, userId), eq(schema.favorite.listingId, listingId)))
    .limit(1);

  if (existing[0]) {
    await db.delete(schema.favorite).where(eq(schema.favorite.id, existing[0].id));
    return { favorited: false };
  }
  await db.insert(schema.favorite).values({
    id: `fav_${nanoid(12)}`,
    userId,
    listingId,
  });
  return { favorited: true };
}
