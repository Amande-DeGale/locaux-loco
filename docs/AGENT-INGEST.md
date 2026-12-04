# Brancher un agent de collecte (Muse / autre) sur LOCAUX LOCO

L'agent **cherche** les annonces sur le web. Locaux Loco **reçoit** le JSON et l'affiche.
Aucun navigateur Facebook n'est exécuté sur Vercel.

## Variables Vercel

| Variable | Rôle |
|----------|------|
| `DATABASE_URL` | Neon Postgres |
| `INGEST_SECRET` | Secret partagé (≥ 16 car.). Jamais dans le code client. |
| `FEED_URL` | Optionnel — URL JSON tirée par le cron quotidien |
| `CRON_SECRET` | Optionnel — si Vercel envoie un Bearer distinct |

## Endpoint

```
POST https://locaux-loco.vercel.app/api/ingest
Authorization: Bearer <INGEST_SECRET>
Content-Type: application/json
```

## Exemple de corps (clés anglaises — Muse)

```json
{
  "items": [
    {
      "title": "4 ½ à louer",
      "rent": 1250,
      "city": "Trois-Rivières",
      "region": "Mauricie",
      "type": "appartement",
      "bedrooms": 2,
      "sourceName": "Facebook Marketplace",
      "sourceUrl": "https://www.facebook.com/marketplace/item/EXAMPLE",
      "publishedAt": "2026-12-01T12:00:00Z",
      "collectedAt": "2026-12-03T08:00:00Z"
    }
  ]
}
```

- Max **100** annonces par requête.
- Dédoublonnage par `sourceUrl` (mise à jour si déjà connue).
- Annonces externes : **pas** de description ni de photos stockées ; le bouton « Voir l'annonce originale » pointe vers `sourceUrl`.
- Régions : les 17 régions admin du Québec sont reconnues ; toute municipalité est acceptée (pas de liste fermée de villes).

## Cron

`vercel.json` appelle `GET /api/ingest` tous les jours à 12:00 UTC.
Sans `FEED_URL`, le GET renvoie seulement le statut (nombre d'annonces actives).

## Checklist Muse

1. Générer un secret : `openssl rand -hex 24`
2. L'ajouter dans Vercel → Settings → Environment Variables → `INGEST_SECRET`
3. Dans Muse : header `Authorization: Bearer …` + POST quotidien du lot
4. Vérifier : `GET /api/ingest` avec le même secret → `activeListings`
