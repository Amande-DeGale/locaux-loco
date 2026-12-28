import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "../components/ui/button";
import { authClient } from "../lib/auth-client";

export const Route = createFileRoute("/compte")({
  head: () => ({
    meta: [
      { title: "Mon compte — LOCAUX LOCO" },
      { name: "description", content: "Gérez votre compte LOCAUX LOCO." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Compte,
});

function Compte() {
  const { data: session, isPending, error } = authClient.useSession();

  if (isPending) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 font-script text-2xl text-muted-foreground">
        Chargement du compte…
      </div>
    );
  }

  if (error || !session?.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <h1 className="font-display text-3xl font-black md:text-4xl">Mon compte</h1>
        <div className="sketch-card mt-4 bg-card p-5 text-sm leading-relaxed">
          <p className="font-semibold">Vous n'êtes pas connecté·e.</p>
          <p className="mt-2 text-muted-foreground">
            L'authentification est réelle (Phase 1 plateforme). Elle nécessite une base PostgreSQL
            configurée sur le serveur (DATABASE_URL).
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/connexion">Se connecter</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/inscription">Créer un compte</Link>
          </Button>
        </div>
        <ul className="mt-8 space-y-2 text-sm text-muted-foreground">
          <li>• Favoris appareil : toujours disponibles sans compte (menu Favoris).</li>
          <li>• Favoris compte + annonces partagées : après configuration Postgres.</li>
        </ul>
      </div>
    );
  }

  const u = session.user;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="font-display text-3xl font-black md:text-4xl">Mon compte</h1>
      <div className="sketch-card mt-4 bg-card p-5">
        <p className="text-sm text-muted-foreground">Connecté·e</p>
        <p className="mt-1 font-display text-xl font-extrabold">{u.name}</p>
        <p className="text-sm">{u.email}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/favoris">Mes favoris</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/deposer">Déposer une annonce</Link>
        </Button>
        <Button
          variant="ghost"
          onClick={async () => {
            await authClient.signOut();
            window.location.href = "/";
          }}
        >
          Se déconnecter
        </Button>
      </div>
    </div>
  );
}
