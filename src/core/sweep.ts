// Uzman modu şekilleri: döndürerek oluştur, yol boyunca süpür, kesitler arası geçiş.
// Profil ve yol vektör düzenleyiciden SVG olarak gelir (mm; svgRegions sonrası y yukarı).
import type { CrossSection, Manifold, ManifoldToplevel } from 'manifold-3d';
import { flatten, svgElements } from './svg';

type P2 = [number, number];
type P3 = [number, number, number];

/** Kapalı halkalardan (her biri aynı sayıda nokta) katı gövde; uçlar düz kapak (cap: halkanın 2B izdüşümü). */
export function ringsSolid(wasm: ManifoldToplevel, rings: P3[][], caps: [P2[], P2[]] | null): Manifold {
  const R = rings.length, N = rings[0].length, pos = new Float32Array(R * N * 3), tri: number[] = [];
  rings.forEach((r, i) => r.forEach((p, j) => pos.set(p, (i * N + j) * 3)));
  const last = caps ? R - 1 : R;
  for (let i = 0; i < last; i++) { const a = i * N, b = ((i + 1) % R) * N; for (let j = 0; j < N; j++) { const k = (j + 1) % N; tri.push(a + j, b + j, b + k, a + j, b + k, a + k); } }
  if (caps) {
    const t0 = earClip(caps[0]), t1 = earClip(caps[1]), o = (R - 1) * N;
    for (const [a, b, c] of t0) tri.push(a, b, c);
    for (const [a, b, c] of t1) tri.push(o + a, o + c, o + b);
  }
  let idx = new Uint32Array(tri);
  // hacim eksiyse yüzler ters: çevir
  let vol = 0; for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3; vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); }
  if (vol < 0) { idx = idx.slice(); for (let t = 0; t < idx.length; t += 3) { const x = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = x; } }
  const m = new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: pos, triVerts: idx }));
  if (m.status() !== 'NoError' && m.status() !== undefined) throw new Error('Şekil oluşturulamadı (kendini kesen profil ya da yol)');
  return m;
}

/** Konturu yay uzunluğuna göre n noktaya yeniden örnekler (saat yönü tersine). */
export function resample(c: P2[], n: number): P2[] {
  let pts = c; if (signedArea(pts) < 0) pts = [...pts].reverse();
  const L: number[] = [0]; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const tot = L[L.length - 1], out: P2[] = []; let k = 0;
  for (let i = 0; i < n; i++) { const s = tot * i / n; while (L[k + 1] < s) k++; const a = pts[k], b = pts[(k + 1) % pts.length], t = (s - L[k]) / ((L[k + 1] - L[k]) || 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return out;
}
export const signedArea = (p: P2[]) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };

/** Kesitin dış konturları ve delikleri (alan işaretine göre). */
function contours(cs: CrossSection): { outer: P2[][]; holes: P2[][] } {
  const polys = cs.toPolygons() as P2[][], outer: P2[][] = [], holes: P2[][] = [];
  for (const p of polys) if (p.length > 2) (signedArea(p) >= 0 ? outer : holes).push(p);
  return { outer, holes };
}

/** Döndürerek oluştur: profil (x = eksenden uzaklık, y = yükseklik) Z ekseni etrafında. */
export function revolve(wasm: ManifoldToplevel, cs: CrossSection, angle: number, seg: number): Manifold {
  const b = cs.bounds(); if (b.max[0] <= 1e-6) throw new Error('Profil eksenin sağında olmalı (x > 0)');
  return cs.revolve(Math.max(3, Math.round(seg)), Math.max(1, Math.min(360, angle)));
}

/** SVG'deki ilk yol: düz çizgi noktaları (mm, y yukarı) ve kapalı mı. */
export function svgPath(svg: string): { pts: P2[]; closed: boolean } {
  const els = svgElements(svg);
  for (const e of els) { const cs = flatten(e.d, e.tf, 0.05); const c = cs.find(q => q.pts.length > 1); if (c) return { pts: c.pts.map(([x, y]) => [x, -y] as P2), closed: c.closed }; }
  throw new Error('Yol bulunamadı: düzenleyicide bir çizgi çiz');
}

/** Yol boyunca süpür: profil (x yana, y yukarı) yolun (XY düzlemi) teğetine dik taşınır. */
export function sweep(wasm: ManifoldToplevel, cs: CrossSection, path: { pts: P2[]; closed: boolean }): Manifold {
  let pts = path.pts.filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4);
  if (path.closed && pts.length > 2 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-4) pts = pts.slice(0, -1);
  if (pts.length < 2) throw new Error('Yol çok kısa');
  const closed = path.closed && pts.length > 2, n = pts.length;
  const dir = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // her noktada yan yön (köşede gönye: kalınlık korunur)
  const frames = pts.map((p, i) => {
    const prev = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)], next = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
    const d0 = i === 0 && !closed ? dir(p, next) : dir(prev, p), d1 = i === n - 1 && !closed ? dir(prev, p) : dir(p, next);
    let t: P2 = [d0[0] + d1[0], d0[1] + d1[1]]; const tl = Math.hypot(t[0], t[1]); t = tl < 1e-6 ? d1 : [t[0] / tl, t[1] / tl];
    const side: P2 = [t[1], -t[0]], k = 1 / Math.max(0.25, side[0] * d1[1] - side[1] * d1[0]);
    return { p, side, k };
  });
  const { outer, holes } = contours(cs); if (!outer.length) throw new Error('Profil boş');
  const tube = (c: P2[]) => {
    const ring = signedArea(c) >= 0 ? c : [...c].reverse();
    const rings = frames.map(f => ring.map(([x, y]) => [f.p[0] + f.side[0] * x * f.k, f.p[1] + f.side[1] * x * f.k, y] as P3));
    return ringsSolid(wasm, rings, closed ? null : [ring, ring]);
  };
  const solids = outer.map(tube); let m = solids.length > 1 ? wasm.Manifold.union(solids) : solids[0]; if (solids.length > 1) solids.forEach(s => s.delete());
  if (holes.length) { const hs = holes.map(tube), h = hs.length > 1 ? wasm.Manifold.union(hs) : hs[0], r = m.subtract(h); m.delete(); h.delete(); if (hs.length > 1) hs.forEach(s => s.delete()); m = r; }
  return m;
}

