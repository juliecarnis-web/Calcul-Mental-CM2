// 01 — Fractions usuelles : passer à l'écriture décimale
import { U, fmt, fmtFixed, ri, pick, frac, esc } from '../lib.js';

export const id = '01';
const NAME = { 10: 'dixièmes', 100: 'centièmes', 1000: 'millièmes' };
const MUL = { 2: 5, 4: 25, 5: 2 };

export function build({ n, den, level = 1 }) {
  const value = (n * U) / den;
  let sol, traps = [], viz = [];
  if (den in NAME) {
    const r = Math.round(Math.log10(den)), name = NAME[den];
    sol = [
      `Je lis le dénominateur : <b>${den}</b> → des <b>${name}</b>. ${frac(n, den)} = ${n} ${name}.`,
      `Le dernier chiffre du numérateur (${n % 10}) se place dans les ${name}.`,
      `Je place les chiffres et je complète avec des zéros : ${frac(n, den)} = <b>${fmt(value)}</b>.`,
      `Je vérifie dans l'autre sens : ${fmt(value)} = ${n} ${name}.`,
    ];
    traps = [
      { v: (n * U) / (den / 10 || 1), msg: `Regarde le dénominateur : ${den} → ${name}. Le dernier chiffre du numérateur va dans les ${name}.` },
      { v: (n * U) / (den * 10), msg: `Regarde le dénominateur : ${den} → ${name}. Le dernier chiffre du numérateur va dans les ${name}.` },
    ];
    if (den === 10) {
      const hi = Math.max(U, Math.ceil(value / U) * U);
      viz.push({ t: 'line', min: 0, max: hi, major: U, minor: 100000, dec: 0, marks: [{ v: value, label: `${n}⁄10 = ${fmt(value)}`, cls: 'end' }], arcs: [], caption: `${n} dixièmes sur la bande numérique` });
    }
    if (den <= 100 && n <= den) viz.push({ t: 'fracbar', n, den });
    viz.push({ t: 'fractable', n, den, value });
  } else {
    const m = MUL[den], den2 = den * m, n2 = n * m, name = NAME[den2];
    sol = [
      `${frac(n, den)} n'a pas un dénominateur 10, 100 ou 1 000. Je cherche une fraction égale : ${den} × ${m} = ${den2}.`,
      `Je multiplie numérateur et dénominateur par ${m} : ${frac(n, den)} = ${frac(`${n} × ${m}`, `${den} × ${m}`)} = ${frac(n2, den2)}.`,
      `Je place les chiffres : ${frac(n2, den2)} = ${n2} ${name} = <b>${fmt(value)}</b>.`,
      `Je vérifie : ${fmt(value)} = ${n2} ${name}.`,
    ];
    traps = [{ v: Number(`${Math.floor(n / den)}.${den}`) * U, msg: `Une fraction ne se lit pas « avec une virgule » : ${n}/${den} n'est pas ${fmt(Number(`${Math.floor(n / den)}.${den}`) * U)}. Cherche une fraction sur 10 ou 100.` }];
    const hi = Math.ceil(value / U) * U || U;
    viz.push({ t: 'line', min: 0, max: hi, major: U, minor: U / den, dec: 0, marks: [{ v: value, label: `${n}⁄${den} = ${fmt(value)}`, cls: 'end' }], arcs: [], caption: `${n}/${den} sur la bande numérique` });
  }
  return {
    notion: '01', level, kind: 'input', key: `01|${n}|${den}`,
    instr: 'Écris en écriture décimale.',
    q: `${frac(n, den)} = ?`,
    answer: value, answerHtml: fmt(value),
    traps: traps.filter((t) => Number.isInteger(t.v) && t.v !== value),
    solution: sol, viz,
    hint: den in NAME ? `Le dénominateur ${den} indique le rang du dernier chiffre : les ${NAME[den]}.` : `Cherche une fraction égale avec un dénominateur 10 ou 100.`,
  };
}

/** Exercice « dans l'autre sens » : 0,45 = …/100 */
export function buildReverse({ n, den, level = 2 }) {
  const value = (n * U) / den, r = Math.round(Math.log10(den)), name = NAME[den];
  return {
    notion: '01', level, kind: 'input', key: `01r|${n}|${den}`,
    instr: 'Complète la fraction.',
    q: `${fmtFixed(value, r)} = ${frac('<span class="blank" aria-label="à compléter"></span>', den)}`,
    answer: n * U, answerHtml: String(n), inputHint: 'numérateur',
    traps: [],
    solution: [
      `Je regarde le dernier chiffre de ${fmtFixed(value, r)} : il est dans les <b>${name}</b>. Le dénominateur est donc ${den}.`,
      `J'écris tous les chiffres sans la virgule : <b>${n}</b>.`,
      `${fmtFixed(value, r)} = ${frac(n, den)}.`,
      `Je vérifie : ${frac(n, den)} = ${fmt(value)}.`,
    ],
    viz: [{ t: 'fractable', n, den, value }],
    hint: `Le dernier chiffre est dans les ${name} : le dénominateur est ${den}.`,
  };
}

export function random(level, rng) {
  if (level === 1) {
    if (rng() < 0.5) return build({ n: ri(rng, 1, 9), den: 10, level });
    let n; do { n = ri(rng, 10, 99); } while (n % 10 === 0);
    return build({ n, den: 100, level });
  }
  if (level === 2) {
    const t = rng();
    if (t < 0.3) { let n; do { n = ri(rng, 11, 99); } while (n % 10 === 0); return buildReverse({ n, den: 100 }); }
    if (t < 0.4) { let n; do { n = ri(rng, 101, 999); } while (n % 10 === 0); return buildReverse({ n, den: 1000 }); }
    if (t < 0.6) return build({ n: ri(rng, 1, 9), den: 100, level });
    if (t < 0.7) return build({ n: ri(rng, 1, 9) * 10, den: 100, level });
    return build({ n: pick(rng, [ri(rng, 1, 9), ri(rng, 10, 99), ri(rng, 100, 999)]), den: 1000, level });
  }
  if (rng() < 0.5) {
    const den = pick(rng, [10, 100, 1000]);
    const n = den + ri(rng, 1, den === 10 ? 40 : den === 100 ? 450 : 4500);
    return build({ n, den, level });
  }
  const den = pick(rng, [2, 4, 5]);
  let n; do { n = ri(rng, 1, den * 3); } while (n % den === 0);
  return build({ n, den, level });
}

export const model = () => build({ n: 45, den: 1000, level: 2 });
