// 08 — Produit d'un décimal simple : × 2, × 0,5, × 10, × 0,1, × 5 et 1,5 × 4 = (1 × 4) + (0,5 × 4)
import { U, D, fmt, decimals, ri, pick, shuffle } from '../lib.js';

export const id = '08';

const OPS = {
  '2': { f: (x) => x * 2, name: 'le double', idea: '× 2, c\'est le double.', calc: (x, r) => `Le double de ${fmt(x)} : ${fmt(x)} × 2 = <b>${fmt(r)}</b>.`, back: (x, r) => `${fmt(r)} ÷ 2 = ${fmt(x)}` },
  '0,5': { f: (x) => x / 2, name: 'la moitié', idea: '× 0,5, c\'est la moitié (0,5 = ½).', calc: (x, r) => `La moitié de ${fmt(x)} : ${fmt(x)} ÷ 2 = <b>${fmt(r)}</b>.`, back: (x, r) => `${fmt(r)} × 2 = ${fmt(x)}` },
  '10': { f: (x) => x * 10, name: 'décalage', idea: '× 10, chaque chiffre avance de 1 rang vers la gauche.', calc: (x, r) => `Chaque chiffre avance de 1 rang vers la gauche : ${fmt(x)} × 10 = <b>${fmt(r)}</b>.`, back: (x, r) => `${fmt(r)} ÷ 10 = ${fmt(x)}` },
  '0,1': { f: (x) => x / 10, name: 'décalage', idea: '× 0,1, c\'est ÷ 10 : chaque chiffre avance de 1 rang vers la droite.', calc: (x, r) => `Chaque chiffre avance de 1 rang vers la droite : ${fmt(x)} × 0,1 = <b>${fmt(r)}</b>.`, back: (x, r) => `${fmt(r)} × 10 = ${fmt(x)}` },
  '5': { f: (x) => x * 5, name: 'moitié de ×10', idea: '× 5, c\'est × 10 puis ÷ 2.', calc: (x, r) => `${fmt(x)} × 10 = ${fmt(x * 10)}, puis ${fmt(x * 10)} ÷ 2 = <b>${fmt(r)}</b>.`, back: (x, r) => `${fmt(r)} × 2 = ${fmt(x * 10)} = ${fmt(x)} × 10` },
};

export function build({ x, op, level = 1 }) {
  const O = OPS[op], res = O.f(x);
  const sol = [
    `Je repère le facteur et je choisis l'astuce : <b>${O.idea}</b>`,
    O.calc(x, res),
    `Je vérifie avec l'opération inverse : ${O.back(x, res)}.`,
    `Je contrôle l'ordre de grandeur : le produit doit être ${res > x ? 'plus grand' : 'plus petit'} que ${fmt(x)}. ✓`,
  ];
  const traps = Object.keys(OPS).filter((o) => o !== op).map((o) => ({ v: OPS[o].f(x), msg: `Tu as calculé × ${o} au lieu de × ${op}. Rappel : ${O.idea}` }));
  let viz;
  if (op === '10') viz = [{ t: 'shift', x, k: -1 }];
  else if (op === '0,1') viz = [{ t: 'shift', x, k: 1 }];
  else if (op === '5') viz = [{ t: 'chain', nodes: [fmt(x), fmt(x * 10), fmt(res)], ops: ['× 10', '÷ 2'] }];
  else viz = [{ t: 'chain', nodes: [fmt(x), fmt(res)], ops: [op === '2' ? '× 2 (double)' : '÷ 2 (moitié)'] }];
  return {
    notion: '08', level, kind: 'input', start: { v: x, dp: decimals(x) }, startTxt: fmt(x), key: `08|${x}|${op}`,
    instr: 'Calcule le produit.',
    q: `${fmt(x)} × ${op} = ?`,
    answer: res, answerHtml: fmt(res),
    traps: traps.filter((t) => Number.isInteger(t.v) && t.v !== res),
    solution: sol, hint: O.idea, viz,
  };
}

/** Décomposition : 1,5 × 4 = (1 × 4) + (0,5 × 4) */
export function buildDecomp({ ip, b, level = 3 }) {
  const a = ip * U + 500000, res = a * b, part1 = ip * b, part2 = (b * U) / 2;
  return {
    notion: '08', level, kind: 'input', start: { v: a, dp: 1 }, startTxt: fmt(a), key: `08d|${ip}|${b}`,
    instr: 'Décompose pour calculer.',
    q: `${fmt(a)} × ${b} = ?`,
    answer: res, answerHtml: fmt(res),
    traps: [
      { v: part1 * U, msg: `Tu as oublié la partie 0,5 × ${b} (c'est la moitié de ${b} : ${fmt(part2)}).` },
      { v: part1 * U + b * U, msg: `0,5 × ${b} n'est pas ${b} : c'est la moitié de ${b}, soit ${fmt(part2)}.` },
    ].filter((t) => t.v !== res),
    solution: [
      `Je décompose le décimal : ${fmt(a)} = ${ip} + 0,5.`,
      `Je calcule chaque produit : ${ip} × ${b} = ${part1} et 0,5 × ${b} = ${fmt(part2)} (la moitié de ${b}).`,
      `J'additionne : (${ip} × ${b}) + (0,5 × ${b}) = ${part1} + ${fmt(part2)} = <b>${fmt(res)}</b>.`,
      `Je contrôle l'ordre de grandeur : ${fmt(a)} est entre ${ip} et ${ip + 1}, donc le résultat est entre ${part1} et ${(ip + 1) * b}. ✓`,
    ],
    hint: `${fmt(a)} = ${ip} + 0,5 : calcule ${ip} × ${b}, puis 0,5 × ${b}, et additionne.`,
    viz: [{ t: 'chain', nodes: [`${fmt(a)} × ${b}`, `(${ip} × ${b}) + (0,5 × ${b})`, fmt(res)], ops: ['je décompose', 'je calcule'] }],
  };
}

export function random(level, rng) {
  if (level === 1) {
    const op = pick(rng, ['2', '10', '0,1']);
    return build({ x: (op === '2' ? ri(rng, 12, 99) * 100000 : ri(rng, 11, 990) * 100000), op, level });
  }
  if (level === 2) {
    const op = pick(rng, ['0,5', '5', '2', '10', '0,1']);
    const base = op === '0,5' ? ri(rng, 6, 49) * 2 * 100000 : ri(rng, 12, 490) * 100000;
    return build({ x: base, op, level });
  }
  if (rng() < 0.35) return buildDecomp({ ip: ri(rng, 1, 9), b: ri(rng, 2, 9), level });
  const op = pick(rng, ['0,5', '5', '2', '10', '0,1']);
  const base = (op === '0,5' ? ri(rng, 6, 99) * 2 : ri(rng, 12, 990)) * 10000 + (rng() < 0.4 ? ri(rng, 1, 9) * U : 0);
  return build({ x: base, op, level });
}

export const model = () => build({ x: 3_600_000, op: '0,5', level: 2 });
