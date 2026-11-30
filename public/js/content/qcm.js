// QCM de concepts : définitions, vocabulaire et règles à connaître avant d'appliquer la procédure.
// Chaque question : [énoncé, bonne réponse, [3 mauvaises réponses], explication « À retenir »].
// Pour ajouter une question : ajouter une ligne dans la notion concernée (réponses toutes différentes).
import { shuffle, frac } from '../lib.js';

export const QCM = {
  '00': [
    ['0,1 est…', 'un dixième', ['un centième', 'un millième', 'une dizaine'], `0,1 = ${frac(1, 10)} : c'est un <b>dixième</b>.`],
    ['0,01 est…', 'un centième', ['un dixième', 'un millième', 'une dizaine'], `0,01 = ${frac(1, 100)} : c'est un <b>centième</b>.`],
    ['Combien de dixièmes y a-t-il dans 1 unité ?', '10', ['100', '1', '1 000'], '1 unité = <b>10 dixièmes</b>.'],
    ['Combien de centièmes y a-t-il dans 1 unité ?', '100', ['10', '1', '1 000'], '1 unité = <b>100 centièmes</b>.'],
    ['Combien de centièmes y a-t-il dans 1 dixième ?', '10', ['100', '1', '2'], '1 dixième = <b>10 centièmes</b>, donc 0,1 = 0,10.'],
    ['Ajouter 0,01 à un nombre, c\'est ajouter 1 au chiffre des…', 'centièmes', ['dixièmes', 'unités', 'millièmes'], '0,01 est un centième : on ajoute 1 au <b>chiffre des centièmes</b>.'],
    ['Ajouter 0,1 à un nombre, c\'est ajouter 1 au chiffre des…', 'dixièmes', ['centièmes', 'unités', 'dizaines'], '0,1 est un dixième : on ajoute 1 au <b>chiffre des dixièmes</b>.'],
    ['Quelle égalité est vraie ?', '0,1 = 0,10', ['0,1 = 0,01', '0,1 = 1,0', '0,1 = 0,11'], 'Un zéro écrit à la fin de la partie décimale ne change pas la valeur : <b>0,1 = 0,10</b>.'],
    ['Quelle fraction est égale à 0,01 ?', frac(1, 100), [frac(1, 10), frac(1, 1000), frac(10, 100)], `0,01 = ${frac(1, 100)}. Attention : ${frac(10, 100)} = 0,1.`],
    ['Le chiffre des dixièmes atteint 10. Que fait-on ?', 'On échange 10 dixièmes contre 1 unité', ['On écrit 10 dans les dixièmes', 'On efface la virgule', 'On ajoute un zéro à la fin du nombre'], '10 dixièmes = 1 unité : j\'<b>échange</b> et je reporte 1 dans les unités (3,9 + 0,1 = 4).'],
    ['Pour vérifier que 4,99 + 0,01 = 5, je calcule…', '5 − 0,01', ['5 + 0,01', '4,99 × 0,01', '5 − 0,1'], 'On vérifie avec l\'<b>opération inverse</b> : 5 − 0,01 = 4,99.'],
  ],
  '01': [
    ['Dans la fraction ' + frac(3, 10) + ', quel nombre est le dénominateur ?', '10', ['3', '13', '0,3'], 'Le <b>dénominateur</b> est le nombre du bas : il dit en combien de parts égales on partage l\'unité.'],
    ['Que dit le numérateur d\'une fraction ?', 'Le nombre de parts prises', ['En combien de parts on partage l\'unité', 'Le rang du dernier chiffre', 'La taille de l\'unité'], 'Le <b>numérateur</b> (en haut) donne le nombre de parts prises.'],
    ['Que dit le dénominateur d\'une fraction ?', 'En combien de parts égales on partage l\'unité', ['Le nombre de parts prises', 'Le chiffre des unités', 'Le numérateur divisé par 10'], 'Le <b>dénominateur</b> (en bas) donne le nombre de parts égales de l\'unité.'],
    ['Une fraction décimale a pour dénominateur…', '10, 100, 1 000…', ['2, 3 ou 4', 'n\'importe quel nombre', 'le même nombre que le numérateur'], 'Une <b>fraction décimale</b> a un dénominateur égal à 10, 100, 1 000…'],
    [frac(1, 100) + ' s\'écrit en écriture décimale…', '0,01', ['0,1', '0,001', '1,00'], `${frac(1, 100)} = 1 centième = <b>0,01</b>.`],
    ['Avec un dénominateur 1 000, le dernier chiffre du numérateur est dans les…', 'millièmes', ['centièmes', 'dixièmes', 'unités'], 'Dénominateur 10 → dixièmes ; 100 → centièmes ; 1 000 → <b>millièmes</b>.'],
    ['Quelle écriture est égale à ' + frac(7, 100) + ' ?', '0,07', ['0,7', '0,007', '7,100'], `${frac(7, 100)} = 7 centièmes = <b>0,07</b>. Le 7 va dans les centièmes.`],
    ['Une fraction peut-elle être plus grande que 1 ?', 'Oui, quand le numérateur est plus grand que le dénominateur', ['Non, jamais', 'Oui, mais seulement avec le dénominateur 10', 'Oui, quand le dénominateur est impair'], `Par exemple ${frac(125, 100)} est plus grand que 1 : 125 centièmes = 1,25.`],
    [frac(125, 100) + ' est égal à…', '1 + ' + frac(25, 100) + ' = 1,25', ['0,125', '12,5', '1,025'], `100 centièmes font 1 unité : ${frac(125, 100)} = 1 + ${frac(25, 100)} = <b>1,25</b>.`],
    ['Pourquoi garde-t-on le zéro dans 0,045 ?', 'Il garde le 4 dans le rang des centièmes', ['Il ne sert à rien', 'Il rend le nombre plus grand', 'C\'est seulement une habitude'], `${frac(45, 1000)} = 0,045. Sans le zéro, 0,45 serait un autre nombre : c'est un <b>zéro utile</b>.`],
  ],
  '02': [
    ['0,9 est égal à…', '1 − 0,1', ['1 + 0,1', '1 − 0,9', '10 − 1'], '0,9 est plus petit que 1 de 0,1 : <b>0,9 = 1 − 0,1</b>.'],
    ['1,9 est égal à…', '2 − 0,1', ['2 + 0,1', '2 − 0,9', '1 − 0,9'], '1,9 est plus petit que 2 de 0,1 : <b>1,9 = 2 − 0,1</b>.'],
    ['Pour ajouter 0,9, j\'ajoute 1 puis je…', 'retire 0,1', ['ajoute 0,1', 'retire 1', 'retire 0,9'], 'J\'ai ajouté 0,1 de trop : je le <b>retire</b>.'],
    ['Pour soustraire 0,9, je retire 1 puis je…', 'rends 0,1 (j\'ajoute 0,1)', ['retire encore 0,1', 'ajoute 1', 'retire 0,9'], 'J\'ai retiré 0,1 de trop : je le <b>rends</b>.'],
    ['Pour ajouter 2,9, j\'ajoute…', '3 puis je retire 0,1', ['2 puis je retire 0,1', '3 puis j\'ajoute 0,1', '2 puis j\'ajoute 0,9'], '2,9 = 3 − 0,1 : j\'ajoute 3, puis je <b>retire 0,1</b>.'],
    ['Pour soustraire 1,9, je retire…', '2 puis j\'ajoute 0,1', ['1 puis j\'ajoute 0,1', '2 puis je retire 0,1', '1 puis je retire 0,9'], '1,9 = 2 − 0,1 : je retire 2, puis j\'<b>ajoute 0,1</b>.'],
    ['Pourquoi retire-t-on 0,1 après avoir ajouté 1 ?', 'Parce qu\'on a ajouté 0,1 de trop', ['Parce que 0,9 est plus grand que 1', 'Parce qu\'on a oublié la virgule', 'Pour obtenir un nombre entier'], '0,9 = 1 − 0,1 : en ajoutant 1, j\'ai ajouté <b>0,1 de trop</b>.'],
    ['Quel calcul permet de vérifier que 5,4 + 0,9 = 6,3 ?', '6,3 − 0,9 = 5,4', ['6,3 + 0,9 = 5,4', '5,4 − 0,9 = 6,3', '6,3 × 0,9 = 5,4'], 'L\'<b>opération inverse</b> d\'une addition est une soustraction.'],
    ['Que vaut 2,9 + 0,1 ?', '3', ['2,10', '2,91', '3,1'], '2,9 est voisin de 3 : 2,9 + 0,1 = <b>3</b> (10 dixièmes = 1 unité).'],
  ],
  '03': [
    ['Estimer un résultat, c\'est…', 'trouver un résultat proche sans faire le calcul exact', ['faire le calcul le plus précis possible', 'répondre au hasard', 'utiliser la calculatrice'], 'Une <b>estimation</b> est un résultat proche, trouvé avec des nombres plus simples.'],
    ['Le signe ≈ signifie…', 'est environ égal à', ['est égal à', 'est plus grand que', 'est différent de'], '≈ se lit « <b>est environ égal à</b> ».'],
    ['Pour arrondir à l\'unité, je regarde le chiffre des…', 'dixièmes', ['unités', 'centièmes', 'dizaines'], 'On regarde le chiffre <b>juste à droite</b> du rang choisi : ici les dixièmes.'],
    ['Le chiffre juste à droite du rang est 4. Le chiffre du rang…', 'reste le même', ['augmente de 1', 'diminue de 1', 'devient 4'], 'De 0 à 4 : je <b>garde</b>. De 5 à 9 : j\'<b>augmente de 1</b>.'],
    ['Le chiffre juste à droite du rang est 7. Le chiffre du rang…', 'augmente de 1', ['reste le même', 'diminue de 1', 'devient 7'], 'De 5 à 9 : j\'<b>augmente de 1</b> (7,8 ≈ 8).'],
    ['7,8 arrondi à l\'unité vaut…', '8', ['7', '9', '78'], 'Le chiffre des dixièmes est 8 : j\'augmente de 1, donc <b>8</b>.'],
    ['20,4 + 0,18 estimé au dixième près donne…', '20,6', ['20,58', '21', '20,4'], 'Au dixième : 0,18 ≈ 0,2 et 20,4 + 0,2 = <b>20,6</b>. 20,58 est le résultat exact, pas une estimation.'],
    ['Quand on estime, qu\'est-ce qu\'il faut respecter ?', 'La précision demandée', ['Toujours un arrondi à l\'unité', 'Le nombre de chiffres du résultat', 'L\'ordre des nombres du calcul'], 'Il faut respecter la <b>précision demandée</b> : à l\'unité, au dixième, à la dizaine…'],
    ['Pour estimer une soustraction, on garde…', 'le signe −', ['le signe +', 'le signe ×', 'aucun signe'], 'Le calcul reste une soustraction : 9,1 − 1,8 ≈ 9 − 2 = 7.'],
    ['Une estimation est vraisemblable quand…', 'elle est proche du résultat exact', ['elle a autant de chiffres que les nombres du calcul', 'elle est égale à 0', 'elle est plus grande que tous les nombres du calcul'], 'Je contrôle que mon estimation est <b>proche</b> du résultat exact.'],
  ],
  '04': [
    ['30 = 5 × 6. Donc 30 est un … de 5.', 'multiple', ['diviseur', 'quotient', 'reste'], '30 est dans la table de 5 : c\'est un <b>multiple</b> de 5.'],
    ['30 = 5 × 6. Donc 5 est un … de 30.', 'diviseur', ['multiple', 'quotient', 'reste'], '5 divise 30 sans reste : c\'est un <b>diviseur</b> de 30.'],
    ['Un nombre est divisible par 2 si son chiffre des unités est…', '0, 2, 4, 6 ou 8', ['0 ou 5', '0', 'impair'], 'Un nombre <b>pair</b> se termine par 0, 2, 4, 6 ou 8.'],
    ['Un nombre est divisible par 5 si son chiffre des unités est…', '0 ou 5', ['0, 2, 4, 6 ou 8', 'uniquement 5', '0 ou 10'], 'Les multiples de 5 se terminent par <b>0 ou 5</b>.'],
    ['Un nombre est divisible par 10 si son chiffre des unités est…', '0', ['5', '0 ou 5', '10'], 'Les multiples de 10 se terminent par <b>0</b>.'],
    ['Un nombre est divisible par 3 quand…', 'la somme de ses chiffres est un multiple de 3', ['son dernier chiffre est un multiple de 3', 'il est pair', 'la somme de ses chiffres est exactement 3'], 'Critère du 3 : la <b>somme des chiffres</b> est dans la table de 3.'],
    ['Un nombre est divisible par 9 quand…', 'la somme de ses chiffres est un multiple de 9', ['il est divisible par 3', 'son dernier chiffre est 9', 'la somme de ses chiffres est un multiple de 3'], 'Critère du 9 : la <b>somme des chiffres</b> est dans la table de 9.'],
    ['Un multiple de 10 est aussi un multiple de…', '2 et de 5', ['3 et de 9', '2 seulement', '5 seulement'], '10 = 2 × 5 : un multiple de 10 est aussi un multiple de <b>2 et de 5</b>.'],
    ['Un multiple de 9 est aussi un multiple de…', '3', ['2', '5', '10'], '9 = 3 × 3 : un multiple de 9 est aussi un multiple de <b>3</b>. L\'inverse n\'est pas toujours vrai.'],
    ['123 est divisible par…', '3 mais pas par 9', ['9 mais pas par 3', '3 et par 9', 'ni par 3 ni par 9'], '1 + 2 + 3 = 6 : multiple de 3, mais pas de 9.'],
    ['270 est divisible par…', '2, 3, 5, 9 et 10', ['2, 5 et 10 seulement', '3 et 9 seulement', '2 et 3 seulement'], '270 finit par 0 (2, 5, 10) et 2 + 7 + 0 = 9 (3 et 9).'],
    ['Un nombre est divisible par un autre quand le reste de la division est…', 'nul (égal à 0)', ['égal à 1', 'plus petit que le diviseur', 'plus grand que le quotient'], 'Divisible signifie : division <b>sans reste</b>.'],
  ],
  '05': [
    ['Le double d\'un nombre, c\'est…', 'ce nombre multiplié par 2', ['ce nombre divisé par 2', 'ce nombre plus 2', 'ce nombre multiplié par 10'], 'Doubler, c\'est <b>multiplier par 2</b>.'],
    ['La moitié d\'un nombre, c\'est…', 'ce nombre divisé par 2', ['ce nombre multiplié par 2', 'ce nombre moins 2', 'ce nombre divisé par 10'], 'Prendre la moitié, c\'est <b>diviser par 2</b>.'],
    ['0,76 est égal à…', '76 centièmes', ['76 dixièmes', '76 millièmes', '760 centièmes'], 'Le dernier chiffre est dans les centièmes : 0,76 = <b>76 centièmes</b>.'],
    ['0,1 est égal à…', '10 centièmes', ['1 centième', '100 centièmes', '1 000 centièmes'], '1 dixième = <b>10 centièmes</b>.'],
    ['1 unité est égale à…', '100 centièmes', ['10 centièmes', '1 000 centièmes', '100 dixièmes'], '1 unité = 10 dixièmes = <b>100 centièmes</b>.'],
    ['Doubler un nombre, c\'est aussi…', 'l\'additionner à lui-même', ['le soustraire à lui-même', 'le multiplier par lui-même', 'lui ajouter 2'], 'Doubler 0,76, c\'est calculer <b>0,76 + 0,76</b>.'],
    ['Pour doubler 0,76, je peux raisonner avec…', '76 centièmes', ['76 dixièmes', '7,6 unités', '760 unités'], '76 centièmes × 2 = 152 centièmes = <b>1,52</b>.'],
    ['Pourquoi la moitié de 0,7 est-elle 0,35 ?', '0,7 = 70 centièmes et 70 ÷ 2 = 35', ['7 ÷ 2 = 3 et on garde 5', '0,7 − 0,35 = 0,35', 'on divise 0,7 par 10'], 'Je change d\'unité : 0,7 = 70 centièmes, la moitié est <b>35 centièmes</b>.'],
    ['Pour vérifier la moitié d\'un nombre, je…', 'double le résultat', ['divise encore par 2', 'ajoute 2', 'enlève la virgule'], 'Opération inverse : <b>0,38 × 2 = 0,76</b>.'],
    ['Pour un nombre positif, la moitié est…', 'plus petite que le nombre', ['plus grande que le nombre', 'égale au nombre', 'toujours un nombre entier'], 'La moitié est <b>plus petite</b> ; le double est plus grand.'],
  ],
  '06': [
    ['Diviser par 10 : chaque chiffre…', 'avance d\'un rang vers la droite', ['recule d\'un rang vers la gauche', 'avance de deux rangs vers la droite', 'reste à sa place'], 'Diviser par 10 : chaque chiffre avance de <b>1 rang vers la droite</b>.'],
    ['Diviser par 100 : chaque chiffre avance de…', '2 rangs vers la droite', ['1 rang vers la droite', '2 rangs vers la gauche', '100 rangs vers la droite'], 'Diviser par 100 : <b>2 rangs vers la droite</b>.'],
    ['Diviser par 1 000 : chaque chiffre avance de…', '3 rangs vers la droite', ['3 rangs vers la gauche', '2 rangs vers la droite', '1 000 rangs vers la droite'], 'Diviser par 1 000 : <b>3 rangs vers la droite</b>.'],
    ['Quand on divise par 10, chaque chiffre devient…', '10 fois plus petit', ['10 fois plus grand', '100 fois plus petit', '10 de moins'], 'Un chiffre qui avance d\'un rang vers la droite vaut <b>10 fois moins</b>.'],
    ['Quand on divise par 10, qu\'est-ce qui change ?', 'La valeur de chaque chiffre', ['Les chiffres eux-mêmes', 'Rien : on déplace seulement la virgule', 'Seulement le dernier chiffre'], 'Les chiffres restent les mêmes ; c\'est leur <b>rang</b> (donc leur valeur) qui change.'],
    ['7 ÷ 10 =', '0,7', ['0,07', '70', '7,10'], '7 unités ÷ 10 : le 7 passe dans les dixièmes : <b>0,7</b>.'],
    ['Dans 7,25 ÷ 100, le chiffre 7 passe dans les…', 'centièmes', ['dixièmes', 'unités', 'millièmes'], 'Il avance de 2 rangs : unités → dixièmes → <b>centièmes</b> (7,25 ÷ 100 = 0,0725).'],
    ['Le résultat d\'une division par 10 est…', 'plus petit que le nombre de départ', ['plus grand que le nombre de départ', 'égal au nombre de départ', 'toujours un nombre entier'], 'Diviser par 10, 100 ou 1 000 donne un nombre <b>plus petit</b>.'],
    ['Pour vérifier 43,7 ÷ 100 = 0,437, je calcule…', '0,437 × 100', ['0,437 ÷ 100', '43,7 × 100', '0,437 + 100'], 'Opération inverse de ÷ 100 : <b>× 100</b>.'],
    ['0,8 ÷ 10 =', '0,08', ['0,8', '0,008', '8'], 'Le 8 passe des dixièmes aux centièmes : <b>0,08</b>.'],
  ],
  '07': [
    ['Multiplier par 5, c\'est multiplier par 10 puis…', 'diviser par 2', ['multiplier par 2', 'diviser par 5', 'ajouter 5'], '5 est la moitié de 10 : × 5 = × 10 puis <b>÷ 2</b>.'],
    ['Multiplier par 50, c\'est multiplier par … puis diviser par 2.', '100', ['10', '5', '50'], '50 est la moitié de 100 : × 50 = <b>× 100</b> puis ÷ 2.'],
    ['Pourquoi l\'astuce × 10 puis ÷ 2 marche-t-elle pour × 5 ?', 'Parce que 5 est la moitié de 10', ['Parce que 5 est le double de 10', 'Parce que 5 × 5 = 25', 'Parce que 5 est un multiple de 10'], '<b>5 = 10 ÷ 2</b>, donc × 5 = × 10 puis ÷ 2.'],
    ['2,4 × 5 =', '12', ['24', '120', '1,2'], '2,4 × 10 = 24 puis 24 ÷ 2 = <b>12</b>.'],
    ['3,6 × 100 = 360. Pour 3,6 × 50, je fais ensuite…', '360 ÷ 2 = 180', ['360 × 2 = 720', '360 ÷ 5 = 72', '360 − 50 = 310'], 'Je divise par 2 : <b>180</b>.'],
    ['Quelle erreur faut-il éviter avec × 5 ?', 'Oublier de diviser par 2 après × 10', ['Multiplier par 10', 'Utiliser la virgule', 'Écrire le résultat'], 'Il y a <b>deux étapes</b> : × 10 puis ÷ 2.'],
    ['Multiplier par 5 revient à calculer…', 'la moitié de × 10', ['le double de × 10', 'la moitié de × 100', '10 de plus'], '× 5 = <b>la moitié</b> de × 10.'],
    ['Comment vérifier que 2,4 × 5 = 12 ?', '12 × 2 = 24, qui est 2,4 × 10', ['12 ÷ 2 = 6', '12 + 5 = 17', '12 × 5 = 60'], 'Si le résultat est la moitié de × 10, alors <b>12 × 2 = 2,4 × 10</b>.'],
    ['7,2 × 5 = 36. Alors 7,2 × 50 =', '360', ['180', '3,6', '3 600'], '× 50 donne 10 fois plus que × 5 : <b>360</b>.'],
  ],
  '08': [
    ['Multiplier par 2, c\'est calculer…', 'le double', ['la moitié', 'le carré', 'le dixième'], '× 2 : <b>le double</b>.'],
    ['Multiplier par 0,5, c\'est calculer…', 'la moitié', ['le double', 'le dixième', 'le quart'], '0,5 = ½ : × 0,5, c\'est prendre <b>la moitié</b>.'],
    ['Multiplier par 10 : chaque chiffre…', 'avance d\'un rang vers la gauche', ['avance d\'un rang vers la droite', 'avance de deux rangs vers la gauche', 'reste à sa place'], '× 10 : chaque chiffre avance de <b>1 rang vers la gauche</b>.'],
    ['Multiplier par 0,1 revient à diviser par…', '10', ['100', '0,1', '2'], '0,1 = ' + frac(1, 10) + ' : × 0,1 revient à <b>÷ 10</b>.'],
    ['Multiplier par 5 revient à calculer…', 'la moitié de × 10', ['le double de × 10', 'la moitié de × 100', 'le triple de × 2'], '× 5 = <b>la moitié</b> de × 10.'],
    ['Quel produit donne un nombre plus petit que le nombre de départ ?', '× 0,5', ['× 2', '× 10', '× 5'], 'Multiplier par un nombre plus petit que 1 (0,5 ou 0,1) donne un nombre <b>plus petit</b>.'],
    ['Pour calculer 1,5 × 4, je décompose 1,5 en…', '1 + 0,5', ['1 × 0,5', '1 + 5', '0,5 + 0,5 + 0,5 + 0,5'], '1,5 × 4 = (1 × 4) + (0,5 × 4) = 4 + 2 = <b>6</b>.'],
    ['0,5 × 4 est égal à…', 'la moitié de 4, soit 2', ['le double de 4, soit 8', '4 divisé par 10, soit 0,4', '0,5 + 4, soit 4,5'], '× 0,5 : <b>la moitié</b> de 4.'],
    ['Comment vérifier que 3,6 × 0,5 = 1,8 ?', '1,8 × 2 = 3,6', ['1,8 ÷ 2 = 3,6', '1,8 × 0,5 = 3,6', '1,8 + 0,5 = 3,6'], 'Opération inverse de la moitié : le <b>double</b>.'],
    ['7,3 × 0,1 =', '0,73', ['73', '7,03', '0,073'], '× 0,1 : chaque chiffre avance d\'un rang vers la droite : <b>0,73</b>.'],
  ],
};

