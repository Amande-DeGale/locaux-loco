/**
 * Géographie Québec — 17 régions administratives.
 * Pas de liste fermée de municipalités : ville libre, région normalisée si reconnue.
 */

export const REGIONS_ADMIN_QC = [
  "Bas-Saint-Laurent",
  "Saguenay–Lac-Saint-Jean",
  "Capitale-Nationale",
  "Mauricie",
  "Estrie",
  "Montréal",
  "Outaouais",
  "Abitibi-Témiscamingue",
  "Côte-Nord",
  "Nord-du-Québec",
  "Gaspésie–Îles-de-la-Madeleine",
  "Chaudière-Appalaches",
  "Laval",
  "Lanaudière",
  "Laurentides",
  "Montérégie",
  "Centre-du-Québec",
] as const;

export type RegionAdminQc = (typeof REGIONS_ADMIN_QC)[number];

function strip(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Alias courants → nom officiel */
const ALIASES: Record<string, RegionAdminQc> = {
  "bas saint laurent": "Bas-Saint-Laurent",
  "saguenay lac saint jean": "Saguenay–Lac-Saint-Jean",
  "saguenay": "Saguenay–Lac-Saint-Jean",
  "capitale nationale": "Capitale-Nationale",
  "quebec": "Capitale-Nationale",
  "mauricie": "Mauricie",
  "estrie": "Estrie",
  "sherbrooke": "Estrie",
  "montreal": "Montréal",
  "outaouais": "Outaouais",
  "gatineau": "Outaouais",
  "abitibi temiscamingue": "Abitibi-Témiscamingue",
  "abitibi": "Abitibi-Témiscamingue",
  "cote nord": "Côte-Nord",
  "nord du quebec": "Nord-du-Québec",
  "gaspesie iles de la madeleine": "Gaspésie–Îles-de-la-Madeleine",
  "gaspesie": "Gaspésie–Îles-de-la-Madeleine",
  "chaudiere appalaches": "Chaudière-Appalaches",
  "laval": "Laval",
  "lanaudiere": "Lanaudière",
  "laurentides": "Laurentides",
  "monteregie": "Montérégie",
  "centre du quebec": "Centre-du-Québec",
};

/**
 * Normalise une région reçue (agent / feed).
 * Si reconnue → orthographe officielle. Sinon conserve le texte (ville libre OK).
 */
export function normaliserRegion(raw?: string | null): string | null {
  if (!raw) return null;
  const t = raw.trim();
  if (!t) return null;
  const key = strip(t);
  if (ALIASES[key]) return ALIASES[key];
  for (const r of REGIONS_ADMIN_QC) {
    if (strip(r) === key) return r;
  }
  return t.slice(0, 80);
}

export function normaliserVille(raw?: string | null): string | null {
  if (!raw) return null;
  const t = raw.trim().replace(/\s+/g, " ");
  if (!t) return null;
  return t.slice(0, 80);
}
