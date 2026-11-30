// 06 — Diviser un décimal par 10, 100, 1000
import { U, fmt, decimals, ri, pick, fmtInt } from '../lib.js';

export const id = '06';
const WORD = { 1: '10', 2: '100', 3: '1 000' };

export function build({ x, k, level = 1 }) {
  const den = 10 ** k, res = x / den;
  const s = k > 1 ? 's' : '';
  const sol = [
    `Je lis le nombre <b>${fmt(x)}</b> : chaque chiffre a une valeur qui dépend de son rang.`,
    `Diviser par ${WORD[k]}, c'est rendre chaque chiffre ${WORD[k]} fois plus petit : <b>chaque chiffre avance de ${k} rang${s}</b> vers la droite.`,
    `Je complète avec des zéros pour garder les rangs : ${fmt(x)} ÷ ${WORD[k]} = <b>${fmt(res)}</b>.`,
    `Je vérifie avec l'opération inverse : ${fmt(res)} × ${WORD[k]} = ${fmt(x)}. Le résultat est bien plus petit que ${fmt(x)}.`,
  ];
  const traps = [];
  for (const j of [1, 2, 3]) {
    if (j === k) continue;
    traps.push({ v: x / 10 ** j, msg: `Tu as décalé de ${j} rang${j > 1 ? 's' : ''} : pour ÷ ${WORD[k]}, chaque chiffre avance de ${k} rang${s}.` });
  }
  traps.push({ v: x * den, msg: 'Tu as multiplié : quand on divise, le nombre devient plus petit.' });
  return {
    notion: '06', level, kind: 'input', start: { v: x, dp: decimals(x) }, startTxt: fmt(x), key: `06|${x}|${k}`,
    instr: 'Calcule.',
    q: `${fmt(x)} ÷ ${WORD[k]} = ?`,
    answer: res, answerHtml: fmt(res),
    traps: traps.filter((t) => Number.isInteger(t.v) && t.v !== res),
    solution: sol,
    hint: `Chaque chiffre avance de ${k} rang${s} vers la droite (dans le tableau de numération).`,
    viz: [{ t: 'shift', x, k }],
  };
}

function number(rng, { ipLo, ipHi, dec }) {
  const ip = ri(rng, ipLo, ipHi);
  if (dec === 0) return ip * U;
  if (dec === 1) return ip * U + ri(rng, 1, 9) * 100000;
  return ip * U + ri(rng, 1, 9) * 100000 + ri(rng, 1, 9) * 10000;
}

export function random(level, rng) {
  if (level === 1) {
    const dec = pick(rng, [0, 0, 1]);
    return build({ x: number(rng, { ipLo: dec ? 2 : 11, ipHi: dec ? 99 : 999, dec }), k: 1, level });
  }
  if (level === 2) {
    const k = pick(rng, [1, 2, 2]);
    const dec = k === 1 ? pick(rng, [1, 2]) : pick(rng, [0, 1]);
    return build({ x: number(rng, { ipLo: 2, ipHi: 999, dec }), k, level });
  }
  const k = pick(rng, [2, 3, 3]);
  const dec = k === 3 ? pick(rng, [0, 1]) : pick(rng, [0, 1, 2]);
  return build({ x: number(rng, { ipLo: 1, ipHi: k === 3 ? 999 : 99, dec }), k, level });
}

export const model = () => build({ x: 43_700_000, k: 2, level: 2 });
