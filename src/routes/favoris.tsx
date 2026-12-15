import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { ListingCard } from "../components/app/listing-bits";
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
      <h1 className="font-display text-3xl font-extrabold">Mes favoris</h1>
      <p className="mt-1 text-sm text-muted-foreground">Enregistrés sur cet appareil seulement (prototype).</p>
      <div className="mt-6">
        {!ready ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-80 rounded-xl" />)}
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-border bg-card p-8 text-center">
            <Heart className="mx-auto h-10 w-10 text-accent" />
            <p className="mt-2 font-display text-xl font-bold">Aucun favori pour l'instant</p>
            <p className="mt-1 text-muted-foreground">Touchez le cœur sur une annonce pour la garder ici.</p>
            <Button asChild className="mt-4"><Link to="/logements">Trouver un logement</Link></Button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => <ListingCard key={a.id} a={a} />)}
          </div>
        )}
      </div>
    </div>
  );
}
