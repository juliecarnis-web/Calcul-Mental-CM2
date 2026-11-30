// 04 — Reconnaître les multiples / diviseurs de 2, 3, 5, 9 et 10
import { ri, pick, shuffle, fmtInt } from '../lib.js';

export const id = '04';
const sumDigits = (n) => [...String(n)].reduce((a, c) => a + Number(c), 0);
const divisible = (n, d) => n % d === 0;

/** Justification pédagogique du critère de divisibilité. */
export function justify(n, d) {
  const yes = divisible(n, d), N = fmtInt(n), last = n % 10;
  if (d === 2) return { yes, html: `${N} se termine par <b>${last}</b> (${[0, 2, 4, 6, 8].includes(last) ? 'chiffre pair' : 'chiffre impair'}) → ${yes ? 'multiple' : 'pas multiple'} de 2.` };
  if (d === 5) return { yes, html: `${N} se termine par <b>${last}</b> → ${yes ? 'multiple' : 'pas multiple'} de 5 (il faut 0 ou 5).` };
  if (d === 10) return { yes, html: `${N} se termine par <b>${last}</b> → ${yes ? 'multiple' : 'pas multiple'} de 10 (il faut 0).` };
  const s = sumDigits(n), sums = [...String(n)].join(' + ');
  let html = `${sums} = <b>${s}</b> ; ${s} ${s % d === 0 ? 'est' : "n'est pas"} un multiple de ${d} → ${yes ? 'multiple' : 'pas multiple'} de ${d}.`;
  if (d === 9 && s % 3 === 0 && s % 9 !== 0) html += ' (Multiple de 3, mais <b>pas</b> de 9.)';
  return { yes, html };
}

function numWith(rng, d, yes, lo, hi) {
  for (let i = 0; i < 5000; i++) {
    const n = ri(rng, lo, hi);
    if (divisible(n, d) !== yes) continue;
    if (!yes && d === 9 && rng() < 0.6 && !(n % 3 === 0)) continue; // souvent un multiple de 3 non multiple de 9
    if (!yes && d === 10 && rng() < 0.5 && !(n % 5 === 0)) continue;
    return n;
  }
  return lo;
}

export function buildYesNo({ n, d, level = 1 }) {
  const j = justify(n, d), N = fmtInt(n);
  const q = n % d ? Math.floor(n / d) : n / d;
  return {
    notion: '04', level, kind: 'choice', key: `04y|${n}|${d}`,
    instr: 'Réponds par oui ou par non.',
    q: `${N} est-il divisible par ${d} ?`,
    choices: ['Oui', 'Non'], correct: [j.yes ? 0 : 1],
    choiceMsgs: [j.yes ? null : j.html, j.yes ? j.html : null],
    answerHtml: j.yes ? 'Oui' : 'Non',
    solution: [
      `Je comprends la question : ${N} est divisible par ${d} si ${N} est un multiple de ${d}.`,
      d <= 5 || d === 10 ? 'Je regarde le chiffre des unités.' : "J'additionne les chiffres du nombre.",
      j.html,
      j.yes ? `Je vérifie : ${N} = ${d} × ${fmtInt(q)}.` : `Je vérifie : ${N} = ${d} × ${fmtInt(Math.floor(n / d))} + ${n % d} : le reste n'est pas nul.`,
    ],
    viz: [],
    hint: d === 3 || d === 9 ? `Additionne les chiffres de ${N}.` : `Regarde le chiffre des unités de ${N}.`,
  };
}

