// Outils communs : nombres décimaux exacts, aléatoire, mise en forme française.
// Tous les nombres sont des ENTIERS en millionièmes (1 = 0,000001) pour éviter
// toute erreur d'arrondi des flottants : 3,4 est stocké 3 400 000.

export const U = 1_000_000;
export const NNBSP = ' ';

/** Convertit un nombre JS "propre" (≤ 6 décimales) en millionièmes. */
export const D = (x) => Math.round(x * U);

/** Puissance de dix entière exacte (p ≥ 0). */
export const pow10 = (p) => 10 ** p;

// ---------- Aléatoire ----------
export function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function shuffle(r, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Mise en forme ----------
export const group = (intStr) => intStr.replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Nombre de décimales significatives (3,40 → 1). */
export function decimals(u) {
  const fp = Math.abs(u) % U;
  if (!fp) return 0;
  return String(fp).padStart(6, '0').replace(/0+$/, '').length;
}

/** Chiffre situé au rang 10^p (p=0 unités, p=-1 dixièmes…). */
export function digitAt(u, p) {
  const unit = p >= 0 ? U * pow10(p) : U / pow10(-p);
  return Math.floor(Math.abs(u) / unit) % 10;
}

/** Plus haut rang non nul de la partie entière (≥ 0). */
export function highPow(u) {
  const ip = Math.floor(Math.abs(u) / U);
  return ip > 0 ? String(ip).length - 1 : 0;
}

/** Écriture française avec k décimales imposées (zéros utiles conservés). */
export function fmtFixed(u, k) {
  const neg = u < 0; u = Math.abs(u);
  const ip = Math.floor(u / U), fp = u % U;
  let s = group(String(ip));
  if (k > 0) s += ',' + String(fp).padStart(6, '0').slice(0, k);
  return (neg ? '−' : '') + s;
}

/** Écriture française minimale (3 400 000 → « 3,4 »). */
export function fmt(u) {
  return fmtFixed(u, decimals(u));
}

export const fmtInt = (n) => group(String(n));

/** Lit la saisie d'un élève : « 3,4 », « 3.40 », « 1 248,03 ». null si invalide. */
export function parse(input) {
  if (typeof input !== 'string') return null;
  let s = input.trim().replace(/[\s  ]/g, '').replace('.', ',').replace('−', '-');
  if (!/^-?\d+(,\d+)?$/.test(s)) return null;
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  const [i, f = ''] = s.split(',');
  if (f.length > 6) return null;
  const v = Number(i) * U + Number(f.padEnd(6, '0'));
  return neg ? -v : v;
}

export function roundTo(u, step) {
  return Math.floor((u + step / 2) / step) * step;
}
export const floorTo = (u, step) => Math.floor(u / step) * step;

/** Pas « agréable » pour une bande numérique de longueur `range` (≤ maxTicks graduations). */
export function niceStep(range, maxTicks = 12) {
  for (let e = 4; e <= 12; e++) {
    for (const b of [1, 2, 5]) {
      const s = b * 10 ** e;
      if (range / s <= maxTicks) return s;
    }
  }
  return 10 ** 12;
}

// ---------- Petits morceaux de HTML ----------
export const frac = (n, d) =>
  `<span class="frac" role="math" aria-label="${n} sur ${d}"><span class="num">${n}</span><span class="den">${d}</span></span>`;

export const plural = (k, one, many) => (k > 1 ? many : one);
export const RANKS = ['unités', 'dixièmes', 'centièmes', 'millièmes', 'dix-millièmes'];
export const RANK_ONE = ['unité', 'dixième', 'centième', 'millième', 'dix-millième'];