export const conceptTotal = (ids) => ids.reduce((a, id) => a + (QCM[id]?.length || 0), 0);

/** Une question de concepts sous forme d'« exercice » (même forme que les générateurs : kind 'choice'). */
export function buildConcept(id, idx, rng = Math.random) {
  const [q, ok, bad, why] = QCM[id][idx];
  const opts = shuffle(rng, [ok, ...bad]);
  return {
    notion: id, level: 0, concept: true, kind: 'choice', key: `qcm|${id}|${idx}`,
    instr: 'Choisis la bonne réponse.', q, why,
    choices: opts, correct: [opts.indexOf(ok)], choiceMsgs: opts.map(() => null),
    answerHtml: ok, solution: [why], solTitle: 'À retenir', viz: [],
    hint: 'Relis la leçon : « Je retiens ».',
  };
}

/** Série de questions : notions mélangées (ou l'une après l'autre), sans répétition, au plus `count`. */
export function buildConceptSet({ ids, count, spread = 'mix', rng = Math.random }) {
  const pools = ids.map((id) => shuffle(rng, QCM[id].map((_, i) => i)).map((i) => [id, i]));
  const out = [];
  if (spread === 'block') {
    for (const p of pools) for (const [id, i] of p) { if (out.length < count) out.push(buildConcept(id, i, rng)); }
    return out;
  }
  while (out.length < count && pools.some((p) => p.length)) {
    for (const p of shuffle(rng, pools)) {
      if (out.length >= count) break;
      const next = p.pop();
      if (next) out.push(buildConcept(next[0], next[1], rng));
    }
  }
  return out;
}
