// Tables de multiplication : cœur du module (sans DOM, testable sous Node).
// Faits, procédures de secours (calculées, jamais écrites à la main), questions, suivi de mémorisation, table à trous.

export const NBSP = ' ';
export const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** Facteur utilisé en priorité pour retrouver un fait : les tables les mieux connues d'abord. */
export const PRIORITE = [1, 10, 5, 2, 9, 3, 4, 6, 8, 7];

export const key = (a, b) => (a <= b ? `${a}x${b}` : `${b}x${a}`);
export const parseKey = (k) => k.split('x').map(Number);

/** Générateur pseudo-aléatoire reproductible (tests) : mulberry32. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ───────────────────────── Procédures de secours ─────────────────────────
// Chaque étape = un texte + UNE égalité simple « x op y = z » (vérifiée par les tests).
const E = (a, op, b, r) => `${a} ${op} ${b} = ${r}`;
const seg = (n, cls, lab) => ({ n, cls, lab });

function principale(f, o) {
  const p = f * o;
  switch (f) {
    case 1: return { id: 'un', titre: 'Multiplier par 1', steps: [{ txt: `Multiplier par 1 ne change pas le nombre : il reste ${o}.`, eq: E(1, '×', o, p) }], segs: [seg(1, 'a', `1 × ${o} = ${o}`)] };
    case 10: return { id: 'dix', titre: 'Multiplier par 10', steps: [{ txt: `Multiplier par 10 : chaque chiffre monte d’un rang, j’ajoute un zéro.`, eq: E(10, '×', o, p) }], segs: [seg(10, 'a', `10 × ${o} = ${p}`)] };
    case 5: return { id: 'moitie', titre: 'La moitié de la table de 10', steps: [
      { txt: `Je connais la table de 10 : ${o} dizaines.`, eq: E(10, '×', o, 10 * o) },
      { txt: `5 est la moitié de 10 : je prends la moitié.`, eq: E(10 * o, '÷', 2, p) }], segs: [seg(5, 'a', `5 × ${o} = ${p}`), seg(5, 'g', 'la moitié de 10 × ' + o + ' qu’on laisse')] };
    case 2: return { id: 'double', titre: 'Le double', steps: [{ txt: `Multiplier par 2, c’est doubler ${o}.`, eq: E(o, '+', o, p) }], segs: [seg(1, 'a', `${o}`), seg(1, 'b', `${o}`)] };
    case 9: return { id: 'neuf', titre: '9 = 10 − 1', steps: [
      { txt: `9 c’est 10 − 1 : je calcule d’abord ${o} dizaines.`, eq: E(10, '×', o, 10 * o) },
      { txt: `J’enlève une fois ${o}, car 9 = 10 − 1.`, eq: E(10 * o, '−', o, p) }], segs: [seg(9, 'a', `9 × ${o} = ${p}`), seg(1, 'x', `j’enlève ${o}`)] };
    case 3: return { id: 'trois', titre: '3 = 2 + 1', steps: [
      { txt: `3 = 2 + 1 : je double ${o}.`, eq: E(2, '×', o, 2 * o) },
      { txt: `J’ajoute encore une fois ${o}.`, eq: E(2 * o, '+', o, p) }], segs: [seg(2, 'a', `2 × ${o} = ${2 * o}`), seg(1, 'b', `+ ${o}`)] };
    case 4: return { id: 'quatre', titre: 'Le double du double', steps: [
      { txt: `4 = 2 × 2 : je double ${o}.`, eq: E(2, '×', o, 2 * o) },
      { txt: `Je double encore.`, eq: E(2, '×', 2 * o, p) }], segs: [seg(2, 'a', `2 × ${o} = ${2 * o}`), seg(2, 'b', `encore ${2 * o}`)] };
    case 6: return { id: 'six', titre: '6 = 5 + 1', steps: [
      { txt: `6 = 5 + 1 : je connais la table de 5.`, eq: E(5, '×', o, 5 * o) },
      { txt: `J’ajoute encore une fois ${o}.`, eq: E(5 * o, '+', o, p) }], segs: [seg(5, 'a', `5 × ${o} = ${5 * o}`), seg(1, 'b', `+ ${o}`)] };
    case 8: return { id: 'huit', titre: 'Doubler trois fois', steps: [
      { txt: `8 = 2 × 2 × 2 : je double ${o}.`, eq: E(2, '×', o, 2 * o) },
      { txt: `Je double encore.`, eq: E(2, '×', 2 * o, 4 * o) },
      { txt: `Je double une dernière fois.`, eq: E(2, '×', 4 * o, p) }], segs: [seg(2, 'a', `2 × ${o} = ${2 * o}`), seg(2, 'b', `4 × ${o} = ${4 * o}`), seg(4, 'a', `8 × ${o} = ${p}`)] };
    default: /* 7 */ return { id: 'sept', titre: '7 = 5 + 2', steps: [
      { txt: `7 = 5 + 2 : je connais la table de 5.`, eq: E(5, '×', o, 5 * o) },
      { txt: `Je calcule aussi 2 × ${o}.`, eq: E(2, '×', o, 2 * o) },
      { txt: `J’additionne les deux résultats.`, eq: E(5 * o, '+', 2 * o, p) }], segs: [seg(5, 'a', `5 × ${o} = ${5 * o}`), seg(2, 'b', `2 × ${o} = ${2 * o}`)] };
  }
}

