/**
 * Better Auth — authentification réelle (Phase 1).
 * Inscription courriel + mot de passe, sessions, rôles.
 * Nécessite DATABASE_URL + BETTER_AUTH_SECRET.
 */
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, isDatabaseConfigured, schema } from "../db";

function requireSecret() {
  const s = process.env.BETTER_AUTH_SECRET?.trim();
  if (!s || s.length < 16) {
    throw new Error(
      "BETTER_AUTH_SECRET manquant ou trop court (min. 16 caractères). Voir .env.example.",
    );
  }
  return s;
}

export function createAuth() {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL requise pour l'authentification.");
  }
  return betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    secret: requireSecret(),
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:5173",
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      requireEmailVerification: false,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "locataire",
          input: true,
        },
        phone: {
          type: "string",
          required: false,
          input: true,
        },
        locale: {
          type: "string",
          required: false,
          defaultValue: "fr-CA",
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 14,
      updateAge: 60 * 60 * 24,
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

let authInstance: Auth | null = null;

export function getAuth(): Auth {
  if (!authInstance) {
    authInstance = createAuth();
  }
  return authInstance;
}
