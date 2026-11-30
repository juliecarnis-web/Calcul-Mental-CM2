// 00 — Ajouter / soustraire 0,1 ou 0,01 à un décimal
import { U, fmt, fmtFixed, decimals, digitAt, ri, pick } from '../lib.js';

export const id = '00';
const META = {
  1: { pl: 'dixièmes', sg: 'dixième', up: 'unité' },
  2: { pl: 'centièmes', sg: 'centième', up: 'dixième' },
};

/** a : nombre de départ ; r : 1 (0,1) ou 2 (0,01) ; sign : +1 / −1 ; da : décimales affichées. */
export function build({ a, r, sign, da = 0, level = 1 }) {
  const d = U / 10 ** r;
  const res = a + sign * d;
  const R = META[r];
  const op = sign > 0 ? '+' : '−';
  const aTxt = fmtFixed(a, da), dTxt = fmt(d), A = fmtFixed(a, r);
  const dg = digitAt(a, -r);

  const sol = [`Je repère le rang : <b>${dTxt}</b> est un <b>${R.sg}</b>. Je travaille sur le chiffre des ${R.pl}.`];
  if (da < r) sol.push(`J'écris les zéros utiles : <b>${aTxt} = ${A}</b>.`);
  if (sign > 0) {
    sol.push(dg < 9
      ? `Dans ${A}, le chiffre des ${R.pl} est ${dg} : ${dg} + 1 = <b>${dg + 1}</b>.`
      : `Dans ${A}, le chiffre des ${R.pl} est 9 : 9 + 1 = 10 ${R.pl}. J'échange 10 ${R.pl} contre 1 ${R.up} : je pose 0 et je <b>reporte 1</b>.`);
  } else {
    sol.push(dg > 0
      ? `Dans ${A}, le chiffre des ${R.pl} est ${dg} : ${dg} − 1 = <b>${dg - 1}</b>.`
      : `Dans ${A}, le chiffre des ${R.pl} est 0 : je ne peux pas retirer 1. J'<b>échange</b> 1 ${R.up} contre 10 ${R.pl} : 10 − 1 = 9.`);
  }
  sol.push(`<b>${aTxt} ${op} ${dTxt} = ${fmt(res)}</b>`);
  sol.push(`Je vérifie avec l'opération inverse : ${fmt(res)} ${sign > 0 ? '−' : '+'} ${dTxt} = ${fmt(a)}.`);

  const traps = [];
  const other = U / 10 ** (3 - r);
  traps.push({ v: a + sign * other, msg: `Attention au rang : ${dTxt} est un ${R.sg}, ${r === 1 ? 'pas un centième' : 'pas un dixième'}.` });
  traps.push({ v: a - sign * d, msg: `Relis le signe : ici on ${sign > 0 ? 'ajoute' : 'retire'} ${dTxt}.` });
  if (sign > 0 && dg === 9) traps.push({ v: a - 9 * d, msg: `Tu as oublié de reporter : 10 ${R.pl} = 1 ${R.up}.` });
  if (sign < 0 && dg === 0) traps.push({ v: a + 9 * d, msg: `Tu as oublié d'échanger : il faut d'abord casser 1 ${R.up} en 10 ${R.pl}.` });

  const lo = Math.min(a, res) - 3 * d, hi = Math.max(a, res) + 3 * d;
  return {
    notion: '00', level, kind: 'input', start: { v: a, dp: da }, startTxt: aTxt,
    key: `00|${a}|${r}|${sign}`,
    instr: 'Calcule.',
    q: `${aTxt} ${op} ${dTxt} = ?`,
    answer: res, answerHtml: fmt(res),
    traps, solution: sol,
    hint: `Repère le rang : ${dTxt} est un ${R.sg}. Ajoute ou retire 1 au chiffre des ${R.pl}.`,
    viz: [{
      t: 'line', min: lo, max: hi, major: d, dec: r,
      marks: [{ v: a, label: fmtFixed(a, r), cls: 'start' }, { v: res, label: fmtFixed(res, r), cls: 'end' }],
      arcs: [{ from: a, to: res, label: `${op} ${dTxt}` }],
      caption: `${aTxt} ${op} ${dTxt}`,
    }],
  };
}

function number(rng, r, { dg, ipMax = 99, ipMin = 1 }) {
  const ip = ri(rng, ipMin, ipMax);
  const t1 = r === 2 ? ri(rng, 0, 9) : dg;
  return r === 1 ? ip * U + dg * 100000 : ip * U + t1 * 100000 + dg * 10000;
}

export function random(level, rng) {
  const sign = pick(rng, [1, -1]);
  if (level === 1) {
    return build({ a: ri(rng, 2, 30) * U, r: pick(rng, [1, 2]), sign, da: 0, level });
  }
  if (level === 2) {
    const r = pick(rng, [1, 2]);
    if (r === 2 && sign > 0 && rng() < 0.3) {
      const a = ri(rng, 1, 99) * U + ri(rng, 1, 9) * 100000; // 3,4 + 0,01
      return build({ a, r, sign, da: 1, level });
    }
    const dg = sign > 0 ? ri(rng, 0, 8) : ri(rng, 1, 9);
    return build({ a: number(rng, r, { dg }), r, sign, da: r, level });
  }
  // niveau 3 : passages d'unité (retenues)
  const r = pick(rng, [1, 2]);
  const dg = sign > 0 ? 9 : 0;
  const a = number(rng, r, { dg, ipMax: 199 });
  const da = r === 2 && sign < 0 && decimals(a) < r && rng() < 0.4 ? decimals(a) : r;
  return build({ a, r, sign, da, level });
}

export const model = () => build({ a: 3_900_000, r: 1, sign: 1, da: 1, level: 3 });
