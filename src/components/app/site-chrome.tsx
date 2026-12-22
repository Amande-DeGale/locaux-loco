import { Link } from "@tanstack/react-router";
import { Heart, Home, PlusCircle, Search, User } from "lucide-react";
import { useFavorites } from "../../hooks/use-favorites";
import { HeaderSign } from "./sketches";

const NAV = [
  { to: "/", label: "Accueil", icon: Home },
  { to: "/logements", label: "Trouver un logement", short: "Trouver", icon: Search },
  { to: "/favoris", label: "Favoris", icon: Heart },
  { to: "/deposer", label: "Déposer une annonce", short: "Déposer", icon: PlusCircle },
] as const;

const navLinkClass =
  "sketch-radius-tag border-2 border-transparent px-3.5 py-2 text-sm font-extrabold text-primary-foreground transition-[background-color,color,transform] hover:-rotate-1 hover:border-ink/40 hover:bg-card/20 data-[status=active]:rotate-[-1deg] data-[status=active]:border-ink data-[status=active]:bg-card data-[status=active]:text-accent data-[status=active]:shadow-[2px_2px_0_var(--wood-dark)]";

const tabLinkClass =
  "group relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-extrabold text-ink-soft transition-colors data-[status=active]:text-accent";

function TabUnderline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 8"
      className="pointer-events-none absolute bottom-1.5 left-1/2 h-1.5 w-9 -translate-x-1/2 text-accent opacity-0 transition-opacity group-data-[status=active]:opacity-100"
    >
      <path
        d="M2 5 C 10 2 16 7 24 4 S 36 2 42 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  const { ids, ready } = useFavorites();
  return (
    <header className="sign-header sticky top-0 z-30 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 safe-top">
        <Link
          to="/"
          aria-label="LOCAUX LOCO — Accueil"
          className="group flex min-w-0 shrink-0 items-center gap-2"
        >
          <HeaderSign className="h-[58px] w-auto drop-shadow-[3px_4px_0_oklch(0.2_0.04_40/0.35)] transition-transform duration-200 group-hover:-rotate-1 md:h-[64px]" />
          <span className="font-display text-[1.05rem] leading-none font-black tracking-tight md:text-xl">
            LOCAUX LOCO
          </span>
        </Link>
        <div className="hidden items-center gap-3 md:flex">
          <span className="font-script -rotate-1 text-lg text-primary-foreground/95">
            Québec · en direct
          </span>
          <nav className="flex items-center gap-1.5" aria-label="Navigation principale">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className={navLinkClass}
              >
                {n.label}
                {n.to === "/favoris" && ready && ids.length > 0 ? ` (${ids.length})` : ""}
              </Link>
            ))}
            <Link to="/compte" className={navLinkClass}>
              Compte
            </Link>
          </nav>
        </div>
        <span className="sketch-radius-tag rotate-1 border-2 border-ink/50 bg-card px-2.5 py-1 font-display text-[11px] font-extrabold text-ink shadow-[2px_2px_0_var(--wood-dark)] md:hidden">
          Québec
        </span>
      </div>
    </header>
  );
}

export function MobileNav() {
  const { ids, ready } = useFavorites();
  return (
    <nav
      aria-label="Navigation mobile"
      className="mobile-tabbar paper-grain fixed inset-x-2 bottom-0 z-30 grid grid-cols-5 md:hidden safe-bottom"
    >
      {NAV.map((n) => {
        const Icon = n.icon;
        return (
          <Link
            key={n.to}
            to={n.to}
            activeOptions={{ exact: n.to === "/" }}
            className={tabLinkClass}
          >
            <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
            {"short" in n ? n.short : n.label}
            <TabUnderline />
            {n.to === "/favoris" && ready && ids.length > 0 && (
              <span className="absolute right-1/4 top-1.5 rotate-3 rounded-full border-2 border-ink bg-accent px-1.5 text-[10px] leading-4 font-extrabold text-accent-foreground">
                {ids.length}
              </span>
            )}
          </Link>
        );
      })}
      <Link to="/compte" className={tabLinkClass}>
        <User className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
        Compte
        <TabUnderline />
      </Link>
    </nav>
  );
}

const footerLinkClass =
  "font-extrabold text-ink underline decoration-primary/40 decoration-dashed decoration-2 underline-offset-4 hover:decoration-accent hover:decoration-wavy";

export function SiteFooter() {
  return (
    <footer className="paper-grain relative z-10 mb-20 border-t-[2.5px] border-ink bg-secondary/70 md:mb-0">
      <div className="mx-auto max-w-6xl px-4 py-7 text-sm text-muted-foreground">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-display text-base font-extrabold text-ink">LOCAUX LOCO</span>
          <span className="font-script text-xl text-accent">— se loger, sans virer fou !</span>
        </p>
        <p className="mt-2">
          Annonces regroupées pour le Québec. Sources créditées. Compte requis pour déposer et gérer
          vos favoris.
        </p>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/a-propos" className={footerLinkClass}>
            À propos
          </Link>
          <Link to="/compte" className={footerLinkClass}>
            Compte
          </Link>
          <Link to="/connexion" className={footerLinkClass}>
            Connexion
          </Link>
        </p>
      </div>
    </footer>
  );
}
