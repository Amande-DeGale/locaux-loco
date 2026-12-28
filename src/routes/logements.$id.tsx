import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Info, Trash2 } from "lucide-react";
import { Button } from "../components/ui/button";
import {
  DemoBadge,
  DemoPhoto,
  FavoriteButton,
  lieu,
  VerificationBadge,
} from "../components/app/listing-bits";
import { animauxLabel, formatDate, formatLoyer, getAnnonce, NP, typeLabel } from "../data/listings";
import { useListings } from "../hooks/use-listings";

export const Route = createFileRoute("/logements/$id")({
  // SSR : seed démo seulement. Les annonces locales / serveur sont résolues côté client.
  loader: ({ params }) => getAnnonce(params.id),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.titre} — LOCAUX LOCO` },
          {
            name: "description",
            content: loaderData.est_demo
              ? `Annonce fictive de démonstration : ${loaderData.titre}.`
              : `Annonce : ${loaderData.titre}.`,
          },
        ]
      : [{ title: "Annonce — LOCAUX LOCO" }],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-extrabold">
        Cette annonce n'existe pas (ou plus).
      </h1>
      <Button asChild className="mt-4">
        <Link to="/logements">Retour aux logements</Link>
      </Button>
    </div>
  ),
  component: Fiche,
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b-2 border-dashed border-ink/15 py-2 text-sm last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-bold">{value}</dd>
    </div>
  );
}

function isLocalOnly(id: string) {
  return id.startsWith("local-");
}

function Fiche() {
  const params = Route.useParams();
  const fromLoader = Route.useLoaderData();
  const { getById, ready, removeLocal, fetchByIds } = useListings();
  const navigate = useNavigate();
  const [fetching, setFetching] = useState(false);
  // Id pour lequel la récupération par id a déjà été tentée (null = jamais).
  // Sans ce drapeau, la page jetait « n'existe pas » au premier rendu
  // (prête + pas en cache) avant même que l'effet de récupération ait pu
  // tourner — l'effet ne pouvait donc jamais s'exécuter. Voir ci-dessous.
  // On retient l'id tenté (et non un simple booléen) pour que la navigation
  // d'une fiche à l'autre réarme correctement l'attente.
  const [triedId, setTriedId] = useState<string | null>(null);
  const tried = triedId === params.id;
  const a = fromLoader ?? getById(params.id);

  // Fiche ouverte directement (lien partagé, favori) : l'annonce n'est pas
  // forcément dans la 1re page chargée — la récupérer par id.
  useEffect(() => {
    if (ready && !a && !fromLoader && !params.id.startsWith("local-")) {
      let cancelled = false;
      setFetching(true);
      void fetchByIds([params.id]).finally(() => {
        if (!cancelled) {
          setFetching(false);
          setTriedId(params.id);
        }
      });
      return () => {
        cancelled = true;
      };
    }
    return undefined;
  }, [ready, a, fromLoader, params.id, fetchByIds]);

  // Annonce locale (cet appareil) : aucune récupération serveur possible,
  // on ne l'attend pas — si elle n'est pas en cache, elle n'existe vraiment pas.
  const isLocal = params.id.startsWith("local-");
  // Tant que la récupération par id n'a pas été tentée, on attend au lieu de
  // jeter « n'existe pas » : le jet synchrone au premier rendu empêchait
  // l'effet ci-dessus de tourner (les effets ne s'exécutent qu'après un
  // rendu réussi), donc les fiches hors 1re page ne pouvaient jamais se charger.
  if ((!ready || fetching || (!a && !fromLoader && !tried && !isLocal)) && !fromLoader && !a) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center font-script text-2xl text-muted-foreground">
        Chargement de l'annonce…
      </div>
    );
  }

  if (!a) {
    throw notFound();
  }

  const localOnly = isLocalOnly(a.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Link
        to="/logements"
        className="mb-4 inline-flex min-h-11 items-center gap-1 font-extrabold text-accent underline-offset-4 decoration-wavy decoration-2 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.4} /> Retour aux résultats
      </Link>
      {a.est_demo ? (
        <div className="sketch-radius mb-4 -rotate-[0.4deg] border-2 border-dashed border-demo-foreground/50 bg-demo px-4 py-3 text-sm font-bold text-demo-foreground shadow-[2px_2px_0_oklch(0.55_0.05_75/0.3)]">
          ANNONCE FICTIVE — DÉMO. Ce logement n'existe pas et n'est pas à louer.
        </div>
      ) : localOnly ? (
        <div className="sketch-radius mb-4 border-2 border-ink/50 bg-card px-4 py-3 text-sm shadow-[2px_2px_0_oklch(0.55_0.05_75/0.25)]">
          Annonce enregistrée <strong>sur cet appareil</strong>. Connecte-toi et publie pour la
          mettre sur le serveur.
        </div>
      ) : (
        <div className="sketch-radius mb-4 border-2 border-primary/50 bg-card px-4 py-3 text-sm shadow-[2px_2px_0_oklch(0.58_0.105_145/0.35)]">
          Annonce <strong>publiée sur le serveur</strong> (visible pour les autres utilisateurs).
        </div>
      )}

      <div className="sketch-card bg-card p-2.5">
        <div className="grid gap-2 sm:grid-cols-[2fr_1fr]">
          <DemoPhoto
            a={a}
            index={0}
            className="sketch-radius-sm aspect-[16/10] w-full border-2 border-ink/60"
          />
          <div className="hidden grid-rows-2 gap-2 sm:grid">
            <DemoPhoto
              a={a}
              index={1}
              className="sketch-radius-sm h-full w-full border-2 border-ink/60"
            />
            <DemoPhoto
              a={a}
              index={2}
              className="sketch-radius-sm h-full w-full border-2 border-ink/60"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {a.est_demo && <DemoBadge />}
              <h1 className="mt-2 font-display text-3xl font-black leading-tight md:text-4xl">
                {a.titre}
              </h1>
              <p className="mt-1 font-semibold text-muted-foreground">{lieu(a)}</p>
            </div>
            <FavoriteButton a={a} className="shrink-0" />
          </div>
          <p className="mt-4 font-display text-4xl font-black text-accent">
            {formatLoyer(a.loyer_mensuel_cad)}
          </p>
          <h2 className="mt-6 font-display text-xl font-extrabold">Description</h2>
          <p className="mt-1 leading-relaxed">{a.description ?? NP}</p>
          <h2 className="mt-6 font-display text-xl font-extrabold">Localisation</h2>
          <p className="mt-1 text-sm">
            Localisation approximative : {lieu(a)}. Aucune adresse précise n'est fournie pour cette
            annonce.
          </p>
        </div>

        <aside className="space-y-4">
          <dl className="sketch-card bg-card p-4">
            <Row label="Type" value={typeLabel(a.type_logement)} />
            <Row label="Chambres" value={a.chambres == null ? NP : String(a.chambres)} />
            <Row label="Animaux" value={animauxLabel(a.animaux_statut).replace("Animaux : ", "")} />
            <Row label="Municipalité" value={a.ville ?? NP} />
            <Row label="Région / MRC" value={a.mrc_region ?? NP} />
            <Row label="Code postal" value={a.code_postal ?? NP} />
          </dl>
          <div className="sketch-card bg-card p-4 text-sm">
            <h2 className="mb-2 flex items-center gap-1 font-display text-lg font-extrabold">
              <Info className="h-4 w-4 text-accent" strokeWidth={2.2} /> Provenance et vérification
            </h2>
            <dl>
              <Row label="Source" value={a.source_nom ?? NP} />
              <Row label="Publiée le" value={formatDate(a.date_publication_source)} />
              <Row label="Dernière vérification" value={formatDate(a.date_derniere_verification)} />
            </dl>
            <div className="mt-2">
              <VerificationBadge a={a} />
            </div>
          </div>
          {a.source_url ? (
            <Button asChild className="h-12 w-full text-base">
              <a href={a.source_url} target="_blank" rel="noopener noreferrer">
                Voir l'annonce d'origine <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          ) : (
            <p className="sketch-radius -rotate-[0.5deg] border-2 border-dashed border-ink/40 bg-background p-4 text-center font-display text-sm font-bold text-muted-foreground">
              Coordonnées non disponibles ici
            </p>
          )}
          {localOnly ? (
            <Button
              variant="destructive"
              className="h-12 w-full text-base"
              onClick={() => {
                if (window.confirm("Supprimer cette annonce de cet appareil ?")) {
                  removeLocal(a.id);
                  void navigate({ to: "/logements" });
                }
              }}
            >
              <Trash2 className="h-4 w-4" /> Supprimer cette annonce
            </Button>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
