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

export function DemoBadge() {
  return (
    <span className="inline-block rounded bg-demo px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-demo-foreground">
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
    <span className="inline-flex items-center gap-1 rounded border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
      <ShieldQuestion className="h-3.5 w-3.5" aria-hidden="true" />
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

const HUES = [38, 145, 85, 25, 160, 60];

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
  // seulement), sinon l'illustration actuelle.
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
        <span className="absolute bottom-2 left-2 rounded bg-foreground/75 px-2 py-0.5 text-[11px] font-bold text-background">
          {legende}
        </span>
      </div>
    );
  }
  const n = Number(a.id.replace(/\D/g, "")) || 0;
  const hue = HUES[(n + index) % HUES.length] ?? 38;
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(160deg, oklch(0.9 0.05 ${hue}), oklch(0.7 0.09 ${hue}))`,
      }}
      role="img"
      aria-label={
        a.est_demo ? `Photo fictive de démonstration ${index + 1}` : `Illustration ${index + 1}`
      }
    >
      <svg viewBox="0 0 120 80" className="h-2/3 w-2/3 opacity-70" aria-hidden="true">
        <circle cx="20" cy="58" r="14" className="fill-leaf" />
        <circle cx="102" cy="56" r="16" className="fill-leaf" />
        <path d="M35 70V40l25-20 25 20v30z" className="fill-card" />
        <path
          d="M30 42 60 17l30 25"
          fill="none"
          className="stroke-wood"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <rect x="54" y="52" width="12" height="18" className="fill-wood" />
        <rect x="42" y="44" width="8" height="8" className="fill-primary" />
        <rect x="70" y="44" width="8" height="8" className="fill-primary" />
      </svg>
      <span className="absolute bottom-2 left-2 rounded bg-foreground/75 px-2 py-0.5 text-[11px] font-bold text-background">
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
      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-card bg-card/95 shadow-md transition-transform active:scale-90 ${className}`}
    >
      <Heart className={`h-5 w-5 ${on ? "fill-accent text-accent" : "text-foreground"}`} />
    </button>
  );
}

export function ListingCard({ a }: { a: Annonce }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border-2 border-border bg-card shadow-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative">
        <DemoPhoto a={a} className="aspect-[16/10] w-full" />
        <FavoriteButton a={a} className="absolute right-2 top-2" />
      </div>
      <div className="space-y-2.5 p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-2xl font-extrabold text-accent">
            {formatLoyer(a.loyer_mensuel_cad)}
          </p>
          {a.source_nom && (
            <span className="max-w-[45%] truncate rounded-full bg-secondary px-2 py-1 text-[11px] font-bold text-muted-foreground">
              {a.source_nom}
            </span>
          )}
        </div>
        <h3 className="font-bold leading-snug">
          <Link
            to="/logements/$id"
            params={{ id: a.id }}
            className="after:absolute after:inset-0 hover:underline"
          >
            {a.titre}
          </Link>
        </h3>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /> {lieu(a)}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-foreground/80">
          <span className="flex items-center gap-1">
            <BedDouble className="h-4 w-4" aria-hidden="true" />
            {a.chambres == null ? NP : `${a.chambres} ch.`}
          </span>
          <span>{typeLabel(a.type_logement)}</span>
          <span className="flex items-center gap-1">
            <PawPrint className="h-4 w-4" aria-hidden="true" />
            {animauxLabel(a.animaux_statut)}
          </span>
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {a.description ?? "Description : non précisée."}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Publiée : {formatDate(a.date_publication_source)}
          </span>
          <VerificationBadge a={a} />
        </div>
      </div>
    </article>
  );
}
