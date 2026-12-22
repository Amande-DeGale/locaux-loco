// Modèle d'annonce. Champs inconnus = null (affichés « Non précisé »).
// Prêt pour une future source de données (Lovable Cloud, flux autorisés).
export type TypeLogement = "appartement" | "maison" | "duplex" | "chalet" | "chambre" | "condo";
export type AnimauxStatut = "oui" | "non" | "non précisé";
export type StatutAnnonce = "à vérifier" | "active" | "louée" | "expirée" | "retirée";

export interface Annonce {
  id: string;
  titre: string;
  loyer_mensuel_cad: number | null;
  type_logement: TypeLogement | null;
  chambres: number | null;
  ville: string | null;
  mrc_region: string | null;
  code_postal: string | null;
  animaux_statut: AnimauxStatut;
  description: string | null;
  photos: string[]; // vide = photos fictives générées à l'affichage
  source_nom: string | null;
  source_url: string | null;
  date_publication_source: string | null; // ISO
  date_derniere_verification: string | null; // ISO, null tant qu'aucune vraie vérification
  statut_annonce: StatutAnnonce;
  est_demo: boolean;
}

export const TYPES_LOGEMENT: { value: TypeLogement; label: string }[] = [
  { value: "appartement", label: "Appartement" },
  { value: "maison", label: "Maison" },
  { value: "duplex", label: "Duplex" },
  { value: "chalet", label: "Chalet" },
  { value: "condo", label: "Condo" },
  { value: "chambre", label: "Chambre" },
];

export const typeLabel = (t: TypeLogement | null) =>
  TYPES_LOGEMENT.find((x) => x.value === t)?.label ?? "Non précisé";

const SOURCE_DEMO = "Données de démonstration LOCAUX LOCO";

