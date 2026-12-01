import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, PawPrint, Search, BedDouble, Trees, Megaphone } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { DemoNotice } from "../components/app/site-chrome";
import { ListingCard } from "../components/app/listing-bits";
import { filtrerAnnonces } from "../data/listings";
import { useListings } from "../hooks/use-listings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LOCAUX LOCO — Se loger, sans virer fou !" },
      { name: "description", content: "Cherchez un logement à louer au Québec par ville, MRC ou code postal." },
      { property: "og:title", content: "LOCAUX LOCO — Se loger, sans virer fou !" },
      { property: "og:description", content: "Cherchez un logement à louer au Québec par ville, MRC ou code postal." },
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
              <Button type="submit" size="lg" className="h-12 bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90">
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

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold md:text-3xl">Dernières annonces</h2>
          <Link to="/logements" className="shrink-0 text-sm font-bold text-accent underline-offset-4 hover:underline">
            Tout voir →
          </Link>
        </div>
        <DemoNotice className="mb-6" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recentes.map((a) => (
            <ListingCard key={a.id} a={a} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="grid items-center gap-6 rounded-2xl bg-primary p-6 text-primary-foreground md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest opacity-80">
              <Megaphone className="h-4 w-4" /> Propriétaires
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold md:text-3xl">Un logement à louer ?</h2>
            <p className="mt-2 opacity-90">
              Déposez une annonce claire en quelques minutes : loyer, chambres, animaux, photos.
            </p>
          </div>
          <Button asChild size="lg" className="h-12 bg-wood font-bold text-accent-foreground shadow-sign hover:bg-wood/90">
            <Link to="/deposer">Déposer une annonce</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
