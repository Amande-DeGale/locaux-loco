import { Link } from "@tanstack/react-router";
import { Heart, Home, PlusCircle, Search, User } from "lucide-react";
import { useFavorites } from "../../hooks/use-favorites";

const NAV = [
  { to: "/", label: "Accueil", icon: Home },
  { to: "/logements", label: "Trouver un logement", short: "Trouver", icon: Search },
  { to: "/favoris", label: "Favoris", icon: Heart },
  { to: "/deposer", label: "Déposer une annonce", short: "Déposer", icon: PlusCircle },
] as const;

export function SiteHeader() {
  const { ids, ready } = useFavorites();
  return (
    <header className="sticky top-0 z-30 border-b-4 border-wood-dark bg-primary text-primary-foreground shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 safe-top">
        <Link
          to="/"
          aria-label="LOCAUX LOCO — Accueil"
          className="flex min-w-0 shrink-0 items-center"
        >
          {/* Le recadrage négatif retire la mince bande noire des deux crochets en haut de l'image. */}
          <span className="block h-[56px] overflow-hidden">
            <img
              src="/logo-pancarte-serre.png"
              alt="LOCAUX LOCO"
              width={999}
              height={602}
              className="-mt-[4px] block h-[60px] w-auto max-w-none"
            />
          </span>
        </Link>
        <div className="hidden items-center gap-3 md:flex">
          <span className="rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-bold">
            Québec · en direct
          </span>
          <nav className="flex items-center gap-1" aria-label="Navigation principale">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="rounded-full px-4 py-2 text-sm font-bold transition-colors hover:bg-primary-foreground/10 data-[status=active]:bg-primary-foreground data-[status=active]:text-primary"
              >
                {n.label}
                {n.to === "/favoris" && ready && ids.length > 0 ? ` (${ids.length})` : ""}
              </Link>
            ))}
            <Link
              to="/compte"
              className="rounded-full px-4 py-2 text-sm font-bold transition-colors hover:bg-primary-foreground/10 data-[status=active]:bg-primary-foreground data-[status=active]:text-primary"
            >
              Compte
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

export function MobileNav() {
  const { ids, ready } = useFavorites();
  return (
    <nav
      aria-label="Navigation mobile"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t-2 border-border bg-card/95 shadow-[0_-8px_24px_-20px_oklch(0.2_0.04_150/0.6)] backdrop-blur-md md:hidden safe-bottom"
    >
      {NAV.map((n) => {
        const Icon = n.icon;
        return (
          <Link
            key={n.to}
            to={n.to}
            activeOptions={{ exact: n.to === "/" }}
            className="relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold text-muted-foreground data-[status=active]:text-accent"
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
            {"short" in n ? n.short : n.label}
            {n.to === "/favoris" && ready && ids.length > 0 && (
              <span className="absolute right-1/4 top-2 rounded-full bg-accent px-1.5 text-[10px] text-accent-foreground">
                {ids.length}
              </span>
            )}
          </Link>
        );
      })}
      <Link
        to="/compte"
        className="relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold text-muted-foreground data-[status=active]:text-accent"
      >
        <User className="h-6 w-6" aria-hidden="true" />
        Compte
      </Link>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative z-10 mb-16 border-t border-border bg-secondary md:mb-0">
      <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted-foreground">
        <p className="font-bold text-foreground">LOCAUX LOCO — se loger, sans virer fou !</p>
        <p className="mt-1">
          Annonces regroupées pour le Québec. Sources créditées. Compte requis pour déposer et gérer
          vos favoris.
        </p>
        <p className="mt-3 flex flex-wrap gap-4">
          <Link
            to="/a-propos"
            className="font-bold text-foreground underline-offset-4 hover:underline"
          >
            À propos
          </Link>
          <Link
            to="/compte"
            className="font-bold text-foreground underline-offset-4 hover:underline"
          >
            Compte
          </Link>
          <Link
            to="/connexion"
            className="font-bold text-foreground underline-offset-4 hover:underline"
          >
            Connexion
          </Link>
        </p>
      </div>
    </footer>
  );
}
