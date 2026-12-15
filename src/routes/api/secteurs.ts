/**
 * GET /api/secteurs — secteurs (MRC / régions) distincts des annonces actives,
 * pour alimenter le filtre Secteur sans charger toutes les annonces.
 */
import { createFileRoute } from "@tanstack/react-router";
import { isDatabaseConfigured } from "../../db";

export const Route = createFileRoute("/api/secteurs")({
  server: {
    handlers: {
      GET: async () => {
        if (!isDatabaseConfigured()) {
          return Response.json({ secteurs: [] });
        }
        try {
          const { listSecteurs } = await import("../../server/listings");
          return Response.json({ secteurs: await listSecteurs() });
        } catch (e) {
          console.error("[api/secteurs GET]", e);
          return Response.json({ secteurs: [] });
        }
      },
    },
  },
});
