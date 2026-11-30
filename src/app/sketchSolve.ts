// Ölçülü çizim (Uzman modu): kenar boyu, yatay / dikey, köşe açısı, eşit, paralel, dik kısıtları.
// En az değişimle çözer (Gauss-Newton, Jᵀ(JJᵀ)⁻¹): sürüklenen ya da sabit noktalar yerinde kalır.
import type { Sub, Pt } from './vector';

/** s: kenar (s. nokta → s+1), ang: s. noktadaki köşe; v: değer (mm ya da derece). */
export interface Cons { k: 'len' | 'h' | 'v' | 'ang' | 'eq' | 'par' | 'perp'; s: number; s2?: number; v?: number }
export const CONS_LABEL: Record<Cons['k'], string> = { len: 'Boy', h: 'Yatay', v: 'Dikey', ang: 'Açı', eq: 'Eşit', par: 'Paralel', perp: 'Dik' };

type XY = [number, number];
const seg = (P: XY[], s: number, closed: boolean): [XY, XY] | null => { const n = P.length, b = s + 1; if (b >= n && !closed) return null; return [P[s % n], P[b % n]]; };
export const segLen = (sub: Sub, s: number) => { const n = sub.pts.length, a = sub.pts[s % n], b = sub.pts[(s + 1) % n]; return Math.hypot(b.x - a.x, b.y - a.y); };
export function cornerAngle(sub: Sub, i: number): number | null {
  const n = sub.pts.length; if (!sub.closed && (i === 0 || i === n - 1)) return null;
  const p = sub.pts[i], a = sub.pts[(i - 1 + n) % n], b = sub.pts[(i + 1) % n], u = [a.x - p.x, a.y - p.y], w = [b.x - p.x, b.y - p.y];
  return Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), u[0] * w[0] + u[1] * w[1]) * 180 / Math.PI;
}

function residuals(P: XY[], cons: Cons[], closed: boolean): number[] {
  const out: number[] = [], n = P.length;
  const dir = (s: number) => { const g = seg(P, s, closed); return g ? [g[1][0] - g[0][0], g[1][1] - g[0][1]] : null; };
  for (const c of cons) {
    const d = dir(c.s); if (!d) continue; const L = Math.hypot(d[0], d[1]) || 1e-9;
    if (c.k === 'len') out.push(L - (c.v ?? L));
    else if (c.k === 'h') out.push(d[1]);
    else if (c.k === 'v') out.push(d[0]);
    else if (c.k === 'ang') { const i = c.s, p = P[i], a = P[(i - 1 + n) % n], b = P[(i + 1) % n], u = [a[0] - p[0], a[1] - p[1]], w = [b[0] - p[0], b[1] - p[1]]; out.push((Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), u[0] * w[0] + u[1] * w[1]) - (c.v ?? 90) * Math.PI / 180) * 10); }
    else { const e = c.s2 === undefined ? null : dir(c.s2); if (!e) continue; const M = Math.hypot(e[0], e[1]) || 1e-9;
      if (c.k === 'eq') out.push(L - M); else if (c.k === 'par') out.push((d[0] * e[1] - d[1] * e[0]) / M); else out.push((d[0] * e[0] + d[1] * e[1]) / M); }
  }
  return out;
}

/** Kısıtları sağlayacak şekilde noktaları kaydırır; fixed: yerinde kalacak nokta sıraları. Tutamaçlar noktayla taşınır. */
export function solve(sub: Sub, cons: Cons[], fixed: number[] = [0]): Sub {
  if (!cons.length || sub.pts.length < 2) return sub;
  const P: XY[] = sub.pts.map(p => [p.x, p.y]), n = P.length, fix = new Set(fixed.map(i => ((i % n) + n) % n));
  for (let it = 0; it < 60; it++) {
    const r = residuals(P, cons, sub.closed), m = r.length; if (!m || Math.hypot(...r) < 1e-7) break;
    const J: number[][] = Array.from({ length: m }, () => new Array(2 * n).fill(0)), h = 1e-6;
    for (let j = 0; j < n; j++) { if (fix.has(j)) continue; for (let k = 0; k < 2; k++) { const o = P[j][k]; P[j][k] = o + h; const r2 = residuals(P, cons, sub.closed); P[j][k] = o; for (let q = 0; q < m; q++) J[q][j * 2 + k] = (r2[q] - r[q]) / h; } }
    const A = J.map(a => J.map(b => a.reduce((s, x, i) => s + x * b[i], 0))); for (let q = 0; q < m; q++) A[q][q] += 1e-9;
    const y = solveLin(A, r); if (!y) break;
    let maxStep = 0; for (let j = 0; j < n; j++) for (let k = 0; k < 2; k++) { let d = 0; for (let q = 0; q < m; q++) d += J[q][j * 2 + k] * y[q]; P[j][k] -= d; maxStep = Math.max(maxStep, Math.abs(d)); }
    if (maxStep < 1e-9) break;
  }
  return { closed: sub.closed, pts: sub.pts.map((p, i): Pt => { const dx = P[i][0] - p.x, dy = P[i][1] - p.y, o: Pt = { ...p, x: P[i][0], y: P[i][1] }; if (p.ix !== undefined) { o.ix = p.ix + dx; o.iy = p.iy! + dy; } if (p.ox !== undefined) { o.ox = p.ox + dx; o.oy = p.oy! + dy; } return o; }) };
}
/** Kısıtlar çözülemiyorsa (çelişki) kalan hata; 0'a yakınsa tamam. */
export const consError = (sub: Sub, cons: Cons[]) => Math.hypot(...residuals(sub.pts.map(p => [p.x, p.y]), cons, sub.closed), 0);

function solveLin(A: number[][], b: number[]): number[] | null {
  const n = b.length, m = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r; if (Math.abs(m[p][c]) < 1e-14) { m[p][c] = 1e-14; } [m[c], m[p]] = [m[p], m[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]; } }
  return m.map((r, i) => r[n] / r[i]);
}
