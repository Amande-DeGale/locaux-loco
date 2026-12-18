import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  PawPrint,
  Search,
  BedDouble,
  Trees,
  Megaphone,
  ShieldCheck,
  SlidersHorizontal,
  Heart,
  Sparkles,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ListingCard } from "../components/app/listing-bits";
import { PayPalSubscribeButton } from "../components/app/paypal-subscribe-button";
import { filtrerAnnonces } from "../data/listings";
import { useListings } from "../hooks/use-listings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LOCAUX LOCO — Se loger, sans virer fou !" },
      {
        name: "description",
        content: "Cherchez un logement à louer au Québec par ville, MRC ou code postal.",
      },
      { property: "og:title", content: "LOCAUX LOCO — Se loger, sans virer fou !" },
      {
        property: "og:description",
        content: "Cherchez un logement à louer au Québec par ville, MRC ou code postal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const QUICK = [
  { label: "Animaux acceptés", icon: PawPrint, search: { animaux: "oui" } },
  { label: "2 chambres et +", icon: BedDouble, search: { chambres: 2 } },
  { label: "Moins de 1 200 $", icon: Search, search: { max: 1200 } },
  { label: "Chalets", icon: Trees, search: { type: "chalet" } },
] as const;

function Index() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { all } = useListings();
  const recentes = filtrerAnnonces(all, { tri: "recent" }).slice(0, 3);

  return (
    <div>
      <section className="relative overflow-hidden bg-secondary">
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-leaf/40" />
        <div className="pointer-events-none absolute -right-8 top-10 h-32 w-32 rounded-full bg-leaf/30" />
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-8 md:pb-20 md:pt-14">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto inline-block -rotate-2 rounded-lg bg-wood px-5 py-3 text-accent-foreground shadow-sign wood-grain">
              <p className="text-xs font-extrabold uppercase tracking-[0.25em]">À louer</p>
              <h1 className="font-display text-4xl font-extrabold md:text-6xl">LOCAUX LOCO</h1>
            </div>
            <p className="mt-6 font-display text-2xl font-semibold text-primary md:text-3xl">
              « Se loger, sans virer fou ! »
            </p>
            <p className="mt-2 text-muted-foreground">
              Appartements, plex, maisons et chalets à louer partout au Québec.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-bold text-primary">
              <span className="rounded-full bg-primary/10 px-3 py-1.5">Recherche simple</span>
              <span className="rounded-full bg-primary/10 px-3 py-1.5">Sources créditées</span>
              <span className="rounded-full bg-primary/10 px-3 py-1.5">
                Favoris sur ton appareil
              </span>
            </div>
          </div>

          <form
            className="mx-auto mt-8 max-w-2xl rounded-2xl border-2 border-border bg-card p-3 shadow-lg"
            onSubmit={(e) => {
              e.preventDefault();
              const v = q.trim().slice(0, 80);
              void navigate({ to: "/logements", search: v ? { q: v } : {} });
            }}
          >
            <label htmlFor="q" className="sr-only">
              Ville, municipalité, MRC ou code postal
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="q"
                  value={q}
                  maxLength={80}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Ville, municipalité, MRC ou code postal"
                  className="h-12 pl-10 text-base"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-12 bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90"
              >
                Voir les logements <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK.map((f) => (
                <Link
                  key={f.label}
                  to="/logements"
                  search={f.search}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-primary/30 bg-background px-3 text-sm font-bold text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <f.icon className="h-4 w-4" /> {f.label}
                </Link>
              ))}
            </div>
          </form>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-3 px-4 py-6 sm:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Des sources claires",
            text: "Chaque annonce garde son lien d’origine.",
          },
          {
            icon: SlidersHorizontal,
            title: "Des filtres qui aident",
            text: "Loyer, chambres, animaux et secteur.",
          },
          {
            icon: Heart,
            title: "Tes favoris, vite",
            text: "Garde les logements intéressants sous la main.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <item.icon className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="mt-3 font-bold">{item.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold md:text-3xl">Dernières annonces</h2>
          <Link
            to="/logements"
            className="shrink-0 text-sm font-bold text-accent underline-offset-4 hover:underline"
          >
            Tout voir →
          </Link>
        </div>
        {recentes.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentes.map((a) => (
              <ListingCard key={a.id} a={a} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-border bg-card p-8 text-center">
            <p className="font-display text-xl font-bold">Les nouvelles annonces arrivent ici.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Lance une recherche pour voir tous les logements disponibles.
            </p>
            <Button
              asChild
              className="mt-5 bg-accent font-bold text-accent-foreground hover:bg-accent/90"
            >
              <Link to="/logements">Explorer les logements</Link>
            </Button>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="grid items-center gap-6 rounded-2xl bg-primary p-6 text-primary-foreground md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest opacity-80">
              <Megaphone className="h-4 w-4" /> Propriétaires
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold md:text-3xl">
              Un logement à louer ?
            </h2>
            <p className="mt-2 opacity-90">
              Déposez une annonce claire en quelques minutes : loyer, chambres, animaux, photos.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="h-12 bg-wood font-bold text-accent-foreground shadow-sign hover:bg-wood/90"
          >
            <Link to="/deposer">Déposer une annonce</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm md:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-accent">
                <Sparkles className="h-4 w-4" /> Offre de départ
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold md:text-3xl">
                Une app utile pour les deux côtés
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Les locataires paient peu pour chercher plus facilement. Les propriétaires paient
                davantage pour publier et gérer leurs annonces.
              </p>
            </div>
            <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-extrabold text-primary">
              Paiement sécurisé PayPal
            </span>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-background p-5">
              <p className="text-sm font-bold text-muted-foreground">Pour les locataires</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-primary">
                2,99 $
                <span className="font-sans text-sm font-bold text-muted-foreground"> / mois</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                ou 29,99 $ / an · bientôt disponible
              </p>
              <PayPalSubscribeButton
                planId="P-11S74810V4581612CNMSU4BQ"
                label="S'abonner — locataire"
                variant="light"
              />
            </div>
            <div className="rounded-xl border-2 border-primary/30 bg-primary p-5 text-primary-foreground">
              <p className="text-sm font-bold opacity-80">Pour les propriétaires</p>
              <p className="mt-2 font-display text-3xl font-extrabold">
                19,99 $<span className="font-sans text-sm font-bold opacity-80"> / mois</span>
              </p>
              <p className="mt-1 text-sm opacity-80">ou 199,99 $ / an · bientôt disponible</p>
              <PayPalSubscribeButton
                planId="P-18260323W33530006NMSU7BI"
                label="S'abonner — propriétaire"
                variant="dark"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
