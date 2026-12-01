/**
 * Catch-all Better Auth : /api/auth/*
 */
import { createFileRoute } from "@tanstack/react-router";
import { isDatabaseConfigured } from "../../../db";

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: async ({ request }) => handle(request),
      POST: async ({ request }) => handle(request),
    },
  },
});

async function handle(request: Request): Promise<Response> {
  if (!isDatabaseConfigured() || !process.env.BETTER_AUTH_SECRET) {
    return Response.json(
      {
        error: "auth_not_configured",
        message:
          "Authentification non configurée. Définis DATABASE_URL et BETTER_AUTH_SECRET (voir .env.example).",
      },
      { status: 503 },
    );
  }
  try {
    const { getAuth } = await import("../../../lib/auth");
    return getAuth().handler(request);
  } catch (e) {
    console.error("[auth]", e);
    return Response.json(
      { error: "auth_error", message: e instanceof Error ? e.message : "Erreur auth" },
      { status: 500 },
    );
  }
}