/** Procédures pour retrouver a × b : [principale, alternative éventuelle]. Les deux donnent le même résultat. */
export function strategies(a, b) {
  const f = PRIORITE.indexOf(a) <= PRIORITE.indexOf(b) ? a : b, o = f === a ? b : a, p = a * b;
  const main = { ...principale(f, o), rows: o, result: p };
  let alt = null;
  const n9 = a === 9 ? b : b === 9 ? a : 0;
  if (n9 >= 2 && n9 <= 9) {
    alt = { id: 'chiffres', titre: 'Les dizaines et les unités du ×9', rows: 1, result: p, steps: [
      { txt: `Le chiffre des dizaines est ${n9} − 1.`, eq: E(n9, '−', 1, n9 - 1) },
      { txt: `Le chiffre des unités est 10 − ${n9} (la somme des deux chiffres fait 9).`, eq: E(10, '−', n9, 10 - n9) },
      { txt: `Je les écris côte à côte : ${n9 - 1} dizaines et ${10 - n9} unités.`, eq: E((n9 - 1) * 10, '+', 10 - n9, p) }], segs: [] };
  } else if (Math.abs(a - b) === 1 && Math.min(a, b) >= 6) {
    const m = Math.min(a, b);
    alt = { id: 'carre', titre: 'Je pars du carré', rows: m, result: p, steps: [
      { txt: `Je connais le carré ${m} × ${m}.`, eq: E(m, '×', m, m * m) },
      { txt: `J’ajoute encore une fois ${m}.`, eq: E(m * m, '+', m, p) }], segs: [seg(m, 'a', `${m} × ${m} = ${m * m}`), seg(1, 'b', `+ ${m}`)] };
  } else {
    const e = [a, b].filter((x) => x % 2 === 0 && x >= 4 && x !== f).sort((x, y) => x - y)[0];
    if (e) {
      const oo = e === a ? b : a, h = e / 2;
      alt = { id: 'demi', titre: 'La moitié, puis le double', rows: oo, result: p, steps: [
        { txt: `${e} = 2 × ${h} : je calcule d’abord ${h} × ${oo}.`, eq: E(h, '×', oo, h * oo) },
        { txt: `Puis je double.`, eq: E(2, '×', h * oo, p) }], segs: [seg(h, 'a', `${h} × ${oo} = ${h * oo}`), seg(h, 'b', `encore ${h * oo}`)] };
    }
  }
  return alt ? [main, alt] : [main];
}

