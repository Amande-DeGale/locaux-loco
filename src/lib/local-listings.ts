import type { Annonce, AnimauxStatut, TypeLogement } from "../data/listings";

const KEY = "locaux-loco-annonces-locales";

export type NouvelleAnnonceInput = {
  titre: string;
  type: TypeLogement;
  loyer: number;
  ville: string;
  mrc: string;
  chambres: number;
  animaux: AnimauxStatut;
  description: string;
  contact: string;
  url: string;
};

function readRaw(): Annonce[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Annonce[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRaw(list: Annonce[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* quota ou mode privé */
  }
}

export function loadLocalListings(): Annonce[] {
  return readRaw();
}

export function saveLocalListing(input: NouvelleAnnonceInput): Annonce {
  const id = `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const today = new Date().toISOString().slice(0, 10);
  const annonce: Annonce = {
    id,
    titre: input.titre,
    loyer_mensuel_cad: input.loyer,
    type_logement: input.type,
    chambres: input.chambres,
    ville: input.ville,
    mrc_region: input.mrc || null,
    code_postal: null,
    animaux_statut: input.animaux,
    description: input.description,
    photos: [],
    source_nom: input.contact
      ? `Annonce locale (${input.contact})`
      : "Annonce locale — cet appareil",
    source_url: input.url || null,
    date_publication_source: today,
    date_derniere_verification: null,
    statut_annonce: "à vérifier",
    est_demo: false,
  };
  const next = [annonce, ...readRaw()];
  writeRaw(next);
  return annonce;
}

export function removeLocalListing(id: string) {
  writeRaw(readRaw().filter((a) => a.id !== id));
}
