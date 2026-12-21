/**
 * Fond décoratif des pages internes : le triplex au crayon, couvrant, fixe et très discret,
 * recouvert d'un dégradé du fond de page pour garder le texte lisible.
 */
export function AppPageBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-fixed bg-no-repeat opacity-10"
        style={{ backgroundImage: "url('/fond-triplex.png')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/35 via-background/50 to-background/80" />
    </div>
  );
}
