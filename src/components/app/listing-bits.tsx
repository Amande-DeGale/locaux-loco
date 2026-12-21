import { Link } from "@tanstack/react-router";
import { BedDouble, CalendarDays, Heart, MapPin, PawPrint, ShieldQuestion } from "lucide-react";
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
import { photoVille } from "../../data/villes-photos";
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
  // seulement), sinon le croquis de triplex au crayon.
  const photoAnnonce = a.photos?.[index] ?? null;
  const photo = photoAnnonce ?? (index === 0 ? photoVille(a.ville) : null);
  if (photo) {
    const legende = photoAnnonce ? `Photo ${index + 1}` : `Photo de ${a.ville ?? "la ville"}`;
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img
          src={photo}
          alt={
            photoAnnonce
              ? `Photo de l'annonce : ${a.titre}`
              : `Photo de la ville de ${a.ville ?? ""}`
          }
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
      <span className="font-display absolute bottom-2 left-2 -rotate-2 rounded-[7px_11px_6px_12px] border-2 border-ink bg-card px-2.5 py-0.5 text-[11px] font-extrabold text-ink shadow-[2px_2px_0_var(--wood-dark)]">
        {a.est_demo ? "Photo fictive" : "Sans photo"}
      </span>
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
    <article className="sketch-radius group relative flex flex-col overflow-hidden border-[2.5px] border-ink bg-card text-card-foreground shadow-sign">
      <span aria-hidden="true" className="tape-strip" />
      <div className="relative">
        <DemoPhoto a={a} className="aspect-[16/10] w-full border-b-2 border-ink/60" />
        <FavoriteButton a={a} className="absolute right-2.5 top-3 z-10" />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <p className="font-display text-[1.65rem] leading-none font-black whitespace-nowrap text-accent">
          {formatLoyer(a.loyer_mensuel_cad)}
        </p>
        <h3 className="font-display text-lg leading-snug font-extrabold">
          <Link
            to="/logements/$id"
            params={{ id: a.id }}
            className="underline-offset-4 decoration-accent decoration-wavy hover:underline after:absolute after:inset-0"
          >
            {a.titre}
          </Link>
        </h3>
        <p className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0 text-accent" strokeWidth={2.2} aria-hidden="true" />{" "}
          {lieu(a)}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-foreground/80">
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
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {a.description ?? "Description : non précisée."}
        </p>
        {a.source_nom && (
          <p
            className="truncate text-[11px] font-bold text-muted-foreground/90"
            title={a.source_nom}
          >
            Source : {a.source_nom}
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/20 pt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.1} aria-hidden="true" />
            Publiée : {formatDate(a.date_publication_source)}
          </span>
          <VerificationBadge a={a} />
        </div>
      </div>
    </article>
  );
}
