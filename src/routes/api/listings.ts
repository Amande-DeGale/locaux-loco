/**
 * GET  /api/listings — annonces actives (Neon)
 * POST /api/listings — créer une annonce (session requise)
 * DELETE /api/listings — retirer des annonces (secret ingestion requis)
 */
import { createFileRoute } from "@tanstack/react-router";
import { isDatabaseConfigured } from "../../db";
import type { TypeLogement } from "../../db/schema";

export const Route = createFileRoute("/api/listings")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!isDatabaseConfigured()) {
          return Response.json({ items: [], total: 0, source: "db_not_configured" });
        }
        try {
          const url = new URL(request.url);
          const { listPublishedListings, getListingById, getListingsByIds } = await import(
            "../../server/listings"
          );
          // Fiche directe / favoris : une seule annonce par id.
          const id = url.searchParams.get("id")?.trim();
          if (id) {
            const row = await getListingById(id);
            const item = row && row.statut === "active" ? rowToAnnonce(row) : null;
            return Response.json({ items: item ? [item] : [], total: item ? 1 : 0, page: 1, pageSize: 1 });
          }
          // Favoris : plusieurs annonces par ids (séparés par des virgules, max 100).
          const idsParam = url.searchParams.get("ids")?.trim();
          if (idsParam) {
            const ids = [...new Set(idsParam.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, 100);
            const rows = await getListingsByIds(ids);
            return Response.json({ items: rows.map(rowToAnnonce), total: rows.length, page: 1, pageSize: rows.length });
          }
          const data = await listPublishedListings({
            q: url.searchParams.get("q") ?? undefined,
            min: num(url.searchParams.get("min")),
            max: num(url.searchParams.get("max")),
            chambres: num(url.searchParams.get("chambres")),
            type: url.searchParams.get("type") ?? undefined,
            animaux: url.searchParams.get("animaux") ?? undefined,
            secteur: url.searchParams.get("secteur") ?? undefined,
            tri: (url.searchParams.get("tri") as "prix" | "recent" | null) ?? "recent",
            page: num(url.searchParams.get("page")),
            pageSize: num(url.searchParams.get("pageSize")),
          });
          return Response.json({
            items: data.items.map(rowToAnnonce),
            total: data.total,
            page: data.page,
            pageSize: data.pageSize,
          });
        } catch (e) {
          console.error("[api/listings GET]", e);
          return Response.json(
            { error: e instanceof Error ? e.message : "Erreur liste" },
            { status: 500 },
          );
        }
      },
      POST: async ({ request }) => {
        if (!isDatabaseConfigured() || !process.env.BETTER_AUTH_SECRET) {
          return Response.json(
            { error: "Serveur non configuré (DATABASE_URL / BETTER_AUTH_SECRET)." },
            { status: 503 },
          );
        }
        try {
          const { getAuth } = await import("../../lib/auth");
          const session = await getAuth().api.getSession({ headers: request.headers });
          if (!session?.user?.id) {
            return Response.json(
              { error: "Connecte-toi pour publier une annonce sur le serveur." },
              { status: 401 },
            );
          }

          const body = (await request.json()) as {
            titre?: string;
            description?: string;
            type?: string;
            loyer?: number;
            ville?: string;
            mrc?: string;
            chambres?: number;
            animaux?: string;
            url?: string;
          };

          const titre = (body.titre ?? "").trim();
          if (titre.length < 5) {
            return Response.json({ error: "Titre trop court (min. 5 caractères)." }, { status: 400 });
          }

          const animauxMap: Record<string, "oui" | "non" | "non_precise"> = {
            oui: "oui",
            non: "non",
            "non précisé": "non_precise",
            non_precise: "non_precise",
          };

          const { createListing } = await import("../../server/listings");
          const row = await createListing({
            ownerId: session.user.id,
            titre,
            description: body.description?.trim() || undefined,
            typeLogement: (body.type as TypeLogement) || null,
            loyerMensuelCad: typeof body.loyer === "number" ? body.loyer : null,
            chambres: typeof body.chambres === "number" ? body.chambres : null,
            ville: body.ville?.trim() || null,
            mrcRegion: body.mrc?.trim() || null,
            animauxStatut: animauxMap[body.animaux ?? ""] ?? "non_precise",
            sourceUrl: body.url?.trim() || null,
            publish: true,
          });

          if (!row) {
            return Response.json({ error: "Création échouée." }, { status: 500 });
          }

          return Response.json({ item: rowToAnnonce(row) }, { status: 201 });
        } catch (e) {
          console.error("[api/listings POST]", e);
          return Response.json(
            { error: e instanceof Error ? e.message : "Erreur création" },
            { status: 500 },
          );
        }
      },
      DELETE: async ({ request }) => {
        const denied = guardIngest(request);
        if (denied) return denied;
        if (!isDatabaseConfigured()) {
          return Response.json({ error: "DATABASE_URL manquante" }, { status: 503 });
        }
        try {
          const body = (await request.json()) as { id?: unknown; ids?: unknown };
          const rawIds = Array.isArray(body.ids) ? body.ids : body.id != null ? [body.id] : [];
          const ids = rawIds.filter(
            (x): x is string => typeof x === "string" && x.trim().length > 0,
          );
          if (ids.length === 0) {
            return Response.json(
              { error: 'Corps attendu : { id: "lst_..." } ou { ids: ["lst_...", ...] }' },
              { status: 400 },
            );
          }
          if (ids.length > 100) {
            return Response.json({ error: "Maximum 100 annonces par appel." }, { status: 400 });
          }
          const { retireListings } = await import("../../server/listings");
          const result = await retireListings(ids);
          return Response.json({ ok: true, ...result });
        } catch (e) {
          console.error("[api/listings DELETE]", e);
          return Response.json(
            { error: e instanceof Error ? e.message : "Erreur retrait" },
            { status: 500 },
          );
        }
      },
    },
  },
});

