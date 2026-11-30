// Boulier chinois (suanpan) : 10 tiges, 2 boules hautes (5) + 5 boules basses (1) par tige.
// Une tige peut porter de 0 à 15 : 2 boules hautes = 10 (échange 10 unités = 1 dizaine).
// Convention (comme le boulier de la classe) : la virgule se place après la tige des unités ;
// les tiges à droite portent dixièmes, centièmes… ; les points blancs marquent une tige sur trois.
import { U, fmt } from './lib.js';

export const RODS = 10;
/** Notions dont le calcul part d'un nombre qu'on peut montrer sur le boulier. */
export const ABACUS_NOTIONS = ['00', '02', '05', '06', '07', '08'];

const RANK_NAMES = { 3: 'milliers', 2: 'centaines', 1: 'dizaines', 0: 'unités', '-1': 'dixièmes', '-2': 'centièmes', '-3': 'millièmes', '-4': 'dix-millièmes' };

/** Chiffres du nombre v (millionièmes) sur `rods` tiges, `dp` décimales. null si ça ne tient pas. */
export function colsFor(v, dp, rods = RODS) {
  if (!Number.isInteger(v) || v < 0 || dp < 0 || dp > 4) return null;
  const scaled = Math.round((v / U) * 10 ** dp); // entier = nombre × 10^dp
  const s = String(scaled);
  if (s.length > rods) return null;
  const cols = new Array(rods).fill(0);
  for (let i = 0; i < s.length; i++) cols[rods - s.length + i] = Number(s[i]);
  if (dp > rods - 1) return null;
  return cols;
}

/** Dessin SVG. cols : valeur (0 à 15) de chaque tige. */
export function abacusSvg({ cols, dp = 0 }) {
  const rods = cols.length, RW = 38, M = 14, W = rods * RW + 2 * M, H = 206, beam = 76, bh = 12, bw = 32, bhg = 15;
  const cx = (i) => M + RW * i + RW / 2;
  let s = `<svg class="abacus" viewBox="0 0 ${W} ${H}" role="img" aria-label="Un boulier de ${rods} tiges"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="16" fill="#f6ecd9" stroke="#3a2a1b" stroke-width="4"/>`;
  for (let i = 0; i < rods; i++) s += `<line x1="${cx(i)}" y1="10" x2="${cx(i)}" y2="${H - 10}" stroke="#8c7a63" stroke-width="3"/>`;
  s += `<rect x="${M - 4}" y="${beam}" width="${W - 2 * M + 8}" height="${bh}" rx="3" fill="#2a1d12"/>`;
  for (let i = 0; i < rods; i++) if ((rods - 1 - i) % 3 === 0) s += `<circle cx="${cx(i)}" cy="${beam + bh / 2}" r="2.6" fill="#fff"/>`;
  for (let i = 0; i < rods; i++) {
    const v = cols[i], up = Math.min(2, Math.floor(v / 5)), low = v - 5 * up;
    const bead = (y, c, st) => `<rect x="${cx(i) - bw / 2}" y="${y}" width="${bw}" height="${bhg}" rx="7.5" fill="${c}" stroke="${st}" stroke-width="1.5"/>`;
    for (let k = 0; k < 2; k++) {
      const active = up > k;
      const y = active ? beam - bhg - 2 - k * 16 : 8 + (1 - k) * 16;
      s += bead(y, '#c8372d', '#5a1710');
    }
    for (let k = 0; k < 5; k++) {
      const active = low > k;
      const y = active ? beam + bh + 2 + k * 16 : H - 8 - (5 - k) * 16;
      s += bead(y, '#2a5db8', '#102a5e');
    }
  }
  if (dp > 0) {
    const x = M + RW * (rods - dp), y = beam + bh / 2;
    s += `<path d="M${x - 2} ${y + 4} Q${x - 2} ${y + 14} ${x - 8} ${y + 17}" stroke="#ef2f2f" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="6.5" fill="#ef2f2f" stroke="#fff" stroke-width="1.6"/>`;
  }
  return s + '</svg>';
}

export const abacusViz = ({ value, dp, caption }) => {
  const cols = colsFor(value, dp);
  return cols ? `${abacusSvg({ cols, dp })}${caption ? `<p class="viz-cap">${caption}</p>` : ''}` : '';
};

/** Écrit « 10 unités » sur la tige des unités en retirant 1 à la tige de gauche (échange). */
function unfold(cols, dp, rng) {
  const unit = cols.length - 1 - dp;
  const cand = [];
  for (let j = 0; j < cols.length - 1; j++) {
    const p = unit - j;
    if (cols[j] >= 1 && cols[j + 1] <= 5 && p <= 3 && p - 1 >= -4) cand.push(j);
  }
  if (!cand.length) return null;
  const j = cand[Math.floor(rng() * cand.length)], p = unit - j;
  const out = cols.slice();
  out[j] -= 1; out[j + 1] += 10;
  return { cols: out, v: out[j + 1], big: RANK_NAMES[p - 1], small: RANK_NAMES[p] };
}

/**
 * Transforme un exercice : le nombre de départ n'est plus écrit, il est lu sur le boulier.
 * Au niveau 3, une tige peut porter 10 boules ou plus d'unités (à regrouper).
 */
export function abacusify(ex, rng = Math.random) {
  if (!ex.start || ex.abacus) return ex;
  const { v, dp } = ex.start;
  const canon = colsFor(v, dp);
  if (!canon || !ex.q.includes(ex.startTxt)) return ex;
  let cols = canon, note = '';
  if (ex.level >= 3 && rng() < 0.6) {
    const u = unfold(canon, dp, rng);
    if (u) {
      cols = u.cols;
      note = ` La tige des ${u.big} porte ${u.v} boules : 10 ${u.big} = 1 ${u.small.replace(/s$/, '')}, je regroupe avant de lire.`;
    }
  }
  const q = ex.q.replace(ex.startTxt, `<span class="abq">${abacusSvg({ cols, dp })}</span>`);
  const lire = `<b>Je lis le boulier</b> : ${ex.startTxt}.${note}`;
  const viz = [...ex.viz];
  if (ex.kind === 'input' && Number.isInteger(ex.answer) && ex.answer >= 0) {
    const dd = (() => { const f = ex.answer % U; return f ? String(f).padStart(6, '0').replace(/0+$/, '').length : 0; })();
    const cv = abacusViz({ value: ex.answer, dp: dd, caption: `Le résultat sur le boulier : ${fmt(ex.answer)}` });
    if (cv) viz.push({ t: 'html', html: cv });
  }
  return { ...ex, q, qPlain: ex.q, abacus: true, solution: [lire, ...ex.solution], viz, hint: `Lis d'abord le nombre sur le boulier. ${ex.hint || ''}`.trim() };
}
