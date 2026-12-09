// Tables de multiplication : « Bonus 1 » (leçon), S'entraîner (#tables) et En classe (#classe-tables).
// Cœur de calcul : tables-core.js (testé sous Node). Progression : uniquement dans le navigateur (store.js).
import * as store from './store.js';
import { $, $$ } from './ui.js';
import { NBSP, TABLES, key, strategies, arraySvg, questionOf, typo, update, mastered, pickFact, poolOf, holes, rng, SLOW } from './tables-core.js';

const PROG = 'tablesProg';
const prog = () => store.getPref(PROG, {});
const saveProg = (p) => store.setPref(PROG, p);
const rnd = () => Math.random();
const shuffle = (a, r = rnd) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const chip = (g, v, label, on) => `<button type="button" class="chip" data-g="${g}" data-v="${v}" aria-pressed="${on}">${label}</button>`;

// ───────────────────────── Procédures illustrées ─────────────────────────
const KCLS = { a: 'a', b: 'b', g: 'g', x: 'x' };
const legend = (segs) => `<p class="tb-leg">${segs.map((s) => `<span class="tb-k ${KCLS[s.cls]}"><i aria-hidden="true"></i>${typo(s.lab)}</span>`).join('')}</p>`;

/** Procédures pour retrouver a × b : schéma de points + étapes calculées. upTo : nombre d'étapes montrées (mode pas à pas). */
export function procHtml(a, b, { upTo = Infinity, only = null } = {}) {
  const list = strategies(a, b);
  return list.map((s, i) => (only !== null && only !== i ? '' : `<article class="tb-proc"><h3>${i ? 'Autre façon' : 'Pour le retrouver'} : ${s.titre}</h3>
    <div class="tb-body">${s.segs.length ? `<div class="tb-fig">${arraySvg(s.rows, s.segs)}${legend(s.segs)}</div>` : ''}
    <ol class="tb-steps">${s.steps.slice(0, upTo).map((st) => `<li>${st.txt} <b class="tb-eq">${typo(st.eq)}</b></li>`).join('')}</ol></div>
    ${upTo >= s.steps.length ? `<p class="tb-res">Donc ${typo(`${a} × ${b} = ${a * b}`)}.</p>` : ''}</article>`)).join('');
}

// ───────────────────────── Grille 10 × 10 ─────────────────────────
function heat(rec) { if (!rec) return 'new'; const b = rec.b || 0; return b >= 3 ? 'solid' : b === 2 ? 'doing' : 'redo'; }
function progGrid(p) {
  let h = '<table class="tb-grid tb-heat"><caption class="sr-only">Mes progrès dans les tables : chaque case est un fait</caption><thead><tr><th scope="col">×</th>' + TABLES.map((c) => `<th scope="col">${c}</th>`).join('') + '</tr></thead><tbody>';
  for (const r of TABLES) { h += `<tr><th scope="row">${r}</th>`; for (const c of TABLES) h += `<td><button type="button" class="tb-cell ${heat(p[key(r, c)])}" data-a="${r}" data-b="${c}" aria-label="${r} fois ${c} : voir comment le retrouver">${r * c}</button></td>`; h += '</tr>'; }
  return h + '</tbody></table><p class="tb-legend"><span class="tb-sw new"></span>pas encore travaillé <span class="tb-sw redo"></span>à revoir <span class="tb-sw doing"></span>en cours <span class="tb-sw solid"></span>maîtrisé</p>';
}

