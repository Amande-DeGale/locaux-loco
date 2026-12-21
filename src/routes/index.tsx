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
  Tag,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ListingCard } from "../components/app/listing-bits";
import { PayPalSubscribeButton } from "../components/app/paypal-subscribe-button";
import { HeroSign, SketchUnderline, TriplexSketch } from "../components/app/sketches";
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
  { label: "Moins de 1 200 $", icon: Tag, search: { max: 1200 } },
  { label: "Chalets", icon: Trees, search: { type: "chalet" } },
] as const;

const chipClass =
  "sketch-radius-tag border-2 border-ink/45 bg-card px-2.5 py-1 shadow-[2px_2px_0_oklch(0.58_0.105_145/0.45)] sm:px-3 sm:py-1.5";

function Index() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { all } = useListings();
  const recentes = filtrerAnnonces(all, { tri: "recent" }).slice(0, 3);

  return (
    <div>
      {/* Hero : la pancarte dessinée + le triplex au crayon en fond */}
      <section className="paper-grain relative overflow-hidden border-b-2 border-ink/20 bg-secondary/35">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[72px] z-0 flex justify-center sm:top-auto sm:bottom-0"
        >
          <TriplexSketch className="w-[760px] max-w-none text-ink opacity-[0.24] sm:w-[1020px] sm:translate-y-10 sm:opacity-[0.2]" />
        </div>
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-3 pb-12 md:pt-9 md:pb-20">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="sr-only">LOCAUX LOCO — Se loger, sans virer fou !</h1>
            <HeroSign className="mx-auto w-[196px] -rotate-[1.5deg] drop-shadow-[5px_7px_0_oklch(0.35_0.09_45/0.22)] sm:w-[292px]" />
            <p className="mx-auto mt-3 max-w-xl text-[0.95rem] font-bold text-primary sm:mt-5 sm:text-lg">
              Appartements, plex, maisons et chalets à louer partout au Québec.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5 text-[11px] font-extrabold text-primary sm:mt-4 sm:gap-2 sm:text-xs">
              <span className={`${chipClass} -rotate-1`}>Recherche simple</span>
              <span className={`${chipClass} rotate-1`}>Sources créditées</span>
              <span className={`${chipClass} -rotate-1`}>Favoris sur ton appareil</span>
            </div>
          </div>

          <form
            className="sketch-card relative mx-auto mt-5 max-w-2xl bg-card p-3 text-left sm:mt-7 sm:p-4"
            onSubmit={(e) => {
              e.preventDefault();
              const v = q.trim().slice(0, 80);
              void navigate({ to: "/logements", search: v ? { q: v } : {} });
            }}
          >
            <span aria-hidden="true" className="tape-strip hidden sm:block" />
            <label htmlFor="q" className="sr-only">
              Ville, municipalité, MRC ou code postal
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  strokeWidth={2.5}
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-accent"
                />
                <Input
                  id="q"
                  value={q}
                  maxLength={80}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Ville, municipalité, MRC ou code postal"
                  className="h-13 border-[2.5px] border-ink bg-background py-2 pl-12 pr-4 font-display text-base font-semibold shadow-[3px_3px_0_oklch(0.55_0.17_36/0.16)] placeholder:font-sans placeholder:text-sm placeholder:italic sm:placeholder:text-base"
                />
              </div>
              <Button type="submit" size="lg" className="h-13 shrink-0 px-6 text-base">
                Voir les logements <ArrowRight className="h-5 w-5" strokeWidth={2.4} />
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2.5 border-t-2 border-dashed border-ink/20 pt-3.5">
              {QUICK.map((f, i) => (
                <Link
                  key={f.label}
                  to="/logements"
                  search={f.search}
                  className={`sketch-radius-tag inline-flex min-h-10 items-center gap-1.5 border-2 border-primary/70 bg-background px-3 text-[13px] font-extrabold text-primary shadow-[2px_2px_0_oklch(0.58_0.105_145/0.4)] transition-colors hover:bg-primary hover:text-primary-foreground sm:px-3.5 sm:text-sm ${
                    i % 2 ? "rotate-[0.8deg]" : "-rotate-[0.8deg]"
                  }`}
                >
                  <f.icon className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" /> {f.label}
                </Link>
              ))}
            </div>
          </form>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-8 sm:grid-cols-3">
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
        ].map((item, i) => (
          <div
            key={item.title}
            className={`sketch-card bg-card p-4 ${
              i === 0
                ? "sm:-rotate-[0.6deg]"
                : i === 1
                  ? "sm:rotate-[0.7deg]"
                  : "sm:-rotate-[0.4deg]"
            }`}
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-accent text-accent-foreground shadow-[2px_2px_0_var(--wood-dark)]">
              <item.icon className="h-4.5 w-4.5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <h2 className="mt-3 font-display text-lg font-extrabold">{item.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div className="relative inline-block">
            <h2 className="font-display text-2xl font-black md:text-3xl">Dernières annonces</h2>
            <SketchUnderline className="absolute -bottom-2 left-0 h-2.5 w-full text-accent/80" />
          </div>
          <Link
            to="/logements"
            className="shrink-0 pb-1 text-sm font-extrabold text-accent underline decoration-wavy decoration-2 underline-offset-4 hover:decoration-primary"
          >
            Tout voir →
          </Link>
        </div>
        {recentes.length ? (
          <div className="cards-sketch grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentes.map((a) => (
              <ListingCard key={a.id} a={a} />
            ))}
          </div>
        ) : (
          <div className="sketch-card relative overflow-hidden bg-card p-8 text-center">
            <TriplexSketch className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-[520px] max-w-none text-ink opacity-[0.08]" />
            <div className="relative">
              <p className="font-display text-xl font-extrabold">
                Les nouvelles annonces arrivent ici.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Lance une recherche pour voir tous les logements disponibles.
              </p>
              <Button asChild className="mt-5">
                <Link to="/logements">Explorer les logements</Link>
              </Button>
            </div>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="sketch-card paper-grain grid items-center gap-6 bg-primary p-6 text-primary-foreground md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-primary-foreground/85">
              <Megaphone className="h-4 w-4" strokeWidth={2.2} /> Propriétaires
            </p>
            <h2 className="mt-2 font-display text-2xl font-black md:text-3xl">
              Un logement à louer ?
            </h2>
            <p className="mt-2 text-primary-foreground/90">
              Déposez une annonce claire en quelques minutes : loyer, chambres, animaux, photos.
            </p>
          </div>
          <Button asChild size="lg" className="h-12">
            <Link to="/deposer">Déposer une annonce</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="sketch-card paper-grain bg-card p-6 md:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-accent">
                <Sparkles className="h-4 w-4" strokeWidth={2.2} /> Offre de départ
              </p>
              <h2 className="mt-1 font-display text-2xl font-black md:text-3xl">
                Une app utile pour les deux côtés
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Les locataires paient peu pour chercher plus facilement. Les propriétaires paient
                davantage pour publier et gérer leurs annonces.
              </p>
            </div>
            <span className="sketch-radius-tag w-fit -rotate-1 border-2 border-primary/60 bg-secondary px-3 py-1.5 text-xs font-extrabold text-primary">
              Paiement sécurisé PayPal
            </span>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="sketch-radius border-2 border-ink/60 bg-background p-5 shadow-[3px_3px_0_oklch(0.55_0.05_75/0.25)]">
              <p className="text-sm font-extrabold text-muted-foreground">Pour les locataires</p>
              <p className="mt-2 font-display text-3xl font-black text-primary">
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
            <div className="sketch-radius rotate-[0.5deg] border-2 border-ink bg-primary p-5 text-primary-foreground shadow-[3px_3px_0_var(--wood-dark)]">
              <p className="text-sm font-extrabold opacity-80">Pour les propriétaires</p>
              <p className="mt-2 font-display text-3xl font-black">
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
