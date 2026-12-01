import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ANNONCES_DEMO, type Annonce } from "../data/listings";
import { loadLocalListings, saveLocalListing, type NouvelleAnnonceInput } from "../lib/local-listings";

type Ctx = {
  all: Annonce[];
  ready: boolean;
  addLocal: (input: NouvelleAnnonceInput) => Annonce;
  getById: (id: string) => Annonce | null;
};

const ListingsCtx = createContext<Ctx | null>(null);

export function ListingsProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<Annonce[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocal(loadLocalListings());
    setReady(true);
  }, []);

  const all = useMemo(() => {
    const ids = new Set(local.map((a) => a.id));
    return [...local, ...ANNONCES_DEMO.filter((a) => !ids.has(a.id))];
  }, [local]);

  const addLocal = useCallback((input: NouvelleAnnonceInput) => {
    const created = saveLocalListing(input);
    setLocal(loadLocalListings());
    return created;
  }, []);

  const getById = useCallback((id: string) => all.find((a) => a.id === id) ?? null, [all]);

  return (
    <ListingsCtx.Provider value={{ all, ready, addLocal, getById }}>{children}</ListingsCtx.Provider>
  );
}

export function useListings() {
  const c = useContext(ListingsCtx);
  if (!c) throw new Error("useListings hors ListingsProvider");
  return c;
}
