# Lancer LOCAUX LOCO en ligne

Le code est sur GitHub : https://github.com/Amande-DeGale/locaux-loco

## Option A — Vercel (recommandé, 2 minutes)

1. Va sur https://vercel.com/new
2. Connecte ton compte GitHub (`Amande-DeGale`)
3. Importe le repo **locaux-loco**
4. Laisse les réglages par défaut (Vite / TanStack détectés)
5. Clique **Deploy**

Tu obtiens une URL du type `https://locaux-loco-….vercel.app`.

À chaque `git push` sur `main`, Vercel redéploie automatiquement.

## Option B — Lovable

Si le projet existe encore dans Lovable :

1. Ouvre le projet LOCAUX LOCO
2. Connecte le repo GitHub mis à jour (ou re-importe)
3. Publish / Share

## Option C — En local (développeur)

```bash
git clone https://github.com/Amande-DeGale/locaux-loco.git
cd locaux-loco
npm install
npm run dev
```

Ouvre l’URL affichée (souvent `http://localhost:5173`).

## État actuel de l’app

- Prototype interactif complet (15 annonces démo Québec)
- Recherche, filtres, favoris (appareil)
- Dépôt d’annonce enregistré **localement** sur l’appareil
- Pages À propos et Compte
- **Pas encore** : comptes utilisateurs serveur, base Postgres partagée, messagerie

Prochaine phase technique : Better Auth + base de données.
