// Tests de l'espace enseignant (nécessitent prive/ : absent du dépôt public). Lancés par « npm test ».
//  1. fidélité au manuel (texte du PDF) ; 2. chaque réponse recalculée par un code indépendant du générateur (entiers BigInt, sans arrondi) ;
//  3. une correction par question ; 4. bouliers redessinés relus dans le SVG et comparés aux captures du manuel ; 5. typographie française ;
//  6. fichiers publiés chiffrés (s'ils existent).
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
if (!existsSync(join(ROOT, 'prive/exercices.mjs'))) { console.log('(tests de l’espace enseignant ignorés : dossier prive/ absent)'); process.exit(0); }
const { CHAPITRES, EXERCICES } = await import(join(ROOT, 'prive/exercices.mjs') + '?t=' + Date.now());
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.error('✗ ' + m); } };
const NBSP = ' ';
const strip = (h) => h.replace(/<i class="alt">.*?<\/i>/g, '').replace(/<span class="frac"[^>]*><span class="num">(\d+)<\/span><span class="den">(\d+)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, '');
// Calcul indépendant : chaînes → entiers à 8 décimales (10^8), jamais de flottant.
const S = 10n ** 8n;
const toInt = (s) => { const m = /^(−|-)?(\d[\d\s  ]*)(?:,(\d+))?$/.exec(s.trim()); if (!m) throw new Error('nombre illisible : ' + s); const d = (m[3] || '').padEnd(8, '0'); return (m[1] ? -1n : 1n) * BigInt(m[2].replace(/\D/g, '') + d); };
const show = (v) => { const neg = v < 0n; if (neg) v = -v; let i = String(v / S), d = String(v % S).padStart(8, '0').replace(/0+$/, ''); i = i.split('').reverse().join('').replace(/(\d{3})(?=\d)/g, `$1${NBSP}`).split('').reverse().join(''); return (neg ? '−' : '') + i + (d ? ',' + d : ''); };
const arr = (v, u) => ((v + u / 2n) / u) * u; // arrondi « de 0 à 4 je garde, de 5 à 9 j'augmente de 1 » à l'unité u
const man = readFileSync(join(ROOT, 'prive/manuel.txt'), 'utf8').replace(/ | /g, ' ').replace(/[ \t]+/g, ' ');
const norm = (x) => x.replace(/ | /g, ' ').replace(/([×÷]) /g, '$1').replace(/’/g, "'").replace(/\s+/g, ' ').trim();
const manN = norm(man);
const BOUL = JSON.parse(readFileSync(join(ROOT, 'prive/bouliers.json'), 'utf8'));
const LU = JSON.parse(readFileSync(join(ROOT, 'prive/lecture_bouliers.json'), 'utf8'));
const ECARTS = new Set(['01', '07', '09']); // écarts signalés boulier / texte (notes des exercices)
const MILLI = S / 1000n;
const thousandthsToInt = (m) => BigInt(m) * MILLI;

// Relecture d'un boulier DESSINÉ (SVG) : 10 tiges, billes hautes actives (y < poutre) et billes basses actives (contre la poutre).
function lireSvg(html) {
  const beads = [...html.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="32" height="15"/g)].map((m) => ({ x: +m[1], y: +m[2] }));
  const rods = Array.from({ length: 10 }, () => []);
  for (const b of beads) rods[Math.round((b.x + 16 - 14 - 19) / 38)].push(b.y);
  const digits = rods.map((ys) => { ys.sort((a, b) => a - b); const up = ys.slice(0, 2).filter((y) => y >= 40).length, low = ys.slice(2); return 5 * up + low.filter((y) => (y - 90) % 16 === 0 && y < 170).length + (low.length === 5 ? 0 : 99); });
  const rouge = html.includes('#ef2f2f'), vert = html.match(/class="vert" x1="([\d.]+)"/);
  const rc = html.match(/<circle cx="([\d.]+)" cy="[\d.]+" r="6.5" fill="#ef2f2f"/);
  return { digits, rouge, vert: vert ? +vert[1] : null, rc: rc ? +rc[1] : null, n: beads.length };
}
const bouliersDe = (ex) => (ex.bouliers ? ex.bouliers.map((b) => b.html) : ex.texte ? [ex.texte] : []);
const lectures = (n) => (n[0] === 'B' ? [Array(10).fill(0)] : Array.isArray(LU[n][0]) ? LU[n] : [LU[n]]); // B : grille vierge (aucune bille active)
const chapOf = (n) => n[0];
const MARQUE = { '2': 'rouge', '3': 'rouge', '5': 'vert', '6': 'vert', '7': 'vert', '8': 'vert' };

