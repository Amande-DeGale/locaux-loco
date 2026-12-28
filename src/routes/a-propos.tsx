import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "À propos — LOCAUX LOCO" },
      {
        name: "description",
        content: "La mission de LOCAUX LOCO : chercher un logement au Québec sans virer fou.",
      },
    ],
  }),
  component: APropos,
});

function APropos() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-3xl font-black md:text-4xl">À propos</h1>
      <p className="mt-3 font-script text-3xl text-accent">« Se loger, sans virer fou ! »</p>
      <div className="sketch-card mt-5 space-y-4 bg-card p-6 leading-relaxed">
        <p>
          LOCAUX LOCO est une plateforme québécoise pour chercher et publier un logement à louer.
          L'idée : moins de stress, plus de clarté, un ton de voisin plutôt qu'un tableau de bord
          froid.
        </p>
        <p>
          Les annonces marquées « fictives » servent à tester l'interface. Les annonces déposées
          depuis cet appareil sont conservées localement (pas encore sur un serveur partagé). Les
          comptes propriétaires, la messagerie et la modération arrivent ensuite.
        </p>
        <p>
          Suite prévue : authentification, annonces en base de données, favoris rattachés au compte,
          alertes et messagerie — sans exposer un numéro sans consentement.
        </p>
      </div>
      <Link
        to="/logements"
        className="mt-6 inline-flex font-extrabold text-accent underline decoration-wavy decoration-2 underline-offset-4"
      >
        Voir les logements →
      </Link>
    </div>
  );
}