/** Kesitler arası geçiş: alt kesitten (z = 0) üst kesite (z = h); konturlar sırayla eşlenir. */
export function loft(wasm: ManifoldToplevel, a: CrossSection, b: CrossSection, h: number, twist = 0, steps = 24): Manifold {
  const A = contours(a), B = contours(b), byArea = (l: P2[][]) => [...l].sort((p, q) => Math.abs(signedArea(q)) - Math.abs(signedArea(p)));
  if (!A.outer.length || !B.outer.length) throw new Error('Alt ve üst kesit dolu bir şekil olmalı');
  const ao = byArea(A.outer), bo = byArea(B.outer), ah = byArea(A.holes), bh = byArea(B.holes);
  const pair = (p: P2[], q: P2[]) => {
    const n = Math.max(48, Math.min(400, Math.max(p.length, q.length) * 2)), P = resample(p, n); let Q = resample(q, n);
    // başlangıç noktasını hizala: en kısa toplam mesafe
    const cp = centroid(P), cq = centroid(Q); let best = 0, bd = Infinity;
    for (let s = 0; s < n; s++) { let d = 0; for (let i = 0; i < n; i += Math.max(1, n >> 5)) { const u = P[i], v = Q[(i + s) % n]; d += Math.hypot(u[0] - cp[0] - (v[0] - cq[0]), u[1] - cp[1] - (v[1] - cq[1])); } if (d < bd) { bd = d; best = s; } }
    Q = Q.map((_, i) => Q[(i + best) % n]);
    const rings: P3[][] = [];
    for (let s = 0; s <= steps; s++) { const t = s / steps, r = twist * t * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r); rings.push(P.map((u, i) => { const x = u[0] + (Q[i][0] - u[0]) * t, y = u[1] + (Q[i][1] - u[1]) * t; return [x * c - y * sn, x * sn + y * c, h * t] as P3; })); }
    const rot = (p2: P2[], deg: number) => { const r = deg * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r); return p2.map(([x, y]) => [x * c - y * sn, x * sn + y * c] as P2); };
    return ringsSolid(wasm, rings, [P, rot(Q, twist)]);
  };
  const outs: Manifold[] = []; for (let i = 0; i < Math.min(ao.length, bo.length); i++) outs.push(pair(ao[i], bo[i]));
  let m = outs.length > 1 ? wasm.Manifold.union(outs) : outs[0]; if (outs.length > 1) outs.forEach(s => s.delete());
  const hs: Manifold[] = []; for (let i = 0; i < Math.min(ah.length, bh.length); i++) hs.push(pair(ah[i], bh[i]));
  if (hs.length) { const u = hs.length > 1 ? wasm.Manifold.union(hs) : hs[0], r = m.subtract(u); m.delete(); u.delete(); if (hs.length > 1) hs.forEach(s => s.delete()); m = r; }
  return m;
}
const centroid = (p: P2[]): P2 => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];

/** Kulak kırpma üçgenleme (tüm köşeler korunur, iç bükey çokgende çalışır); çokgen saat yönü tersine çevrilir. */
export function earClip(poly: P2[]): [number, number, number][] {
  const ccw = signedArea(poly) >= 0, idx = poly.map((_, i) => i); if (!ccw) idx.reverse();
  const out: [number, number, number][] = [], cr = (a: P2, b: P2, c: P2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inside = (p: P2, a: P2, b: P2, c: P2) => cr(a, b, p) > 1e-12 && cr(b, c, p) > 1e-12 && cr(c, a, p) > 1e-12;
  let guard = 0;
  while (idx.length > 3 && guard++ < 100000) {
    let cut = -1, flat = -1;
    for (let i = 0; i < idx.length; i++) {
      const a = poly[idx[(i - 1 + idx.length) % idx.length]], b = poly[idx[i]], c = poly[idx[(i + 1) % idx.length]], k = cr(a, b, c);
      if (k < -1e-12) continue;
      if (k <= 1e-12) { if (flat < 0) flat = i; continue; }
      let ok = true; for (const j of idx) { const p = poly[j]; if (p !== a && p !== b && p !== c && inside(p, a, b, c)) { ok = false; break; } }
      if (ok) { cut = i; break; }
    }
    if (cut < 0) cut = flat >= 0 ? flat : 0;
    const n = idx.length, t: [number, number, number] = [idx[(cut - 1 + n) % n], idx[cut], idx[(cut + 1) % n]];
    out.push(ccw ? t : [t[0], t[2], t[1]]); idx.splice(cut, 1);
  }
  if (idx.length === 3) out.push(ccw ? [idx[0], idx[1], idx[2]] : [idx[0], idx[2], idx[1]]);
  return out;
}
