// Contenus pédagogiques : leçon (« Je retiens »), procédure en 4 étapes, mémo.
// À modifier librement : le texte est du HTML simple (<b>, <i>, fractions via frac()).
// Les exemples modelés et les exercices sont fabriqués par les générateurs (js/gen/nXX.js).
import { D, frac } from '../lib.js';
import { GENS } from '../gen/index.js';

const mv = (id) => GENS[id].model().viz;

export const NOTIONS = [
  // ───────────────────────── 00
  {
    id: '00', n: 0,
    title: 'Ajouter ou soustraire 0,1 ou 0,01 à un décimal',
    short: 'Ajouter 0,1 ou 0,01 à un décimal',
    retiens: {
      points: [
        `0,1 est un <b>dixième</b> ; 0,01 est un <b>centième</b>.`,
        `1 unité = 10 dixièmes = 100 centièmes, et 1 dixième = 10 centièmes.`,
        `Ajouter (ou soustraire) 0,1, c'est ajouter (ou retirer) <b>1 au chiffre des dixièmes</b>.`,
        `Ajouter (ou soustraire) 0,01, c'est ajouter (ou retirer) <b>1 au chiffre des centièmes</b>.`,
      ],
      idea: `Quand un chiffre atteint 10, j'<b>échange</b> : 10 dixièmes = 1 unité ; 10 centièmes = 1 dixième. Dans l'autre sens, je « casse » une unité en 10 dixièmes.`,
      traps: [
        `Regarde le rang : 3,4 + 0,01 = 3,4<b>1</b> (et non 3,5).`,
        `Attention aux passages : 3,9 + 0,1 = <b>4</b> ; 3,40 − 0,01 = <b>3,39</b>.`,
        `0,1 = 0,10 : un dixième vaut dix centièmes.`,
      ],
      viz: [
        { t: 'line', min: D(3.2), max: D(3.7), major: D(0.1), dec: 1, marks: [{ v: D(3.4), cls: 'start' }, { v: D(3.5), cls: 'end' }], arcs: [{ from: D(3.4), to: D(3.5), label: '+ 0,1' }], caption: '3,4 + 0,1' },
        { t: 'line', min: D(3.38), max: D(3.45), major: D(0.01), dec: 2, marks: [{ v: D(3.4), label: '3,40', cls: 'start' }, { v: D(3.41), label: '3,41', cls: 'end' }], arcs: [{ from: D(3.4), to: D(3.41), label: '+ 0,01' }], caption: '3,40 + 0,01' },
      ],
    },
    procedure: [
      { title: 'Je relie fractions et décimaux', text: `Une unité contient 10 dixièmes ou 100 centièmes. 0,1 = ${frac(1, 10)} et 0,01 = ${frac(1, 100)}. Ajouter 0,1, c'est ajouter 1 dixième ; ajouter 0,01, c'est ajouter 1 centième.`, viz: [{ t: 'fracbar', n: 1, den: 10 }, { t: 'fracbar', n: 1, den: 100 }] },
      { title: 'Je pars d\'un entier', text: `Les zéros après la virgule peuvent être cachés : 5 = 5,0 = 5,00.<br><b>J'ajoute</b> : 5 + 0,1 = 5,1 et 5 + 0,01 = 5,01.<br><b>Je soustrais</b> : je décompose une unité. 5 = 4 + 10 dixièmes, donc 5 − 0,1 = 4,9 ; 5 = 4 + 100 centièmes, donc 5 − 0,01 = 4,99.` },
      { title: 'Je pars d\'un décimal', text: `Je repère le rang : dixièmes pour 0,1, centièmes pour 0,01. J'ajoute un zéro utile si besoin : 3,4 = 3,40.<br>3,4 + 0,1 = 3,5 ; 3,4 + 0,01 = 3,41.<br><b>Attention aux passages !</b> 3,9 + 0,1 = 4 et 3,40 − 0,01 = 3,39. Si nécessaire, j'échange 10 centièmes contre 1 dixième, ou l'inverse.`, viz: mv('00') },
      { title: 'Je vérifie mon résultat', text: `Après une addition, le nombre augmente ; après une soustraction, il diminue. Je vérifie avec l'opération inverse :<br>4,99 + 0,01 = 5, donc 5 − 0,01 = 4,99.<br><i>Mémo : je repère le rang, j'ajoute les zéros utiles, je calcule, puis je vérifie.</i>` },
    ],
  },

  // ───────────────────────── 01
  {
    id: '01', n: 1,
    title: 'Fractions usuelles : passer à l\'écriture décimale',
    short: 'Fractions usuelles → écriture décimale',
    retiens: {
      points: [
        `Les fractions de dénominateur 10, 100 ou 1 000 sont des <b>fractions décimales</b>.`,
        `${frac(1, 10)} = 0,1 &nbsp;·&nbsp; ${frac(1, 100)} = 0,01 &nbsp;·&nbsp; ${frac(1, 1000)} = 0,001.`,
        `Le <b>dénominateur</b> indique le rang du dernier chiffre : dixièmes, centièmes ou millièmes.`,
        `Une fraction peut dépasser 1 : ${frac(125, 100)} = 1 + ${frac(25, 100)} = 1,25.`,
      ],
      idea: `Le numérateur devient les chiffres de l'écriture décimale. Le dernier chiffre se place au rang donné par le dénominateur ; je complète avec des zéros si besoin.`,
      traps: [
        `0,7 ≠ 0,07 ≠ 0,007 : regarde bien le dénominateur.`,
        `Garde les zéros utiles : ${frac(45, 1000)} = 0,045 (et non 0,45).`,
      ],
      viz: [
        { t: 'line', min: 0, max: D(1), major: D(0.1), minor: D(0.1), dec: 1, marks: [{ v: D(0.3), label: '3⁄10 = 0,3', cls: 'end' }], arcs: [], caption: '3 dixièmes sur la bande numérique' },
        { t: 'fracbar', n: 7, den: 100 },
        { t: 'fractable', n: 45, den: 1000, value: D(0.045) },
      ],
    },
    procedure: [
      { title: 'Je comprends la fraction', text: `Le dénominateur indique le partage de l'unité ; le numérateur indique le nombre de parts prises. ${frac(3, 10)} = 3 parts prises sur 10 parts égales : 3 dixièmes.`, viz: [{ t: 'fracbar', n: 3, den: 10 }] },
      { title: 'Je repère le rang', text: `Dénominateur 10 → <b>dixièmes</b> ; 100 → <b>centièmes</b> ; 1 000 → <b>millièmes</b>. Le dénominateur indique le rang du dernier chiffre du numérateur.<br>Si besoin, je complète les rangs vides avec des zéros.` },
      { title: 'Je place les chiffres', text: `Je place le dernier chiffre au rang indiqué, puis les autres vers la gauche. Je complète les rangs vides jusqu'aux unités avec des zéros.<br>${frac(45, 1000)} = 0,045 ; ${frac(125, 100)} = 1,25.`, viz: [{ t: 'fractable', n: 125, den: 100, value: D(1.25) }] },
      { title: 'Je lis et je vérifie', text: `Je relis le nombre en dixièmes, centièmes ou millièmes.<br>0,045 = 45 millièmes = ${frac(45, 1000)} ✓<br><i>Je garde les zéros utiles : 0,05 n'est pas égal à 0,5.</i>` },
    ],
  },

  // ───────────────────────── 02
  {
    id: '02', n: 2,
    title: 'Ajouter ou soustraire 0,9 ; 1,9 ; 2,9… à un décimal',
    short: 'Ajouter 0,9 ou 1,9 à un décimal',
    retiens: {
      points: [
        `0,9 est plus petit que 1 de 0,1 : <b>0,9 = 1 − 0,1</b>.`,
        `De même <b>1,9 = 2 − 0,1</b> ; <b>2,9 = 3 − 0,1</b>.`,
        `Pour <b>ajouter 0,9</b> : j'ajoute 1, puis je retire 0,1. Pour <b>ajouter 1,9</b> : j'ajoute 2, puis je retire 0,1.`,
        `Pour <b>soustraire 0,9</b> : je retire 1, puis j'ajoute 0,1. Pour <b>soustraire 1,9</b> : je retire 2, puis j'ajoute 0,1.`,
      ],
      idea: `x,9 = (x + 1) − 0,1 : je calcule avec un nombre entier voisin, puis je corrige l'écart de 0,1.`,
      traps: [
        `Je corrige toujours de 0,1 : 5,4 + 0,9 = 6,4 − 0,1 = <b>6,3</b> (et non 6,4).`,
        `Attention aux zéros utiles : 4,05 + 0,9 = 5,05 − 0,10 = 4,95.`,
      ],
      viz: mv('02'),
    },
    procedure: [
      { title: 'Je repère le nombre voisin', text: `0,9 est plus petit que 1 de 0,1 : 0,9 = 1 − 0,1.<br>1,9 est plus petit que 2 de 0,1 : 1,9 = 2 − 0,1.<br><i>Je calcule avec 1 ou 2, puis je corrige l'écart de 0,1.</i>` },
      { title: 'J\'ajoute, puis je retire 0,1', text: `Pour ajouter 0,9 : j'ajoute 1, puis je retire 0,1 → 5,4 + 0,9 = 6,3.<br>Pour ajouter 1,9 : j'ajoute 2, puis je retire 0,1 → 7,2 + 1,9 = 9,1.<br><i>J'ai ajouté 0,1 de trop : je le retire.</i>`, viz: mv('02') },
      { title: 'Je soustrais, puis j\'ajoute 0,1', text: `Pour soustraire 0,9 : je retire 1, puis j'ajoute 0,1 → 8,6 − 0,9 = 7,7.<br>Pour soustraire 1,9 : je retire 2, puis j'ajoute 0,1 → 9,1 − 1,9 = 7,2.<br><i>J'ai retiré 0,1 de trop : je le rends.</i>` },
      { title: 'Je vérifie et je réutilise', text: `Le résultat augmente quand j'ajoute et diminue quand je soustrais. Je vérifie avec l'opération inverse : 6,3 − 0,9 = 5,4 et 7,2 + 1,9 = 9,1.<br>Attention aux zéros utiles : 4,05 + 0,9 = 5,05 − 0,10 = 4,95.<br><i>Mémo final : pour ajouter, +1 ou +2 puis −0,1 ; pour soustraire, −1 ou −2 puis +0,1.</i>` },
    ],
  },

  // ───────────────────────── 03
  {
    id: '03', n: 3,
    title: 'Estimation : ordre de grandeur d\'une somme de décimaux',
    short: 'Ordre de grandeur d\'une somme de décimaux',
    retiens: {
      points: [
        `Estimer un résultat, c'est trouver un <b>ordre de grandeur</b> sans faire le calcul exact.`,
        `Je remplace chaque nombre par un nombre plus simple et proche, puis j'additionne ces valeurs simples.`,
        `Pour arrondir, je regarde le chiffre juste à droite du rang choisi : de 0 à 4 je <b>garde</b>, de 5 à 9 j'<b>augmente de 1</b>.`,
        `Je respecte la précision demandée : à l'unité, au dixième, à la dizaine…`,
      ],
      idea: `Le signe ≈ signifie « est environ égal à ». Une estimation n'est pas le résultat exact, mais elle doit être vraisemblable.`,
      traps: [
        `Ne garde pas tous les chiffres : 0,18 + 0,21 ≈ 0,2 + 0,2 = <b>0,4</b> (et non 0,39).`,
        `Arrondis <b>chaque</b> nombre, pas un seul.`,
        `Ne choisis pas des valeurs trop éloignées des nombres de départ.`,
      ],
      viz: mv('03'),
    },
    procedure: [
      { title: 'Je repère le calcul', text: `Je cherche un résultat proche du résultat exact : un ordre de grandeur. Je lis bien le signe : + ou −.<br><i>Avec 20,4 + 0,18, je repars de 20,4 ; avec 7,8 + 2,3, je réfléchis à des nombres proches.</i>` },
      { title: 'Je choisis des nombres proches', text: `J'arrondis pour calculer facilement, en respectant la précision demandée.<br>Au dixième : 20,4 reste 20,4 et 0,18 ≈ 0,2. À l'unité : 7,8 ≈ 8 et 2,3 ≈ 2.<br><i>De 0 à 4 je garde ; de 5 à 9 j'augmente de 1.</i>`, viz: mv('03') },
      { title: 'Je calcule mentalement', text: `J'effectue l'opération avec les nombres proches.<br>20,4 + 0,2 = 20,6 donc 20,4 + 0,18 ≈ 20,6.<br>8 + 2 = 10 donc 7,8 + 2,3 ≈ 10.<br><i>Pour une soustraction, je garde le signe − : 9,1 − 1,8 ≈ 9 − 2 = 7.</i>` },
      { title: 'Je contrôle et j\'annonce', text: `Je vérifie que mon estimation est vraisemblable : ajouter environ 0,2 à 20,4 donne un nombre un peu plus grand, 20,6 convient.<br>« La somme de 7,8 et 2,3 est d'environ 10. »<br><i>Plusieurs estimations sont possibles selon la précision choisie.</i>` },
    ],
  },

  // ───────────────────────── 04
  {
    id: '04', n: 4,
    title: 'Reconnaître les multiples et diviseurs de 2, 3, 5, 9 et 10',
    short: 'Multiples / diviseurs de 2, 3, 5, 9, 10',
    retiens: {
      points: [
        `30 = 5 × 6 : 30 est un <b>multiple</b> de 5 et de 6 ; 5 et 6 sont des <b>diviseurs</b> de 30.`,
        `Un nombre est divisible par un autre si la division donne un quotient entier et un reste nul.`,
        `<b>2</b> : le chiffre des unités est 0, 2, 4, 6 ou 8. &nbsp; <b>5</b> : il est 0 ou 5. &nbsp; <b>10</b> : il est 0.`,
        `<b>3</b> : la somme des chiffres est un multiple de 3. &nbsp; <b>9</b> : la somme des chiffres est un multiple de 9.`,
      ],
      idea: `Un multiple de 10 est aussi un multiple de 2 et de 5. Je regarde le dernier chiffre pour 2, 5, 10 ; j'additionne les chiffres pour 3 et 9.`,
      traps: [
        `Un multiple de 9 est aussi un multiple de 3, mais l'inverse n'est pas toujours vrai : 123 est divisible par 3, mais pas par 9.`,
        `Je dis bien « multiple de qui » : 270 = 9 × 30 est un multiple de 9 <i>et</i> de 30.`,
      ],
      viz: [{
        t: 'html',
        html: `<div class="crit"><div><b>÷ 2</b><span>unités : 0 2 4 6 8</span></div><div><b>÷ 5</b><span>unités : 0 ou 5</span></div><div><b>÷ 10</b><span>unités : 0</span></div><div><b>÷ 3</b><span>somme des chiffres ∈ table de 3</span></div><div><b>÷ 9</b><span>somme des chiffres ∈ table de 9</span></div></div>`,
      }],
    },
    procedure: [
      { title: 'Je comprends les deux mots', text: `<b>30 = 5 × 6</b>. 30 est un multiple de 5 et de 6 ; 5 et 6 sont des diviseurs de 30.<br>Un nombre est divisible par un autre si la division donne un reste nul. Je travaille avec des nombres entiers.` },
      { title: 'Je regarde le chiffre des unités', text: `Pour 2, 5 et 10, le dernier chiffre suffit.<br><b>Divisible par 2</b> : unités 0, 2, 4, 6, 8 (14<b>8</b>). <b>Par 5</b> : 0 ou 5 (23<b>5</b>). <b>Par 10</b> : 0 (47<b>0</b>).<br><i>Un multiple de 10 est aussi un multiple de 2 et de 5.</i>` },
      { title: 'J\'additionne les chiffres', text: `Pour 3 et 9, je calcule la somme des chiffres.<br>123 : 1 + 2 + 3 = 6, un multiple de 3 → 123 est divisible par 3.<br>234 : 2 + 3 + 4 = 9 → 234 est divisible par 9.<br><i>Un multiple de 9 est aussi un multiple de 3. L'inverse n'est pas toujours vrai.</i>` },
      { title: 'Je justifie et je vérifie', text: `Parmi 2, 3, 5, 9 et 10, quels sont les diviseurs de 270 ? 270 finit par 0 : divisible par 2, 5, 10. 2 + 7 + 0 = 9 : divisible par 3 et par 9.<br>Je vérifie avec une multiplication : 270 = 9 × 30.<br><i>Je teste chaque critère demandé et je justifie.</i>` },
    ],
  },

  // ───────────────────────── 05
  {
    id: '05', n: 5,
    title: 'Doubles et moitiés de nombres décimaux simples',
    short: 'Doubles et moitiés de décimaux simples',
    retiens: {
      points: [
        `Le <b>double</b> d'un nombre, c'est le résultat obtenu en le multipliant par 2.`,
        `La <b>moitié</b> d'un nombre, c'est le résultat obtenu en le divisant par 2.`,
        `Je peux raisonner en <b>dixièmes ou en centièmes</b> pour calculer avec des nombres entiers : 0,76 = 76 centièmes.`,
        `1 unité = 100 centièmes ; 0,1 = 10 centièmes.`,
      ],
      idea: `Doubler, c'est aussi additionner le nombre à lui-même. La moitié se vérifie en doublant : la moitié de 0,76 est 0,38 car 0,38 × 2 = 0,76.`,
      traps: [
        `La moitié peut avoir plus de chiffres après la virgule : la moitié de 0,7 est 0,35.`,
        `Je ne déplace pas la virgule au hasard : je change d'unité.`,
      ],
      viz: mv('05'),
    },
    procedure: [
      { title: 'Je comprends et je change d\'unité', text: `Je double : je multiplie par 2. Je prends la moitié : je divise par 2.<br>Je peux raisonner en dixièmes ou en centièmes : <b>0,76 = 76 centièmes</b>.` },
      { title: 'Je trouve le double', text: `Je double le nombre de centièmes, puis je reviens à l'écriture décimale.<br>76 × 2 = 152 ; 152 centièmes = 1 unité et 52 centièmes ; donc 0,76 × 2 = 1,52.<br><i>Autre stratégie : je décompose. 0,70 × 2 = 1,40 ; 0,06 × 2 = 0,12 ; 1,40 + 0,12 = 1,52.</i>`, viz: mv('05') },
      { title: 'Je trouve la moitié', text: `Je partage le nombre de centièmes en deux parts égales : 76 ÷ 2 = 38 centièmes = 0,38.<br>Si nécessaire j'utilise une unité plus petite : 0,7 = 70 centièmes ; 70 ÷ 2 = 35, la moitié de 0,7 est 0,35.<br><i>La moitié peut avoir plus de chiffres après la virgule.</i>` },
      { title: 'Je vérifie et je réponds', text: `Je vérifie avec l'opération inverse : 1,52 ÷ 2 = 0,76 et 0,38 × 2 = 0,76.<br>Le double de 0,76 est 1,52 ; la moitié de 0,76 est 0,38.<br><i>Pour un nombre positif, le double est plus grand et la moitié plus petite que le nombre de départ.</i>` },
    ],
  },

  // ───────────────────────── 06
  {
    id: '06', n: 6,
    title: 'Diviser un décimal par 10, 100, 1 000',
    short: 'Diviser par 10, 100, 1 000 (décimaux)',
    retiens: {
      points: [
        `<b>Diviser par 10</b> : chaque chiffre avance d'un rang vers la droite.`,
        `<b>Diviser par 100</b> : chaque chiffre avance de deux rangs vers la droite.`,
        `<b>Diviser par 1 000</b> : chaque chiffre avance de trois rangs vers la droite.`,
        `Le résultat est plus petit que le nombre de départ.`,
      ],
      idea: `Chaque chiffre vaut 10 fois moins s'il avance d'un rang : c'est la <b>valeur</b> des chiffres qui change, pas les chiffres eux-mêmes. Je complète avec des zéros si besoin.`,
      traps: [
        `Ne dis pas « je déplace la virgule » mais « chaque chiffre change de rang ».`,
        `N'oublie pas les zéros nécessaires : 7,25 ÷ 100 = 0,0725.`,
      ],
      viz: mv('06'),
    },
    procedure: [
      { title: 'Je lis le nombre', text: `Je repère le rang de chaque chiffre dans le tableau de numération : centaines, dizaines, unités, dixièmes, centièmes, millièmes…<br><i>Exemple : 43,7 = 4 dizaines, 3 unités, 7 dixièmes.</i>` },
      { title: 'Je fais avancer chaque chiffre', text: `Pour ÷ 10 : 1 rang vers la droite. Pour ÷ 100 : 2 rangs. Pour ÷ 1 000 : 3 rangs.<br>Chaque chiffre devient 10, 100 ou 1 000 fois plus petit.`, viz: mv('06') },
      { title: 'Je complète avec des zéros', text: `Si un rang reste vide, j'écris 0. Je n'oublie pas le 0 des unités : 0,437.<br>7,25 ÷ 100 : le 7 passe aux centièmes → 0,0725.` },
      { title: 'Je vérifie', text: `Le résultat doit être plus petit que le nombre de départ. J'utilise l'opération inverse : 0,437 × 100 = 43,7.<br><i>43,7 ÷ 100 = 0,437 ✓</i>` },
    ],
  },

  // ───────────────────────── 07
  {
    id: '07', n: 7,
    title: 'Multiplier un décimal par 5 ou 50',
    short: 'Multiplier par 5 ou 50 un décimal',
    retiens: {
      points: [
        `Multiplier par 5 ou par 50, c'est un calcul que l'on peut faire vite avec des astuces.`,
        `× 5 : je multiplie par <b>10</b>, puis je divise le résultat par 2.`,
        `× 50 : je multiplie par <b>100</b>, puis je divise le résultat par 2.`,
        `5 est la moitié de 10 ; 50 est la moitié de 100.`,
      ],
      idea: `× 5 = × 10 puis ÷ 2 ; × 50 = × 100 puis ÷ 2 : je multiplie en deux étapes faciles.`,
      traps: [
        `N'oublie pas la deuxième étape : 2,4 × 5 = 12 (et non 24).`,
        `Fais bien les deux étapes dans l'ordre : multiplier, puis diviser par 2.`,
      ],
      viz: mv('07'),
    },
    procedure: [
      { title: 'Je repère × 5 ou × 50', text: `Je regarde le facteur : 5 ou 50. 5 = 10 ÷ 2 et 50 = 100 ÷ 2.` },
      { title: 'Je multiplie par 10 ou 100', text: `Pour × 5 : je multiplie par 10. Pour × 50 : je multiplie par 100. Chaque chiffre avance de rangs vers la gauche.<br>2,4 × 10 = 24 ; 2,4 × 100 = 240.`, viz: mv('07') },
      { title: 'Je divise par 2', text: `Je divise le résultat par 2.<br>24 ÷ 2 = 12, donc 2,4 × 5 = 12. 240 ÷ 2 = 120, donc 2,4 × 50 = 120.` },
      { title: 'Je vérifie', text: `Je contrôle : × 5 donne la moitié de × 10 ; × 50 donne la moitié de × 100. Je vérifie avec l'opération inverse : 12 × 2 = 24.<br><i>Tu as plus vite fait ainsi : tu es sûr du résultat !</i>` },
    ],
  },

  // ───────────────────────── 08
  {
    id: '08', n: 8,
    title: 'Produit d\'un décimal simple',
    short: 'Produit décimal simple : 1,5 × 4 = (1 × 4) + (0,5 × 4)',
    retiens: {
      points: [
        `Pour multiplier un décimal simple, j'utilise des produits connus :`,
        `<b>× 2</b> : c'est le double. &nbsp; <b>× 0,5</b> : c'est la moitié.`,
        `<b>× 10</b> : chaque chiffre avance d'un rang vers la gauche. &nbsp; <b>× 0,1</b> : d'un rang vers la droite.`,
        `<b>× 5</b> : c'est la moitié de × 10.`,
      ],
      idea: `Chaque produit se retrouve à partir d'un calcul simple : un double, une moitié ou un décalage de rang. Je gagne du temps en utilisant ces astuces.`,
      traps: [
        `Ne confonds pas × 2 et × 0,5 : × 0,5 donne un nombre plus petit.`,
        `Ne confonds pas × 10 et × 0,1 : regarde le sens du décalage.`,
        `Un produit décomposé : 1,5 × 4 = (1 × 4) + (0,5 × 4) = 4 + 2 = 6.`,
      ],
      viz: [{ t: 'chain', nodes: ['1,5 × 4', '(1 × 4) + (0,5 × 4)', '6'], ops: ['je décompose', 'je calcule'] }, ...mv('08')],
    },
    procedure: [
      { title: 'Je repère le facteur', text: `Je regarde le facteur : 2, 0,5, 10, 0,1 ou 5. Chaque produit peut se retrouver à partir d'un calcul simple.` },
      { title: 'Je choisis l\'astuce', text: `× 2 : le double. × 0,5 : la moitié. × 10 : décalage d'un rang vers la gauche. × 0,1 : décalage d'un rang vers la droite. × 5 : × 10 puis ÷ 2.<br><i>Pour 1,5 × 4, je décompose : (1 × 4) + (0,5 × 4).</i>` },
      { title: 'Je calcule', text: `3,6 × 0,5 : la moitié de 3,6 est 1,8.<br>7,3 × 10 : 73. &nbsp; 7,3 × 0,1 : 0,73.<br>1,5 × 4 = 4 + 2 = 6.`, viz: mv('08') },
      { title: 'Je vérifie', text: `Je vérifie avec l'opération inverse : 1,8 × 2 = 3,6.<br>Je contrôle l'ordre de grandeur : × 0,5 et × 0,1 donnent un nombre plus petit ; × 2, × 5 et × 10 un nombre plus grand.` },
    ],
  },
];

export const byId = Object.fromEntries(NOTIONS.map((n) => [n.id, n]));
