import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { authClient } from "../lib/auth-client";

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [
      { title: "Connexion — LOCAUX LOCO" },
      { name: "description", content: "Connectez-vous à votre compte LOCAUX LOCO." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Connexion,
});

function Connexion() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-3xl font-black md:text-4xl">Connexion</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Compte réel — session serveur. Pas de fausse connexion.
      </p>
      <form
        className="sketch-card paper-grain mt-6 space-y-4 bg-card p-5 md:p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          setPending(true);
          try {
            const res = await authClient.signIn.email({ email, password });
            if (res.error) {
              setError(res.error.message ?? "Connexion impossible.");
              return;
            }
            void navigate({ to: "/compte" });
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Serveur d'authentification indisponible. Vérifiez la configuration.",
            );
          } finally {
            setPending(false);
          }
        }}
      >
        <div>
          <Label htmlFor="email">Courriel</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1 h-11"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="password">Mot de passe</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            className="mt-1 h-11"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p className="sketch-radius border-2 border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-bold text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="h-12 w-full text-base" disabled={pending}>
          {pending ? "Connexion…" : "Se connecter"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        Pas encore de compte ?{" "}
        <Link
          to="/inscription"
          className="font-extrabold text-accent underline decoration-wavy decoration-2 underline-offset-4"
        >
          S'inscrire
        </Link>
      </p>
    </div>
  );
}
