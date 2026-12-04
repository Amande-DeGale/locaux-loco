/**
 * Normalisation pure des lots d'ingestion (agent Muse / partenaires).
 * Accepte les clés FR et EN. Mode référence externe = pas de description ni photos.
 */
import { normaliserRegion, normaliserVille } from "./geo-qc";

export const MAX_INGEST_BATCH = 100;

export type IngestItemRaw = Record<string, unknown>;

export type NormalizedIngestItem = {
  titre: string;
  description: string | null;
  type: string | null;
  loyer: number | null;
  chambres: number | null;
  ville: string | null;
  mrc: string | null;
  codePostal: string | null;
  animaux: string | null;
  sourceNom: string;
  sourceUrl: string | null;
  photos: string[];
  publishedAt: string | null;
  collectedAt: string | null;
  /** true = référence externe (lien seulement) */
  externe: boolean;
};

const TYPES = ["appartement", "maison", "duplex", "chalet", "chambre", "condo"] as const;

function pick(raw: IngestItemRaw, ...keys: string[]): unknown {
  for (const k of keys) {
    if (raw[k] !== undefined && raw[k] !== null && raw[k] !== "") return raw[k];
  }
  return undefined;
}

function asString(v: unknown, max = 200): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(/\s+/g, " ").trim();
  if (!t) return null;
  return t.slice(0, max);
}

function asNumber(v: unknown, min: number, max: number): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  if (!Number.isFinite(n)) return null;
  const r = Math.round(n);
  if (r < min || r > max) return null;
  return r;
}

function asUrl(v: unknown): string | null {
  const s = asString(v, 2000);
  if (!s) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (u.username || u.password) return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

function normType(v: unknown): string | null {
  const s = asString(v, 40)?.toLowerCase();
  if (!s) return null;
  if ((TYPES as readonly string[]).includes(s)) return s;
  if (s.includes("studio") || s.includes("3 1/2") || s.includes("3½") || s.includes("4 1/2") || s.includes("4½") || s.includes("5 1/2") || s.includes("5½"))
    return "appartement";
  if (s.includes("condo")) return "condo";
  if (s.includes("maison") || s.includes("house")) return "maison";
  if (s.includes("chalet") || s.includes("cottage")) return "chalet";
  if (s.includes("chambre") || s.includes("room")) return "chambre";
  if (s.includes("duplex") || s.includes("plex")) return "duplex";
  return null;
}

function defaultTitle(ville: string | null, type: string | null, chambres: number | null): string {
  const parts: string[] = [];
  if (type === "appartement" && chambres != null) parts.push(`${chambres + 2} ½`);
  else if (type) parts.push(type);
  else parts.push("Logement");
  parts.push("à louer");
  if (ville) parts.push(`— ${ville}`);
  return parts.join(" ").slice(0, 120);
}

/**
 * Mappe un objet agent (title/rent/… ou titre/loyer/…) vers le format interne.
 * description et photos forcés vides si externe (défaut pour sources hors LOCAUX LOCO).
 */
export function normalizeIngestItem(raw: IngestItemRaw): { item: NormalizedIngestItem } | { error: string } {
  const sourceUrl = asUrl(pick(raw, "sourceUrl", "source_url", "url"));
  const sourceNom =
    asString(pick(raw, "sourceName", "sourceNom", "source_nom", "source"), 80) ??
    (sourceUrl ? "Annonce externe" : "Flux partenaire");

  const externeFlag = pick(raw, "externe", "external", "referenceOnly");
  const externe =
    externeFlag === true ||
    externeFlag === "true" ||
    (!!sourceUrl && sourceNom !== "Propriétaire LOCAUX LOCO");

  const ville = normaliserVille(asString(pick(raw, "city", "ville"), 80));
  const mrc = normaliserRegion(asString(pick(raw, "region", "mrc", "mrcRegion", "mrc_region"), 80));
  const type = normType(pick(raw, "type", "typeLogement", "type_logement"));
  const loyer = asNumber(pick(raw, "rent", "loyer", "loyerMensuelCad", "price"), 1, 50000);
  const chambres = asNumber(pick(raw, "bedrooms", "chambres", "beds"), 0, 20);
  let titre = asString(pick(raw, "title", "titre"), 120);
  if (!titre) titre = defaultTitle(ville, type, chambres);
  if (titre.length < 3) return { error: "titre trop court" };

  const publishedAt = asString(pick(raw, "publishedAt", "published_at", "date_publication"), 40);
  const collectedAt = asString(pick(raw, "collectedAt", "collected_at", "date_collecte"), 40);

  const description = externe
    ? null
    : asString(pick(raw, "description"), 4000);

  const photosRaw = pick(raw, "photos", "images");
  const photos =
    externe || !Array.isArray(photosRaw)
      ? []
      : photosRaw
          .filter((p): p is string => typeof p === "string" && p.startsWith("https://"))
          .slice(0, 8);

  return {
    item: {
      titre,
      description,
      type,
      loyer,
      chambres,
      ville,
      mrc,
      codePostal: asString(pick(raw, "codePostal", "code_postal", "postalCode"), 12),
      animaux: asString(pick(raw, "animaux", "pets"), 20),
      sourceNom,
      sourceUrl,
      photos,
      publishedAt,
      collectedAt,
      externe,
    },
  };
}

export function normalizeBatch(
  list: unknown[],
): { items: NormalizedIngestItem[]; errors: string[] } {
  const items: NormalizedIngestItem[] = [];
  const errors: string[] = [];
  if (list.length > MAX_INGEST_BATCH) {
    errors.push(`Lot limité à ${MAX_INGEST_BATCH} annonces (reçu ${list.length}).`);
  }
  const slice = list.slice(0, MAX_INGEST_BATCH);
  for (let i = 0; i < slice.length; i++) {
    const row = slice[i];
    if (!row || typeof row !== "object") {
      errors.push(`[${i}] objet invalide`);
      continue;
    }
    const r = normalizeIngestItem(row as IngestItemRaw);
    if ("error" in r) {
      errors.push(`[${i}] ${r.error}`);
      continue;
    }
    items.push(r.item);
  }
  return { items, errors };
}
