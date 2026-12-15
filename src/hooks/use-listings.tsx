import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { type Annonce } from "../data/listings";
import {
  loadLocalListings,
  removeLocalListing,
  saveLocalListing,
  type NouvelleAnnonceInput,
} from "../lib/local-listings";

type Ctx = {
  all: Annonce[];
  ready: boolean;
  addLocal: (input: NouvelleAnnonceInput) => Annonce;
  removeLocal: (id: string) => void;
  getById: (id: string) => Annonce | null;
  refreshServer: () => Promise<void>;
};

const ListingsCtx = createContext<Ctx | null>(null);

export function ListingsProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<Annonce[]>([]);
  const [server, setServer] = useState<Annonce[]>([]);
  const [ready, setReady] = useState(false);

  const refreshServer = useCallback(async () => {
    try {
      // L'API pagine (50 par page max) : charger toutes les pages pour ne rien cacher.
      // Chargement progressif : chaque page réussie est affichée aussitôt, et si une
      // page échoue, on garde les annonces déjà chargées au lieu de tout jeter.
      const allItems: Annonce[] = [];
      let page = 1;
      for (;;) {
        let res: Response;
        try {
          res = await fetch(`/api/listings?page=${page}&pageSize=50`, { credentials: "include" });
        } catch {
          break; // réseau coupé : garder ce qui est déjà chargé
        }
        if (!res.ok) break;
        const json = (await res.json()) as { items?: Annonce[]; total?: number; pageSize?: number };
        if (!Array.isArray(json.items)) break;
        allItems.push(...json.items);
        setServer([...allItems]); // afficher au fur et à mesure
        const pageSize =
          typeof json.pageSize === "number" && json.pageSize > 0 ? json.pageSize : json.items.length;
        const total = typeof json.total === "number" ? json.total : allItems.length;
        if (json.items.length < pageSize || allItems.length >= total) break;
        page += 1;
        if (page > 500) break; // sécurité : 500 × 50 = 25 000 annonces max
      }
    } catch {
      /* hors ligne ou API pas encore déployée */
    }
  }, []);

  useEffect(() => {
    setLocal(loadLocalListings());
    void refreshServer().finally(() => setReady(true));
  }, [refreshServer]);

  const all = useMemo(() => {
    const map = new Map<string, Annonce>();
    for (const a of local) map.set(a.id, a);
    for (const a of server) map.set(a.id, a);
    return Array.from(map.values()).sort((a, b) =>
      (b.date_publication_source ?? "").localeCompare(a.date_publication_source ?? ""),
    );
  }, [local, server]);

  const addLocal = useCallback((input: NouvelleAnnonceInput) => {
    const created = saveLocalListing(input);
    setLocal(loadLocalListings());
    return created;
  }, []);

  const removeLocal = useCallback((id: string) => {
    removeLocalListing(id);
    setLocal(loadLocalListings());
  }, []);

  const getById = useCallback((id: string) => all.find((a) => a.id === id) ?? null, [all]);

  return (
    <ListingsCtx.Provider value={{ all, ready, addLocal, removeLocal, getById, refreshServer }}>
      {children}
    </ListingsCtx.Provider>
  );
}

export function useListings() {
  const c = useContext(ListingsCtx);
  if (!c) throw new Error("useListings hors ListingsProvider");
  return c;
}
