// Seçilen yüzeyin silindir olup olmadığını bulur (sarma için): normallerden eksen, kesitten çember.
type V = [number, number, number];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** 3x3 simetrik matrisin özdeğer / özvektörleri (Jacobi); küçükten büyüğe. */
export function eig3(A: number[][]): { vals: number[]; vecs: V[] } {
  const a = A.map(r => [...r]), v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 50; it++) {
    let p = 0, q = 1; for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) if (Math.abs(a[i][j]) > Math.abs(a[p][q])) { p = i; q = j; }
    if (Math.abs(a[p][q]) < 1e-12) break;
    const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
    for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
    for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
    for (let k = 0; k < 3; k++) { const x = v[k][p], y = v[k][q]; v[k][p] = c * x - s * y; v[k][q] = s * x + c * y; }
  }
  return [0, 1, 2].map(i => ({ val: a[i][i], vec: [v[0][i], v[1][i], v[2][i]] as V })).sort((x, y) => x.val - y.val).reduce((o, e) => { o.vals.push(e.val); o.vecs.push(e.vec); return o; }, { vals: [] as number[], vecs: [] as V[] });
}

export interface Cylinder {
  /** Eksen yönü (birim), eksen üzerinde bir nokta, yarıçap. */
  axis: V; center: V; r: number;
  /** Eksen boyunca yükseklik aralığı (center'dan), kapsanan açı aralığı (e1 / e2 tabanında), tam tur mu. */
  z0: number; z1: number; a0: number; arc: number; full: boolean; e1: V; e2: V;
}

/**
 * tris: üçgen köşeleri (dünya), normal ve alan. Silindir değilse null.
 * Normaller tek bir düzlemde (eksene dik) ve kesit noktaları bir çemberde olmalı; normaller dışa bakmalı.
 */
export function fitCylinder(tris: { a: V; b: V; c: V }[]): Cylinder | null {
  if (tris.length < 6) return null;
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], ns: { n: V; w: number; m: V }[] = [];
  let W = 0;
  for (const { a, b, c } of tris) {
    const n0 = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]), w = Math.hypot(n0[0], n0[1], n0[2]) / 2; if (w < 1e-9) continue;
    const n = norm(n0); ns.push({ n, w, m: [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3] }); W += w;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i][j] += w * n[i] * n[j];
  }
  if (!W) return null;
  const { vals, vecs } = eig3(M.map(r => r.map(x => x / W)));
  // normaller düzlemsel (λ0 ≈ 0) ve gerçekten dönüyor (λ1 belirgin): yoksa düz ya da küresel
  if (vals[0] > 0.01 || vals[1] < 0.03) return null;
  let axis = vecs[0];
  if (axis[2] < -1e-6 || (Math.abs(axis[2]) < 1e-6 && axis[0] + axis[1] < 0)) axis = [-axis[0], -axis[1], -axis[2]];
  const e1 = norm(Math.abs(axis[2]) < 0.9 ? cross([0, 0, 1], axis) : cross(axis, [1, 0, 0])), e2 = cross(axis, e1);
  // kesit çemberi (Kasa en küçük kareler): x² + y² + D x + E y + F = 0
  const pts: [number, number, number][] = [];
  for (const { a, b, c } of tris) for (const p of [a, b, c]) pts.push([dot(p, e1), dot(p, e2), dot(p, axis)]);
  const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], R = [0, 0, 0];
  for (const [x, y] of pts) { const row = [x, y, 1], rhs = -(x * x + y * y); for (let i = 0; i < 3; i++) { R[i] += row[i] * rhs; for (let j = 0; j < 3; j++) S[i][j] += row[i] * row[j]; } }
  const sol = solve3(S, R); if (!sol) return null;
  const cx = -sol[0] / 2, cy = -sol[1] / 2, r = Math.sqrt(Math.max(0, cx * cx + cy * cy - sol[2]));
  if (!(r > 0.1)) return null;
  let err = 0; for (const [x, y] of pts) err += (Math.hypot(x - cx, y - cy) - r) ** 2;
  if (Math.sqrt(err / pts.length) > 0.03 * r + 0.05) return null;
  // normaller dışa bakmalı (silindirin dışı); iç yüzeyde sarma yok
  let out = 0; for (const { n, w, m } of ns) out += w * ((dot(m, e1) - cx) * dot(n, e1) + (dot(m, e2) - cy) * dot(n, e2));
  if (out <= 0) return null;
  // açı aralığı: en büyük boşluğun karşısı
  const ang = pts.map(([x, y]) => Math.atan2(y - cy, x - cx)).sort((p, q) => p - q);
  let gap = ang[0] + 2 * Math.PI - ang[ang.length - 1], gi = ang.length - 1;
  for (let i = 0; i + 1 < ang.length; i++) if (ang[i + 1] - ang[i] > gap) { gap = ang[i + 1] - ang[i]; gi = i; }
  const full = gap < 0.35, arc = full ? 2 * Math.PI : 2 * Math.PI - gap, a0 = full ? 0 : ang[(gi + 1) % ang.length];
  const zs = pts.map(p => p[2]);
  return { axis, center: [e1[0] * cx + e2[0] * cy, e1[1] * cx + e2[1] * cy, e1[2] * cx + e2[2] * cy], r, z0: Math.min(...zs), z1: Math.max(...zs), a0, arc, full, e1, e2 };
}

function solve3(A: number[][], b: number[]): number[] | null {
  const m = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < 3; c++) {
    let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    if (Math.abs(m[p][c]) < 1e-12) return null; [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k < 4; k++) m[r][k] -= f * m[c][k]; }
  }
  return [m[0][3] / m[0][0], m[1][3] / m[1][1], m[2][3] / m[2][2]];
}

/** Kernel 'wrap' efekti: düz çizimi (x: yay boyu, z: yüzeyden yükseklik + gömme e) r yarıçaplı silindire sarar. */
export function wrapPoint(v: number[], r: number, e: number) {
  const th = v[0] / r, rho = r + v[2] - e;
  v[0] = rho * Math.sin(th); v[2] = rho * Math.cos(th) - r + e;
}