for (const ex of EXERCICES) {
  const ch = chapOf(ex.n);
  t(ex.items.length > 0, `ex ${ex.n} : aucune question`);
  t(CHAPITRES[ch], `ex ${ex.n} : chapitre inconnu`);
  const bl = BOUL[ex.n];
  const starts = !bl ? [] : bl.multi ? bl.multi.map((b) => thousandthsToInt(b.m)) : [thousandthsToInt(bl.m)];
  ex.items.forEach((it, i) => {
    t(it.c && strip(it.c).trim(), `ex ${ex.n} q${i + 1} : correction vide`);
    const q = strip(it.q).replace(/^[a-j]\)\s*/, '').replace(/ /g, ' ');
    const c = strip(it.c).replace(/ /g, ' ').trim();
    const cN = (x) => x.replace(/ /g, NBSP);
    let m;
    // Fractions : n/d → quotient exact
    if ((m = /^(\d+)\/(\d+)$/.exec(q))) { const N = BigInt(m[1]) * S, D = BigInt(m[2]); t(N % D === 0n, `ex ${ex.n} : fraction non décimale ${q}`); t(cN(c) === show(N / D), `ex ${ex.n} q${i + 1} : ${q} = ${c} (attendu ${show(N / D)})`); return; }
    // Estimation : « [départ] ± x ≈ » ; correction « départ ± x ≈ départ' ± x' = résultat »
    if ((m = /^(?:([\d ]+(?:,\d+)?) )?([+−]) ([\d ,]+) ≈$/.exec(q))) {
      const ecrit = !!m[1], dep = ecrit ? toInt(m[1]) : starts[0], x = toInt(m[3]), sg = m[2] === '+' ? 1n : -1n;
      const mc = /^([\d ]+(?:,\d+)?) ([+−]) ([\d ,]+) ≈ ([\d ]+(?:,\d+)?) ([+−]) ([\d ,]+) = ([\d ]+(?:,\d+)?)$/.exec(c);
      t(!!mc, `ex ${ex.n} q${i + 1} : estimation sans calcul complet « ${c} »`);
      if (!mc) return;
      const calc = (d2, x2) => d2 + sg * x2;
      const unit = ecrit ? ((dep >= 100n * S || x >= 100n * S) ? 10n * S : S) : null;
      const [d2, x2] = ecrit ? [arr(dep, unit), arr(x, unit)] : [dep, arr(x, x < S ? S / 10n : S)];
      t(toInt(mc[1]) === dep && toInt(mc[2] === '+' ? '1' : '0') >= 0n && mc[2] === m[2] && mc[5] === m[2] && toInt(mc[3]) === x, `ex ${ex.n} q${i + 1} : départ/opération ≠ énoncé « ${c} »`);
      t(toInt(mc[4]) === d2 && toInt(mc[6]) === x2, `ex ${ex.n} q${i + 1} : arrondis « ${c} » (attendu ${show(d2)} ${m[2]} ${show(x2)})`);
      t(toInt(mc[7]) === calc(d2, x2) && cN(mc[7]) === show(calc(d2, x2)), `ex ${ex.n} q${i + 1} : résultat « ${c} » (attendu ${show(calc(d2, x2))})`);
      const alt = /<i class="alt">aussi possible : (.*?)<\/i>/.exec(it.c);
      t(!!alt === (ecrit && unit === 10n * S), `ex ${ex.n} q${i + 1} : « aussi possible » ${alt ? 'inattendu' : 'manquant'}`);
      if (alt) { const ma = /^([\d ]+(?:,\d+)?) ([+−]) ([\d ,]+) = ([\d ]+(?:,\d+)?)$/.exec(alt[1].replace(/\u00a0/g, ' ')); const a2 = arr(dep, S), b2 = arr(x, S); t(!!ma && ma[2] === m[2] && toInt(ma[1]) === a2 && toInt(ma[3]) === b2 && toInt(ma[4]) === calc(a2, b2), `ex ${ex.n} q${i + 1} : alternative « ${alt[1]} » fausse`); }
      t(strip(it.cahier || '').replace(/\u00a0/g, ' ') === c, `ex ${ex.n} q${i + 1} : ligne du cahier ≠ correction`);
      return;
    }
    // Addition / soustraction : « [départ] ± x = » (le départ des a) à e) est celui du boulier) ; correction = calcul COMPLET
    if ((m = /^(?:([\d ]+(?:,\d+)?) )?([+−]) ([\d,]+) =$/.exec(q))) {
      const depTxt = m[1] ? m[1].replace(/ /g, NBSP) : null;
      const dep = m[1] ? toInt(m[1]) : starts[0];
      const r = m[2] === '+' ? dep + toInt(m[3]) : dep - toInt(m[3]);
      t(r >= 0n, `ex ${ex.n} q${i + 1} : résultat négatif`);
      const mc = /^([\d ]+(?:,\d+)?) ([+−]) ([\d,]+) = ([\d ]+(?:,\d+)?)$/.exec(c);
      t(!!mc, `ex ${ex.n} q${i + 1} : correction sans calcul complet « ${c} »`);
      if (mc) {
        t(mc[2] === m[2] && toInt(mc[3]) === toInt(m[3]), `ex ${ex.n} q${i + 1} : opération de la correction ≠ énoncé « ${c} »`);
        t(toInt(mc[1]) === dep && (!depTxt || cN(mc[1]) === depTxt), `ex ${ex.n} q${i + 1} : départ de la correction ≠ ${depTxt || 'boulier'} « ${c} »`);
        t(toInt(mc[4]) === r && cN(mc[4]) === show(r), `ex ${ex.n} q${i + 1} : ${c} (attendu ${show(r)})`);
        t(strip(it.cahier || '').replace(/\u00a0/g, ' ') === c, `ex ${ex.n} q${i + 1} : ligne du cahier ≠ correction`);
      }
      return;
    }
    // Produits et quotients : « [départ] × ou ÷ b = » ; doubles et moitiés ; diviser par 10, 100, 1000
    if ((m = /^(?:([\d ]+(?:,\d+)?) )?([×÷]) ([\d ,]+) =$/.exec(q))) {
      const g = ex.bouliers ? 'abc'.indexOf(strip(it.q)[0]) : 0;
      const dep = m[1] ? toInt(m[1]) : starts[g];
      const b = toInt(m[3]);
      const r = m[2] === '×' ? (dep * b) / S : (dep * S) / b;
      t(m[2] === '×' ? (dep * b) % S === 0n : (dep * S) % b === 0n, `ex ${ex.n} q${i + 1} : résultat non exact`);
      const mc = /^([\d ]+(?:,\d+)?) ([×÷]) ([\d ,]+) = ([\d ]+(?:,\d+)?)$/.exec(c);
      t(!!mc, `ex ${ex.n} q${i + 1} : correction sans calcul complet « ${c} »`);
      if (mc) {
        t(mc[2] === m[2] && toInt(mc[3]) === b, `ex ${ex.n} q${i + 1} : opération de la correction ≠ énoncé « ${c} »`);
        t(toInt(mc[1]) === dep && (!m[1] || cN(mc[1]) === m[1].replace(/ /g, NBSP)), `ex ${ex.n} q${i + 1} : départ de la correction ≠ ${m[1] || 'boulier'} « ${c} »`);
        t(toInt(mc[4]) === r && cN(mc[4]) === show(r), `ex ${ex.n} q${i + 1} : ${c} (attendu ${show(r)})`);
      }
      return;
    }
    if ((m = /^(Le double|La moitié) :$/.exec(q))) {
      const dep = starts[it.g], mc = /^([\d ]+(?:,\d+)?) ([×÷]) 2 = ([\d ]+(?:,\d+)?)$/.exec(c);
      t(!!mc && mc[2] === (m[1] === 'Le double' ? '×' : '÷') && toInt(mc[1]) === dep, `ex ${ex.n} q${i + 1} : « ${c} » ≠ ${m[1]} du boulier ${'abc'[it.g]}`);
      if (mc) { const r = m[1] === 'Le double' ? dep * 2n : dep / 2n; t(dep % 2n === 0n || m[1] === 'La moitié', 'double'); t(toInt(mc[3]) === r && cN(mc[3]) === show(r), `ex ${ex.n} q${i + 1} : ${c} (attendu ${show(r)})`); }
      t(strip(it.q)[0] === 'abc'[it.g], `ex ${ex.n} q${i + 1} : lettre du boulier`);
      return;
    }
    // Multiples : « Multiple de d ? » ; correction « nombre : oui|non (raison) »
    if ((m = /^Multiple de (\d) \?$/.exec(q))) {
      const d = BigInt(m[1]), v = starts[it.g] / S, mc = /^([\d ]+) : (oui|non) \((.*)\)$/.exec(c);
      t(!!mc, `ex ${ex.n} q${i + 1} : forme de la correction « ${c} »`);
      if (mc) {
        t(toInt(mc[1]) / S === v, `ex ${ex.n} q${i + 1} : nombre de la correction ≠ boulier`);
        t((mc[2] === 'oui') === (v % d === 0n), `ex ${ex.n} q${i + 1} : ${show(v * S)} ${mc[2]} multiple de ${d} (faux)`);
        const dig = [...String(v)].map(Number), s = dig.reduce((a, b) => a + b, 0);
        if (d === 3n || d === 9n) t(mc[3].startsWith(`${dig.join(' + ')} = ${s}`), `ex ${ex.n} q${i + 1} : somme des chiffres « ${mc[3]} »`);
        else t(mc[3].includes(`se termine par ${dig.at(-1)}`), `ex ${ex.n} q${i + 1} : dernier chiffre « ${mc[3]} »`);
      }
      return;
    }
    // Pratique délibérée : A « = » (nombre du boulier) ; B « = nombre » (tiges à remplir)
    if (ch === 'A') { t(q === '=' && toInt(c) === starts[0], `${ex.n} : correction ≠ nombre du boulier`); return; }
    if (ch === 'B') {
      const mb = /^= ([\d ]+)$/.exec(q), digs = String(toInt(mb[1]) / S).padStart(10, '0');
      t(c === `${mb[1]} : tiges ${[...digs].join(' · ')}` && (it.cahier || '') === [...digs].join(' '), `${ex.n} : tiges « ${c} »`);
      return;
    }
    t(false, `ex ${ex.n} q${i + 1} : forme de question non reconnue « ${q} »`);
  });
  // Exercice de multiples : le cahier ne recopie que les multiples, dans l'ordre
  if (ch === '4') {
    const d = Number(/multiples de (\d)/.exec(ex.consigne)[1]);
    const attendus = starts.map((s) => s / S).filter((v) => v % BigInt(d) === 0n).map((v) => show(v * S));
    t(ex.cahier.length === 1 && ex.cahier[0].replace(/ /g, NBSP) === attendus.join(' ; '), `ex ${ex.n} : multiples à recopier « ${ex.cahier} » (attendu ${attendus.join(' ; ')})`);
    t(new RegExp(`\\b${ex.n} Consigne : Recopie uniquement les multiples de ${d}\\b`).test(manN), `ex ${ex.n} : consigne absente du manuel`);
  }
  if (ch === '7') t(ex.rows === 6, `ex ${ex.n} : 6 lignes dans la 1re colonne`);
  if (ch === '6') t(ex.rows === 3, `ex ${ex.n} : 3 lignes par colonne`);
}

