import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { ListingCard } from "../components/app/listing-bits";
import { SketchUnderline, TriplexSketch } from "../components/app/sketches";
import { getAnnonce, type Annonce } from "../data/listings";
import { useFavorites } from "../hooks/use-favorites";
import { useListings } from "../hooks/use-listings";

export const Route = createFileRoute("/favoris")({
  head: () => ({
    meta: [
      { title: "Mes favoris — LOCAUX LOCO" },
      { name: "description", content: "Les logements que vous avez mis de côté." },
      { property: "og:title", content: "Mes favoris — LOCAUX LOCO" },
      { property: "og:description", content: "Les logements que vous avez mis de côté." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Favoris,
});

function Favoris() {
  const { ids, ready: favReady } = useFavorites();
  const { all, ready: listReady, fetchByIds } = useListings();
  const [fetching, setFetching] = useState(false);

  // Un favori serveur n'est pas forcément dans la 1re page chargée :
  // récupérer ceux qui manquent, en une seule requête.
  const missingKey = useMemo(
    () =>
      ids
        .filter(
          (id) =>
            !id.startsWith("demo-") && !id.startsWith("local-") && !all.some((a) => a.id === id),
        )
        .join(","),
    [ids, all],
  );
  useEffect(() => {
    if (!listReady || !missingKey) return;
    let cancelled = false;
    setFetching(true);
    void fetchByIds(missingKey.split(",")).finally(() => {
      if (!cancelled) setFetching(false);
    });
    return () => {
      cancelled = true;
    };
  }, [listReady, missingKey, fetchByIds]);

  const list = useMemo(() => {
    const byId = new Map(all.map((a) => [a.id, a]));
    const out: Annonce[] = [];
    for (const id of ids) {
      const a = byId.get(id) ?? getAnnonce(id);
      if (a) out.push(a);
    }
    return out;
  }, [all, ids]);

  const ready = favReady && listReady && !fetching;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="relative inline-block">
        <h1 className="font-display text-3xl font-black md:text-4xl">Mes favoris</h1>
        <SketchUnderline className="absolute -bottom-2 left-0 h-2.5 w-full text-accent/80" />
      </div>
      <p className="mt-4 font-script text-xl text-muted-foreground">
        Enregistrés sur cet appareil seulement (prototype).
      </p>
      <div className="mt-6">
        {!ready ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="sketch-radius h-80 border-2 border-ink/25 bg-card" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="sketch-card relative overflow-hidden bg-card p-8 text-center">
            <TriplexSketch className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-[560px] max-w-none text-ink opacity-[0.08]" />
            <div className="relative">
              <span className="mx-auto inline-flex h-12 w-12 -rotate-3 items-center justify-center rounded-full border-2 border-ink bg-card shadow-[2px_2px_0_var(--wood-dark)]">
                <Heart className="h-6 w-6 text-accent" strokeWidth={2.3} />
              </span>
              <p className="mt-3 font-display text-xl font-extrabold">
                Aucun favori pour l'instant
              </p>
              <p className="mt-1 text-muted-foreground">
                Touchez le cœur sur une annonce pour la garder ici.
              </p>
              <Button asChild className="mt-4">
                <Link to="/logements">Trouver un logement</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="cards-sketch grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => (
              <ListingCard key={a.id} a={a} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
