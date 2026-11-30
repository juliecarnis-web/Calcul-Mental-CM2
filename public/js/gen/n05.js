// 05 — Doubles et moitiés de nombres décimaux simples
import { U, fmt, decimals, ri, pick, niceStep, RANKS } from '../lib.js';

export const id = '05';

/** x : nombre ; mode : 'double' | 'half'. */
export function build({ x, mode, level = 1 }) {
  const dbl = mode === 'double';
  const res = dbl ? x * 2 : x / 2;
  const dec = decimals(x), unitMicro = U / 10 ** dec, cnt = x / unitMicro, name = RANKS[dec];
  const sol = [`Je change d'unité : <b>${fmt(x)} = ${cnt} ${name}</b>.`];
  let resCnt, resName = name;
  if (dbl) {
    resCnt = cnt * 2;
    sol.push(`Je double le nombre de ${name} : ${cnt} × 2 = ${resCnt}.`);
  } else if (cnt % 2 === 0) {
    resCnt = cnt / 2;
    sol.push(`Je partage en deux le nombre de ${name} : ${cnt} ÷ 2 = ${resCnt}.`);
  } else {
    resName = RANKS[dec + 1];
    sol.push(`${cnt} est impair : j'utilise une unité plus petite. ${fmt(x)} = ${cnt * 10} ${resName}.`);
    resCnt = (cnt * 10) / 2;
    sol.push(`Je partage en deux : ${cnt * 10} ÷ 2 = ${resCnt}.`);
  }
  sol.push(`Je reviens à l'écriture décimale : ${resCnt} ${resName} = <b>${fmt(res)}</b>.`);
  sol.push(dbl ? `Je vérifie avec l'opération inverse : ${fmt(res)} ÷ 2 = ${fmt(x)}.` : `Je vérifie avec l'opération inverse : ${fmt(res)} × 2 = ${fmt(x)}.`);

  const traps = [{
    v: dbl ? x / 2 : x * 2,
    msg: dbl ? 'Tu as calculé la moitié : ici on demande le double (× 2).' : 'Tu as calculé le double : ici on demande la moitié (÷ 2).',
  }];
  if (!dbl && cnt % 2 === 1) {
    traps.push({ v: Math.floor(cnt / 2) * unitMicro, msg: `Il reste 1 ${RANKS[dec].replace(/s$/, '')} : 1 ${RANKS[dec].replace(/s$/, '')} = 10 ${RANKS[dec + 1]}, donc la moitié continue après le dernier chiffre.` });
  }
  const top = Math.max(x, res);
  const step = niceStep(top);
  const mid = dbl ? x : res;
  return {
    notion: '05', level, kind: 'input', start: { v: x, dp: dec }, startTxt: fmt(x), key: `05|${mode}|${x}`,
    instr: dbl ? 'Trouve le double.' : 'Trouve la moitié.',
    q: `${dbl ? 'Le double' : 'La moitié'} de ${fmt(x)} = ?`,
    answer: res, answerHtml: fmt(res),
    traps: traps.filter((t) => Number.isInteger(t.v) && t.v !== res),
    solution: sol,
    hint: `Change d'unité : ${fmt(x)} = ${cnt} ${name}, puis ${dbl ? 'double' : 'partage en deux'}.`,
    viz: [{
      t: 'line', min: 0, max: top, major: step, dec: Math.max(decimals(top), decimals(step)),
      marks: [{ v: 0, label: '0' }, { v: mid, label: fmt(mid), cls: dbl ? 'start' : 'end' }, { v: top, label: fmt(top), cls: dbl ? 'end' : 'start' }].filter((m, i, a) => a.findIndex((z) => z.v === m.v) === i),
      arcs: [{ from: 0, to: mid, label: fmt(dbl ? x : res) }, { from: mid, to: top, label: fmt(dbl ? x : res), cls: 'b' }],
      caption: dbl ? `Doubler ${fmt(x)}` : `La moitié de ${fmt(x)}`,
    }],
  };
}

export function random(level, rng) {
  const mode = pick(rng, ['double', 'half']);
  if (level === 1) {
    if (mode === 'double') return build({ x: (ri(rng, 11, 99) * 100000), mode, level });
    return build({ x: ri(rng, 6, 49) * 2 * 100000, mode, level });
  }
  if (level === 2) {
    if (mode === 'double') return build({ x: ri(rng, 11, 99) * 10000 + (rng() < 0.5 ? ri(rng, 1, 9) * U : 0), mode, level });
    return build({ x: (ri(rng, 6, 49) * 2) * 10000 + (rng() < 0.5 ? ri(rng, 1, 9) * U : 0), mode, level });
  }
  if (mode === 'double') return build({ x: ri(rng, 12, 400) * 100000 + (rng() < 0.4 ? ri(rng, 1, 9) * 10000 : 0), mode, level });
  const odd = rng() < 0.7;
  const tenths = ri(rng, 3, 400);
  return build({ x: (odd ? tenths | 1 : tenths & ~1) * 100000, mode, level });
}

export const model = () => build({ x: 760000, mode: 'double', level: 2 });
