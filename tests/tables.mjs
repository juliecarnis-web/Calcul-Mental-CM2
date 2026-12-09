// Tests du module Tables : tous les faits recalculés indépendamment.
import { strategies, questionOf, update, mastered, pickFact, poolOf, holes, rng, key, TABLES, arraySvg, typo, NBSP } from '../public/js/tables-core.js';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.error('✗', m); } };
const calc = (eq) => { // « x op y = z » (espaces éventuellement insécables)
  const m = eq.replace(/ /g, ' ').match(/^(\d+) ([×+−÷]) (\d+) = (\d+)$/);
  if (!m) return null; const x = +m[1], y = +m[3], z = +m[4];
  const v = { '×': x * y, '+': x + y, '−': x - y, '÷': x / y }[m[2]]; return v === z;
};
for (const a of TABLES) for (const b of TABLES) {
  const S = strategies(a, b);
  ok(S.length >= 1 && S.length <= 2, `${a}x${b} nb stratégies`);
  S.forEach((s, i) => {
    ok(s.result === a * b, `${a}×${b} stratégie ${s.id} résultat`);
    ok(s.steps.length >= 1, `${a}×${b} ${s.id} étapes`);
    s.steps.forEach((st) => ok(calc(st.eq) === true, `${a}×${b} ${s.id} équation fausse : ${st.eq}`));
    const last = s.steps.at(-1).eq; ok(+last.split('= ').pop() === a * b, `${a}×${b} ${s.id} dernière étape ≠ produit (${last})`);
    ok(s.titre && s.steps.every((st) => st.txt), `${a}×${b} textes`);
    if (s.segs.length) ok(arraySvg(s.rows, s.segs).startsWith('<svg'), 'svg');
  });
  ok(strategies(a, b).length === strategies(b, a).length && strategies(a, b)[0].id === strategies(b, a)[0].id, `${a}×${b} symétrie`);
  for (const f of ['prod', 'trou', 'div']) { const q = questionOf(a, b, f, () => 0.7); const m = q.q.replace(/ /g, ' ');
    const exp = f === 'prod' ? a * b : f === 'div' ? b : (q.q.startsWith('?') ? a : b);
    ok(q.answer === exp, `${a}×${b} ${f} réponse`); ok(/\?/.test(m), 'point d’interrogation'); }
}
// Leitner
let r = update(null, true, 1000); ok(r.b === 1, 'bonne réponse → boîte 1');
r = update(r, true, 9000); ok(r.b === 1, 'réponse lente → pas d’avancée');
r = update({ b: 3 }, false, 1000); ok(r.b === 1, 'erreur → −2');
r = update({ b: 1 }, false, 1000); ok(r.b === 0, 'plancher 0');
ok(mastered({ b: 3 }) && !mastered({ b: 2 }) && !mastered(undefined), 'maîtrisé');
// pool & pickFact
ok(poolOf([7]).length === 10 && poolOf(TABLES).length === 55, 'pool 55 faits');
const R = rng(42); let prev = null, rep = 0, cnt = {};
const pool = poolOf([6, 7]);
for (let i = 0; i < 500; i++) { const [a, b] = pickFact(pool, { '6x7': { b: 4 } }, prev, R); const k = key(a, b); if (k === prev) rep++; prev = k; cnt[k] = (cnt[k] || 0) + 1; }
ok(rep === 0, 'pas de répétition immédiate'); ok((cnt['6x7'] || 0) < cnt['6x6'], 'faits solides moins fréquents');
// trous
const Rr = rng(7);
for (const k of [1, 2, 20, 50, 99, 100]) { const h = holes(k, Rr); ok(h.length === k, `holes(${k}) longueur`); ok(new Set(h.map(String)).size === k, `holes(${k}) uniques`); ok(h.every(([x, y]) => x >= 1 && x <= 10 && y >= 1 && y <= 10), 'bornes'); }
ok(holes(0, Rr).length === 1 && holes(500, Rr).length === 100, 'bornes de k');
ok(JSON.stringify(holes(10, rng(3))) === JSON.stringify(holes(10, rng(3))), 'déterminisme');
ok(JSON.stringify(holes(10, rng(3))) !== JSON.stringify(holes(10, rng(4))), 'tables différentes');
ok(typo('7 × 8 = ?').includes(NBSP), 'NBSP');
console.log(fails ? `${fails} échec(s) sur ${n}` : `Tables : ${n} vérifications, 0 erreur`);
process.exit(fails ? 1 : 0);
