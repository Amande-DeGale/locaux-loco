/**
 * Client Better Auth (navigateur).
 * Les appels échouent clairement si le serveur auth n'est pas configuré.
 */
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : "",
});

export const { signIn, signUp, signOut, useSession } = authClient;
