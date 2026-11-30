// Représentations visuelles : bande numérique, barres de fractions, tableaux de numération, chaînes de calcul.
// Chaque fonction renvoie du HTML/SVG ; `renderViz(spec)` choisit selon spec.t.
import { U, fmt, fmtFixed, digitAt, decimals, highPow, esc } from './lib.js';

let uid = 0;
const C = { ink: '#141414', pink: '#d9488a', teal: '#0f9d86', grid: '#8a8a8a' };

/** Bande numérique. Les valeurs sont en millionièmes. */
export function numberLine({ min, max, major, minor, dec = 0, marks = [], arcs = [], caption = '' }) {
  const W = 760, H = 182, m = 38, y0 = 88;
  const X = (v) => m + ((v - min) / (max - min)) * (W - 2 * m);
  const id = 'ah' + ++uid;
  const marker = (k, col) =>
    `<marker id="${id}${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${col}"/></marker>`;
  let s = `<svg class="viz-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(caption || 'Bande numérique')}"><defs>${marker('p', C.pink)}${marker('t', C.teal)}${marker('k', C.ink)}</defs>`;
  s += `<line class="ax" x1="${X(min) - 14}" y1="${y0}" x2="${X(max) + 14}" y2="${y0}"/>`;
  const step = minor || major;
  if (step && (max - min) / step <= 400) {
    for (let t = Math.ceil(min / step) * step; t <= max; t += step) {
      const isMajor = major && t % major === 0;
      s += `<line class="tk${isMajor ? ' maj' : ''}" x1="${X(t)}" y1="${y0 - (isMajor ? 10 : 5)}" x2="${X(t)}" y2="${y0 + (isMajor ? 10 : 5)}"/>`;
      if (isMajor) s += `<text class="tl" x="${X(t)}" y="${y0 + 28}" text-anchor="middle">${fmtFixed(t, dec)}</text>`;
    }
  }
  for (const a of arcs) {
    const x1 = X(a.from), x2 = X(a.to), dx = Math.abs(x2 - x1);
    const h = a.h ?? Math.min(58, 26 + dx * 0.12);
    const k = a.cls === 'b' ? 't' : a.cls === 'c' ? 'k' : 'p';
    const col = k === 't' ? C.teal : k === 'k' ? C.ink : C.pink;
    const ya = y0 - 8, xm = (x1 + x2) / 2;
    s += `<path class="arc" d="M${x1} ${ya} Q${xm} ${ya - 2 * h} ${x2} ${ya}" stroke="${col}" marker-end="url(#${id}${k})"/>`;
    if (a.label) s += `<text class="al" x="${xm}" y="${ya - h - 6}" text-anchor="middle" fill="${col}">${esc(a.label)}</text>`;
  }
  for (const k of marks) {
    const cls = k.cls || '';
    s += `<circle class="mk ${cls}" cx="${X(k.v)}" cy="${y0}" r="7"/>`;
    s += `<text class="ml ${cls}" x="${X(k.v)}" y="${y0 + 56 + (k.row ? 24 : 0)}" text-anchor="middle">${esc(k.label ?? fmt(k.v))}</text>`;
  }
  return s + '</svg>';
}

/** Chaîne de calcul : [12] —×10→ [120] —÷2→ [60]. */
export function chain({ nodes, ops, caption = '' }) {
  let h = `<div class="chain" role="img" aria-label="${esc(caption || 'Chaîne de calcul')}">`;
  nodes.forEach((n, i) => {
    h += `<span class="node${i === nodes.length - 1 ? ' last' : ''}">${n}</span>`;
    if (ops[i] !== undefined) h += `<span class="op"><b>${ops[i]}</b><i aria-hidden="true">→</i></span>`;
  });
  return h + '</div>';
}

