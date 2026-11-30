import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Info } from "lucide-react";
import { Button } from "../components/ui/button";
import { DemoBadge, DemoPhoto, FavoriteButton, lieu, VerificationBadge } from "../components/app/listing-bits";
import { animauxLabel, formatDate, formatLoyer, getAnnonce, NP, typeLabel } from "../data/listings";

export const Route = createFileRoute("/logements/$id")({
  loader: ({ params }) => {
    const a = getAnnonce(params.id);
    if (!a) throw notFound();
    return a;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.titre} — LOCAUX LOCO` },
          { name: "description", content: `Annonce fictive de démonstration : ${loaderData.titre}.` },
          { property: "og:title", content: `${loaderData.titre} — LOCAUX LOCO` },
          { property: "og:description", content: "Annonce fictive de démonstration." },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Annonce introuvable — LOCAUX LOCO" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Cette annonce n'existe pas (ou plus).</h1>
      <Button asChild className="mt-4"><Link to="/logements">Retour aux logements</Link></Button>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Impossible d'afficher cette annonce.</h1>
      <Button asChild className="mt-4"><Link to="/logements">Retour aux logements</Link></Button>
    </div>
  ),
  component: Fiche,
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border py-2 text-sm last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}

function Fiche() {
  const a = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Link to="/logements" className="mb-4 inline-flex min-h-11 items-center gap-1 font-bold text-accent">
        <ArrowLeft className="h-4 w-4" /> Retour aux résultats
      </Link>
      <div className="mb-4 rounded-lg border-2 border-dashed border-demo-foreground/40 bg-demo px-4 py-3 text-sm font-semibold text-demo-foreground">
        ANNONCE FICTIVE — DÉMO. Ce logement n'existe pas et n'est pas à louer.
      </div>

      <div className="grid gap-2 overflow-hidden rounded-xl sm:grid-cols-[2fr_1fr]">
        <DemoPhoto a={a} index={0} className="aspect-[16/10] w-full" />
        <div className="hidden grid-rows-2 gap-2 sm:grid">
          <DemoPhoto a={a} index={1} className="h-full w-full" />
          <DemoPhoto a={a} index={2} className="h-full w-full" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <DemoBadge />
              <h1 className="mt-2 font-display text-3xl font-extrabold">{a.titre}</h1>
              <p className="mt-1 text-muted-foreground">{lieu(a)}</p>
            </div>
            <FavoriteButton a={a} className="shrink-0 border-border" />
          </div>
          <p className="mt-4 font-display text-3xl font-extrabold text-accent">{formatLoyer(a.loyer_mensuel_cad)}</p>
          <h2 className="mt-6 text-lg font-bold">Description</h2>
          <p className="mt-1 leading-relaxed">{a.description ?? NP}</p>
          <h2 className="mt-6 text-lg font-bold">Localisation</h2>
          <p className="mt-1 text-sm">
            Localisation approximative : {lieu(a)}. Aucune adresse précise n'est fournie pour cette annonce.
          </p>
        </div>

        <aside className="space-y-4">
          <dl className="rounded-xl border-2 border-border bg-card p-4">
            <Row label="Type" value={typeLabel(a.type_logement)} />
            <Row label="Chambres" value={a.chambres == null ? NP : String(a.chambres)} />
            <Row label="Animaux" value={animauxLabel(a.animaux_statut).replace("Animaux : ", "")} />
            <Row label="Municipalité" value={a.ville ?? NP} />
            <Row label="Région / MRC" value={a.mrc_region ?? NP} />
            <Row label="Code postal" value={a.code_postal ?? NP} />
          </dl>
          <div className="rounded-xl border-2 border-border bg-card p-4 text-sm">
            <h2 className="mb-2 flex items-center gap-1 font-bold"><Info className="h-4 w-4" /> Provenance et vérification</h2>
            <dl>
              <Row label="Source" value={a.source_nom ?? NP} />
              <Row label="Publiée le" value={formatDate(a.date_publication_source)} />
              <Row label="Dernière vérification" value={formatDate(a.date_derniere_verification)} />
            </dl>
            <div className="mt-2"><VerificationBadge a={a} /></div>
          </div>
          {a.source_url ? (
            <Button asChild className="h-12 w-full bg-accent font-bold text-accent-foreground">
              <a href={a.source_url} target="_blank" rel="noopener noreferrer">
                Voir l'annonce d'origine <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          ) : (
            <p className="rounded-xl bg-muted p-4 text-center text-sm font-semibold text-muted-foreground">
              Coordonnées non disponibles dans cette démo
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
