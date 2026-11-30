// 07 — Multiplier un décimal par 5 ou 50
import { U, fmt, decimals, ri, pick } from '../lib.js';

export const id = '07';

export function build({ x, m, level = 1 }) {
  const f = m === 5 ? 10 : 100, other = m === 5 ? 50 : 5;
  const prod = x * f, res = x * m;
  const sol = [
    `Je repère le calcul : × ${m}. Comme ${m} = ${f} ÷ 2, je multiplie par ${f} puis je divise par 2.`,
    `Je multiplie par ${f} : ${fmt(x)} × ${f} = <b>${fmt(prod)}</b>.`,
    `Je divise par 2 : ${fmt(prod)} ÷ 2 = <b>${fmt(res)}</b>.`,
    `Je vérifie avec l'opération inverse : ${fmt(res)} × 2 = ${fmt(prod)} = ${fmt(x)} × ${f}.`,
  ];
  return {
    notion: '07', level, kind: 'input', start: { v: x, dp: decimals(x) }, startTxt: fmt(x), key: `07|${x}|${m}`,
    instr: 'Calcule en deux étapes.',
    q: `${fmt(x)} × ${m} = ?`,
    answer: res, answerHtml: fmt(res),
    traps: [
      { v: prod, msg: `Tu as oublié la deuxième étape : après × ${f}, il faut diviser par 2.` },
      { v: x * other, msg: `Attention, ici on multiplie par ${m}, pas par ${other}.` },
      { v: x / 2, msg: `Tu as seulement divisé par 2. Il faut d'abord multiplier par ${f}, puis diviser par 2.` },
    ].filter((t) => Number.isInteger(t.v) && t.v !== res),
    solution: sol,
    hint: `× ${m} = × ${f} puis ÷ 2.`,
    viz: [{ t: 'chain', nodes: [fmt(x), fmt(prod), fmt(res)], ops: [`× ${f}`, '÷ 2'], caption: `× ${m} en deux étapes` }],
  };
}

export function random(level, rng) {
  if (level === 1) {
    // × 5 avec un nombre pair (×10 donne un entier pair) : 46 × 5, 2,4 × 5
    const x = rng() < 0.5 ? ri(rng, 6, 49) * 2 * U : ri(rng, 6, 49) * 2 * 100000;
    return build({ x, m: 5, level });
  }
  if (level === 2) {
    const m = pick(rng, [5, 50]);
    const t = m === 50 ? ri(rng, 6, 49) * 2 : ri(rng, 11, 99);
    return build({ x: t * 100000, m, level });
  }
  const m = pick(rng, [5, 50]);
  const x = ri(rng, 11, 490) * 10000 + (rng() < 0.5 ? 0 : ri(rng, 1, 9) * U);
  return build({ x, m, level });
}

export const model = () => build({ x: 2_400_000, m: 5, level: 1 });