// Fidélité au PDF : chaque question recopiée figure dans le texte du manuel (sauf variantes signalées et questions ajoutées pour la correction)
for (const ex of EXERCICES) {
  const varia = (it) => it.v || /Variante proposée/.test(ex.note || '') && ex.n < '20' && ex.n >= '10';
  if (ex.items.some((it) => it.v)) t(/Variante proposée/.test(ex.note || ''), `ex ${ex.n} : variante sans note`);
  const i0 = manN.search(new RegExp(`(^| )${/^\d/.test(ex.n) ? ex.n : '@@'} `));
  for (const it of ex.items) {
    const q = norm(strip(it.q).replace(/^[a-j]\) /, ''));
    if (/^\d+\/\d+$/.test(q) || /^[+−×÷] ?[\d,]+ [=≈]$/.test(q) || /^Multiple de/.test(q) || (/^[A-B]/.test(ex.n) && ex.n[0] === 'A')) continue;
    if (varia(it)) continue;
    t(manN.includes(q) || (ex.n[0] === 'B' && manN.replace(/= /g, '=').includes(q.replace(/^= /, '='))), `ex ${ex.n} : « ${q} » absent du manuel`);
  }
}
// Opérations des bouliers (a) à e), a) à c)…) : présentes dans le bloc du manuel de l'exercice, avec leur lettre
for (const ex of EXERCICES) {
  if (!ex.texte || /^[AB]/.test(ex.n)) continue;
  const next = String(Number(ex.n) + 1).padStart(2, '0');
  const start = man.search(new RegExp(`\\n\\s*${ex.n}\\s`)); t(start >= 0, `ex ${ex.n} : numéro absent du manuel`);
  const rest = man.slice(start + 3), end = rest.search(new RegExp(`\\n\\s*${next}\\s`));
  const blk = norm(rest.slice(0, end > 0 ? end : 900));
  ex.items.filter((it) => /^[a-j]\) [+−×÷] /.test(strip(it.q))).forEach((it) => { const o = norm(strip(it.q)); t(blk.includes(o), `ex ${ex.n} : « ${o} » absent du bloc du manuel`); });
}
// Consignes des chapitres : celles du manuel (sauf la faute du chapitre 6, signalée)
const cons = { '3': 'Estime le résultat.', '5': 'Pour chaque nombre trouve le double et la moitié.', '7': 'Donne le résultat.', '8': 'Calcule le produit.' };
for (const [c, txt] of Object.entries(cons)) { t(CHAPITRES[c].consigne === txt, `chapitre ${c} : consigne modifiée`); t(manN.includes('Consigne : ' + txt), `chapitre ${c} : consigne absente du manuel`); }
t(manN.includes('Consigne : Calcule les produits.') && CHAPITRES['6'].consigne === 'Calcule les quotients.', 'chapitre 6 : consigne corrigée (produits → quotients)');
t(/Calcule les produits/.test(EXERCICES.find((e) => e.n === '60').note), 'chapitre 6 : correction de la consigne non signalée');

