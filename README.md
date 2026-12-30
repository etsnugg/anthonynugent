# Site photo Etsnugg Corp

## Lancer le site sur le Mac

Double-clic sur `Démarrer le site.command`, puis ouvrir http://localhost:3000.
Espace admin : http://localhost:3000/admin (la première visite crée le compte).
Fermer la fenêtre du terminal arrête le site.

Node est fourni dans `.outils/`. Avec un Node 22.23.5+ ou 24.22.3+ déjà installé, `npm install` puis `npm run dev` marchent aussi.

## Où sont les choses

- `data/` : base de données, photos d'origine, versions écran, e-mails de test. À sauvegarder, jamais à publier.
- `src/collections/` : contenus de l'espace admin
- `src/app/(frontend)/` : pages du site ; `img/` est la seule sortie des photos
- `src/components/univers/Scenes.tsx` : les sept interactions
- `src/messages/` et `src/contenu/` : textes français et anglais
- `.env` : réglages secrets, jamais à publier

## Avant la mise en ligne

- Brancher le stockage R2 : la dépendance `@payloadcms/storage-s3` est installée, mais la V1 lit les photos sur le disque.
- Créer la migration de base de données (`npm run payload migrate:create`).
- Créer le compte admin avant d'ouvrir le site au public, et placer Cloudflare Access devant `/admin`.
- Compléter « Coordonnées et mentions légales » dans l'admin.
