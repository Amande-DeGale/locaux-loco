import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { z } from "zod";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { SketchSelect } from "../components/ui/sketch-select";
import { Textarea } from "../components/ui/textarea";
import { TYPES_LOGEMENT, type AnimauxStatut, type TypeLogement } from "../data/listings";
import { useListings } from "../hooks/use-listings";
import { useSession } from "../lib/auth-client";

export const Route = createFileRoute("/deposer")({
  head: () => ({
    meta: [
      { title: "Déposer une annonce — LOCAUX LOCO" },
      {
        name: "description",
        content: "Déposez une annonce de logement à louer sur LOCAUX LOCO.",
      },
    ],
  }),
  component: Deposer,
});

const schema = z.object({
  titre: z.string().trim().min(5, "Au moins 5 caractères").max(100, "100 caractères max."),
  type: z.string().min(1, "Choisissez un type"),
  loyer: z.coerce
    .number({ message: "Montant invalide" })
    .int("Montant entier")
    .min(100, "Minimum 100 $")
    .max(20000, "Maximum 20 000 $"),
  ville: z.string().trim().min(2, "Municipalité requise").max(80),
  mrc: z.string().trim().max(80),
  chambres: z.coerce.number().int().min(0, "Invalide").max(10, "Maximum 10"),
  animaux: z.enum(["oui", "non", "non précisé"]),
  description: z
    .string()
    .trim()
    .min(20, "Au moins 20 caractères")
    .max(2000, "2000 caractères max."),
  contact: z.string().trim().max(150),
  url: z.union([z.literal(""), z.string().trim().url("Adresse web invalide").max(500)]),
});

function Deposer() {
  const { addLocal, refreshServer } = useListings();
  const navigate = useNavigate();
  const { data: session, isPending: sessionLoading } = useSession();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [onServer, setOnServer] = useState(false);

  if (createdId)
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <h1 className="font-display text-3xl font-black md:text-4xl">Annonce enregistrée</h1>
        <p className="sketch-card mt-5 bg-card p-5 text-sm leading-relaxed">
          {onServer ? (
            <>
              Publiée sur le <strong>serveur</strong> (base Neon). Visible pour les autres
              utilisateurs.
            </>
          ) : (
            <>
              Conservée <strong>sur cet appareil</strong> seulement. Connecte-toi pour publier sur
              le serveur.
            </>
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link to="/logements/$id" params={{ id: createdId }}>
              Voir mon annonce
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/logements">Tous les logements</Link>
          </Button>
          <Button variant="ghost" onClick={() => setCreatedId(null)}>
            En déposer une autre
          </Button>
        </div>
      </div>
    );

  const F = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
    <div>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {errors[id] && <p className="mt-1 text-sm font-semibold text-destructive">{errors[id]}</p>}
    </div>
  );

  const loggedIn = !!session?.user;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="font-display text-3xl font-black md:text-4xl">Déposer une annonce</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {sessionLoading ? (
          "Vérification de la session…"
        ) : loggedIn ? (
          "Connectée — l'annonce sera enregistrée sur le serveur."
        ) : (
          <>
            Pas connectée : enregistrement local seulement.{" "}
            <Link
              to="/connexion"
              className="font-bold text-accent underline-offset-4 hover:underline"
            >
              Se connecter
            </Link>
          </>
        )}
      </p>
      <form
        noValidate
        className="sketch-card paper-grain mt-6 space-y-4 bg-card p-5 md:p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setFormError(null);
          const data = Object.fromEntries(new FormData(e.currentTarget));
          const r = schema.safeParse(data);
          if (!r.success) {
            const errs: Record<string, string> = {};
            for (const i of r.error.issues) {
              const k = String(i.path[0]);
              if (!errs[k]) errs[k] = i.message;
            }
            setErrors(errs);
            return;
          }
          setErrors({});
          const v = r.data;
          setPending(true);
          try {
            if (loggedIn) {
              const res = await fetch("/api/listings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                  titre: v.titre,
                  type: v.type,
                  loyer: v.loyer,
                  ville: v.ville,
                  mrc: v.mrc,
                  chambres: v.chambres,
                  animaux: v.animaux,
                  description: v.description,
                  url: v.url,
                }),
              });
              const json = (await res.json()) as { item?: { id: string }; error?: string };
              if (!res.ok || !json.item) {
                setFormError(json.error ?? "Publication serveur impossible.");
                return;
              }
              await refreshServer();
              setOnServer(true);
              setCreatedId(json.item.id);
              void navigate({ to: "/logements/$id", params: { id: json.item.id } });
              return;
            }

            const created = addLocal({
              titre: v.titre,
              type: v.type as TypeLogement,
              loyer: v.loyer,
              ville: v.ville,
              mrc: v.mrc,
              chambres: v.chambres,
              animaux: v.animaux as AnimauxStatut,
              description: v.description,
              contact: v.contact,
              url: v.url,
            });
            setOnServer(false);
            setCreatedId(created.id);
            void navigate({ to: "/logements/$id", params: { id: created.id } });
          } catch (err) {
            setFormError(err instanceof Error ? err.message : "Erreur réseau.");
          } finally {
            setPending(false);
          }
        }}
      >
        <F id="titre" label="Titre *">
          <Input id="titre" name="titre" maxLength={100} className="mt-1 h-11" />
        </F>
        <div className="grid gap-4 sm:grid-cols-2">
          <F id="type" label="Type de logement *">
            <SketchSelect id="type" name="type" className="mt-1.5" defaultValue="">
              <option value="">Choisir…</option>
              {TYPES_LOGEMENT.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </SketchSelect>
          </F>
          <F id="loyer" label="Loyer mensuel ($ CA) *">
            <Input
              id="loyer"
              name="loyer"
              type="number"
              inputMode="numeric"
              className="mt-1 h-11"
            />
          </F>
          <F id="ville" label="Municipalité *">
            <Input id="ville" name="ville" maxLength={80} className="mt-1 h-11" />
          </F>
          <F id="mrc" label="MRC / région">
            <Input id="mrc" name="mrc" maxLength={80} className="mt-1 h-11" />
          </F>
          <F id="chambres" label="Nombre de chambres *">
            <Input
              id="chambres"
              name="chambres"
              type="number"
              min={0}
              defaultValue={1}
              className="mt-1 h-11"
            />
          </F>
          <F id="animaux" label="Animaux">
            <SketchSelect id="animaux" name="animaux" className="mt-1.5" defaultValue="non précisé">
              <option value="oui">Acceptés</option>
              <option value="non">Refusés</option>
              <option value="non précisé">Non précisé</option>
            </SketchSelect>
          </F>
        </div>
        <F id="description" label="Description *">
          <Textarea
            id="description"
            name="description"
            maxLength={2000}
            rows={5}
            className="mt-1"
          />
        </F>
        <F id="contact" label="Coordonnées (facultatif)">
          <Input id="contact" name="contact" maxLength={150} className="mt-1 h-11" />
        </F>
        <F id="url" label="URL de l'annonce d'origine (facultatif)">
          <Input id="url" name="url" type="url" maxLength={500} className="mt-1 h-11" />
        </F>
        {formError && (
          <p className="sketch-radius border-2 border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-bold text-destructive">
            {formError}
          </p>
        )}
        <Button type="submit" className="h-12 w-full text-base" disabled={pending}>
          {pending
            ? "Enregistrement…"
            : loggedIn
              ? "Publier sur le serveur"
              : "Enregistrer sur cet appareil"}
        </Button>
      </form>
    </div>
  );
}
