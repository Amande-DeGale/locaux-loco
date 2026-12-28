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
  "Sainte-Agathe-des-Monts":
    "https://vsadm.ca/wp-content/uploads/2020/09/Place-Lagny-24-scaled.jpg",
  "Mont-Blanc": "https://mrclaurentides.qc.ca/wp-content/uploads/2017/08/stfau2.jpg",
  Brébeuf:
    "https://destinationtouristique.com/wp-content/uploads/2026/05/Municipalite-de-Brebeuf-Destination-Laurentides.jpg",
  "La Conception":
    "https://municipalite.laconception.qc.ca/wp-content/uploads/2021/09/faits_saillants_images_la_conception.jpg",
  Arundel:
    "https://destinationtouristique.com/wp-content/uploads/2026/08/Municipalite-d-Arundel-Destination-Laurentides-600x600.jpg",
  Labelle:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Labelle_QC.JPG/1280px-Labelle_QC.JPG",
  "Val-des-Lacs":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Val-des-Lacs_QC_1.JPG/1280px-Val-des-Lacs_QC_1.JPG",
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Retourne la photo de la ville, ou null si la ville n'en a pas encore. */
export function photoVille(ville: string | null | undefined): string | null {
  if (!ville) return null;
  const cle = ville.trim();
  if (PHOTOS_VILLES[cle]) return PHOTOS_VILLES[cle];
  const trouve = Object.keys(PHOTOS_VILLES).find((v) => norm(v) === norm(cle));
  return trouve ? PHOTOS_VILLES[trouve] : null;
}

// Photo de ville trouvée à la volée sur Wikipédia quand elle n'est pas dans la
// liste ci-dessus. Aucune bibliothèque : simple fetch vers l'API publique de
// Wikipédia (CORS autorisé avec origin=*). Les réponses sont mises en cache en
// mémoire par ville pour ne pas refaire la requête à chaque annonce.

const DELAI_WIKIPEDIA_MS = 3000;
const cacheWikipedia = new Map<string, string | null>();
const requetesEnCours = new Map<string, Promise<string | null>>();

// Les infobox de Wikipédia mettent parfois le drapeau ou les armoiries en
// première image : ce n'est pas une photo de la ville, on l'ignore.
const imageEstUnLogo = (url: string) =>
  /(flag[_-]?of|drapeau|armoiries|blason|coat[_-]?of[_-]?arms|logo|\.svg)/i.test(url);

type ReponsePageImages = {
  query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
};

async function photoSurWikipedia(
  langue: "fr" | "en",
  ville: string,
  signal: AbortSignal,
): Promise<string | null> {
  const params = new URLSearchParams({
    action: "query",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: "200",
    format: "json",
    origin: "*",
    redirects: "1",
    titles: ville,
  });
  const reponse = await fetch(`https://${langue}.wikipedia.org/w/api.php?${params.toString()}`, {
    signal,
  });
  if (!reponse.ok) return null;
  const donnees = (await reponse.json()) as ReponsePageImages;
  for (const page of Object.values(donnees.query?.pages ?? {})) {
    const source = page.thumbnail?.source;
    if (source && !imageEstUnLogo(source)) return source;
  }
  return null;
}

/**
 * Photo de la ville via l'API Wikipédia (français, puis anglais en secours).
 * Retourne null si aucune photo n'est trouvée ou si la requête échoue ou
 * dépasse ~3 secondes. Le résultat (même null) est mis en cache par ville.
 */
export function photoVilleWikipedia(ville: string | null | undefined): Promise<string | null> {
  const cle = ville?.trim();
  if (!cle) return Promise.resolve(null);
  const cleCache = norm(cle);
  if (cacheWikipedia.has(cleCache)) return Promise.resolve(cacheWikipedia.get(cleCache) ?? null);
  const deja = requetesEnCours.get(cleCache);
  if (deja) return deja;

  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), DELAI_WIKIPEDIA_MS);

  const requete = (async () => {
    try {
      const enFrancais = await photoSurWikipedia("fr", cle, controleur.signal);
      if (enFrancais) return enFrancais;
      if (controleur.signal.aborted) return null;
      return await photoSurWikipedia("en", cle, controleur.signal);
    } catch {
      return null;
    } finally {
      clearTimeout(minuteur);
    }
  })().then((photo) => {
    cacheWikipedia.set(cleCache, photo);
    requetesEnCours.delete(cleCache);
    return photo;
  });

  requetesEnCours.set(cleCache, requete);
  return requete;
}