/** Dessin de points : rows lignes, colonnes regroupées par segments (a, b : points pleins ; g : contour ; x : barrés). Retourne le SVG. */
export function arraySvg(rows, segs) {
  const R = 8, G = 22, GAP = 16, tot = segs.reduce((s, x) => s + x.n, 0);
  const W = tot * G + (segs.length - 1) * GAP + 8, H = rows * G + 8;
  let x0 = 4, out = '';
  for (const s of segs) {
    for (let c = 0; c < s.n; c++) for (let r = 0; r < rows; r++) {
      const cx = x0 + c * G + G / 2, cy = 4 + r * G + G / 2;
      if (s.cls === 'a') out += `<circle class="tb-a" cx="${cx}" cy="${cy}" r="${R}"/>`;
      else if (s.cls === 'b') out += `<rect class="tb-b" x="${cx - R}" y="${cy - R}" width="${2 * R}" height="${2 * R}" rx="3"/>`;
      else if (s.cls === 'g') out += `<circle class="tb-g" cx="${cx}" cy="${cy}" r="${R - 1}"/>`;
      else out += `<circle class="tb-x" cx="${cx}" cy="${cy}" r="${R - 1}"/><path class="tb-xx" d="M${cx - 5} ${cy - 5}L${cx + 5} ${cy + 5}M${cx + 5} ${cy - 5}L${cx - 5} ${cy + 5}"/>`;
    }
    x0 += s.n * G + GAP;
  }
  return `<svg class="tb-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Schéma de points : ${rows} lignes, ${tot} colonnes" preserveAspectRatio="xMidYMid meet" width="${Math.min(W * 1.3, 520)}">${out}</svg>`;
}

// ───────────────────────── Questions ─────────────────────────
export const FORMATS = ['prod', 'trou', 'div'];
export function questionOf(a, b, format, rand) {
  const p = a * b;
  if (format === 'trou') {
    return rand() < 0.5 ? { type: 'trou', a, b, q: `${a} × ? = ${p}`, answer: b, text: `${a} × ${b} = ${p}` } : { type: 'trou', a, b, q: `? × ${b} = ${p}`, answer: a, text: `${a} × ${b} = ${p}` };
  }
  if (format === 'div') return { type: 'div', a, b, q: `${p} ÷ ${a} = ?`, answer: b, text: `${p} ÷ ${a} = ${b}` };
  return { type: 'prod', a, b, q: `${a} × ${b} = ?`, answer: p, text: `${a} × ${b} = ${p}` };
}
export const typo = (s) => s.replace(/ ([?=×÷:;!])/g, `${NBSP}$1`).replace(/([×÷=]) /g, `$1${NBSP}`);

// ───────────────────────── Suivi de mémorisation (boîtes de Leitner) ─────────────────────────
// rec = { b: boîte 0..4, n: nb de réussites, ms: dernier temps }. Un fait est « maîtrisé » en boîte ≥ 3.
export const SLOW = 4000;
export const mastered = (rec) => (rec?.b || 0) >= 3;
export function update(rec, ok, ms) {
  const r = { b: 0, n: 0, ms: 0, ...(rec || {}) };
  if (ok) { r.n++; if (ms <= SLOW) r.b = Math.min(4, r.b + 1); } else { r.b = Math.max(0, r.b - 2); r.n = 0; }
  r.ms = ms;
  return r;
}
export const weightOf = (rec) => [8, 4, 2, 1, 0.4][rec?.b ?? 0];
/** Fait suivant pour la séance : tirage pondéré (faits fragiles plus souvent), jamais deux fois de suite le même. */
export function pickFact(pool, prog, last, rand) {
  const cand = pool.filter(([a, b]) => key(a, b) !== last);
  const list = cand.length ? cand : pool;
  const w = list.map(([a, b]) => weightOf(prog[key(a, b)]));
  let r = rand() * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; }
  return list.at(-1);
}
export function poolOf(tables) {
  const s = new Set();
  for (const a of tables) for (let b = 1; b <= 10; b++) s.add(key(a, b));
  return [...s].map(parseKey);
}

// ───────────────────────── Table de Pythagore à trous ─────────────────────────
/** k trous tirés au hasard parmi les 100 cases (k borné entre 1 et 100). Retourne un tableau de [ligne, colonne] (1 à 10). */
export function holes(k, rand) {
  const n = Math.max(1, Math.min(100, Math.round(k)));
  const all = Array.from({ length: 100 }, (_, i) => i);
  for (let i = 99; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, n).sort((x, y) => x - y).map((i) => [Math.floor(i / 10) + 1, (i % 10) + 1]);
}
