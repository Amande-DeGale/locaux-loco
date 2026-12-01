import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { ListingCard } from "../components/app/listing-bits";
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
  const { all, ready: listReady } = useListings();
  const ready = favReady && listReady;
  const list = all.filter((a) => ids.includes(a.id));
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
