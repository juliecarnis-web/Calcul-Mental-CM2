// 02 — Ajouter / soustraire 0,9 ; 1,9 ; 2,9 … à un décimal
import { U, D, fmt, fmtFixed, ri, pick } from '../lib.js';

export const id = '02';

/** a : départ ; k : partie entière du nombre (0 → 0,9 ; 1 → 1,9 …) ; sign : +1/−1 ; da : décimales affichées. */
export function build({ a, k, sign, da = 0, level = 1 }) {
  const delta = k * U + 900000, up = k + 1;
  const mid = a + sign * up * U, res = a + sign * delta;
  const op = sign > 0 ? '+' : '−', inv = sign > 0 ? '−' : '+';
  const dTxt = fmt(delta), aTxt = fmtFixed(a, da);
  const sol = [
    `Je repère le nombre voisin : <b>${dTxt} = ${up} − 0,1</b>.`,
    sign > 0
      ? `J'ajoute ${up} : ${aTxt} + ${up} = ${fmt(mid)}.`
      : `Je retire ${up} : ${aTxt} − ${up} = ${fmt(mid)}.`,
    sign > 0
      ? `J'ai ajouté 0,1 de trop, je le <b>retire</b> : ${fmt(mid)} − 0,1 = <b>${fmt(res)}</b>.`
      : `J'ai retiré 0,1 de trop, je le <b>rends</b> : ${fmt(mid)} + 0,1 = <b>${fmt(res)}</b>.`,
    `Je vérifie avec l'opération inverse : ${fmt(res)} ${inv} ${dTxt} = ${fmt(a)}.`,
  ];
  const traps = [
    { v: mid, msg: `Tu as ${sign > 0 ? 'ajouté' : 'retiré'} ${up} : ce n'est pas fini ! ${dTxt} = ${up} − 0,1, il faut ${sign > 0 ? 'retirer' : 'rendre'} 0,1.` },
    { v: mid + sign * 100000, msg: `Tu as ${sign > 0 ? 'ajouté' : 'retiré'} encore 0,1 : ${sign > 0 ? "j'en ai déjà ajouté trop, il faut le retirer" : "j'en ai déjà retiré trop, il faut le rendre"}.` },
  ];
  const lo = Math.floor(Math.min(a, mid, res) / U) * U, hi = Math.ceil(Math.max(a, mid, res) / U) * U;
  return {
    notion: '02', level, kind: 'input', start: { v: a, dp: da }, startTxt: aTxt, key: `02|${a}|${k}|${sign}`,
    instr: 'Calcule.',
    q: `${aTxt} ${op} ${dTxt} = ?`,
    answer: res, answerHtml: fmt(res),
    traps, solution: sol,
    hint: `${dTxt} = ${up} − 0,1 : ${sign > 0 ? "j'ajoute" : 'je retire'} ${up}, puis je corrige de 0,1.`,
    viz: [{
      t: 'line', min: lo, max: Math.max(hi, lo + 2 * U), major: U, minor: 100000, dec: 0,
      marks: [{ v: a, label: fmtFixed(a, da), cls: 'start' }, { v: mid, label: fmt(mid), cls: 'mid', row: 1 }, { v: res, label: fmt(res), cls: 'end' }],
      arcs: [
        { from: a, to: mid, label: `${op} ${up}` },
        { from: mid, to: res, label: `${inv} 0,1`, cls: 'b', h: 22 },
      ],
      caption: `${aTxt} ${op} ${dTxt}`,
    }],
  };
}

export function random(level, rng) {
  const sign = pick(rng, [1, -1]);
  if (level === 1) {
    const k = pick(rng, [0, 0, 1]);
    const a = ri(rng, 30, 190) * 100000; // un décimal entre 3 et 19
    return build({ a, k, sign, da: a % U ? 1 : 0, level });
  }
  if (level === 2) {
    const k = pick(rng, [0, 1, 2]);
    const a = (ri(rng, 3, 99) * 10 + ri(rng, 0, 9)) * 100000;
    return build({ a, k, sign, da: 1, level });
  }
  const k = pick(rng, [0, 1, 2, 3, 4, 5]);
  const two = rng() < 0.4;
  const base = ri(rng, 8, 480) * U + ri(rng, 0, 9) * 100000;
  const a = two ? base + ri(rng, 1, 9) * 10000 : base;
  return build({ a, k, sign, da: two ? 2 : 1, level });
}

export const model = () => build({ a: 5_400_000, k: 0, sign: 1, da: 1, level: 1 });