// Bouliers : le nombre dessiné égale le nombre lu sur la capture (sauf écarts signalés, note obligatoire), RELU dans le SVG
for (const ex of EXERCICES) {
  const svgs = bouliersDe(ex); if (!svgs.length) continue;
  const lus = lectures(ex.n); t(lus.length === svgs.length, `ex ${ex.n} : ${svgs.length} boulier(s) dessiné(s), ${lus.length} lu(s)`);
  svgs.forEach((h, k) => {
    const r = lireSvg(h), lu = lus[k];
    t(r.n === 70 && r.digits.every((d) => d < 16), `ex ${ex.n} boulier ${k + 1} : 10 tiges × 7 billes (5 basses + 2 hautes)`);
    const same = r.digits.join() === lu.join();
    if (ex.n === '58') t(!same && /Variante proposée/.test(ex.note || ''), 'ex 58 : bouliers de la variante (≠ capture, identique à l’exercice 57) signalés');
    else if (ECARTS.has(ex.n)) t(!same && /Écart du manuel/.test(ex.note || ''), `ex ${ex.n} : écart attendu entre le dessin et la capture, avec note`);
    else t(same, `ex ${ex.n} boulier ${k + 1} : dessin ${r.digits.join('')} ≠ capture ${lu.join('')}`);
    if (!/^[AB]/.test(ex.n) && !ECARTS.has(ex.n) && ex.n !== '58') { const bl = BOUL[ex.n], bm = bl.multi ? bl.multi[k] : bl; t(BigInt(bm.m) === BigInt(bm.lu), `ex ${ex.n} : boulier ≠ lecture`); }
    // Marque de la virgule : seulement là où le manuel en montre une (rouge : chapitres 2 et 3 ; trait vert : chapitres 5 à 8 ; aucune ailleurs)
    const mq = MARQUE[ex.n[0]] || null;
    t(r.rouge === (mq === 'rouge'), `ex ${ex.n} : virgule rouge ${r.rouge ? 'ajoutée' : 'absente'} contrairement au manuel`);
    t((r.vert !== null) === (mq === 'vert'), `ex ${ex.n} : trait vert ${r.vert !== null ? 'ajouté' : 'absent'} contrairement au manuel`);
    if (mq === 'rouge') t(r.rc === 14 + 38 * 7, `ex ${ex.n} : virgule après la 7e tige`);
    if (mq === 'vert') t(r.vert === 14 + 38 * 7, `ex ${ex.n} : trait vert après la 7e tige`);
  });
}
// Doublons du manuel : variantes proposées, signalées
for (const n of ['35', '58', '76', '78', '89']) { const ex = EXERCICES.find((e) => e.n === n); t(/Variante proposée/.test(ex.note || ''), `ex ${n} : variante non signalée`); }
t(EXERCICES.length === 138 && EXERCICES.filter((e) => /^\d/.test(e.n)).length === 90 && EXERCICES.filter((e) => e.n[0] === 'A').length === 24 && EXERCICES.filter((e) => e.n[0] === 'B').length === 24, 'nombre d’exercices (90 + A1–A24 + B1–B24)');
t(new Set(EXERCICES.map((e) => e.n)).size === EXERCICES.length, 'numéros en double');
t(CHAPITRES.A.bex && CHAPITRES.B.bex && !CHAPITRES['3'].bex, 'pratique délibérée réservée au PDF (BEX)');
// Typographie : pas d'espace ordinaire dans les nombres à milliers, virgule décimale, pas de point décimal
for (const ex of EXERCICES) for (const it of ex.items) { const c = strip(it.c); t(!/\d \d{3}\b/.test(c) && !/\d\.\d/.test(c), `ex ${ex.n} : format français de « ${c} »`); const q = strip(it.q); t(!/\d \d{3}\b/.test(q) && !/\d\.\d/.test(q), `ex ${ex.n} : format français de « ${q} »`); }
// Fichiers publiés (public/prof/) : illisibles sans le mot de passe
const P = join(ROOT, 'public/prof');
if (existsSync(P)) for (const f of readdirSync(P)) { const b = readFileSync(join(P, f)); if (f.endsWith('.bin')) t(!b.includes(Buffer.from('%PDF')) && !b.includes(Buffer.from('Calcule')), `public/prof/${f} lisible en clair`); }
console.log(`${ko ? '✗' : '✓'} espace enseignant : ${ok} contrôles réussis, ${ko} erreur(s) — ${EXERCICES.length} exercices`);
process.exit(ko ? 1 : 0);
