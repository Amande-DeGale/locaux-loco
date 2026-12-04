/**
 * POST /api/ingest — envoie un lot d'annonces (bot / partenaire)
 * GET  /api/ingest — tire le feed FEED_URL si configuré (cron)
 *
 * Auth : header Authorization: Bearer <INGEST_SECRET>
 * ou x-ingest-secret: <INGEST_SECRET>
 */
import { createFileRoute } from "@tanstack/react-router";
import { isDatabaseConfigured } from "../../db";
import { normalizeBatch } from "../../lib/ingest-normalize";

export const Route = createFileRoute("/api/ingest")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = guard(request);
        if (denied) return denied;
        if (!isDatabaseConfigured()) {
          return Response.json({ error: "DATABASE_URL manquante" }, { status: 503 });
        }
        const feedUrl = process.env.FEED_URL?.trim();
        if (!feedUrl) {
          const { countActiveListings } = await import("../../server/ingest");
          const total = await countActiveListings();
          return Response.json({
            ok: true,
            mode: "status",
            message:
              "Bot prêt. Configure FEED_URL (JSON autorisé) ou envoie un POST avec { items: [...] }.",
            activeListings: total,
          });
        }
        try {
          const { pullAuthorizedFeed } = await import("../../server/ingest");
          const result = await pullAuthorizedFeed(feedUrl);
          return Response.json({ ok: true, mode: "feed", feedUrl, ...result });
        } catch (e) {
          console.error("[ingest GET]", e);
          return Response.json(
            { error: e instanceof Error ? e.message : "Erreur feed" },
            { status: 500 },
          );
        }
      },
      POST: async ({ request }) => {
        const denied = guard(request);
        if (denied) return denied;
        if (!isDatabaseConfigured()) {
          return Response.json({ error: "DATABASE_URL manquante" }, { status: 503 });
        }
        try {
          const body = (await request.json()) as {
            items?: unknown;
            item?: unknown;
          };
          const list = Array.isArray(body.items)
            ? body.items
            : body.item
              ? [body.item]
              : null;
          if (!list) {
            return Response.json(
              {
                error:
                  "Corps attendu : { items: [ { title|titre, rent|loyer, city|ville, sourceUrl, ... } ] }",
              },
              { status: 400 },
            );
          }

          // Muse / agents envoient souvent des clés EN (title, rent…).
          // On normalise toujours avant d'écrire en base.
          const { items: normalized, errors: normalizeErrors } = normalizeBatch(list);

          const { ingestItems } = await import("../../server/ingest");
          const result = await ingestItems(
            normalized.map((n) => ({
              titre: n.titre,
              description: n.description,
              type: n.type,
              loyer: n.loyer,
              chambres: n.chambres,
              ville: n.ville,
              mrc: n.mrc,
              codePostal: n.codePostal,
              animaux: n.animaux as "oui" | "non" | "non_precise" | "non précisé" | null,
              sourceNom: n.sourceNom,
              sourceUrl: n.sourceUrl,
              photos: n.photos,
            })),
          );

          return Response.json({
            ok: true,
            mode: "push",
            normalizeErrors,
            received: list.length,
            normalized: normalized.length,
            ...result,
          });
        } catch (e) {
          console.error("[ingest POST]", e);
          return Response.json(
            { error: e instanceof Error ? e.message : "Erreur ingest" },
            { status: 500 },
          );
        }
      },
    },
  },
});

function guard(request: Request): Response | null {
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
