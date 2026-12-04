// Photo principale de chaque ville, affichée sur les cartes d'annonces sans photo.
// Idéalement ces images seraient hébergées dans le site (public/villes/), mais
// l'outil de publication ne permet pas d'envoyer des fichiers binaires : les
// adresses distantes ci-dessous ont été vérifiées (JPEG valides, 2026-12-04).
// Saint-Rémi-d'Amherst n'a pas encore de photo : aucune trouvée pour l'instant.
// Crédits : Mont-Tremblant, Labelle et Val-des-Lacs viennent de Wikimedia Commons
// (licences libres, voir les pages des fichiers) ; les autres, des sites officiels
// de la ville, de la MRC ou de Destination Laurentides.

export const PHOTOS_VILLES: Record<string, string> = {
  "Mont-Tremblant":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Mont_Tremblant_%286873304900%29.jpg/1280px-Mont_Tremblant_%286873304900%29.jpg",
  "Sainte-Agathe-des-Monts": "https://vsadm.ca/wp-content/uploads/2020/09/Place-Lagny-24-scaled.jpg",
  "Mont-Blanc": "https://mrclaurentides.qc.ca/wp-content/uploads/2017/08/stfau2.jpg",
  "Brébeuf":
    "https://destinationtouristique.com/wp-content/uploads/2026/05/Municipalite-de-Brebeuf-Destination-Laurentides.jpg",
  "La Conception":
    "https://municipalite.laconception.qc.ca/wp-content/uploads/2021/09/faits_saillants_images_la_conception.jpg",
  "Arundel":
    "https://destinationtouristique.com/wp-content/uploads/2026/08/Municipalite-d-Arundel-Destination-Laurentides-600x600.jpg",
  Labelle: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Labelle_QC.JPG/1280px-Labelle_QC.JPG",
  "Val-des-Lacs":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Val-des-Lacs_QC_1.JPG/1280px-Val-des-Lacs_QC_1.JPG",
};

/** Retourne la photo de la ville, ou null si la ville n'en a pas encore. */
export function photoVille(ville: string | null | undefined): string | null {
  if (!ville) return null;
  const cle = ville.trim();
  if (PHOTOS_VILLES[cle]) return PHOTOS_VILLES[cle];
  const norm = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const trouve = Object.keys(PHOTOS_VILLES).find((v) => norm(v) === norm(cle));
  return trouve ? PHOTOS_VILLES[trouve] : null;
}
