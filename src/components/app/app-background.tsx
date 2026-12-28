import { TriplexSketch } from "./sketches";

/**
 * Fond décoratif des pages internes : le triplex au crayon, très discret,
 * recouvert d'un voile du fond de page pour garder le texte lisible.
 */
export function AppPageBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <TriplexSketch className="absolute -bottom-8 left-1/2 w-[860px] max-w-none -translate-x-1/2 text-ink opacity-[0.11] sm:bottom-0 sm:w-[1120px]" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/45 via-background/60 to-background/85" />
    </div>
  );
}
