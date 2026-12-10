// Tests : node tests/run.mjs
// Pour chaque notion et chaque niveau, on fabrique des milliers d'exercices et on vérifie
// la réponse avec un calcul INDÉPENDANT en flottants (arrondi à 6 décimales).
import assert from 'node:assert/strict';
import { createRng, parse, fmt, fmtFixed, U } from '../public/js/lib.js';
import { GENS, makeExercise, makeModel, check } from '../public/js/gen/index.js';
import { renderViz } from '../public/js/viz.js';
import { QCM, buildConcept, buildConceptSet, conceptTotal } from '../public/js/content/qcm.js';
import { buildGroups, buildSession } from '../public/js/session.js';
import { abacusify, colsFor, ABACUS_NOTIONS } from '../public/js/abacus.js';

const N = 3000;
const r6 = (x) => Math.round(x * 1e6);
const f = (u) => u / U;
let failures = 0, total = 0;

function indep(ex) {
  const [tag, ...p] = ex.key.split('|');
  const n = p.map(Number);
  switch (ex.notion + tag.replace(/^\d+/, '')) {
    case '00': { const [a, r, s] = n; return r6(f(a) + s * 10 ** -r); }
    case '01': { const [num, den] = n; return r6(num / den); }
    case '01r': { return n[0] * U; }
    case '02': { const [a, k, s] = n; return r6(f(a) + s * (k + 0.9)); }
    case '05': { const x = Number(p[1]); return r6(p[0] === 'double' ? f(x) * 2 : f(x) / 2); }
    case '06': { const [x, k] = n; return r6(f(x) / 10 ** k); }
    case '07': { const [x, m] = n; return r6(f(x) * m); }
    case '08': { const x = Number(p[0]), op = p[1]; const mul = Number(op.replace(',', '.')); return r6(f(x) * mul); }
    case '08d': { const [ip, b] = n; return r6((ip + 0.5) * b); }
    default: return undefined;
  }
}

function fail(ex, msg) {
  failures++;
  if (failures < 15) console.error(`✗ [${ex.notion} N${ex.level}] ${ex.key} — ${msg}`);
}

