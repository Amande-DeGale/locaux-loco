import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { TYPES_LOGEMENT } from "../data/listings";

export const Route = createFileRoute("/deposer")({
  head: () => ({
    meta: [
      { title: "Déposer une annonce — LOCAUX LOCO" },
      { name: "description", content: "Déposez une annonce de logement à louer (démo)." },
      { property: "og:title", content: "Déposer une annonce — LOCAUX LOCO" },
      { property: "og:description", content: "Déposez une annonce de logement à louer (démo)." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Deposer,
});

const schema = z.object({
  titre: z.string().trim().min(5, "Au moins 5 caractères").max(100, "100 caractères max."),
  type: z.string().min(1, "Choisissez un type"),
  loyer: z.coerce.number({ message: "Montant invalide" }).int("Montant entier").min(100, "Minimum 100 $").max(20000, "Maximum 20 000 $"),
  ville: z.string().trim().min(2, "Municipalité requise").max(80),
  mrc: z.string().trim().max(80),
  chambres: z.coerce.number().int().min(0, "Invalide").max(10, "Maximum 10"),
  animaux: z.enum(["oui", "non", "non précisé"]),
  description: z.string().trim().min(20, "Au moins 20 caractères").max(2000, "2000 caractères max."),
  contact: z.string().trim().max(150),
  url: z.union([z.literal(""), z.string().trim().url("Adresse web invalide").max(500)]),
});

const sel = "mt-1 h-11 w-full rounded-md border border-input bg-card px-3 text-base";

function Deposer() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  if (done)
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <h1 className="font-display text-3xl font-extrabold">Merci ! (démonstration)</h1>
        <p className="mt-3 rounded-lg bg-demo p-4 font-semibold text-demo-foreground">
          Votre annonce n'a PAS été publiée ni enregistrée : ce formulaire est une démo. La mise en ligne réelle viendra
          avec les comptes propriétaires et la modération.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={() => { setDone(false); setPhotos([]); }}>Remplir à nouveau</Button>
          <Button variant="outline" asChild><Link to="/logements">Voir les logements</Link></Button>
        </div>
      </div>
    );

  const F = ({ id, label, children }: { id: string; label: string; children: React.ReactNode }) => (
    <div>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {errors[id] && <p className="mt-1 text-sm font-semibold text-destructive">{errors[id]}</p>}
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="font-display text-3xl font-extrabold">Déposer une annonce</h1>
      <p className="mt-1 text-sm text-muted-foreground">Démo : rien n'est publié ni conservé.</p>
      <form
        noValidate
        className="mt-6 space-y-4 rounded-xl border-2 border-border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          const r = schema.safeParse(data);
          if (!r.success) {
            const errs: Record<string, string> = {};
            for (const i of r.error.issues) { const k = String(i.path[0]); if (!errs[k]) errs[k] = i.message; }
            setErrors(errs);
            return;
          }
          setErrors({});
          setDone(true);
        }}
      >
        <F id="titre" label="Titre *"><Input id="titre" name="titre" maxLength={100} className="mt-1 h-11" /></F>
        <div className="grid gap-4 sm:grid-cols-2">
          <F id="type" label="Type de logement *">
            <select id="type" name="type" className={sel} defaultValue="">
              <option value="">Choisir…</option>
              {TYPES_LOGEMENT.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </F>
          <F id="loyer" label="Loyer mensuel ($ CA) *"><Input id="loyer" name="loyer" type="number" inputMode="numeric" className="mt-1 h-11" /></F>
          <F id="ville" label="Municipalité *"><Input id="ville" name="ville" maxLength={80} className="mt-1 h-11" /></F>
          <F id="mrc" label="MRC / région"><Input id="mrc" name="mrc" maxLength={80} className="mt-1 h-11" /></F>
          <F id="chambres" label="Nombre de chambres *"><Input id="chambres" name="chambres" type="number" min={0} defaultValue={1} className="mt-1 h-11" /></F>
          <F id="animaux" label="Animaux">
            <select id="animaux" name="animaux" className={sel} defaultValue="non précisé">
              <option value="oui">Acceptés</option><option value="non">Refusés</option><option value="non précisé">Non précisé</option>
            </select>
          </F>
        </div>
        <F id="description" label="Description *"><Textarea id="description" name="description" maxLength={2000} rows={5} className="mt-1" /></F>
        <F id="photos" label="Photos (aperçu local, non envoyées)">
          <Input id="photos" type="file" accept="image/*" multiple className="mt-1"
            onChange={(e) => setPhotos(Array.from(e.target.files ?? []).slice(0, 6).map((f) => URL.createObjectURL(f)))} />
          {photos.length > 0 && (
            <div className="mt-2 grid grid-cols-3 gap-2">
              {photos.map((p) => <img key={p} src={p} alt="Aperçu" className="aspect-square rounded object-cover" />)}
            </div>
          )}
        </F>
        <F id="contact" label="Coordonnées (facultatif)"><Input id="contact" name="contact" maxLength={150} className="mt-1 h-11" /></F>
        <F id="url" label="URL de l'annonce d'origine (facultatif)"><Input id="url" name="url" type="url" maxLength={500} className="mt-1 h-11" /></F>
        <Button type="submit" className="h-12 w-full bg-accent font-bold text-accent-foreground hover:bg-accent/90">
          Envoyer (démo)
        </Button>
      </form>
    </div>
  );
}
