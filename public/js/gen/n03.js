// 03 — Estimation : ordre de grandeur d'une somme de décimaux (QCM)
import { U, fmt, ri, pick, shuffle, roundTo, floorTo } from '../lib.js';

export const id = '03';
const PREC = {
  unit: { step: U, txt: "à l'unité près", dec: 0, name: 'unité' },
  tenth: { step: 100000, txt: 'au dixième près', dec: 1, name: 'dixième' },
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

function term(rng, ipLo, ipHi, dec, step) {
  for (;;) {
    const ip = ri(rng, ipLo, ipHi);
    const f = dec === 1 ? ri(rng, 1, 9) * 100000 : ri(rng, 1, 99) * 10000;
    const t = ip * U + f;
    if (notHalf(t, step)) return t;
  }
}

export function random(level, rng) {
  if (level === 1) {
    const ops = [rng() < 0.75 ? '+' : '−'];
    let a = term(rng, 1, 15, 1, U), b = term(rng, 1, 9, 1, U);
    if (ops[0] === '−' && roundTo(a, U) <= roundTo(b, U)) [a, b] = [Math.max(a, b) + U, Math.min(a, b)];
    return build({ terms: [a, b], ops, prec: 'unit', level }, rng);
  }
  if (level === 2) {
    const mixed = rng() < 0.5;
    const a = mixed ? term(rng, 5, 50, 1, 100000) / 1 : term(rng, 0, 9, 2, 100000);
    const b = term(rng, 0, mixed ? 0 : 9, 2, 100000);
    return build({ terms: [a, b], ops: ['+'], prec: 'tenth', level }, rng);
  }
  const three = rng() < 0.35;
  const prec = rng() < 0.5 ? 'ten' : 'unit';
  const hi = prec === 'ten' ? 480 : 90;
  const terms = [term(rng, 10, hi, 1, prec === 'ten' ? 10 * U : U), term(rng, 10, hi, 2, prec === 'ten' ? 10 * U : U)];
  if (three) terms.push(term(rng, 10, hi, 1, prec === 'ten' ? 10 * U : U));
  return build({ terms, ops: three ? ['+', '+'] : ['+'], prec, level }, rng);
}

export const model = () => build({ terms: [7_800_000, 2_300_000], ops: ['+'], prec: 'unit', level: 1 }, () => 0.3);
