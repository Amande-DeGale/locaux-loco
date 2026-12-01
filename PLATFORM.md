# LOCAUX LOCO — Plateforme officielle

Transformation du prototype en service réel.  
**Règle** : aucune fonction cœur simulée (auth, annonces partagées, messagerie).

## Phases

| Phase | Contenu | État |
|------|---------|------|
| **1** | Postgres, schéma, Better Auth, API annonces | **En cours** |
| 2 | CRUD annonces propriétaire, photos, modération | À faire |
| 3 | Recherche avancée, pagination, géo | À faire |
| 4 | Favoris compte + alertes courriel | À faire |
| 5 | Messagerie sécurisée | À faire |
| 6 | Admin / signalements | À faire |
| 7 | Revenus / Stripe (optionnel) | À faire |
| 8 | Sécurité, tests, SEO, déploiement prod | À faire |

## Prérequis Phase 1

1. Compte **Neon** (ou autre Postgres) → copier `DATABASE_URL`
2. Générer un secret : `openssl rand -base64 32` → `BETTER_AUTH_SECRET`
3. Copier `.env.example` → `.env` et remplir
4. Installer + migrer :

```bash
npm install
npx drizzle-kit push
npm run dev
```

## Fichiers Phase 1

- `src/db/schema.ts` — users, sessions, listings, favorites, messages, audit
- `src/db/index.ts` — connexion (échoue si pas de DATABASE_URL)
- `src/lib/auth.ts` / `auth-client.ts` — Better Auth
- `src/server/listings.ts` — lecture/écriture annonces en base
- `drizzle.config.ts`, `.env.example`

## Prototype vs officiel

| | Prototype (fait) | Officiel (cible) |
|--|------------------|------------------|
| Annonces | Démo + localStorage | PostgreSQL uniquement |
| Favoris | Appareil | Compte utilisateur |
| Compte | Page placeholder | Auth réelle |
| Dépôt | Local appareil | Publier → modération |

L'UI visuelle validée est **conservée**. Les sources de données passent progressivement au serveur.

## Loi 25 (Québec)

- Minimiser les données personnelles
- Journal `audit_log` pour actions admin
- Consentement communications (à brancher avec les alertes)
- Droit de suppression de compte (`user.deletedAt` + cascade)

## Déploiement

Voir aussi `DEPLOY.md`. Sur Vercel/Netlify, définir les variables d'environnement du `.env.example`.
