// Registre des générateurs + vérification des réponses.
import { parse } from '../lib.js';
import * as n00 from './n00.js';
import * as n01 from './n01.js';
import * as n02 from './n02.js';
import * as n03 from './n03.js';
import * as n04 from './n04.js';
import * as n05 from './n05.js';
import * as n06 from './n06.js';
import * as n07 from './n07.js';
import * as n08 from './n08.js';

export const GENS = { '00': n00, '01': n01, '02': n02, '03': n03, '04': n04, '05': n05, '06': n06, '07': n07, '08': n08 };

/** Fabrique un exercice (niveau 1 à 3) pour une notion. */
export function makeExercise(id, level, rng = Math.random) {
  return GENS[id].random(level, rng);
}

/** Exemple modelé (fixe) d'une notion. */
export function makeModel(id) {
  return GENS[id].model();
}

/** Génère n exercices tous différents. */
export function makeSet(id, levels, rng = Math.random) {
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < levels.length && guard++ < 400) {
    const ex = makeExercise(id, levels[out.length], rng);
    if (seen.has(ex.key)) continue;
    seen.add(ex.key);
    out.push(ex);
  }
  return out;
}

/**
 * Vérifie une réponse.
 *  - input  : response = texte saisi
 *  - choice : response = indice choisi
 *  - multi  : response = tableau d'indices
 * Retourne { valid, ok, msg }.
 */
export function check(ex, response) {
  if (ex.kind === 'input') {
    const v = parse(String(response ?? ''));
    if (v === null) return { valid: false, ok: false, msg: 'Écris un nombre, par exemple 3,4.' };
    if (v === ex.answer) return { valid: true, ok: true };
    const t = ex.traps?.find((x) => x.v === v);
    return { valid: true, ok: false, msg: t ? t.msg : null };
  }
  if (ex.kind === 'choice') {
    if (response === null || response === undefined) return { valid: false, ok: false, msg: 'Choisis une réponse.' };
    const ok = ex.correct.includes(response);
    return { valid: true, ok, msg: ok ? null : ex.choiceMsgs?.[response] ?? null };
  }
  // multi
  const sel = [...(response || [])].sort((a, b) => a - b);
  const good = [...ex.correct].sort((a, b) => a - b);
  const ok = sel.length === good.length && sel.every((v, i) => v === good[i]);
  if (ok) return { valid: true, ok: true };
  const wrong = [...new Set([...sel.filter((i) => !good.includes(i)), ...good.filter((i) => !sel.includes(i))])].sort((a, b) => a - b);
  const msg = wrong.map((i) => ex.itemWhy[i]).join('<br>');
  return { valid: true, ok: false, msg };
}
