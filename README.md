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

## Points à valider avec l'enseignante

- **Contenus** : les leçons et procédures reprennent les mémos et slides fournis (notions 00 à 05). Les procédures des notions **06, 07 et 08** n'étaient pas dans les slides : elles ont été rédigées dans le même format à partir des mémos, à relire.
- **Titre de la notion 6** : la progression indique « Diviser par 10, 100 » ; les mémos et le manuel incluent aussi 1 000, présent au niveau 3.
- **Notion 1** : le niveau 3 ajoute les fractions de dénominateur 2, 4 et 5 (1/2, 3/4, 2/5…) et les fractions supérieures à 1.
- **Notion 8** : les produits ×2, ×0,5, ×10, ×0,1, ×5 viennent du manuel ; le produit décomposé 1,5 × 4 = (1×4) + (0,5×4) (progression) est ajouté au niveau 3.
- **Estimation (notion 3)** : proposée en QCM (4 réponses, avec le niveau de précision indiqué dans la consigne).
- Les énoncés sont tous générés (nombres originaux) : aucun énoncé du manuel n'est recopié.