export const ANNONCES_DEMO: Annonce[] = [
  {
    id: "demo-1",
    titre: "4 ½ lumineux dans un duplex avec cour",
    loyer_mensuel_cad: 1150,
    type_logement: "duplex",
    chambres: 2,
    ville: "Sherbrooke",
    mrc_region: "Estrie",
    code_postal: null,
    animaux_statut: "oui",
    description:
      "Logement fictif à l'étage d'un duplex, grande galerie, cour partagée. Sert uniquement à illustrer l'interface.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-24",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-2",
    titre: "Petit chalet 4 saisons près du lac",
    loyer_mensuel_cad: 1400,
    type_logement: "chalet",
    chambres: 2,
    ville: "Saint-Donat",
    mrc_region: "MRC de Matawinie",
    code_postal: null,
    animaux_statut: "non précisé",
    description:
      "Chalet fictif entouré d'arbres, poêle à bois. Exemple de démonstration seulement.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-20",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-3",
    titre: "3 ½ rénové proche du métro",
    loyer_mensuel_cad: 1295,
    type_logement: "appartement",
    chambres: 1,
    ville: "Montréal",
    mrc_region: "Montréal",
    code_postal: null,
    animaux_statut: "non",
    description: "Appartement fictif au 2e étage, cuisine rénovée. Aucune disponibilité réelle.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-27",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-4",
    titre: "Chambre dans une maison partagée",
    loyer_mensuel_cad: 575,
    type_logement: "chambre",
    chambres: 1,
    ville: "Rimouski",
    mrc_region: "Bas-Saint-Laurent",
    code_postal: null,
    animaux_statut: "non précisé",
    description: null,
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: null,
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-5",
    titre: "Maison de ville 3 chambres avec stationnement",
    loyer_mensuel_cad: 1950,
    type_logement: "maison",
    chambres: 3,
    ville: "Lévis",
    mrc_region: "Chaudière-Appalaches",
    code_postal: null,
    animaux_statut: "oui",
    description: "Maison fictive avec cour clôturée. Démonstration des filtres seulement.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-15",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-6",
    titre: "5 ½ dans un triplex, quartier tranquille",
    loyer_mensuel_cad: null,
    type_logement: "duplex",
    chambres: 3,
    ville: "Trois-Rivières",
    mrc_region: "Mauricie",
    code_postal: null,
    animaux_statut: "non",
    description: "Logement fictif au rez-de-chaussée. Loyer non précisé pour montrer ce cas.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-28",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-7",
    titre: "Condo 3½ avec balcon, quartier Villeray",
    loyer_mensuel_cad: 1520,
    type_logement: "condo",
    chambres: 1,
    ville: "Montréal",
    mrc_region: "Montréal",
    code_postal: "H2R 1X4",
    animaux_statut: "non",
    description: "Condo fictif au 4e étage, rangement et balcon. Sert à tester le filtre condo.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-18",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-8",
    titre: "4½ dans un triplex de Hull",
    loyer_mensuel_cad: 1180,
    type_logement: "duplex",
    chambres: 2,
    ville: "Gatineau",
    mrc_region: "Outaouais",
    code_postal: "J8X 2B3",
    animaux_statut: "oui",
    description:
      "Logement fictif près de la rivière, stationnement simple. Démonstration seulement.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-12",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-9",
    titre: "Maison centenaire à Baie-Saint-Paul",
    loyer_mensuel_cad: 1650,
    type_logement: "maison",
    chambres: 3,
    ville: "Baie-Saint-Paul",
    mrc_region: "Charlevoix",
    code_postal: null,
    animaux_statut: "oui",
    description: "Maison fictive avec foyer et grande cuisine. Aucune visite possible.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-08",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-10",
    titre: "Studio meublé au centre-ville de Québec",
    loyer_mensuel_cad: 980,
    type_logement: "appartement",
    chambres: 0,
    ville: "Québec",
    mrc_region: "Capitale-Nationale",
    code_postal: "G1R 4P3",
    animaux_statut: "non",
    description: "Studio fictif, une pièce, tout inclus dans l'exemple. Pas une offre réelle.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-26",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-11",
    titre: "Chalet d'hiver à Mont-Tremblant",
    loyer_mensuel_cad: 2100,
    type_logement: "chalet",
    chambres: 3,
    ville: "Mont-Tremblant",
    mrc_region: "Laurentides",
    code_postal: null,
    animaux_statut: "non précisé",
    description: "Chalet fictif en location annuelle, pas à la semaine. Donnée de démonstration.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-05",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-12",
    titre: "Chambre chez l'habitant à Gaspé",
    loyer_mensuel_cad: 640,
    type_logement: "chambre",
    chambres: 1,
    ville: "Gaspé",
    mrc_region: "Gaspésie",
    code_postal: null,
    animaux_statut: "non",
    description: null,
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-22",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-13",
    titre: "5½ familial à Longueuil",
    loyer_mensuel_cad: 1750,
    type_logement: "appartement",
    chambres: 3,
    ville: "Longueuil",
    mrc_region: "Montérégie",
    code_postal: "J4K 2A1",
    animaux_statut: "oui",
    description:
      "Grand logement fictif, deux salles de bain dans le récit seulement. Rien n'est disponible.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-29",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-14",
    titre: "Duplex avec cour à Joliette",
    loyer_mensuel_cad: 1090,
    type_logement: "duplex",
    chambres: 2,
    ville: "Joliette",
    mrc_region: "Lanaudière",
    code_postal: null,
    animaux_statut: "oui",
    description: "Étage fictif d'un duplex, entrée privée. Exemple pour la région de Lanaudière.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-11",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
  {
    id: "demo-15",
    titre: "Maison de plain-pied à Saguenay",
    loyer_mensuel_cad: 1250,
    type_logement: "maison",
    chambres: 2,
    ville: "Saguenay",
    mrc_region: "Saguenay–Lac-Saint-Jean",
    code_postal: null,
    animaux_statut: "non précisé",
    description: "Maison fictive avec garage. Le loyer montré ne correspond à aucune offre réelle.",
    photos: [],
    source_nom: SOURCE_DEMO,
    source_url: null,
    date_publication_source: "2026-11-16",
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: true,
  },
];

export const SECTEURS = Array.from(
  new Set(ANNONCES_DEMO.map((a) => a.mrc_region).filter((x): x is string => !!x)),
).sort((a, b) => a.localeCompare(b, "fr"));

export function getAnnonce(id: string) {
  return ANNONCES_DEMO.find((a) => a.id === id) ?? null;
}

export const NP = "Non précisé";

export const formatLoyer = (n: number | null) =>
  n == null
    ? NP
    : new Intl.NumberFormat("fr-CA", {
        style: "currency",
        currency: "CAD",
        maximumFractionDigits: 0,
      }).format(n) + " / mois";

export const formatDate = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("fr-CA", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(iso))
    : NP;

export const animauxLabel = (s: AnimauxStatut) =>
  s === "oui" ? "Animaux acceptés" : s === "non" ? "Animaux refusés" : "Animaux : non précisé";

export interface Filtres {
  q?: string;
  min?: number;
  max?: number;
  chambres?: number;
  type?: string;
  animaux?: string;
  secteur?: string;
  tri?: "prix" | "recent";
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export function filtrerAnnonces(list: Annonce[], f: Filtres): Annonce[] {
  let r = list.filter((a) => {
    if (f.q) {
      const hay = norm([a.ville, a.mrc_region, a.code_postal, a.titre].filter(Boolean).join(" "));
      if (!hay.includes(norm(f.q))) return false;
    }
    if (f.min != null && (a.loyer_mensuel_cad == null || a.loyer_mensuel_cad < f.min)) return false;
    if (f.max != null && (a.loyer_mensuel_cad == null || a.loyer_mensuel_cad > f.max)) return false;
    if (f.chambres != null && (a.chambres == null || a.chambres < f.chambres)) return false;
    if (f.type && a.type_logement !== f.type) return false;
    if (f.animaux && a.animaux_statut !== f.animaux) return false;
    if (f.secteur && a.mrc_region !== f.secteur) return false;
    return true;
  });
  if (f.tri === "prix") {
    r = [...r].sort(
      (a, b) => (a.loyer_mensuel_cad ?? Infinity) - (b.loyer_mensuel_cad ?? Infinity),
    );
  } else {
    r = [...r].sort((a, b) =>
      (b.date_publication_source ?? "").localeCompare(a.date_publication_source ?? ""),
    );
  }
  return r;
}