for (const id of Object.keys(GENS)) {
  for (const level of [1, 2, 3]) {
    const rng = createRng(1000 * Number(id) + level);
    const seen = new Set();
    for (let i = 0; i < N; i++) {
      const ex = makeExercise(id, level, rng);
      total++;
      seen.add(ex.key);
      const ctx = (m) => fail(ex, m);
      try {
        if (ex.notion !== id) ctx('notion incorrecte');
        for (const field of ['q', 'instr', 'answerHtml', 'hint']) if (!ex[field]) ctx(`champ manquant ${field}`);
        const txt = JSON.stringify(ex);
        if (/NaN|undefined|Infinity|null"?,"hint/.test(txt.replace(/"choiceMsgs":\[[^\]]*\]/, ''))) ctx('valeur invalide dans ' + txt.slice(0, 200));
        if (!ex.solution || ex.solution.length < 3) ctx('solution trop courte');
        for (const v of ex.viz || []) if (!renderViz(v)) ctx('viz vide');
        if (ex.kind === 'input') {
          assert.ok(Number.isInteger(ex.answer), 'réponse non entière');
          const exp = indep(ex);
          if (exp !== undefined && exp !== ex.answer) ctx(`réponse ${ex.answer} ≠ attendu ${exp}`);
          if (ex.answerHtml.includes('<')) ctx('answerHtml avec balise');
          if (ex.notion !== '01' || !ex.key.startsWith('01r')) if (parse(ex.answerHtml) !== ex.answer) ctx(`answerHtml « ${ex.answerHtml} » ne se relit pas`);
          if (ex.answer <= 0 && !ex.key.startsWith('01r')) ctx('réponse ≤ 0');
          if (!check(ex, fmt(ex.answer)).ok) ctx('la bonne réponse est refusée');
          if (!check(ex, fmt(ex.answer).replace(',', '.')).ok) ctx('le point décimal est refusé');
          const seenT = new Set();
          for (const t of ex.traps) {
            if (t.v === ex.answer) ctx('piège = bonne réponse');
            if (seenT.has(t.v)) ctx('piège en double');
            seenT.add(t.v);
            if (!t.msg) ctx('piège sans message');
            const c = check(ex, fmt(t.v));
            if (c.ok || c.msg !== t.msg) ctx('piège non détecté');
          }
          assert.equal(check(ex, 'abc').valid, false);
        } else if (ex.kind === 'choice') {
          assert.equal(ex.correct.length, 1);
          assert.equal(new Set(ex.choices).size, ex.choices.length, 'choix en double');
          assert.ok(ex.choices.length >= 2);
          if (!check(ex, ex.correct[0]).ok) ctx('bonne réponse refusée');
          ex.choices.forEach((c, k) => { if (k !== ex.correct[0]) { const r = check(ex, k); if (r.ok) ctx('mauvaise réponse acceptée'); if (!r.msg) ctx(`choix ${k} sans message`); } });
          if (ex.notion === '03') {
            const p = ex.q.replace(' ≈ ?', '').split(' ');
            let acc = null; let op = '+';
            const step = ex.instr.includes('dizaine') ? 10 : ex.instr.includes('dixième') ? 0.1 : ex.instr.includes('centième') ? 0.01 : 1;
            const rd = (t) => Math.round(Math.round((t / step) * 1e9) / 1e9 + 1e-9) * step;
            for (const tok of p) {
              if (tok === '+' || tok === '−') { op = tok; continue; }
              const val = rd(f(parse(tok)));
              acc = acc === null ? val : op === '+' ? acc + val : acc - val;
            }
            if (r6(acc) !== parse(ex.choices[ex.correct[0]])) ctx(`estimation ${ex.choices[ex.correct[0]]} ≠ ${acc}`);
          }
        } else {
          // multi : on revérifie la divisibilité en arithmétique pure
          const nums = ex.choices.map((c) => Number(c.replace(/\s/g, '').replace(/ /g, '')));
          let ds;
          if (ex.key.startsWith('04d')) ds = [2, 3, 5, 9, 10]; else ds = nums.map(() => Number(ex.key.split('|')[1]));
          const want = ex.key.startsWith('04d')
            ? ds.map((d, i) => (Number(ex.key.split('|')[1]) % d === 0 ? i : -1)).filter((i) => i >= 0)
            : nums.map((n, i) => (n % ds[i] === 0 ? i : -1)).filter((i) => i >= 0);
          assert.deepEqual([...ex.correct].sort(), want.sort(), 'bonnes réponses multi');
          assert.ok(check(ex, ex.correct).ok);
          assert.equal(check(ex, []).ok, ex.correct.length === 0);
          if (ex.correct.length < ex.choices.length) assert.ok(!check(ex, ex.choices.map((_, k) => k)).ok || ex.correct.length === ex.choices.length);
        }
      } catch (e) { ctx(e.message); }
    }
    if (seen.size < 25) { failures++; console.error(`✗ [${id} N${level}] seulement ${seen.size} exercices distincts sur ${N}`); }
    console.log(`  ${id} niveau ${level} : ${seen.size} exercices distincts`);
  }
  // exemple modelé
  const m = makeModel(id);
  assert.ok(m.solution.length >= 3, `modèle ${id}`);
}

