# Calcul mental CM2

Application web d'entraînement au calcul mental (CM2), construite à partir de la progression, des mémos de leçons et du manuel d'exercices de la classe.

- **Apprendre** : choix d'une ou plusieurs notions → *Je retiens* (leçon) → *Ma méthode* (procédure en 4 étapes) → *Exemple guidé* (modelage pas à pas) → *À toi de jouer* (5 exercices, coup de pouce, 2 essais, correction détaillée).
- **S'entraîner** : choix des notions, nombre d'exercices, difficulté (adaptée à l'élève / 1 / 2 / 3 / mélangée), avec ou sans chronomètre, bilan final et reprise des erreurs.
- **Réviser** : QCM sur les concepts et définitions de chaque leçon (ce qu'il faut savoir avant d'appliquer la procédure) : un ou plusieurs chapitres, 5 à 20 questions, chrono facultatif, explication « À retenir » après chaque réponse, bilan. Banque de questions : `public/js/content/qcm.js`.
- **Option « Avec le boulier »** (S'entraîner et En classe, notions 0, 2, 5, 6, 7, 8) : le nombre de départ n'est plus écrit, il est affiché sur un boulier chinois à 10 tiges (2 boules hautes de 5 + 5 boules basses de 1 par tige, donc 10 unités = 1 dizaine). La virgule se place selon le nombre de décimales ; au niveau 3, une tige peut porter 10 boules ou plus à regrouper. La correction montre le boulier du résultat. Code : `public/js/abacus.js`.
- **En classe** : réglages enseignant (notions, activité *Calculs flash* ou *QCM de concepts*, niveaux 1/2/3 au choix avec affichage côte à côte de 1 à 3 calculs sur la même procédure, nombre d'écrans, temps par calcul ou sans limite) puis affichage plein écran pour le TNI : calculs flash à faire sur ardoise, réponse, méthode, correction imprimable.

Application 100 % statique : pas de serveur, pas de compte, aucune donnée envoyée. La progression de l'élève reste dans son navigateur (`localStorage`).

## Déployer (GitHub + Vercel)

1. Créez un dépôt GitHub (par exemple `calcul-mental-cm2`) et envoyez-y le contenu de ce dossier :
   ```bash
   git init && git add . && git commit -m "Calcul mental CM2"
   git branch -M main
   git remote add origin https://github.com/VOTRE-COMPTE/calcul-mental-cm2.git
   git push -u origin main
   ```
2. Sur [vercel.com](https://vercel.com) : **Add New… → Project**, importez le dépôt.
3. Laissez les réglages par défaut (`vercel.json` indique déjà que le site est dans `public/`, sans commande de build). Cliquez sur **Deploy**.
4. Chaque `git push` sur `main` redéploie le site automatiquement.

Pour tester en local : `npm start` (ou `python3 -m http.server -d public 8080`) puis ouvrir http://localhost:8080.

## Utilisation en classe (TNI)

Dans **En classe**, choisissez les notions et les réglages, puis **Lancer**. Le bouton *Copier le lien de cette séance* donne une adresse à mettre en favori : elle rouvre les mêmes réglages.

| Touche | Action |
|---|---|
| Espace / Entrée | Montrer la réponse, puis calcul suivant |
| ← / → | Calcul précédent / suivant |
| P | Pause du chronomètre |
| + / − (ou ↑ / ↓) | Ajouter / retirer 5 s au calcul en cours (lance un chrono si « sans limite ») |
| M | Voir / masquer la méthode (après la réponse) |
| F | Plein écran |
| Échap | Quitter |

## Structure

```
public/                 site publié
  index.html, css/style.css
  assets/logo.png
  js/
    app.js              routeur + Accueil, Apprendre, S'entraîner
    abacus.js           boulier chinois (dessin SVG, lecture, regroupement)
    qcm.js (content/)   banque de QCM de concepts
    classroom.js        mode En classe (réglages + affichage TNI)
    exercise.js         composant « un exercice » (saisie, feedback, chrono)
    viz.js              bande numérique, tableaux de numération, barres de fractions
    store.js            progression locale
    session.js          fabrication d'une série
    lib.js              décimaux exacts (entiers en millionièmes), mise en forme française
    content/notions.js  TEXTES : leçon, procédure en 4 étapes de chaque notion
    gen/n00.js … n08.js GÉNÉRATEURS d'exercices (3 niveaux) + corrections + pièges
tests/run.mjs           tests automatiques des générateurs
```

### Modifier un texte de leçon
Ouvrez `public/js/content/notions.js` : chaque notion a `retiens` (points, idée clé, pièges) et `procedure` (4 étapes). Le texte est du HTML simple (`<b>`, `<br>`, fractions avec `frac(3, 10)`).

### Ajouter une notion
1. Copier `public/js/gen/n08.js` en `n09.js` : écrire `build()` (un exercice : énoncé, réponse, pièges fréquents avec leur message, solution en étapes, visuel), `random(niveau, rng)` et `model()` (l'exemple guidé).
2. L'enregistrer dans `public/js/gen/index.js` (`GENS`).
3. Ajouter ses textes dans `public/js/content/notions.js`.
4. Ajouter un contrôle indépendant dans `tests/run.mjs` (fonction `indep`), puis `npm test`.

### Tests
`npm test` fabrique 81 000 exercices (9 notions × 3 niveaux × 3 000) et revérifie chaque réponse par un calcul indépendant, ainsi que les pièges, les QCM et la lecture des saisies (`3,4`, `3.40`, `1 248,03`).

## Polices

Les titres (cursive scolaire *Playwrite FR Moderne*) et le texte (*Andika*, conçue pour les lecteurs débutants) sont chargés depuis Google Fonts. Pour un site sans aucun appel à un service tiers (recommandé pour l'école, RGPD) :
1. Télécharger les deux familles (fonts.google.com), convertir en `.woff2` si besoin, les placer dans `public/fonts/`.
2. Dans `public/index.html`, supprimer les trois lignes `<link>` Google Fonts.
3. Ajouter en tête de `public/css/style.css` des règles `@font-face` pointant vers ces fichiers (mêmes noms de familles : `Playwrite FR Moderne` et `Andika`).

Sans les polices, l'application reste utilisable avec les polices cursive et sans-serif du système.

## Espace enseignant (#prof)

Même espace que « Étude de la langue CM2 » : connexion par mot de passe (👁, alerte Verrouillage majuscules, « Rester connectée », « Verrouiller »), manuel PDF,
exercices du manuel un par un avec correction, projection TNI (Espace = question suivante, A = tout, C = correction, ← → = exercice, F = plein écran, Échap),
PDF en 3 mises en page (A4 portrait à la suite, A4 portrait un exercice par page avec verso facultatif, BEX A4 paysage avec correction au verso en cursive bleue sur Seyès).
Lien « 🔒 Espace enseignant » en pied de page. **Étape 1 : chapitres 0 à 2 (exercices 00 à 29).** Chapitres 3 à 8 et pratique délibérée : étapes suivantes.

**Protection (le dépôt GitHub est public).** Les originaux sont dans `prive/` (manuel.pdf, manuel.txt, fabriquer.mjs, exercices.mjs, lecture_bouliers.json), ignoré par git avec `dist/` et `__pycache__/`.
`npm run chiffrer` (AES-256-GCM, PBKDF2-SHA256 310 000 itérations) écrit `public/prof/` ; le mot de passe est affiché en clair à la saisie, confirmé (o/n), 10 caractères minimum, et n'est écrit nulle part.
`npm run verifier` contrôle un mot de passe et que `public/prof/` est bien la version poussée sur GitHub. Après toute modification de `prive/` : `node prive/fabriquer.mjs`, `npm test`, `npm run chiffrer`, puis git.
Tests : `npm test` (Node : fidélité au manuel, chaque réponse recalculée à part, bouliers) et `MDP='…' python3 tests/e2e_prof.py` (navigateur : pas de défilement au TNI, BEX sans débordement, zoom ×1 à ×4, titre rouge, lignes à 0,3 mm, mobile).

## Cas litigieux (étape 1) — À valider
1. **Ex 01** : le boulier du manuel montre 5,9, les calculs f) à j) partent de 5,8. Retenu : 5,8 (le nombre écrit fait foi). Autre possibilité : 5,9 partout.
2. **Ex 07** : boulier 1 238,0 / texte 1 248,0. Retenu : 1 248,0. Autre : 1 238,0.
3. **Ex 09** : boulier 3 830,6 / texte 4 830,6. Retenu : 4 830,6. Autre : 3 830,6.
4. **Ex 19** : a) et b) reprennent l'ex 18 mot pour mot. Variante proposée : 85/10, 305/100, 375/100 (même consigne, même type). Autre : version du manuel (45/10, 205/100, 375/100).
5. **Ex 18 c)** : 125/100 reprend l'ex 17 c). Gardé tel quel (signalé).
6. **Ex 13 c)** : 40/100 = 0,4 ; « 0,40 » affiché en « aussi possible » au TNI (jamais au verso).
7. Titre du chapitre 1 : « Fraction usuelles » corrigé en « Fractions usuelles ».
8. **Bouliers** : les captures du manuel n'ont que 4 billes basses par tige ; ils sont redessinés avec le boulier actuel (5 billes) d'après le nombre lu (planche de contrôle fournie).
9. Ex 04 de la notion de l'appli (multiples ET diviseurs, et 10) : le manuel ne traite que les multiples de 2, 3, 5, 9.