function num(v: string | null): number | undefined {
  if (v == null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

// Même secret que POST /api/ingest : retirer une annonce de la liste publique.
function guardIngest(request: Request): Response | null {
  const secret = process.env.INGEST_SECRET?.trim();
  if (!secret || secret.length < 16) {
    return Response.json(
      {
        error: "INGEST_SECRET non configuré (min. 16 caractères) dans Vercel.",
      },
      { status: 503 },
    );
  }
  const auth = request.headers.get("authorization") ?? "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const header = request.headers.get("x-ingest-secret")?.trim() ?? "";
  if (bearer !== secret && header !== secret) {
    return Response.json({ error: "Non autorisé" }, { status: 401 });
  }
  return null;
}

function rowToAnnonce(row: {
  id: string;
  titre: string;
  loyerMensuelCad: number | null;
  typeLogement: string | null;
  chambres: number | null;
  ville: string | null;
  mrcRegion: string | null;
  codePostal: string | null;
  animauxStatut: string;
  description: string | null;
  photos: string[] | null;
  sourceNom: string | null;
  sourceUrl: string | null;
  publishedAt: Date | null;
  createdAt: Date;
  estDemo: boolean;
  statut: string;
}) {
  const animaux =
    row.animauxStatut === "oui" ? "oui" : row.animauxStatut === "non" ? "non" : "non précisé";
  const statutMap: Record<string, string> = {
    active: "active",
    en_attente: "à vérifier",
    louee: "louée",
    expiree: "expirée",
    retiree: "retirée",
    brouillon: "à vérifier",
    suspendue: "à vérifier",
  };
  return {
    id: row.id,
    titre: row.titre,
    loyer_mensuel_cad: row.loyerMensuelCad,
    type_logement: row.typeLogement,
    chambres: row.chambres,
    ville: row.ville,
    mrc_region: row.mrcRegion,
    code_postal: row.codePostal,
    animaux_statut: animaux,
    description: row.description,
    photos: row.photos ?? [],
    source_nom: row.sourceNom ?? "LOCAUX LOCO",
    source_url: row.sourceUrl,
    date_publication_source: (row.publishedAt ?? row.createdAt).toISOString().slice(0, 10),
    date_derniere_verification: null,
    statut_annonce: statutMap[row.statut] ?? "à vérifier",
    est_demo: row.estDemo,
  };
}
