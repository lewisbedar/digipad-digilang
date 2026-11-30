# Digipad pour DigiLang (« Mur », Board DigiLang)

Ce dépôt est une copie de [Digipad](https://codeberg.org/ladigitale/digipad), logiciel libre de
[La Digitale](https://ladigitale.dev) publié sous licence AGPL-3.0. Il fait tourner
`https://board.digilang.fr`, où les enseignants de DigiLang créent leurs murs (outil « Mur » de DigiLang).

- `master` : copie fidèle de Digipad (La Digitale), sans modification.
- `digilang` : nos modifications, déployées sur le serveur. Ce code source modifié est public (article 13 de l'AGPL) ;
  chaque mur affiche « Propulsé par Digipad, logiciel libre (AGPL) de La Digitale » et un lien vers ce dépôt.

## Ce que change la branche `digilang`

- Couleurs de DigiLang : `#00ced1` → teal `#1F7A70`, `#d1245e` → terracotta `#C7431D`, `#001d1d` → teal foncé
  `#17605A` en fond et encre `#1f2937` en texte, en-tête `#242f3d` → teal, barre de gauche `#2c2d30` → teal foncé.
  Texte blanc sur les boutons devenus teal (contraste AA), icône de déconnexion `#FFC9BC` et icônes désactivées `#9FC3BD` sur la barre foncée.
- Police Figtree (SIL OFL, `public/fonts/Figtree-*.woff2`) à la place de Mona Sans et Roboto Slab.
- Logo de DigiLang qui remplit la case du coin, entre l'en-tête et la barre de gauche (`public/img/digilang.png`), favicon et icônes de l'application (`public/img/icones`),
  image de partage `public/img/digilang-og.png`, `manifest.json` (« Board DigiLang »).
- Titres d'onglet « … - DigiLang » au lieu de « … - Digipad by La Digitale », métadonnées.
- Fond uni `#F4F6F5` pour un nouveau mur (`server/fonctions-db.js`) ; les fonds de Digipad restent proposés.
- Mention de La Digitale et lien vers le code source dans le menu des paramètres du mur (enseignant) et dans le menu
  des langues (élèves) : `.credit-digilang` dans `pages/p/pad.html` et `pad.css`, clé `creditDigipad` dans
  `renderer/lang/*.json`.
- **Insérer une activité DigiLang** (fenêtre « Ajouter une capsule », administrateur du mur seulement) : bouton « Insérer une activité DigiLang »
  (`#ajouter-activite` dans `pages/p/pad.html`) qui liste les activités de l'enseignant lues sur `${VITE_DIGILANG_URL}/api/mur/activites` (navigateur de
  l'enseignant, cookie de session de DigiLang) et place la page élève `/s/CODE` dans la capsule (données et `activitesFiltrees` dans `pages/p/pad.js` ;
  méthodes `ouvrirActivitesDigilang`, `chargerActivitesDigilang`, `insererActiviteDigilang` dans `pages/p/pad/medias.js`, remise à zéro dans
  `supprimerLien` (même fichier) et `fermerModaleBloc` (`pages/p/pad/blocs.js`) ; depuis la version 1.6.5, `pad.js` est découpé en modules ; textes `insererActiviteDigilang`… dans `renderer/lang/*.json`). Variable `VITE_DIGILANG_URL` (sans elle, pas de bouton) ;
  `server/routes.js` ajoute cette origine à `connect-src`.

- **Version pour DigiLang** : `GET /version` rend `{"version": "…"}` (celle de `package.json`), sans session ni cookie
  (`server/routes.js`). Le poste de commandement de DigiLang la lit pour ses mises à jour des logiciels.

## Mettre à jour Digipad

Dernière mise à jour : **1.6.5** (30 novembre 2026). Les couleurs de La Digitale se remplacent mécaniquement dans tout le code (pas seulement les
zones en conflit) : `#00ced1` → `#1F7A70`, `#d1245e` → `#C7431D`, `#2c2d30` → `#17605A`, `#001d1d` → `#17605A` pour un fond et `#1f2937` sinon,
`#242f3d` → `#1F7A70` sauf la couleur par défaut d'une capsule (`couleur: '#242f3d'` de `pages/p/pad.js`) et `static/export/css/main.css`.
Puis vérifier les titres (« … - DigiLang », « Board DigiLang »), `#deconnexion` (`#FFC9BC`) et `.credit-digilang` dans `pages/p/pad.css`.
Sous Windows, `npm ci` refuse `eiows` (serveur Linux seulement) : `npm ci --force --ignore-scripts` suffit pour `npx vike build`.


```
git remote add upstream https://codeberg.org/ladigitale/digipad.git
git fetch upstream
git checkout master
git merge --ff-only upstream/master
git checkout digilang
git merge master
```

En cas de conflit, garder la version de La Digitale puis réappliquer le changement décrit ci-dessus. Vérifier ensuite
`npx vike build`, puis déployer sur le VPS (`docs/vps/04-digilang-board.md` dans le dépôt DigiLang).
