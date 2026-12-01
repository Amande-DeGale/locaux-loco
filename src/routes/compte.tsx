import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "../components/ui/button";

export const Route = createFileRoute("/compte")({
  head: () => ({
    meta: [
      { title: "Mon compte — LOCAUX LOCO" },
      {
        name: "description",
        content: "Espace compte LOCAUX LOCO — connexion à venir.",
      },
    ],
  }),
  component: Compte,
});

function Compte() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="font-display text-3xl font-extrabold">Mon compte</h1>
      <div className="mt-4 rounded-xl border-2 border-dashed border-demo-foreground/40 bg-demo p-5 text-sm font-semibold text-demo-foreground">
        Les comptes ne sont pas encore branchés. Pas de fausse connexion : quand l'auth sera active, vous pourrez créer
        un profil, lier vos favoris et gérer vos annonces.
      </div>
      <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
        <li>• Favoris : déjà disponibles sur cet appareil (menu Favoris).</li>
        <li>• Annonces déposées ici : enregistrées localement sur cet appareil.</li>
        <li>• Prochaine étape technique : Better Auth + base Postgres.</li>
      </ul>
      <div className="mt-8 flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/favoris">Mes favoris</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/deposer">Déposer une annonce</Link>
        </Button>
      </div>
    </div>
  );
}