/** Barre de 10 ou carré de 100 pour visualiser n dixièmes / n centièmes. */
export function fracBar(n, den) {
  if (den === 10) {
    let c = '';
    for (let i = 0; i < 10; i++) c += `<i${i < n ? ' class="on"' : ''}></i>`;
    return `<figure class="fbar"><div class="bar10" role="img" aria-label="${n} dixièmes sur 10">${c}</div><figcaption>${n} dixième${n > 1 ? 's' : ''} sur 10</figcaption></figure>`;
  }
  let c = '';
  for (let i = 0; i < 100; i++) c += `<i${i < n ? ' class="on"' : ''}></i>`;
  return `<figure class="fbar"><div class="grid100" role="img" aria-label="${n} centièmes sur 100">${c}</div><figcaption>${n} centième${n > 1 ? 's' : ''} sur 100</figcaption></figure>`;
}

// ---------- Tableaux de numération ----------
const POS = [2, 1, 0, 's', -1, -2, -3, -4];
const POSNAME = { 2: 'centaines', 1: 'dizaines', 0: 'unités', s: '', '-1': 'dixièmes', '-2': 'centièmes', '-3': 'millièmes', '-4': 'dix‑millièmes' };

function span(u) {
  return [-decimals(u), Math.max(0, highPow(u))];
}

/** rows : [{ label (html), u, add(p) → bool }] */
export function placeTable(rows, note = '') {
  let h = '<div class="ptable-wrap"><table class="ptable"><thead><tr><th></th>';
  for (const p of POS) h += `<th${p === 's' ? ' class="sep"' : ''}>${POSNAME[p]}</th>`;
  h += '</tr></thead><tbody>';
  for (const r of rows) {
    const [lo, hi] = r.span || span(r.u);
    h += `<tr><th class="rl">${r.label}</th>`;
    for (const p of POS) {
      if (p === 's') { h += `<td class="sep">${lo < 0 ? ',' : ''}</td>`; continue; }
      if (p < lo || p > hi) { h += '<td></td>'; continue; }
      const d = digitAt(r.u, p);
      const add = r.add && r.add(p);
      h += `<td class="d${add ? ' add' : ''}">${d}</td>`;
    }
    h += '</tr>';
  }
  return h + `</tbody></table></div>${note ? `<p class="vnote">${note}</p>` : ''}`;
}

/** Décalage de chaque chiffre : k>0 vers la droite (÷10^k), k<0 vers la gauche (×10^-k). */
export function shiftTable({ x, k }) {
  const res = k > 0 ? x / 10 ** k : x * 10 ** -k;
  const [lo0, hi0] = span(x);
  const lo = lo0 - k, hi = hi0 - k;
  const n = Math.abs(k);
  return placeTable(
    [
      { label: fmt(x), u: x },
      { label: fmt(res), u: res, add: (p) => p < lo || p > hi },
    ],
    `Chaque chiffre avance de <b>${n} rang${n > 1 ? 's' : ''}</b> vers la ${k > 0 ? 'droite' : 'gauche'}. Les zéros ajoutés sont en rose.`
  );
}

/** Fraction décimale a/den écrite dans le tableau de numération. */
export function fracTable({ n, den, value }) {
  const r = Math.round(Math.log10(den));
  const len = String(n).length;
  return placeTable(
    [{
      label: `<span class="frac"><span class="num">${n}</span><span class="den">${den}</span></span>`,
      u: value,
      add: (p) => p < -r || p > -r + len - 1,
    }],
    `Le dernier chiffre du numérateur se place dans les <b>${POSNAME[-r]}</b>. Les zéros ajoutés sont en rose.`
  );
}

export function renderViz(spec) {
  if (!spec) return '';
  switch (spec.t) {
    case 'line': return numberLine(spec);
    case 'chain': return chain(spec);
    case 'fracbar': return fracBar(spec.n, spec.den);
    case 'shift': return shiftTable(spec);
    case 'fractable': return fracTable(spec);
    case 'html': return spec.html;
    default: return '';
  }
}

export const renderVizList = (list) => (list || []).map((v) => `<div class="viz">${renderViz(v)}</div>`).join('');
