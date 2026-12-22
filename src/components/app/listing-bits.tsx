import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BedDouble,
  CalendarDays,
  Heart,
  Home,
  MapPin,
  PawPrint,
  ShieldQuestion,
} from "lucide-react";
import { toast } from "sonner";
import {
  animauxLabel,
  formatDate,
  formatLoyer,
  NP,
  typeLabel,
  type Annonce,
  type StatutAnnonce,
} from "../../data/listings";
import { useFavorites } from "../../hooks/use-favorites";
import { photoVille, photoVilleWikipedia } from "../../data/villes-photos";
import { TriplexSketch } from "./sketches";

export function DemoBadge() {
  return (
    <span className="sketch-radius-tag inline-block -rotate-1 border-2 border-demo-foreground/60 bg-demo px-2 py-0.5 font-display text-[11px] font-extrabold tracking-wide text-demo-foreground shadow-[2px_2px_0_oklch(0.55_0.05_75/0.35)]">
      ANNONCE FICTIVE — DÉMO
    </span>
  );
}

const STATUT: Record<StatutAnnonce, string> = {
  "à vérifier": "Non vérifiée",
  active: "Active",
  louée: "Louée",
  expirée: "Expirée",
  retirée: "Retirée",
};

// N'affiche jamais « vérifié » sans vraie date de vérification.
export function VerificationBadge({ a }: { a: Annonce }) {
  const verified = a.date_derniere_verification != null && a.statut_annonce === "active";
  return (
    <span className="sketch-radius-tag inline-flex items-center gap-1 border-[1.5px] border-ink/35 bg-background/80 px-2 py-0.5 text-xs font-bold text-muted-foreground">
      <ShieldQuestion className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
      {verified
        ? `Vérifiée le ${formatDate(a.date_derniere_verification)}`
        : (STATUT[a.statut_annonce] ?? a.statut_annonce)}
    </span>
  );
}

export function lieu(a: Annonce) {
  const parts = [a.ville, a.mrc_region && a.mrc_region !== a.ville ? a.mrc_region : null].filter(
    Boolean,
  );
  return parts.length ? parts.join(", ") : NP;
}

/** Va chercher (une seule fois par ville, en cache) la photo Wikipédia de la ville. */
function usePhotoVilleWikipedia(ville: string | null | undefined, actif: boolean) {
  const [photo, setPhoto] = useState<string | null>(null);
  useEffect(() => {
    setPhoto(null);
    if (!actif || !ville) return;
    let vivant = true;
    void photoVilleWikipedia(ville).then((url) => {
      if (vivant) setPhoto(url);
    });
    return () => {
      vivant = false;
    };
  }, [ville, actif]);
  return photo;
}

export function DemoPhoto({
  a,
  index = 0,
  className = "",
}: {
  a: Annonce;
  index?: number;
  className?: string;
}) {
  // Photo de l'annonce si elle en a une, sinon photo de sa ville (1re image
  // seulement : liste fixe puis Wikipédia), sinon le croquis de triplex.
  const photoAnnonce = a.photos?.[index] ?? null;
  const photoStatique = photoAnnonce ? null : index === 0 ? photoVille(a.ville) : null;
  const photoWiki = usePhotoVilleWikipedia(a.ville, index === 0 && !photoAnnonce && !photoStatique);
  const photo = photoAnnonce ?? photoStatique ?? photoWiki;
  if (photo) {
    const legende = photoAnnonce
      ? `Photo ${index + 1}`
      : `Photo de ${a.ville ?? "la ville"}${photoWiki ? " · Wikipédia" : ""}`;
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img
          src={photo}
          alt={photoAnnonce ? `Photo de l'annonce : ${a.titre}` : (a.ville ?? "Photo de la ville")}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <span className="font-display absolute bottom-2 left-2 -rotate-1 rounded-[6px_10px_7px_11px] border-2 border-ink/70 bg-card/95 px-2 py-0.5 text-[11px] font-extrabold text-ink shadow-[2px_2px_0_oklch(0.29_0.032_62/0.25)]">
          {legende}
        </span>
      </div>
    );
  }
  return (
    <div
      className={`notebook-paper relative flex items-center justify-center overflow-hidden ${className}`}
      role="img"
      aria-label={
        a.est_demo ? `Photo fictive de démonstration ${index + 1}` : `Illustration ${index + 1}`
      }
    >
      <TriplexSketch className="h-full w-full p-2 text-ink/85" />
      {a.est_demo ? (
        <span className="font-display absolute bottom-2 left-2 -rotate-2 rounded-[7px_11px_6px_12px] border-2 border-ink bg-card px-2.5 py-0.5 text-[11px] font-extrabold text-ink shadow-[2px_2px_0_var(--wood-dark)]">
          Photo fictive
        </span>
      ) : null}
    </div>
  );
}