// ───────────────────────── Table de Pythagore à trous ─────────────────────────
/** Monte la table à trous dans root. Retourne { destroy }. */
export function mountHoleGrid(root, { k = store.getPref('tablesHoles', 20), seed = null } = {}) {
  const S = { k, rand: seed ? rng(seed) : rnd, holes: [], checked: false, last: null };
  root.innerHTML = `<div class="tb-holes">
    <div class="tb-ctl"><label class="tb-slider">Nombre de trous : <output id="hk" aria-live="polite">${S.k}</output>
      <input type="range" id="kr" min="1" max="100" value="${S.k}" aria-label="Nombre de trous"></label>
      <button type="button" class="btn ghost small" id="knew">↻ Nouvelle table</button></div>
    <div id="hgrid"></div>
    <div class="tb-ctl"><button type="button" class="btn" id="hcheck">Vérifier</button><button type="button" class="btn ghost" id="hhelp" disabled>Aide pour la case choisie</button>
      <button type="button" class="btn ghost" id="hsol">Voir le corrigé</button><button type="button" class="btn ghost" id="hclear">Effacer mes réponses</button></div>
    <p class="tb-score" id="hscore" role="status" aria-live="polite"></p><div id="hhelpbox"></div></div>`;
  const grid = $('#hgrid', root);
  const inputs = () => $$('input[data-r]', grid);
  function build() {
    S.holes = holes(S.k, S.rand); S.checked = false; S.last = null;
    const hs = new Set(S.holes.map(([r, c]) => `${r},${c}`));
    let h = '<table class="tb-grid"><caption class="sr-only">Table de Pythagore à compléter</caption><thead><tr><th scope="col">×</th>' + TABLES.map((c) => `<th scope="col" data-c="${c}">${c}</th>`).join('') + '</tr></thead><tbody>';
    for (const r of TABLES) { h += `<tr><th scope="row" data-r="${r}">${r}</th>`; for (const c of TABLES) h += hs.has(`${r},${c}`) ? `<td class="hole"><input data-r="${r}" data-c="${c}" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="${r} fois ${c}"></td>` : `<td>${r * c}</td>`; h += '</tr>'; }
    grid.innerHTML = h + '</tbody></table>';
    $('#hscore', root).textContent = ''; $('#hhelpbox', root).innerHTML = ''; $('#hhelp', root).disabled = true;
    inputs().forEach(wire);
  }
  function wire(inp) {
    inp.addEventListener('focus', () => { S.last = [Number(inp.dataset.r), Number(inp.dataset.c)]; $('#hhelp', root).disabled = false; mark(inp, true); });
    inp.addEventListener('blur', () => mark(inp, false));
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); inp.classList.remove('ok', 'ko'); });
    inp.addEventListener('keydown', (e) => {
      const list = inputs(), i = list.indexOf(inp);
      if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); list[Math.min(list.length - 1, i + 1)].focus(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); list[Math.max(0, i - 1)].focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { // trou le plus proche dans la colonne
        const c = inp.dataset.c, col = list.filter((x) => x.dataset.c === c), j = col.indexOf(inp), t = col[j + (e.key === 'ArrowDown' ? 1 : -1)];
        if (t) { e.preventDefault(); t.focus(); }
      }
    });
  }
  const mark = (inp, on) => { $$(`th[data-r="${inp.dataset.r}"], th[data-c="${inp.dataset.c}"]`, grid).forEach((t) => t.classList.toggle('cur', on)); };
  const set = () => { $('#hk', root).textContent = S.k; store.setPref('tablesHoles', S.k); };
  $('#kr', root).addEventListener('input', (e) => { S.k = Number(e.target.value); set(); build(); });
  $('#knew', root).addEventListener('click', () => { build(); inputs()[0]?.focus(); });
  $('#hclear', root).addEventListener('click', () => { inputs().forEach((i) => { i.value = ''; i.classList.remove('ok', 'ko'); }); $('#hscore', root).textContent = ''; });
  $('#hcheck', root).addEventListener('click', () => {
    let ok = 0, empty = 0;
    for (const i of inputs()) {
      const exp = Number(i.dataset.r) * Number(i.dataset.c);
      if (i.value === '') { empty++; i.classList.add('ko'); i.classList.remove('ok'); continue; }
      const good = Number(i.value) === exp; if (good) ok++;
      i.classList.toggle('ok', good); i.classList.toggle('ko', !good);
    }
    const n = S.holes.length;
    $('#hscore', root).textContent = ok === n ? `Bravo ! Les ${n} case${n > 1 ? 's' : ''} sont juste${n > 1 ? 's' : ''}.` : `${ok} case${ok > 1 ? 's' : ''} juste${ok > 1 ? 's' : ''} sur ${n}${empty ? ` (${empty} à remplir)` : ''}. Les cases rouges sont à corriger : utilise l’aide pour retrouver le fait.`;
    S.checked = true;
  });
  $('#hsol', root).addEventListener('click', () => { for (const i of inputs()) { i.value = String(Number(i.dataset.r) * Number(i.dataset.c)); i.classList.remove('ko'); i.classList.add('ok'); } $('#hscore', root).textContent = 'Voici le corrigé.'; });
  $('#hhelp', root).addEventListener('click', () => { if (S.last) $('#hhelpbox', root).innerHTML = procHtml(S.last[0], S.last[1]); });
  build();
  return { destroy() {}, state: S, rebuild: build };
}

