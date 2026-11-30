# Créer le projet de départ de LOCAUX LOCO, une application québécoise de recherche de logements à...

Créer le projet de départ de LOCAUX LOCO, une application québécoise de recherche de logements à louer.

IDENTITÉ
- Nom exact : LOCAUX LOCO
- Slogan exact : « Se loger, sans virer fou ! »
- Interface entièrement en français québécois naturel. Utiliser « logement », « loyer », « chambres », « animaux acceptés », « propriétaire », « déposer une annonce », montants en dollars canadiens.
- Direction artistique chaleureuse, originale, un peu malicieuse et artisanale : inspiration enseigne de location en bois rouge/rouille, petit duplex ou chalet accueillant entouré de verdure, accents vert forêt/crème/rouge. Éviter le look immobilier corporatif générique, le beige monotone et les illustrations luxueuses.
- Expérience mobile-first impeccable, adaptée aux petits écrans Android, mais aussi ordinateur. Navigation évidente, texte lisible, boutons accessibles, contraste suffisant.

OBJECTIF DU PREMIER JALON
Construire une première version interactive et soignée qui permet de comprendre et tester le parcours de recherche. Il s'agit d'un prototype de départ, pas encore d'un service public ni d'un inventaire réel de logements. Ne pas publier automatiquement.

ÉCRANS ET FONCTIONS
1. Accueil : identité LOCAUX LOCO, barre de recherche par ville/municipalité/MRC/code postal, filtres rapides, bouton « Voir les logements », mise en avant du dépôt d'annonce.
2. Recherche et résultats : cartes de logements avec prix mensuel CAD, municipalité et région/MRC si disponible, nombre de chambres, type de logement, animaux acceptés/refusés/non précisé, petite description, date de publication et état de vérification. Filtres interactifs : loyer min/max, nombre de chambres, type de propriété, animaux, secteur. Tri prix croissant/récent. Bouton favoris sur chaque carte.
3. Fiche détaillée : photos de démonstration clairement fictives, prix, caractéristiques, description, localisation approximative si aucune adresse réelle, source/attribution, date de publication et date de dernière vérification. Bouton pour contacter/voir la source seulement si une URL existe; sinon indiquer clairement « Coordonnées non disponibles dans cette démo ».
4. Favoris : liste des annonces enregistrées, avec possibilité de retirer un favori.
5. Déposer une annonce : formulaire avec titre, type de logement, loyer mensuel, municipalité, MRC/région, nombre de chambres, animaux, description, photos (interface prête, sans stockage payant), coordonnées facultatives et URL/source facultative. Validation des champs et message de confirmation de démonstration. Ne jamais prétendre qu'une annonce est réellement publiée.
6. Navigation simple entre Accueil, Trouver un logement, Favoris et Déposer une annonce.

DONNÉES ET FIABILITÉ
- Ajouter seulement quelques annonces fictives pour démontrer l'interface et les filtres. Marquer chacune de manière visible « ANNONCE FICTIVE — DÉMO » et ne pas présenter ces logements comme disponibles réellement.
- Pour toute donnée inconnue, afficher « Non précisé ». Ne jamais inventer une adresse, un numéro, un statut de disponibilité, l'acceptation des animaux, une date de vérification ou une source.
- Prévoir dans le modèle de données les champs : id, titre, loyer_mensuel_cad, type_logement, chambres, ville, mrc_region, code_postal (facultatif), animaux_statut (oui/non/non précisé), description, photos, source_nom, source_url, date_publication_source, date_derniere_verification, statut_annonce (à vérifier/active/louée/expirée/retirée), est_demo.
- Les informations de provenance et de vérification doivent être visibles sur les fiches. Ne pas afficher de badge « vérifié » à moins qu'une vraie vérification ait eu lieu.
- Préparer une structure maintenable pour ajouter ensuite comptes propriétaires/locataires, alertes, recherches sauvegardées, détection de doublons, modération et collecte de sources autorisées.

CONTRAINTES TECHNIQUES
- Utiliser la stack par défaut Lovable (TypeScript, Tailwind, shadcn/ui et les outils inclus).
- Pour ce premier jalon, privilégier des données de démonstration locales et des interactions fonctionnelles côté interface. Ne pas activer une base cloud, Supabase, géolocalisation, cartes payantes ou services externes sans nécessité.
- Aucun abonnement, API payante, clé secrète ou intégration externe à configurer. Aucun paiement.
- Ne pas faire de scraping, notamment de Facebook Marketplace ou de sites immobiliers. Les futures sources devront être autorisées (API/flux officiels, ententes, soumissions directes ou liens vers les annonces d'origine).
- Ne pas inventer de résultats réels ni de métriques.
- Organiser le code proprement, composants réutilisables, états de chargement/erreur/aucun résultat. Ajouter une courte note visible dans l'espace de démo indiquant que les annonces sont fictives.
- Le résultat doit ressembler à un vrai premier produit testable, pas à une simple page d'atterrissage ou à une maquette statique.

Commencer par construire l'application et ses interactions principales. À la fin, résumer ce qui fonctionne, ce qui reste fictif et les prochaines étapes techniques.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bad5d779-d7af-47fa-8411-db93e5e7c43d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