/** Petite vignette carrée d'une annonce : photo de l'annonce, sinon photo de la ville. */
export function VignetteAnnonce({ a, className = "" }: { a: Annonce; className?: string }) {
  const photoAnnonce = a.photos?.[0] ?? null;
  const photoStatique = photoAnnonce ? null : photoVille(a.ville);
  const photoWiki = usePhotoVilleWikipedia(a.ville, !photoAnnonce && !photoStatique);
  const photo = photoAnnonce ?? photoStatique ?? photoWiki;
  const ville = a.ville?.trim() || "la ville";

  if (photo) {
    return (
      <div className={`relative overflow-hidden border-2 border-ink bg-secondary ${className}`}>
        <img
          src={photo}
          alt={photoAnnonce ? `Photo de l'annonce — ${ville}` : ville}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        {photoWiki ? (
          <span
            title="Photo : Wikipédia / Wikimedia Commons"
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-card/85 text-center text-[8px] leading-3 font-bold text-ink"
          >
            Wikipédia
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`notebook-paper relative flex items-center justify-center overflow-hidden border-2 border-ink ${className}`}
      role="img"
      aria-label={a.ville ? `Photo de ${a.ville} indisponible` : "Photo indisponible"}
    >
      <Home className="h-7 w-7 text-ink/45" strokeWidth={2.2} aria-hidden="true" />
    </div>
  );
}

export function FavoriteButton({ a, className = "" }: { a: Annonce; className?: string }) {
  const { has, toggle } = useFavorites();
  const on = has(a.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Retirer « ${a.titre} » des favoris` : `Ajouter « ${a.titre} » aux favoris`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(a.id);
        toast(on ? "Retiré des favoris" : "Ajouté aux favoris");
      }}
      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-card/95 shadow-[2px_2px_0_var(--wood-dark)] transition-transform hover:-rotate-3 active:scale-90 ${className}`}
    >
      <Heart
        className={`h-5 w-5 ${on ? "fill-accent text-accent" : "text-ink"}`}
        strokeWidth={2.2}
      />
    </button>
  );
}

export function ListingCard({ a }: { a: Annonce }) {
  return (
    <article className="sketch-radius group relative flex items-stretch gap-3 border-[2.5px] border-ink bg-card p-3 text-card-foreground shadow-sign sm:gap-4 sm:p-4">
      <FavoriteButton a={a} className="absolute top-2.5 right-2.5 z-10 sm:top-3 sm:right-3" />
      <VignetteAnnonce
        a={a}
        className="sketch-radius-sm h-[68px] w-[68px] sm:h-[72px] sm:w-[72px]"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 pr-12 sm:gap-1.5 sm:pr-14">
        <h3 className="font-display text-base leading-snug font-extrabold sm:text-lg">
          <Link
            to="/logements/$id"
            params={{ id: a.id }}
            className="underline-offset-4 decoration-accent decoration-wavy hover:underline after:absolute after:inset-0"
          >
            {a.titre}
          </Link>
        </h3>
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <p className="font-display text-[1.35rem] leading-none font-black whitespace-nowrap text-accent sm:text-2xl">
            {formatLoyer(a.loyer_mensuel_cad)}
          </p>
          <p className="flex min-w-0 items-center gap-1 text-sm font-semibold text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0 text-accent" strokeWidth={2.2} aria-hidden="true" />
            <span>{lieu(a)}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-x-3.5 gap-y-0.5 text-[13px] font-bold text-foreground/80">
          <span className="flex items-center gap-1">
            <BedDouble className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
            {a.chambres == null ? NP : `${a.chambres} ch.`}
          </span>
          <span>{typeLabel(a.type_logement)}</span>
          <span className="flex items-center gap-1">
            <PawPrint className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
            {animauxLabel(a.animaux_statut)}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground">
          <VerificationBadge a={a} />
          {a.source_nom && (
            <span className="truncate font-bold" title={a.source_nom}>
              Source : {a.source_nom}
            </span>
          )}
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.1} aria-hidden="true" />
            {formatDate(a.date_publication_source)}
          </span>
        </div>
      </div>
    </article>
  );
}