## Chapitres 3 à 8 et pratique délibérée — À valider
10. **Estimation (ch. 3)** — règle retenue (leçon 03, « de 0 à 4 je garde, de 5 à 9 j'augmente de 1 ») : a) à e) on garde le nombre du boulier et on arrondit le nombre ajouté ou retiré (au dixième s'il est < 1, à l'unité sinon) ; f) à j) on arrondit les deux nombres (à l'unité, ou à la dizaine si l'un dépasse 100) ; l'autre précision est donnée en « aussi possible » (à l'unité, pour les nombres > 100).
11. **Exercice 35** — le manuel répète a) à e) dans la 2e colonne (f à j absents) : variante proposée pour f) à j).
12. **Exercice 58** — mêmes trois bouliers que l'exercice 57 : variante 38,4 ; 42,5 ; 46,8.
13. **Exercices 76 et 78** — g) à j) identiques à ceux de 75 et de 77 : variantes proposées.
14. **Exercice 89** — f) à j) identiques à ceux de 81 : variante proposée.
15. **Chapitre 6** — le manuel imprime « Calcule les produits. » pour des divisions : consigne corrigée en « Calcule les quotients. ».
16. **Chapitre 4** — la consigne varie selon l'exercice (multiples de 2, 5, 3 ou 9) ; les questions « Multiple de N ? » sont ajoutées pour projeter la correction nombre par nombre ; le cahier ne recopie que les multiples.
17. **Pratique délibérée A et B** — le manuel n'imprime pas de consigne : « Écris le nombre lu sur le boulier. » (A) et « Inscris le nombre sur le boulier. » (B) sont proposées. B : la correction (verso du BEX) donne la valeur de chacune des 10 tiges, de gauche à droite.
18. **Bouliers** — virgule rouge (ch. 2 et 3) ou trait vert (ch. 5 à 8) seulement là où le manuel en montre un, après la 7e tige ; ch. 4 et pratique A : aucun.