// Banque de QCM de concepts
for (const [id, list] of Object.entries(QCM)) {
  assert.ok(list.length >= 40, `QCM ${id} : ${list.length} questions (objectif : au moins 40)`);
  const norm = (t) => String(t).replace(/<[^>]+>/g, '').replace(/[\s\u00a0\u202f]+/g, ' ').replace(/[’']/g, "'").trim().toLowerCase();
  assert.equal(new Set(list.map((e) => norm(e[0]))).size, list.length, `QCM ${id} : énoncés en double`);
  assert.equal(new Set(list.map((e) => `${norm(e[0])}|${norm(e[1])}`)).size, list.length, `QCM ${id} : questions en double`);
  list.forEach(([q, ok, bad]) => {
    const all = [ok, ...bad].map(norm);
    assert.equal(new Set(all).size, 4, `QCM ${id} « ${q} » : propositions identiques (espaces, ponctuation ou casse près)`);
    assert.ok(all.every((t) => t.length > 0), `QCM ${id} « ${q} » : proposition vide`);
  });
  list.forEach(([q, ok, bad, why], idx) => {
    total++;
    assert.equal(bad.length, 3, `QCM ${id}#${idx}: 3 distracteurs`);
    assert.equal(new Set([ok, ...bad]).size, 4, `QCM ${id}#${idx}: options distinctes`);
    assert.ok(why && why.length > 5, `QCM ${id}#${idx}: explication`);
    const ex = buildConcept(id, idx, createRng(idx + 7));
    assert.equal(ex.choices[ex.correct[0]], ok, `QCM ${id}#${idx}: bon index`);
    assert.equal(check(ex, ex.correct[0]).ok, true);
  });
}
const cs = buildConceptSet({ ids: Object.keys(QCM), count: 20, rng: createRng(3) });
assert.equal(new Set(cs.map((e) => e.key)).size, cs.length, 'QCM sans répétition');
assert.ok(conceptTotal(Object.keys(QCM)) >= 40 * Object.keys(QCM).length);

// Groupes multi-niveaux : une carte par niveau, même notion
for (const g of buildGroups({ ids: Object.keys(GENS), count: 18, levels: [1, 2, 3], rng: createRng(5) })) {
  assert.deepEqual(g.cards.map((c) => c.level), [1, 2, 3]);
  assert.ok(g.cards.every((c) => c.notion === g.notion));
}
assert.ok(buildGroups({ ids: ['03'], count: 5, levels: [1, 3], side: false, rng: createRng(5) }).every((g) => g.cards.length === 1));

// Boulier : la lecture des tiges redonne exactement le nombre de départ
{
  const rng = createRng(11); let n = 0, unfolded = 0;
  for (const id of ABACUS_NOTIONS) for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const ex = makeExercise(id, level, rng);
    assert.ok(ex.start && ex.startTxt, `start manquant ${id}`);
    const cols = colsFor(ex.start.v, ex.start.dp);
    assert.ok(cols, `boulier impossible ${ex.key}`);
    const ab = abacusify(ex, rng);
    assert.ok(ab.abacus && ab.qPlain === ex.q, 'q transformé');
    assert.equal(ab.answer, ex.answer, 'même réponse');
    // relecture du SVG : valeur de chaque tige (0..15), somme pondérée = nombre de départ
    const ys = [...ab.q.matchAll(/<rect x="[\d.]+" y="([\d.]+)" width="32"/g)].map((m) => Number(m[1]));
    assert.equal(ys.length, 70);
    const vals = [];
    for (let r = 0; r < 10; r++) {
      const b = ys.slice(r * 7, r * 7 + 7);
      vals.push(b.slice(0, 2).filter((y) => y > 30).length * 5 + b.slice(2).filter((y, k) => y === 90 + 16 * k).length);
    }
    const scaled = vals.reduce((acc, v, i) => acc + v * 10 ** (9 - i), 0);
    assert.equal(scaled, Math.round((ex.start.v / U) * 10 ** ex.start.dp), `lecture ${ex.key} ${vals}`);
    if (vals.some((v) => v >= 10)) unfolded++;
    n++;
  }
  assert.ok(unfolded > 50, 'niveau 3 : tiges à regrouper');
  assert.ok(buildSession({ ids: ['02', '05'], count: 6, level: 2, abacus: true, rng: createRng(2) }).every((e) => e.abacus));
  console.log(`${n} exercices boulier vérifiés (${unfolded} avec regroupement)`);
}

// Lecture des saisies
assert.equal(parse('3,4'), 3400000);
assert.equal(parse(' 3.40 '), 3400000);
assert.equal(parse('1 248,03'), 1248030000);
assert.equal(parse('1 248,03'), 1248030000);
assert.equal(parse('abc'), null);
assert.equal(parse(''), null);
assert.equal(fmt(3400000), '3,4');
assert.equal(fmtFixed(3400000, 2), '3,40');
assert.equal(fmt(1248030000), '1 248,03');

console.log(`\n${total} exercices vérifiés — ${failures ? failures + ' ANOMALIE(S)' : 'aucune anomalie ✓'}`);
process.exit(failures ? 1 : 0);
