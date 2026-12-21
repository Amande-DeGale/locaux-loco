import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { SketchSelect } from "../components/ui/sketch-select";
import { authClient } from "../lib/auth-client";

export const Route = createFileRoute("/inscription")({
  head: () => ({
    meta: [
      { title: "Inscription — LOCAUX LOCO" },
      { name: "description", content: "Créez un compte LOCAUX LOCO." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Inscription,
});

function Inscription() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"locataire" | "proprietaire">("locataire");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-3xl font-black md:text-4xl">Créer un compte</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Inscription réelle en base. Requis : serveur configuré (DATABASE_URL).
      </p>
      <form
        className="sketch-card paper-grain mt-6 space-y-4 bg-card p-5 md:p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          setPending(true);
          try {
            const res = await authClient.signUp.email({
              name: name.trim(),
              email: email.trim(),
              password,
              // @ts-expect-error champ additionnel Better Auth
              role,
            });
            if (res.error) {
              setError(res.error.message ?? "Inscription impossible.");
              return;
            }
            void navigate({ to: "/compte" });
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Serveur d'authentification indisponible. Vérifiez DATABASE_URL et BETTER_AUTH_SECRET.",
            );
          } finally {
            setPending(false);
          }
        }}
      >
        <div>
          <Label htmlFor="name">Nom affiché</Label>
          <Input
            id="name"
            required
            maxLength={80}
            className="mt-1 h-11"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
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
          <Label htmlFor="password">Mot de passe (min. 8)</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="mt-1 h-11"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="role">Je suis</Label>
          <SketchSelect
            id="role"
            className="mt-1.5"
            value={role}
            onChange={(e) => setRole(e.target.value as "locataire" | "proprietaire")}
          >
            <option value="locataire">Locataire (je cherche)</option>
            <option value="proprietaire">Propriétaire (je loue)</option>
          </SketchSelect>
        </div>
        {error && (
          <p className="sketch-radius border-2 border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-bold text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="h-12 w-full text-base" disabled={pending}>
          {pending ? "Création…" : "Créer mon compte"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        Déjà un compte ?{" "}
        <Link
          to="/connexion"
          className="font-extrabold text-accent underline decoration-wavy decoration-2 underline-offset-4"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
