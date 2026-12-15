import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { type Annonce } from "../data/listings";
import {
  loadLocalListings,
  removeLocalListing,
  saveLocalListing,
  type NouvelleAnnonceInput,
} from "../lib/local-listings";

type Ctx = {
  /** Annonces locales + 1re page serveur (récentes) + annonces récupérées par id. */
  all: Annonce[];
  /** Annonces locales (cet appareil) seulement. */
  local: Annonce[];
  ready: boolean;
  /** Secteurs distincts des annonces actives (filtre Secteur). */
  secteurs: string[];
  addLocal: (input: NouvelleAnnonceInput) => Annonce;
  removeLocal: (id: string) => void;
  getById: (id: string) => Annonce | null;
  /** Récupère des annonces serveur par ids (fiches directes, favoris) et les met en cache. */
  fetchByIds: (ids: string[]) => Promise<void>;
  refreshServer: () => Promise<void>;
};

const ListingsCtx = createContext<Ctx | null>(null);

const PAGE_SIZE = 50;

export function ListingsProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<Annonce[]>([]);
  const [server, setServer] = useState<Annonce[]>([]);
  const [fetched, setFetched] = useState<Annonce[]>([]);
  const [secteurs, setSecteurs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  // Ids déjà connus (local + serveur + récupérés) : évite les allers-retours inutiles.
  const knownRef = useRef<Set<string>>(new Set());

  const refreshServer = useCallback(async () => {
    try {
      // Une seule page : les 50 plus récentes suffisent pour l'accueil.
      // La recherche (/logements) interroge l'API avec ses propres filtres.
      const res = await fetch(`/api/listings?page=1&pageSize=${PAGE_SIZE}`, { credentials: "include" });
      if (!res.ok) return;
      const json = (await res.json()) as { items?: Annonce[] };
      if (!Array.isArray(json.items)) return;
      for (const a of json.items) knownRef.current.add(a.id);
      setServer(json.items);
    } catch {
      /* hors ligne ou API pas encore déployée */
    }
  }, []);

  const fetchByIds = useCallback(async (ids: string[]) => {
    const toFetch = [...new Set(ids)].filter(
      (id) => id && !id.startsWith("local-") && !id.startsWith("demo-") && !knownRef.current.has(id),
    );
    if (toFetch.length === 0) return;
    try {
      const res = await fetch(`/api/listings?ids=${toFetch.map(encodeURIComponent).join(",")}`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const json = (await res.json()) as { items?: Annonce[] };
      if (!Array.isArray(json.items) || json.items.length === 0) return;
      for (const a of json.items) knownRef.current.add(a.id);
      setFetched((prev) => {
        const map = new Map(prev.map((a) => [a.id, a]));
        for (const a of json.items!) map.set(a.id, a);
        return Array.from(map.values());
      });
    } catch {
      /* hors ligne : la fiche affichera « n'existe pas » */
    }
  }, []);

  useEffect(() => {
    const initial = loadLocalListings();
    setLocal(initial);
    for (const a of initial) knownRef.current.add(a.id);
    void fetch("/api/secteurs", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j && Array.isArray(j.secteurs)) setSecteurs(j.secteurs);
      })
      .catch(() => undefined);
    void refreshServer().finally(() => setReady(true));
  }, [refreshServer]);

  const all = useMemo(() => {
    const map = new Map<string, Annonce>();
    for (const a of local) map.set(a.id, a);
    for (const a of server) map.set(a.id, a);
    for (const a of fetched) map.set(a.id, a);
    return Array.from(map.values()).sort((a, b) =>
      (b.date_publication_source ?? "").localeCompare(a.date_publication_source ?? ""),
    );
  }, [local, server, fetched]);

  const addLocal = useCallback((input: NouvelleAnnonceInput) => {
    const created = saveLocalListing(input);
    knownRef.current.add(created.id);
    setLocal(loadLocalListings());
    return created;
  }, []);

  const removeLocal = useCallback((id: string) => {
    removeLocalListing(id);
    knownRef.current.delete(id);
    setLocal(loadLocalListings());
  }, []);

  const getById = useCallback((id: string) => all.find((a) => a.id === id) ?? null, [all]);

  return (
    <ListingsCtx.Provider
      value={{ all, local, ready, secteurs, addLocal, removeLocal, getById, fetchByIds, refreshServer }}
    >
      {children}
    </ListingsCtx.Provider>
  );
}

export function useListings() {
  const c = useContext(ListingsCtx);
  if (!c) throw new Error("useListings hors ListingsProvider");
  return c;
}
