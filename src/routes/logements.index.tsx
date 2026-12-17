import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { ListingCard } from "../components/app/listing-bits";
import { filtrerAnnonces, TYPES_LOGEMENT, type Annonce, type Filtres } from "../data/listings";
import { useListings } from "../hooks/use-listings";

const PAGE_SIZE = 50;

const num = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined;
};
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 80) : undefined);

export const Route = createFileRoute("/logements/")({
  validateSearch: (s: Record<string, unknown>): Filtres => {
    const out: Filtres = {};
    const q = str(s["q"]), min = num(s["min"]), max = num(s["max"]), ch = num(s["chambres"]);
    const type = str(s["type"]), animaux = str(s["animaux"]), secteur = str(s["secteur"]);
    if (q) out.q = q;
    if (min != null) out.min = min;
    if (max != null) out.max = max;
    if (ch != null) out.chambres = ch;
    if (type) out.type = type;
    if (animaux) out.animaux = animaux;
    if (secteur) out.secteur = secteur;
    if (s["tri"] === "prix") out.tri = "prix";
    return out;
  },
  head: () => ({
    meta: [
      { title: "Trouver un logement — LOCAUX LOCO" },
      { name: "description", content: "Filtrez les logements à louer par loyer, chambres, type, animaux et secteur." },
      { property: "og:title", content: "Trouver un logement — LOCAUX LOCO" },
      { property: "og:description", content: "Filtrez les logements à louer par loyer, chambres, type, animaux et secteur." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Recherche,
});

const selectCls =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-base focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring";

function buildQuery(f: Filtres, page: number) {
  const q = new URLSearchParams();
  q.set("page", String(page));
  q.set("pageSize", String(PAGE_SIZE));
  if (f.q) q.set("q", f.q);
  if (f.min != null) q.set("min", String(f.min));
  if (f.max != null) q.set("max", String(f.max));
  if (f.chambres != null) q.set("chambres", String(f.chambres));
  if (f.type) q.set("type", f.type);
  if (f.animaux) q.set("animaux", f.animaux === "non précisé" ? "non_precise" : f.animaux);
  if (f.secteur) q.set("secteur", f.secteur);
  if (f.tri === "prix") q.set("tri", "prix");
  return q.toString();
}

function Recherche() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [open, setOpen] = useState(false);
  const { local, secteurs } = useListings();

  // Annonces locales (cet appareil) : peu nombreuses, filtrées côté client.
  const localMatches = useMemo(() => filtrerAnnonces(local, search), [local, search]);
  // Annonces serveur : filtrées côté serveur, une page à la fois.
  const [items, setItems] = useState<Annonce[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [erreur, setErreur] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const searchKey = JSON.stringify(search);
  const hasMore = total != null && items.length < total;

  // Requête serveur quand les filtres changent (débounce : loyer tapé chiffre par chiffre).
  useEffect(() => {
    const f: Filtres = JSON.parse(searchKey);
    const ctrl = new AbortController();
    setLoading(true);
    setErreur(false);
    setPage(1);
    const t = setTimeout(() => {
      void fetch(`/api/listings?${buildQuery(f, 1)}`, { credentials: "include", signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((j) => {
          setItems(Array.isArray(j.items) ? j.items : []);
          setTotal(typeof j.total === "number" ? j.total : 0);
        })
        .catch((e) => {
          if (e?.name !== "AbortError") setErreur(true);
        })
        .finally(() => {
          if (!ctrl.signal.aborted) setLoading(false);
        });
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [searchKey, retryTick]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    const f: Filtres = JSON.parse(searchKey);
    const next = page + 1;
    setLoadingMore(true);
    void fetch(`/api/listings?${buildQuery(f, next)}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        if (Array.isArray(j.items)) {
          setItems((prev) => [...prev, ...j.items]);
          setPage(next);
        }
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [loading, loadingMore, hasMore, page, searchKey]);

  // Chargement auto quand on descend vers le bas de la liste.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "600px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loadMore]);

  // Annonces visibles : locales d'abord, puis la page serveur, triées selon le tri choisi.
  const results = useMemo(
    () => filtrerAnnonces([...localMatches, ...items], search.tri ? { tri: search.tri } : {}),
    [localMatches, items, search.tri],
  );
  const nbTotal = total == null ? null : total + localMatches.length;
  const restantes = total == null ? 0 : total - items.length;

  const secteurOptions = useMemo(
    () => (search.secteur && !secteurs.includes(search.secteur) ? [search.secteur, ...secteurs] : secteurs),
    [secteurs, search.secteur],
  );

  const set = (patch: Partial<Record<keyof Filtres, string | number | undefined>>) =>
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next: Record<string, unknown> = { ...prev };
        for (const [k, v] of Object.entries(patch)) {
          if (v === undefined || v === "") delete next[k];
          else next[k] = v;
        }
        return next as Filtres;
      },
    });

  const nbFiltres = (["min", "max", "chambres", "type", "animaux", "secteur", "q"] as const).filter(
    (k) => search[k] !== undefined,
  ).length;

  const filtres = (
    <div className="space-y-4">
      <div>
        <Label htmlFor="f-q">Ville, MRC ou code postal</Label>
        <Input id="f-q" key={search.q ?? ""} defaultValue={search.q ?? ""} maxLength={80} className="mt-1 h-11"
          onBlur={(e) => set({ q: e.target.value.trim() || undefined })}
          onKeyDown={(e) => { if (e.key === "Enter") set({ q: e.currentTarget.value.trim() || undefined }); }} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="f-min">Loyer min ($)</Label>
          <Input id="f-min" type="number" inputMode="numeric" min={0} className="mt-1 h-11" value={search.min ?? ""}
            onChange={(e) => set({ min: num(e.target.value) })} />
        </div>
        <div>
          <Label htmlFor="f-max">Loyer max ($)</Label>
          <Input id="f-max" type="number" inputMode="numeric" min={0} className="mt-1 h-11" value={search.max ?? ""}
            onChange={(e) => set({ max: num(e.target.value) })} />
        </div>
      </div>
      <div>
        <Label htmlFor="f-ch">Chambres</Label>
        <select id="f-ch" className={`${selectCls} mt-1`} value={search.chambres ?? ""} onChange={(e) => set({ chambres: num(e.target.value) })}>
          <option value="">Peu importe</option>
          <option value="1">1 et +</option>
          <option value="2">2 et +</option>
          <option value="3">3 et +</option>
        </select>
      </div>
      <div>
        <Label htmlFor="f-type">Type de logement</Label>
        <select id="f-type" className={`${selectCls} mt-1`} value={search.type ?? ""} onChange={(e) => set({ type: e.target.value })}>
          <option value="">Tous les types</option>
          {TYPES_LOGEMENT.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>
      <div>
        <Label htmlFor="f-an">Animaux</Label>
        <select id="f-an" className={`${selectCls} mt-1`} value={search.animaux ?? ""} onChange={(e) => set({ animaux: e.target.value })}>
          <option value="">Peu importe</option>
          <option value="oui">Animaux acceptés</option>
          <option value="non">Animaux refusés</option>
          <option value="non précisé">Non précisé</option>
        </select>
      </div>
      <div>
        <Label htmlFor="f-sec">Secteur (région / MRC)</Label>
        <select id="f-sec" className={`${selectCls} mt-1`} value={search.secteur ?? ""} onChange={(e) => set({ secteur: e.target.value })}>
          <option value="">Tous les secteurs</option>
          {secteurOptions.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {nbFiltres > 0 && (
        <Button variant="outline" className="w-full" asChild>
          <Link to="/logements" search={search.tri ? { tri: search.tri } : {}}>Effacer les filtres</Link>
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-display text-3xl font-extrabold">Trouver un logement</h1>
      <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden md:block">
          <div className="sticky top-24 rounded-xl border-2 border-border bg-card p-4">
            <h2 className="mb-3 font-bold">Filtres</h2>
            {filtres}
          </div>
        </aside>
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold" aria-live="polite">
              {nbTotal == null
                ? "Chargement des logements…"
                : `${nbTotal} logement${nbTotal > 1 ? "s" : ""}`}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" className="h-11 md:hidden" onClick={() => setOpen(true)}>
                <SlidersHorizontal className="h-4 w-4" /> Filtres{nbFiltres ? ` (${nbFiltres})` : ""}
              </Button>
              <label htmlFor="tri" className="sr-only">Trier</label>
              <select id="tri" className={`${selectCls} w-auto`} value={search.tri ?? "recent"}
                onChange={(e) => set({ tri: e.target.value === "prix" ? "prix" : undefined })}>
                <option value="recent">Plus récents</option>
                <option value="prix">Prix croissant</option>
              </select>
            </div>
          </div>
          {loading && results.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-border bg-card p-8 text-center">
              <p className="font-display text-xl font-bold">Chargement des logements…</p>
            </div>
          ) : erreur && results.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-border bg-card p-8 text-center">
              <p className="font-display text-xl font-bold">Les annonces n'ont pas pu se charger.</p>
              <p className="mt-2 text-muted-foreground">Vérifiez votre connexion et réessayez.</p>
              <Button className="mt-4" onClick={() => setRetryTick((t) => t + 1)}>Réessayer</Button>
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-border bg-card p-8 text-center">
              <p className="font-display text-xl font-bold">Aucun logement ne correspond… pas de panique !</p>
              <p className="mt-2 text-muted-foreground">Essayez d'élargir le loyer ou de retirer un filtre.</p>
              <Button asChild className="mt-4"><Link to="/logements">Voir tous les logements</Link></Button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((a) => <ListingCard key={a.id} a={a} />)}
              </div>
              {hasMore && (
                <div ref={sentinelRef} className="mt-6 text-center">
                  {loadingMore ? (
                    <p className="text-sm text-muted-foreground">Chargement de plus d'annonces…</p>
                  ) : (
                    <Button variant="outline" onClick={loadMore}>
                      Afficher plus ({restantes} restante{restantes > 1 ? "s" : ""})
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Filtres">
          <div className="absolute inset-0 bg-foreground/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-background p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Filtres</h2>
              <button type="button" aria-label="Fermer les filtres" className="flex h-11 w-11 items-center justify-center" onClick={() => setOpen(false)}>
                <X className="h-6 w-6" />
              </button>
            </div>
            {filtres}
            <Button className="mt-4 h-12 w-full bg-accent font-bold text-accent-foreground" onClick={() => setOpen(false)}>
              {nbTotal == null ? "Chargement…" : `Voir ${nbTotal} résultat${nbTotal > 1 ? "s" : ""}`}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
