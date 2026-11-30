import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const KEY = "locaux-loco-favoris";
type Ctx = { ids: string[]; ready: boolean; toggle: (id: string) => void; has: (id: string) => boolean };
const FavCtx = createContext<Ctx | null>(null);

// Favoris gardés dans le navigateur pour ce prototype (à migrer vers les comptes plus tard).
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setIds(JSON.parse(raw) as string[]);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);
  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  return <FavCtx.Provider value={{ ids, ready, toggle, has }}>{children}</FavCtx.Provider>;
}

export function useFavorites() {
  const c = useContext(FavCtx);
  if (!c) throw new Error("useFavorites hors FavoritesProvider");
  return c;
}