// ───────────────────────── Séance d'entraînement ─────────────────────────
function runDrill(ctx, cfg) {
  const { setView, mount } = ctx;
  const pool = poolOf(cfg.tables), P = prog(), defi = cfg.mode === 'defi';
  const T = { i: 0, n: defi ? Infinity : cfg.count, results: [], last: null, t0: 0, timer: null, left: 60, q: null, busy: false };
  mount({ destroy: () => clearInterval(T.timer) });

  function ask() {
    if (T.i >= T.n) return bilan();
    const [a, b] = pickFact(pool, P, T.last, rnd), f = cfg.formats[Math.floor(rnd() * cfg.formats.length)];
    const [x, y] = rnd() < 0.5 ? [a, b] : [b, a];
    T.q = questionOf(x, y, f, rnd); T.last = key(a, b); T.busy = false;
    setView(`<div class="tb-drill"><div class="prog"><span class="tag">${defi ? `<span id="left">${Math.ceil(T.left)}</span> s · ${T.results.filter((r) => r.ok).length} juste${T.results.filter((r) => r.ok).length > 1 ? 's' : ''}` : `${T.i + 1} / ${T.n}`}</span>
        ${defi ? '' : `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${T.n}" aria-valuenow="${T.i}"><i style="width:${(T.i / T.n) * 100}%"></i></div>`}</div>
      <p class="tb-instr">${f === 'trou' ? 'Trouve le nombre qui manque.' : f === 'div' ? 'Trouve le quotient.' : 'Trouve le produit.'}</p>
      <div class="tb-q" role="heading" aria-level="2">${typo(T.q.q)}</div>
      <form id="f" class="tb-form"><input id="ans" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="Ta réponse" autofocus><button class="btn big" type="submit">Valider</button></form>
      <div id="fb" aria-live="polite"></div><div class="actions"><a class="btn ghost" href="#tables">Arrêter</a></div></div>`, { title: 'Tables de multiplication' });
    const inp = $('#ans'); inp.focus(); T.t0 = performance.now();
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); });
    $('#f').addEventListener('submit', (e) => { e.preventDefault(); if (!T.busy && inp.value !== '') answer(Number(inp.value)); });
  }
  function answer(v) {
    T.busy = true;
    const ms = performance.now() - T.t0, ok = v === T.q.answer, q = T.q;
    P[key(q.a, q.b)] = update(P[key(q.a, q.b)], ok, ms); saveProg(P);
    T.results.push({ q, ok, ms, v }); T.i++;
    const fb = $('#fb'), inp = $('#ans'); inp.disabled = true;
    if (ok) {
      fb.innerHTML = `<div class="fb ok"><strong class="v">Juste !</strong> ${ms > SLOW ? 'Un peu lent : on le refera pour l’automatiser.' : ''}</div>`;
      setTimeout(ask, defi ? 250 : ms > SLOW ? 1300 : 650);
    } else if (defi) {
      fb.innerHTML = `<div class="fb bad"><strong class="v">${typo(q.text)}</strong></div>`;
      setTimeout(ask, 900);
    } else {
      fb.innerHTML = `<div class="fb bad"><strong class="v">Pas tout à fait.</strong> ${typo(q.text)}</div>${procHtml(q.a, q.b)}<div class="actions"><button class="btn big" id="nx" autofocus>Suivant →</button></div>`;
      $('#nx').focus(); $('#nx').addEventListener('click', ask);
    }
  }
  function bilan() {
    clearInterval(T.timer);
    const ok = T.results.filter((r) => r.ok).length, tot = T.results.length, avg = tot ? T.results.reduce((s, r) => s + r.ms, 0) / tot / 1000 : 0;
    const miss = [...new Map(T.results.filter((r) => !r.ok).map((r) => [key(r.q.a, r.q.b), r.q])).values()];
    const best = defi ? Math.max(store.getPref('tablesBest', 0), ok) : 0; if (defi) store.setPref('tablesBest', best);
    setView(`<h1>${defi ? 'Bilan du défi' : 'Bilan de ma séance'}</h1><p class="score">${ok} / ${tot}</p>
      <p class="lead">${tot ? `Temps moyen : ${avg.toFixed(1).replace('.', ',')} s par question.` : ''}${defi ? ` Mon record : ${best} bonne${best > 1 ? 's' : ''} réponse${best > 1 ? 's' : ''}.` : ''}</p>
      ${miss.length ? `<h2>À revoir (${miss.length})</h2><div class="errlist">${miss.map((q) => `<details><summary>${typo(q.text)}</summary>${procHtml(q.a, q.b)}</details>`).join('')}</div>` : '<p class="fb ok"><strong class="v">Aucun fait à revoir.</strong></p>'}
      <div class="actions"><button class="btn big" id="again">Rejouer</button><a class="btn ghost" href="#tables">Retour aux tables</a></div>`, { title: 'Bilan' });
    $('#again').addEventListener('click', () => runDrill(ctx, cfg));
  }
  if (defi) { T.left = 60; T.timer = setInterval(() => { T.left -= 0.25; const l = $('#left'); if (l) l.textContent = Math.ceil(Math.max(0, T.left)); if (T.left <= 0) { clearInterval(T.timer); bilan(); } }, 250); }
  ask();
}

// ───────────────────────── Écran « S'entraîner » (#tables) ─────────────────────────
export function mountTables(ctx) {
  const { setView, mount } = ctx;
  mount(null);
  const cfg = { tables: store.getPref('tablesSel', [6, 7, 8, 9]), formats: store.getPref('tablesFmt', ['prod']), count: store.getPref('tablesCount', 10) };
  const P = prog(), nM = new Set(Object.entries(P).filter(([, r]) => mastered(r)).map(([k]) => k)).size;
  setView(`<h1>Les tables de multiplication</h1>
    <p class="lead">Je révise et je mémorise les tables de 1 à 10. Mes faits solides : <strong>${nM}</strong> sur 55. Je clique sur une case pour voir comment retrouver un fait que je ne connais pas.</p>
    <div class="actions" style="margin-top:0"><a class="btn ghost" href="#bonus1">📘 Bonus 1 : la leçon sur les tables</a></div>
    <div class="panel"><h2>Ma grille</h2><div id="heat">${progGrid(P)}</div><div id="hp"></div></div>
    <div class="panel"><h2>Ma série</h2>
      <div class="field"><span class="lab">Tables à travailler</span><div class="chips" id="gt">${TABLES.map((t) => chip('t', t, `× ${t}`, cfg.tables.includes(t))).join('')}</div>
        <div class="chips" style="margin-top:8px"><button type="button" class="chip" data-set="2,5,10,1">Les faciles</button><button type="button" class="chip" data-set="6,7,8,9">Les difficiles</button><button type="button" class="chip" data-set="1,2,3,4,5,6,7,8,9,10">Toutes</button></div></div>
      <div class="field"><span class="lab">Types de questions</span><div class="chips" id="gf">${chip('f', 'prod', '7 × 8 = ?', cfg.formats.includes('prod'))}${chip('f', 'trou', '7 × ? = 56', cfg.formats.includes('trou'))}${chip('f', 'div', '56 ÷ 7 = ?', cfg.formats.includes('div'))}</div></div>
      <div class="field"><span class="lab">Nombre de questions (séance « Apprendre »)</span><div class="chips" id="gc">${[10, 20, 30].map((v) => chip('c', v, v, cfg.count === v)).join('')}</div></div>
      <div class="actions"><button class="btn big" id="learn">Apprendre : séance adaptée à moi</button><button class="btn big" id="defi">Défi de 60 secondes</button></div>
      <p class="vnote">Les faits ratés ou lents reviennent plus souvent. Ma progression reste sur cet appareil.</p></div>
    <div class="panel"><h2>Table de Pythagore à trous</h2><p class="vnote">Je complète une table tirée au hasard. Je choisis le nombre de trous et je relance autant que je veux.</p><div id="holes"></div></div>`, { title: 'Tables de multiplication' });
  const save = () => { store.setPref('tablesSel', cfg.tables); store.setPref('tablesFmt', cfg.formats); store.setPref('tablesCount', cfg.count); };
  const sync = () => { $$('#gt .chip').forEach((b) => b.setAttribute('aria-pressed', String(cfg.tables.includes(Number(b.dataset.v))))); $('#learn').disabled = $('#defi').disabled = !cfg.tables.length || !cfg.formats.length; };
  $$('#gt .chip').forEach((b) => b.addEventListener('click', () => { const v = Number(b.dataset.v); cfg.tables = cfg.tables.includes(v) ? cfg.tables.filter((x) => x !== v) : [...cfg.tables, v].sort((a, b2) => a - b2); save(); sync(); }));
  $$('[data-set]').forEach((b) => b.addEventListener('click', () => { cfg.tables = b.dataset.set.split(',').map(Number).sort((a, b2) => a - b2); save(); sync(); }));
  $$('#gf .chip').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.v; cfg.formats = cfg.formats.includes(v) ? cfg.formats.filter((x) => x !== v) : [...cfg.formats, v]; b.setAttribute('aria-pressed', String(cfg.formats.includes(v))); save(); sync(); }));
  $$('#gc .chip').forEach((b) => b.addEventListener('click', () => { cfg.count = Number(b.dataset.v); $$('#gc .chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b))); save(); }));
  $$('#heat .tb-cell').forEach((b) => b.addEventListener('click', () => { $('#hp').innerHTML = `<h3>${typo(`${b.dataset.a} × ${b.dataset.b} = ${b.dataset.a * b.dataset.b}`)}</h3>` + procHtml(Number(b.dataset.a), Number(b.dataset.b)); $('#hp').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }));
  $('#learn').addEventListener('click', () => runDrill(ctx, { ...cfg, mode: 'learn' }));
  $('#defi').addEventListener('click', () => runDrill(ctx, { ...cfg, mode: 'defi' }));
  const g = mountHoleGrid($('#holes'), {}); mount({ destroy: () => g.destroy() });
  sync();
}

// ───────────────────────── Leçon « Bonus 1 » ─────────────────────────
const PHASES = ['Je retiens', 'Mes procédures', 'Exemple guidé', 'À toi de jouer'];
const EXEMPLES = [[6, 7], [7, 8], [9, 7], [8, 6], [4, 9], [3, 8], [5, 7], [9, 9]];
export function mountBonus1(ctx) {
  const { setView, mount } = ctx;
  const L = { phase: 0, step: 0, ex: 0, up: 0, grid: null };
  mount({ destroy: () => L.grid?.destroy() });
  const head = () => `<div class="lhead"><span class="lcount">Bonus</span><h1>Bonus 1 : mémoriser ses tables de multiplication</h1>
    <div class="lsteps" role="list">${PHASES.map((p, k) => `<button class="lstep${k < L.phase ? ' done' : ''}" role="listitem" data-phase="${k}" ${k === L.phase ? 'aria-current="step"' : ''}>${k + 1}. ${p}</button>`).join('')}</div></div>`;
  const wireHead = () => $$('.lstep').forEach((b) => b.addEventListener('click', () => { L.phase = Number(b.dataset.phase); L.step = 0; L.up = 0; render(); }));
  // Les 7 façons de retrouver un fait : un exemple calculé pour chacune.
  const FACONS = [[2, 7, 'La table de 2 : le double', 0], [3, 7, 'La table de 3 : 3 = 2 + 1', 0], [4, 6, 'La table de 4 : le double du double', 0], [5, 8, 'La table de 5 : la moitié de la table de 10', 0], [6, 7, 'La table de 6 : 6 = 5 + 1 (le voisin)', 0], [7, 7, 'La table de 7 : 7 = 5 + 2', 0], [8, 7, 'La table de 8 : doubler trois fois', 0], [9, 7, 'La table de 9 : 9 = 10 − 1', 0], [9, 7, 'La table de 9 : les chiffres du résultat', 1], [7, 8, 'Le carré voisin', 1], [6, 8, 'La moitié, puis le double', 1]];
  function render() {
    if (L.phase === 0) {
      setView(`${head()}<section class="lesson"><div class="box"><h2>Je retiens</h2><ul>
        <li>Il y a seulement <strong>55 faits</strong> à retenir : 7 × 8 et 8 × 7 donnent le même résultat.</li>
        <li>Je connais déjà les tables de <strong>1, 2, 5 et 10</strong> : elles servent d’appui.</li>
        <li>Quand je ne me souviens pas d’un fait, je <strong>le retrouve</strong> à partir d’un fait que je connais.</li>
        <li>À force de le retrouver, je finis par le <strong>savoir par cœur</strong> : c’est l’entraînement qui fait la mémoire.</li></ul></div>
        <div class="box idea"><h3>L’idée clé</h3><p>Un fait oublié se retrouve en <strong>ajoutant</strong>, en <strong>doublant</strong> ou en <strong>prenant la moitié</strong> d’un fait connu. Exemple : 9 × 5 = 45, donc 9 × 6 = 45 + <strong>9</strong> = 54 (on ajoute 9, le nombre qu’on répète).</p></div>
        <div class="box trap"><h3>Attention au piège !</h3><ul><li>On ajoute <strong>le nombre qu’on répète</strong>, pas le nombre de fois : pour passer de 9 × 5 à 9 × 6, j’ajoute 9 (et non 6).</li><li>Les tables de 6, 7, 8 et 9 sont les plus difficiles : je m’aide de la grille de mes progrès.</li></ul></div></section>
        <div class="actions"><button class="btn big" id="next">Mes procédures →</button></div>`, { title: 'Bonus 1' });
      wireHead(); $('#next').addEventListener('click', () => { L.phase = 1; L.step = 0; render(); });
    } else if (L.phase === 1) {
      const [a, b, t, ix] = FACONS[L.step], last = L.step === FACONS.length - 1;
      setView(`${head()}<div class="proc-dots" role="group" aria-label="Les façons de retrouver un fait">${FACONS.map((_, k) => `<button data-k="${k}" ${k === L.step ? 'aria-current="step"' : ''} aria-label="Procédure ${k + 1}">${k + 1}</button>`).join('')}</div>
        <article class="pstep"><header><span class="pnum" aria-hidden="true">${L.step + 1}</span><h2>${t}</h2></header><p class="tb-ex">Exemple : <strong>${typo(`${a} × ${b}`)}</strong></p>${procHtml(a, b, { only: ix })}</article>
        <div class="actions">${L.step ? '<button class="btn ghost" id="prev">← Précédent</button>' : ''}<button class="btn big" id="next">${last ? 'Exemple guidé →' : 'Procédure suivante →'}</button></div>`, { title: 'Bonus 1' });
      wireHead();
      $$('.proc-dots button').forEach((x) => x.addEventListener('click', () => { L.step = Number(x.dataset.k); render(); }));
      $('#prev')?.addEventListener('click', () => { L.step--; render(); });
      $('#next').addEventListener('click', () => { if (last) { L.phase = 2; L.up = 0; } else L.step++; render(); });
    } else if (L.phase === 2) {
      const [a, b] = EXEMPLES[L.ex], s = strategies(a, b)[0], done = L.up >= s.steps.length;
      setView(`${head()}<div class="ex"><p class="ex-instr">Exemple guidé — je regarde, je comprends. Je ne connais pas encore ce fait :</p>
        <div class="tb-q">${typo(`${a} × ${b} = ?`)}</div>
        <div class="chips" style="margin:10px 0">${EXEMPLES.map(([x, y], k) => chip('e', k, typo(`${x} × ${y}`), k === L.ex)).join('')}</div>
        ${L.up ? procHtml(a, b, { upTo: L.up, only: 0 }) : ''}
        <div class="actions">${done ? '<button class="btn ghost" id="again">↺ Revoir</button><button class="btn big" id="next">À toi de jouer →</button>' : `<button class="btn big" id="step">${L.up ? 'Étape suivante →' : 'Montre-moi comment le retrouver →'}</button>`}</div></div>`, { title: 'Bonus 1' });
      wireHead();
      $$('[data-g="e"]').forEach((x) => x.addEventListener('click', () => { L.ex = Number(x.dataset.v); L.up = 0; render(); }));
      $('#step')?.addEventListener('click', () => { L.up++; render(); });
      $('#again')?.addEventListener('click', () => { L.up = 0; render(); });
      $('#next')?.addEventListener('click', () => { L.phase = 3; render(); });
    } else {
      setView(`${head()}<h2>À toi de jouer : la table de Pythagore à trous</h2>
        <p class="lead">Complète les cases vides. Je choisis combien de trous je veux, et je relance autant de fois que je veux. Si je bloque, le bouton « Aide » me montre comment retrouver le fait.</p>
        <div id="holes"></div><div class="actions"><a class="btn ghost" href="#tables">S’entraîner sur les tables</a><a class="btn big" href="#">Terminer</a></div>`, { title: 'Bonus 1' });
      wireHead(); L.grid = mountHoleGrid($('#holes'), {});
    }
  }
  render();
}

// ───────────────────────── En classe (TNI) ─────────────────────────
const TIMES = [0, 3, 5, 8, 10, 15];
export function mountTablesClass(ctx) {
  const { setView, mount } = ctx;
  mount(null);
  const cfg = { tables: [6, 7, 8, 9], formats: ['prod'], mode: 'eclair', count: 10, time: 5, holes: 20, ...store.getPref('tablesClass', {}) };
  const persist = () => store.setPref('tablesClass', cfg);
  const draw = () => {
    setView(`<h1>En classe : les tables de multiplication</h1>
      <p class="lead">Prépare une séance à projeter : les élèves répondent sur leurs ardoises.</p>
      <div class="panel"><h2>Réglages</h2>
        <div class="field"><span class="lab">Activité</span><div class="chips">${chip('mode', 'eclair', 'Tables éclair', cfg.mode === 'eclair')}${chip('mode', 'procedure', 'Procédure du jour', cfg.mode === 'procedure')}${chip('mode', 'mur', 'Mur des tables (table à trous)', cfg.mode === 'mur')}</div></div>
        <div class="field"><span class="lab">Tables</span><div class="chips" id="gt">${TABLES.map((t) => chip('t', t, `× ${t}`, cfg.tables.includes(t))).join('')}</div>
          <div class="chips" style="margin-top:8px"><button type="button" class="chip" data-set="2,5,10,1">Les faciles</button><button type="button" class="chip" data-set="6,7,8,9">Les difficiles</button><button type="button" class="chip" data-set="1,2,3,4,5,6,7,8,9,10">Toutes</button></div></div>
        ${cfg.mode === 'eclair' ? `<div class="field"><span class="lab">Types de questions</span><div class="chips" id="gf">${chip('f', 'prod', '7 × 8 = ?', cfg.formats.includes('prod'))}${chip('f', 'trou', '7 × ? = 56', cfg.formats.includes('trou'))}${chip('f', 'div', '56 ÷ 7 = ?', cfg.formats.includes('div'))}</div></div>
        <div class="field"><span class="lab">Temps de réponse</span><div class="chips">${TIMES.map((v) => chip('time', v, v ? `${v} s` : 'Sans limite', cfg.time === v)).join('')}</div></div>` : ''}
        ${cfg.mode === 'mur' ? `<div class="field"><span class="lab">Nombre de trous : <output id="hk">${cfg.holes}</output></span><input type="range" id="kr" min="1" max="100" value="${cfg.holes}" aria-label="Nombre de trous"></div>` : `<div class="field"><span class="lab">Nombre de questions</span><div class="chips">${[10, 15, 20, 30].map((v) => chip('count', v, v, cfg.count === v)).join('')}</div></div>`}
      </div><div class="actions"><button class="btn big" id="launch" ${cfg.tables.length && (cfg.mode !== 'eclair' || cfg.formats.length) ? '' : 'disabled'}>▶ Lancer la séance</button><a class="btn ghost" href="#classe">Calculs flash des notions</a></div>`, { title: 'En classe · tables' });
    $$('#gt .chip').forEach((b) => b.addEventListener('click', () => { const v = Number(b.dataset.v); cfg.tables = cfg.tables.includes(v) ? cfg.tables.filter((x) => x !== v) : [...cfg.tables, v].sort((x, y) => x - y); persist(); draw(); }));
    $$('[data-set]').forEach((b) => b.addEventListener('click', () => { cfg.tables = b.dataset.set.split(',').map(Number).sort((x, y) => x - y); persist(); draw(); }));
    $$('#gf .chip').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.v; cfg.formats = cfg.formats.includes(v) ? cfg.formats.filter((x) => x !== v) : [...cfg.formats, v]; persist(); draw(); }));
    $$('.chip[data-g="mode"],.chip[data-g="time"],.chip[data-g="count"]').forEach((b) => b.addEventListener('click', () => { cfg[b.dataset.g] = b.dataset.g === 'mode' ? b.dataset.v : Number(b.dataset.v); persist(); draw(); }));
    $('#kr')?.addEventListener('input', (e) => { cfg.holes = Number(e.target.value); $('#hk').textContent = cfg.holes; persist(); });
    $('#launch').addEventListener('click', () => playClass(ctx, { ...cfg }));
  };
  draw();
}

function playClass(ctx, cfg) {
  const app = document.getElementById('app'), pool = poolOf(cfg.tables), mur = cfg.mode === 'mur', proc = cfg.mode === 'procedure';
  const build = () => {
    if (mur) return [{ holes: holes(cfg.holes, rnd) }];
    if (proc) { const hard = shuffle(pool.filter(([a, b]) => a >= 3 && b >= 3 && a < 10 && b < 10)); return (hard.length ? hard : shuffle(pool)).slice(0, cfg.count).map(([a, b]) => ({ a: Math.random() < 0.5 ? a : b, b: 0, fact: [a, b] })).map((x) => ({ ...x, a: x.fact[0], b: x.fact[1], steps: strategies(x.fact[0], x.fact[1])[0].steps.length })); }
    const out = []; let last = null;
    while (out.length < cfg.count) { const [a, b] = pickFact(pool, {}, last, rnd); last = key(a, b); const [x, y] = rnd() < 0.5 ? [a, b] : [b, a]; out.push(questionOf(x, y, cfg.formats[Math.floor(rnd() * cfg.formats.length)], rnd)); }
    return out;
  };
  let items = build();
  const S = { i: 0, state: 'question', step: 0, revealed: new Set(), remaining: cfg.time, timer: null, timeUp: false, alt: false };
  document.body.classList.add('tni-play');
  if (cfg.fullscreen !== false) document.documentElement.requestFullscreen?.().catch(() => {});
  const stop = () => { clearInterval(S.timer); S.timer = null; };
  const timed = () => !mur && !proc && cfg.time > 0 && S.state === 'question';
  function enter(i) { stop(); Object.assign(S, { i, state: 'question', step: 0, remaining: cfg.time, timeUp: false, alt: false }); draw(); if (timed()) startTimer(); }
  function startTimer() {
    const end = Date.now() + S.remaining * 1000;
    S.timer = setInterval(() => { S.remaining = Math.max(0, (end - Date.now()) / 1000); const c = document.getElementById('clock'); if (c) c.textContent = Math.ceil(S.remaining); const f = document.querySelector('#ftimer i'); if (f) f.style.width = `${(S.remaining / cfg.time) * 100}%`; if (S.remaining <= 0) { stop(); S.timeUp = true; draw(); } }, 100);
  }
  function primary() {
    if (mur) { S.state = S.state === 'answer' ? 'question' : 'answer'; draw(); return; }
    if (proc) { const it = items[S.i]; if (S.step < it.steps) { S.step++; draw(); } else next(); return; }
    if (S.state === 'question') { stop(); S.state = 'answer'; draw(); } else next();
  }
  const next = () => (S.i >= items.length - 1 ? end() : enter(S.i + 1));
  const prev = () => { if (S.i > 0 && !mur) enter(S.i - 1); };
  function cell(r, c) { const hole = items[0].holes.some(([x, y]) => x === r && y === c), shown = !hole || S.state === 'answer' || S.revealed.has(`${r},${c}`); return `<td class="${hole ? 'hole' : ''}${hole && shown ? ' rev' : ''}"${hole ? ` data-r="${r}" data-c="${c}"` : ''}>${shown ? r * c : ''}</td>`; }
  function body() {
    if (mur) return `<div class="tb-mur"><table class="tb-grid tb-big"><thead><tr><th>×</th>${TABLES.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${TABLES.map((r) => `<tr><th>${r}</th>${TABLES.map((c) => cell(r, c)).join('')}</tr>`).join('')}</tbody></table></div>`;
    const it = items[S.i];
    if (proc) { const [a, b] = it.fact; return `<div class="fq">${typo(`${a} × ${b} = ?`)}</div>${S.step ? `<div class="fmethod tb-tni">${procHtml(a, b, { upTo: S.step, only: 0 })}</div>` : '<p class="finstr">Comment le retrouver ? Les élèves proposent une procédure.</p>'}`; }
    const ans = S.state === 'answer' ? `<div class="fans"><p class="lab">Réponse</p><div class="val">${typo(it.text)}</div></div>` : '';
    const meth = S.state === 'answer' && S.alt ? `<div class="fmethod tb-tni">${procHtml(it.a, it.b, { only: 0 })}</div>` : '';
    return `<section class="fcard"><div class="fq">${typo(it.q)}</div>${ans}${meth}</section>${S.timeUp && S.state === 'question' ? '<div class="fstop" role="alert">✋ Ardoises ! Montrez vos réponses.</div>' : ''}`;
  }
  function draw() {
    const last = S.i === items.length - 1, t = timed();
    app.innerHTML = `<div class="flash tb-flash"><div class="ftop"><img src="assets/logo.png" alt=""><span class="fnotion"><b aria-hidden="true">×</b>${mur ? 'Mur des tables' : proc ? 'Procédure du jour' : 'Tables éclair'}</span>
      <span class="fclock" id="clock" aria-hidden="true">${t ? Math.ceil(S.remaining) : ''}</span><span class="fcount">${mur ? '' : `${S.i + 1} / ${items.length}`}</span></div>
      <div class="ftimer ${t ? '' : 'none'}" id="ftimer"><i style="width:${cfg.time ? (S.remaining / cfg.time) * 100 : 100}%"></i></div>
      <main class="fmain">${body()}</main>
      <footer class="fctrl">${mur ? '' : `<button class="btn ghost" data-act="prev" ${S.i === 0 ? 'disabled' : ''} title="Précédent (←)">◀</button>`}
        <button class="btn go" data-act="primary">${mur ? (S.state === 'answer' ? 'Cacher les réponses' : 'Montrer toutes les réponses') : proc ? (S.step < items[S.i].steps ? 'Étape suivante' : last ? 'Terminer' : 'Fait suivant →') : S.state === 'question' ? 'Montrer la réponse' : last ? 'Terminer' : 'Question suivante →'} <kbd>Espace</kbd></button>
        ${!mur && !proc && S.state === 'answer' ? `<button class="btn ghost" data-act="alt" aria-pressed="${S.alt}" title="Procédure (M)">${S.alt ? 'Masquer la procédure' : 'Voir la procédure'}</button>` : ''}
        ${mur ? '<button class="btn ghost" data-act="new">↻ Nouvelle table</button>' : '<button class="btn ghost" data-act="next" ' + (last ? 'disabled' : '') + ' title="Suivant (→)">▶</button>'}
        <button class="btn ghost" data-act="fs" title="Plein écran (F)">⛶</button><button class="btn ghost" data-act="quit" title="Quitter (Échap)">✕ Quitter</button></footer></div>`;
    $$('.fctrl [data-act]').forEach((b) => b.addEventListener('click', () => act(b.dataset.act)));
    $$('.tb-mur td.hole').forEach((td) => td.addEventListener('click', () => { const k = `${td.dataset.r},${td.dataset.c}`; S.revealed.has(k) ? S.revealed.delete(k) : S.revealed.add(k); draw(); }));
  }
  function act(a) {
    if (a === 'primary') primary(); else if (a === 'prev') prev(); else if (a === 'next') next(); else if (a === 'fs') fs(); else if (a === 'quit') quit();
    else if (a === 'alt') { S.alt = !S.alt; draw(); } else if (a === 'new') { items = build(); S.revealed.clear(); S.state = 'question'; draw(); }
  }
  const fs = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}));
  function end() {
    stop(); app.innerHTML = `<div class="flash fend tb-flash"><div class="ftop"><img src="assets/logo.png" alt=""><span class="fnotion">Tables de multiplication</span></div><h1>Séance terminée ✓</h1>
      <footer class="fctrl"><button class="btn go" data-act="again">↺ Rejouer</button><button class="btn ghost" data-act="setup">Réglages</button><button class="btn ghost" data-act="home">Quitter</button></footer></div>`;
    $$('[data-act]').forEach((b) => b.addEventListener('click', () => { const a = b.dataset.act; if (a === 'again') { items = build(); enter(0); } else if (a === 'setup') quit(); else { cleanup(); location.hash = '#accueil'; } }));
  }
  function key_(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const k = e.key;
    if (k === ' ' || k === 'Enter') { if (e.target.closest?.('button')) return; e.preventDefault(); primary(); }
    else if (k === 'ArrowRight') { e.preventDefault(); next(); } else if (k === 'ArrowLeft') { e.preventDefault(); prev(); }
    else if ((k === 'm' || k === 'M') && S.state === 'answer' && !mur && !proc) { S.alt = !S.alt; draw(); }
    else if (k === 'f' || k === 'F') fs(); else if (k === 'Escape' && !document.fullscreenElement) quit();
  }
  document.addEventListener('keydown', key_);
  function cleanup() { stop(); document.removeEventListener('keydown', key_); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); document.body.classList.remove('tni-play'); }
  function quit() { cleanup(); mountTablesClass(ctx); }
  ctx.mount({ destroy: cleanup });
  enter(0);
}
