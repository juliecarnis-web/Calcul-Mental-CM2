// 03 — Estimation : ordre de grandeur d'une somme de décimaux (QCM)
import { U, fmt, ri, pick, shuffle, roundTo, floorTo } from '../lib.js';

export const id = '03';
const PREC = {
  unit: { step: U, txt: "à l'unité près", dec: 0, name: 'unité' },
  tenth: { step: 100000, txt: 'au dixième près', dec: 1, name: 'dixième' },
  hundredth: { step: 10000, txt: 'au centième près', dec: 2, name: 'centième' },
  ten: { step: 10 * U, txt: 'à la dizaine près', dec: 0, name: 'dizaine' },
};

/** terms : nombres ; ops : '+' / '−' entre les termes ; prec : 'unit' | 'tenth' | 'ten'. rng : pour mélanger les choix. */
export function build({ terms, ops, prec, level = 1 }, rng = Math.random) {
  const P = PREC[prec];
  const rounded = terms.map((t) => roundTo(t, P.step));
  const apply = (arr) => arr.reduce((acc, v, i) => (i === 0 ? v : ops[i - 1] === '+' ? acc + v : acc - v), 0);
  const est = apply(rounded), exact = apply(terms), trunc = apply(terms.map((t) => floorTo(t, P.step)));
  const expr = terms.map((t, i) => (i ? ` ${ops[i - 1]} ` : '') + fmt(t)).join('');

  const cand = [];
  const add = (v, msg) => { if (v > 0 && v !== est && !cand.some((c) => c.v === v)) cand.push({ v, msg }); };
  add(trunc, "Tu as tronqué (tu as supprimé les chiffres) au lieu d'arrondir : regarde le chiffre juste à droite, de 5 à 9 j'augmente de 1.");
  add(exact, "C'est le résultat exact : ici on demande une estimation, avec des nombres arrondis.");
  add(est + (rng() < 0.5 ? 1 : -1) * P.step, 'Un des nombres est arrondi dans le mauvais sens. Arrondis chaque nombre au plus proche.');
  add(est * 10, "Attention à l'ordre de grandeur : le résultat est dix fois trop grand.");
  add(est / 10, "Attention à l'ordre de grandeur : le résultat est dix fois trop petit.");
  add(est + 2 * P.step, 'Ton estimation est trop éloignée du résultat.');
  add(est - 2 * P.step, 'Ton estimation est trop éloignée du résultat.');
  const picked = cand.slice(0, 3);
  const all = shuffle(rng, [{ v: est, ok: true }, ...picked]);
  const correct = all.findIndex((c) => c.ok);

  const sol = [
    `Je repère le calcul : <b>${expr}</b>. Je cherche un résultat proche, pas le résultat exact.`,
    `J'arrondis chaque nombre <b>${P.txt}</b> (chiffre juste à droite : de 0 à 4 je garde, de 5 à 9 j'augmente de 1) : ${terms.map((t, i) => `${fmt(t)} ≈ ${fmt(rounded[i])}`).join(' ; ')}.`,
    `Je calcule mentalement : ${rounded.map((t, i) => (i ? ` ${ops[i - 1]} ` : '') + fmt(t)).join('')} = <b>${fmt(est)}</b>.`,
    `Je contrôle : le résultat exact est ${fmt(exact)}, proche de ${fmt(est)}. J'annonce : ${expr} ≈ ${fmt(est)}.`,
  ];
  const viz = terms.map((t, i) => ({ t, r: rounded[i] })).filter((x) => x.t !== x.r).slice(0, 2).map(({ t, r }) => {
    const lo = floorTo(t, P.step);
    return {
      t: 'line', min: lo, max: lo + P.step, major: P.step, minor: P.step / 10, dec: P.dec,
      marks: [{ v: t, label: fmt(t), cls: 'start' }, { v: r, label: `≈ ${fmt(r)}`, cls: 'end' }],
      arcs: [{ from: t, to: r, label: 'arrondi' }],
      caption: `${fmt(t)} arrondi ${P.txt}`,
    };
  });
  return {
    notion: '03', level, kind: 'choice', key: `03|${expr}|${prec}`,
    instr: `Estime le résultat ${P.txt}.`,
    q: `${expr} ≈ ?`,
    choices: all.map((c) => fmt(c.v)), correct: [correct],
    choiceMsgs: all.map((c) => c.ok ? null : picked.find((p) => p.v === c.v).msg),
    answerHtml: fmt(est), solution: sol, viz,
    hint: `Arrondis chaque nombre ${P.txt}, puis calcule avec les nombres arrondis.`,
  };
}

const notHalf = (t, step) => (t % step) * 2 !== step;

/** Un terme avec `dec` décimales (1 à 3), jamais déjà arrondi ni pile à mi-chemin. */
function term(rng, ipLo, ipHi, dec, step) {
  for (;;) {
    const ip = ri(rng, ipLo, ipHi);
    const f = dec === 1 ? ri(rng, 1, 9) * 100000 : dec === 2 ? ri(rng, 1, 99) * 10000 : ri(rng, 1, 999) * 1000;
    const t = ip * U + f;
    if (t % step !== 0 && notHalf(t, step)) return t;
  }
}

// Pour chaque précision : [nombre de décimales des termes, partie entière min, max]
const SPEC = {
  ten: { dec: [1, 2], ip: [10, 480], step: 10 * U },
  unit: { dec: [1, 2], ip: [2, 90], step: U },
  tenth: { dec: [2, 3], ip: [0, 40], step: 100000 },
  hundredth: { dec: [3, 3], ip: [0, 9], step: 10000 },
};
const pickPrec = (rng, weights) => {
  const total = weights.reduce((a, [, w]) => a + w, 0);
  let r = rng() * total;
  for (const [k, w] of weights) { if ((r -= w) < 0) return k; }
  return weights[0][0];
};

export function random(level, rng) {
  // Niveau 1 : unité ou dixième, deux nombres. Niveau 2 : unité, dixième ou centième.
  // Niveau 3 : toutes les précisions (dizaine comprise), parfois trois nombres.
  const prec = level === 1 ? pickPrec(rng, [['unit', 6], ['tenth', 4]])
    : level === 2 ? pickPrec(rng, [['unit', 2], ['tenth', 4], ['hundredth', 4]])
      : pickPrec(rng, [['ten', 2], ['unit', 2], ['tenth', 3], ['hundredth', 3]]);
  const S = SPEC[prec];
  const n = level === 3 && rng() < 0.4 ? 3 : 2;
  // premier terme plus grand, nombre de décimales varié (sauf niveau 1 : toujours le plus simple)
  const mk = (i) => term(rng, S.ip[0], level === 1 && prec === 'unit' ? (i ? 9 : 15) : S.ip[1], level === 1 || i % 2 === 0 ? S.dec[0] : S.dec[1], S.step);
  const terms = Array.from({ length: n }, (_, i) => mk(i));
  let ops = Array(n - 1).fill('+');
  if (level < 3 && n === 2 && prec !== 'ten' && rng() < 0.25) {
    ops = ['−'];
    if (roundTo(terms[0], S.step) <= roundTo(terms[1], S.step)) terms.reverse();
    if (roundTo(terms[0], S.step) <= roundTo(terms[1], S.step)) ops = ['+'];
  }
  return build({ terms, ops, prec, level }, rng);
}

export const model = () => build({ terms: [7_800_000, 2_300_000], ops: ['+'], prec: 'unit', level: 1 }, () => 0.3);