## Tables de multiplication (#tables, #bonus1, #classe-tables) — À valider

Module ajouté sans toucher aux notions : `public/js/tables-core.js` (calcul pur, testé), `public/js/tables.js` (écrans), styles `.tb-*` en fin de `style.css`.

- **Bonus 1 : mémoriser ses tables de multiplication** (`#bonus1`, lien sous le sélecteur d'« Apprendre » et sur l'accueil) : 4 étapes — Je retiens / 11 procédures illustrées (points) / exemple guidé pas à pas / **table de Pythagore à trous**.
- **Table à trous** : tirée au hasard, de 1 à 100 trous au choix (curseur), « Nouvelle table » illimité, Vérifier / Aide (procédure de la case choisie) / Corrigé / Effacer. Présente dans la leçon et dans S'entraîner.
- **S'entraîner → Les tables** (`#tables`) : grille 10 × 10 des progrès (clic = procédure), séance « Apprendre » adaptative (faits ratés ou lents plus souvent, 10/20/30 questions), Défi 60 s. Formats : 7 × 8 = ?, 7 × ? = 56, 56 ÷ 7 = ?.
- **En classe → Tables** (`#classe-tables`) : tables éclair (ardoises, chrono réglable, M = procédure), procédure du jour (étapes à la barre d'espace), mur des tables (table à trous, clic ou Espace pour révéler).
- Progression : uniquement dans le navigateur de l'élève (localStorage), sans compte.

**Procédure retenue par facteur** (le facteur le plus « facile » mène) : 1, 10, 5 (moitié de ×10), 2 (double), 9 (10 × n − n), 3 (2 × n + n), 4 (double du double), 6 (5 × n + n), 8 (doubler trois fois), 7 (5 × n + 2 × n) ; en plus : chiffres du ×9, carré voisin (à partir de 6), moitié puis double.
Seuils : maîtrisé = boîte 3 sur 4 ; réponse « lente » > 4 s (n'avance pas). ×0 exclu.

Modifs hors fichiers nouveaux (liens seulement) : `app.js` (import, 3 routes, liens accueil / Apprendre / S'entraîner), `classroom.js` (1 lien).
Tests : `tests/tables.mjs` (1898 contrôles : chaque équation de chaque procédure des 100 faits recalculée) et `tests/e2e_tables.py` (285 contrôles navigateur : trous 1–100, TNI sans défilement ≥ 16 px à 1024×768, 1280×720, 1366×768, mobile).

## Décisions validées
- Calcul en ligne (boulier + nombre décimal, et tout chapitre de calcul en ligne) : la correction montre le calcul complet, « 2,4 + 0,1 = 2,5 », au TNI et au verso des BEX.
- Pratique délibérée numérotée A1 à A24 et B1 à B24, proposée uniquement dans l'export PDF BEX, jamais à l'affichage TNI.
- Bouliers redessinés avec la cinquième bille unaire inactive.
- Doublons du manuel : une variante du même exercice est proposée (même consigne, même contexte), à valider.

## Points à valider avec l'enseignante

- **Contenus** : les leçons et procédures reprennent les mémos et slides fournis (notions 00 à 05). Les procédures des notions **06, 07 et 08** n'étaient pas dans les slides : elles ont été rédigées dans le même format à partir des mémos, à relire.
- **Titre de la notion 6** : la progression indique « Diviser par 10, 100 » ; les mémos et le manuel incluent aussi 1 000, présent au niveau 3.
- **Notion 1** : le niveau 3 ajoute les fractions de dénominateur 2, 4 et 5 (1/2, 3/4, 2/5…) et les fractions supérieures à 1.
- **Notion 8** : les produits ×2, ×0,5, ×10, ×0,1, ×5 viennent du manuel ; le produit décomposé 1,5 × 4 = (1×4) + (0,5×4) (progression) est ajouté au niveau 3.
- **Estimation (notion 3)** : proposée en QCM (4 réponses, avec le niveau de précision indiqué dans la consigne).
- Les énoncés sont tous générés (nombres originaux) : aucun énoncé du manuel n'est recopié.

## Pont avec « Dans ma classe ! »
Trois changements seulement : `public/js/pont-prof.js` (commun à toutes les applis), `public/js/pont-appli.js` (propre à cette appli) et une ligne d'import dans `public/js/app.js`.
Le pont est inactif quand l'appli est ouverte normalement. Il n'obéit qu'à l'adresse écrite dans `ORIGINES` (`pont-prof.js`), et ne donne les exercices qu'avec le mot de passe de l'espace enseignant, qui n'est enregistré nulle part.
La fiche (PDF, modelage) et la projection d'un exercice sont celles de l'appli : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI » (`#pprint`, `#pplay`) et la classe `.xex`. Garder ces noms si `prof.js` change.
Tests : `node tests/pont.mjs`.
