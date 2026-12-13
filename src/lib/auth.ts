/**
 * Better Auth — authentification réelle (Phase 1).
 * getAuth() uniquement au runtime requête (pas au top-level build).
 */
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, schema } from "../db";

export type Auth = ReturnType<typeof betterAuth>;

let authInstance: Auth | null = null;

export function getAuth(): Auth {
  if (authInstance) return authInstance;

  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  if (!process.env.DATABASE_URL?.trim()) {
    throw new Error("DATABASE_URL requise pour l'authentification.");
  }
  if (!secret || secret.length < 16) {
    throw new Error("BETTER_AUTH_SECRET manquant ou trop court (min. 16 caractères).");
  }

  authInstance = betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    secret,
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:5173",
    // L'appli mobile (aperçu web GitHub Pages + build natif) appelle /api/auth/*
    // depuis une autre origine : autoriser cette origine, sinon Better Auth
    // rejette les POST d'authentification (403). Aucun autre changement pour
    // les utilisateurs du site lui-même (même origine).
    trustedOrigins: ["https://amande-degale.github.io"],
    advanced: {
      cookies: {
        session_token: {
          // La session doit voyager entre l'appli (github.io / natif) et le
          // site : SameSite=Lax ne l'enverrait pas sur les appels cross-site.
          // SameSite=None exige Secure (déjà le cas en production : cookie
          // __Secure-). La protection CSRF reste assurée par le contrôle
          // d'origine de Better Auth (trustedOrigins ci-dessus).
          attributes: { sameSite: "none", secure: true },
        },
      },
    },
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

  return authInstance;
}