export function buildMulti({ nums, d, level = 2 }) {
  const js = nums.map((n) => justify(n, d));
  const correct = js.map((j, i) => (j.yes ? i : -1)).filter((i) => i >= 0);
  return {
    notion: '04', level, kind: 'multi', key: `04m|${d}|${nums.join(',')}`,
    instr: `Choisis tous les multiples de ${d}.`,
    q: `Parmi ces nombres, lesquels sont des multiples de ${d} ?`,
    choices: nums.map(fmtInt), correct,
    itemWhy: js.map((j, i) => `<b>${fmtInt(nums[i])}</b> : ${j.html}`),
    answerHtml: correct.length ? correct.map((i) => fmtInt(nums[i])).join(' ; ') : 'aucun',
    solution: [
      `Je comprends : je cherche les nombres qui sont dans la table de ${d}.`,
      d <= 5 ? 'Pour chaque nombre, je regarde le chiffre des unités.' : "Pour chaque nombre, j'additionne les chiffres.",
      ...js.map((j, i) => `<b>${fmtInt(nums[i])}</b> : ${j.html}`),
      `Je justifie : ${correct.length ? correct.map((i) => fmtInt(nums[i])).join(' ; ') : 'aucun nombre'} ${correct.length > 1 ? 'sont des multiples' : 'est un multiple'} de ${d}.`,
    ],
    viz: [],
    hint: d <= 5 ? 'Regarde le chiffre des unités de chaque nombre.' : 'Additionne les chiffres de chaque nombre.',
  };
}

const ALL = [2, 3, 5, 9, 10];
const lcm = (a, b) => { let m = a; while (m % b) m += a; return m; };

export function buildDivisors({ n, level = 3 }) {
  const js = ALL.map((d) => justify(n, d));
  const correct = js.map((j, i) => (j.yes ? i : -1)).filter((i) => i >= 0);
  const N = fmtInt(n);
  return {
    notion: '04', level, kind: 'multi', key: `04d|${n}`,
    instr: 'Choisis tous les diviseurs parmi 2, 3, 5, 9 et 10.',
    q: `Parmi 2, 3, 5, 9 et 10, quels sont les diviseurs de ${N} ?`,
    choices: ALL.map(String), correct,
    itemWhy: js.map((j, i) => `<b>${ALL[i]}</b> : ${j.html}`),
    answerHtml: correct.length ? correct.map((i) => ALL[i]).join(' ; ') : 'aucun',
    solution: [
      `Je comprends : je teste chaque critère sur ${N}.`,
      `Chiffre des unités : ${n % 10}. Somme des chiffres : ${[...String(n)].join(' + ')} = ${sumDigits(n)}.`,
      ...js.map((j, i) => `<b>${ALL[i]}</b> : ${j.html}`),
      `Je justifie : ${correct.length ? correct.map((i) => ALL[i]).join(' ; ') : 'aucun'} ${correct.length > 1 ? 'sont des diviseurs' : 'est un diviseur'} de ${N}.`,
    ],
    viz: [],
    hint: `Teste chaque critère : chiffre des unités pour 2, 5, 10 ; somme des chiffres pour 3 et 9.`,
  };
}

export function random(level, rng) {
  if (level === 1) {
    const d = pick(rng, [2, 5, 10]);
    return buildYesNo({ n: numWith(rng, d, rng() < 0.5, 12, 999), d, level });
  }
  if (level === 2) {
    if (rng() < 0.5) {
      const d = pick(rng, [3, 9]);
      return buildYesNo({ n: numWith(rng, d, rng() < 0.5, 100, 999), d, level });
    }
    const d = pick(rng, [2, 3, 5]);
    return buildMulti({ nums: multiSet(rng, d, 12, 199), d, level });
  }
  if (rng() < 0.5) {
    const d = pick(rng, [3, 9, 9]);
    return buildMulti({ nums: multiSet(rng, d, 120, 4999), d, level });
  }
  for (let i = 0; i < 20000; i++) {
    const n = ri(rng, 120, 4999);
    const set = ALL.filter((d) => divisible(n, d));
    if (set.length >= 1 && set.length <= 4) return buildDivisors({ n, level });
  }
  return buildDivisors({ n: 270, level });
}

function multiSet(rng, d, lo, hi) {
  const k = ri(rng, 2, 3), set = new Set();
  while (set.size < k) set.add(numWith(rng, d, true, lo, hi));
  while (set.size < 6) set.add(numWith(rng, d, false, lo, hi));
  return shuffle(rng, [...set]);
}

export const model = () => buildYesNo({ n: 4572, d: 9, level: 2 });
