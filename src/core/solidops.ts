// Uzman modu katı işlemleri: kenar yuvarlatma / pah, gerçek et kalınlığı, kafes dolgu, diş kesici, resimden kabartma.
import type { Manifold, ManifoldToplevel, Mat4 } from 'manifold-3d';
import { earClip } from './sweep';

type P3 = [number, number, number];
type P2 = [number, number];
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: P3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: P3): P3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Köşe konumlarını birleştirir (aynı noktadaki kopyalar tek köşe). */
function weld(pos: ArrayLike<number>, stride = 3) {
  const nv = pos.length / stride, id = new Uint32Array(nv), map = new Map<string, number>(), pts: P3[] = [];
  for (let i = 0; i < nv; i++) { const p: P3 = [pos[i * stride], pos[i * stride + 1], pos[i * stride + 2]], k = `${Math.round(p[0] * 1e4)},${Math.round(p[1] * 1e4)},${Math.round(p[2] * 1e4)}`; let j = map.get(k); if (j === undefined) { j = pts.length; map.set(k, j); pts.push(p); } id[i] = j; }
  return { id, pts };
}
export interface Edge { a: P3; b: P3; n1: P3; n2: P3; o1: P3; o2: P3 }
/** Keskin kenarlar: iki komşu yüzün açısı minDeg'den büyük. o1 / o2: kenarın karşısındaki köşe (yüzün iç yönü için). */
export function featureEdges(positions: ArrayLike<number>, indices: ArrayLike<number>, minDeg = 30, stride = 3): Edge[] {
  const { id, pts } = weld(positions, stride), nt = indices.length / 3, half = new Map<string, number>(), out: Edge[] = [], cmin = Math.cos(minDeg * Math.PI / 180);
  const tn = (t: number): P3 => unit(cross(sub(pts[id[indices[t * 3 + 1]]], pts[id[indices[t * 3]]]), sub(pts[id[indices[t * 3 + 2]]], pts[id[indices[t * 3]]])));
  for (let t = 0; t < nt; t++) for (let q = 0; q < 3; q++) half.set(`${id[indices[t * 3 + q]]},${id[indices[t * 3 + (q + 1) % 3]]}`, t);
  for (let t = 0; t < nt; t++) for (let q = 0; q < 3; q++) {
    const a = id[indices[t * 3 + q]], b = id[indices[t * 3 + (q + 1) % 3]]; if (a > b) continue;
    const o = half.get(`${b},${a}`); if (o === undefined) continue;
    const n1 = tn(t), n2 = tn(o); if (dot(n1, n2) > cmin) continue;
    const third = (tt: number) => { for (let k = 0; k < 3; k++) { const v = id[indices[tt * 3 + k]]; if (v !== a && v !== b) return pts[v]; } return pts[a]; };
    out.push({ a: pts[a], b: pts[b], n1, n2, o1: third(t), o2: third(o) });
  }
  return out;
}
/** Kenarları zincire bağlar (uç uca, az dönen); seçim ve yuvarlatma bu zincirlerle yapılır. */
export function chains(edges: Edge[], maxTurn = 40): { pts: P3[]; closed: boolean }[] {
  const key = (p: P3) => `${Math.round(p[0] * 1e3)},${Math.round(p[1] * 1e3)},${Math.round(p[2] * 1e3)}`, at = new Map<string, number[]>();
  edges.forEach((e, i) => { for (const p of [e.a, e.b]) { const k = key(p), l = at.get(k); if (l) l.push(i); else at.set(k, [i]); } });
  const used = new Set<number>(), out: { pts: P3[]; closed: boolean }[] = [], cmax = Math.cos(maxTurn * Math.PI / 180);
  const step = (pts: P3[]) => { // zinciri son noktadan uzat
    for (;;) {
      const end = pts[pts.length - 1], prev = pts[pts.length - 2], l = at.get(key(end)) ?? [], d0 = unit(sub(end, prev));
      const cand = l.filter(i => !used.has(i)); if (cand.length !== 1 || l.length > 2) return;
      const e = edges[cand[0]], nx = key(e.a) === key(end) ? e.b : e.a; if (dot(d0, unit(sub(nx, end))) < cmax) return;
      used.add(cand[0]); pts.push(nx);
    }
  };
  edges.forEach((e, i) => {
    if (used.has(i)) return; used.add(i);
    const fwd: P3[] = [e.a, e.b]; step(fwd); const back: P3[] = [e.b, e.a]; step(back);
    const pts = [...back.slice(2).reverse(), ...fwd], closed = pts.length > 3 && key(pts[0]) === key(pts[pts.length - 1]);
    out.push({ pts: closed ? pts.slice(0, -1) : pts, closed });
  });
  return out;
}

/** Kenar kesiti (kenara dik düzlemde): yuvarlatmada değişecek bölge; w: kama yönü dışına taşma. */
function cornerPoly(t1: P3, t2: P3, u: P3, v: P3, r: number, kind: 'round' | 'chamfer'): P2[] | null {
  const to = (p: P3): P2 => [dot(p, u), dot(p, v)], c = Math.max(-1, Math.min(1, dot(t1, t2))), phi = Math.acos(c);
  if (phi < 0.05 || phi > Math.PI - 0.02) return null;
  const w1 = unit(sub(t2, mul(t1, c))), w2 = unit(sub(t1, mul(t2, c))), d = 0.02; // w: yüzden kamanın içine
  let core: P3[];
  if (kind === 'chamfer') core = [mul(t1, r), mul(t2, r)];
  else {
    const half = phi / 2, tl = r / Math.tan(half), cen = mul(unit(add(t1, t2)), r / Math.sin(half)), T1 = mul(t1, tl), T2 = mul(t2, tl);
    const a0 = sub(T1, cen), a1 = sub(T2, cen), n = Math.max(4, Math.ceil((Math.PI - phi) / (Math.PI / 24))), ax = unit(cross(a0, a1));
    core = [];
    for (let i = 0; i <= n; i++) { const s = i / n, ang = s * Math.acos(Math.max(-1, Math.min(1, dot(unit(a0), unit(a1))))), q = add(mul(a0, Math.cos(ang)), mul(cross(ax, a0), Math.sin(ang))); core.push(add(cen, q)); }
  }
  const T1 = core[0], T2 = core[core.length - 1];
  const poly3: P3[] = [mul(add(w1, w2), -d), add(T1, mul(w1, -d)), ...core, add(T2, mul(w2, -d))];
  return poly3.map(to);
}

/** Seçili kenar zincirlerini yuvarlatır ya da pah kırar. Dış kenarda malzeme alır, iç kenarda ekler. */
export function filletEdges(wasm: ManifoldToplevel, m: Manifold, picks: { pts: P3[]; closed: boolean }[], r: number, kind: 'round' | 'chamfer'): { m: Manifold; missed: number } {
  const g = m.getMesh(), edges = featureEdges(g.vertProperties, g.triVerts, 10, g.numProp);
  const key = (p: P3) => `${Math.round(p[0] * 1e3)},${Math.round(p[1] * 1e3)},${Math.round(p[2] * 1e3)}`, byKey = new Map<string, Edge>();
  for (const e of edges) { byKey.set(key(e.a) + '|' + key(e.b), e); byKey.set(key(e.b) + '|' + key(e.a), e); }
  const cut: Manifold[] = [], fill: Manifold[] = []; let missed = 0;
  const frame = (e: Edge, a: P3, b: P3) => {
    const dir = unit(sub(b, a)), side = (n: P3, o: P3) => { let t = unit(cross(n, dir)); if (dot(sub(o, a), t) < 0) t = mul(t, -1); return t; };
    const t1 = side(e.n1, e.o1), t2 = side(e.n2, e.o2), convex = dot(t2, e.n1) < 0, u = t1, v = unit(cross(dir, t1));
    return { dir, t1, t2, convex, u, v };
  };
  for (const ch of picks) {
    const segs: [P3, P3][] = []; for (let i = 0; i + 1 < ch.pts.length; i++) segs.push([ch.pts[i], ch.pts[i + 1]]); if (ch.closed) segs.push([ch.pts[ch.pts.length - 1], ch.pts[0]]);
    const circ = ch.closed && ch.pts.length >= 12 ? fitCircle(ch.pts) : null;
    if (circ) { // tam daire: kesit döndürülür (dikişsiz)
      const [a, b] = segs[0], e = byKey.get(key(a) + '|' + key(b)); if (!e) { missed++; continue; }
      const f = frame(e, a, b), poly = cornerPoly(f.t1, f.t2, f.u, f.v, r, kind); if (!poly) continue;
      const mid = mul(add(a, b), 0.5), rho = unit(sub(sub(mid, circ.c), mul(circ.n, dot(sub(mid, circ.c), circ.n)))), R0 = dot(sub(mid, circ.c), rho), h0 = dot(sub(mid, circ.c), circ.n);
      const prof = poly.map(([x, y]): P2 => { const q = add(mul(f.u, x), mul(f.v, y)); return [R0 + dot(q, rho), h0 + dot(q, circ.n)]; });
      if (prof.some(p => p[0] <= 0)) { missed++; continue; }
      const cs = wasm.CrossSection.ofPolygons([prof], 'NonZero'), rv = cs.revolve(Math.max(48, ch.pts.length * 2)); cs.delete();
      const X = rho, Z = circ.n, Y = cross(Z, X), M: Mat4 = [X[0], X[1], X[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, circ.c[0], circ.c[1], circ.c[2], 1];
      const placed = rv.transform(M); rv.delete(); (f.convex ? cut : fill).push(placed); continue;
    }
    const ext = ch.pts.length > 2 ? r * 0.35 : 0.002;
    for (const [a, b] of segs) {
      const e = byKey.get(key(a) + '|' + key(b)); if (!e) { missed++; continue; }
      const f = frame(e, a, b), poly = cornerPoly(f.t1, f.t2, f.u, f.v, r, kind), L = len(sub(b, a)); if (!poly || L < 1e-6) continue;
      const cs = wasm.CrossSection.ofPolygons([poly], 'NonZero'), pr = cs.extrude(L + 2 * ext); cs.delete();
      const o = sub(a, mul(f.dir, ext)), M: Mat4 = [f.u[0], f.u[1], f.u[2], 0, f.v[0], f.v[1], f.v[2], 0, f.dir[0], f.dir[1], f.dir[2], 0, o[0], o[1], o[2], 1];
      const placed = pr.transform(M); pr.delete(); (f.convex ? cut : fill).push(placed);
    }
  }
  let out = m.translate([0, 0, 0]);
  if (cut.length) { const u = wasm.Manifold.union(cut), n = out.subtract(u); out.delete(); u.delete(); out = n; }
  if (fill.length) { const u = wasm.Manifold.union(fill), n = out.add(u); out.delete(); u.delete(); out = n; }
  cut.forEach(x => x.delete()); fill.forEach(x => x.delete());
  return { m: out, missed };
}
/** Düzlemsel çember (merkez, normal, yarıçap); değilse null. */
export function fitCircle(pts: P3[]): { c: P3; n: P3; r: number } | null {
  const c0 = mul(pts.reduce((s, p) => add(s, p), [0, 0, 0] as P3), 1 / pts.length);
  let n: P3 = [0, 0, 0]; for (let i = 0; i < pts.length; i++) n = add(n, cross(sub(pts[i], c0), sub(pts[(i + 1) % pts.length], c0))); n = unit(n);
  if (len(n) < 0.5) return null;
  const dists = pts.map(p => len(sub(sub(p, c0), mul(n, dot(sub(p, c0), n))))), r = dists.reduce((s, x) => s + x, 0) / dists.length;
  if (pts.some(p => Math.abs(dot(sub(p, c0), n)) > 0.01 * r + 0.01) || dists.some(d => Math.abs(d - r) > 0.02 * r + 0.02)) return null;
  return { c: c0, n, r };
}

/** Gerçek et kalınlığı: içten t mm geri çekilmiş gövde çıkarılır; open: üst ya da alt ağzı açık. */
export function shell(wasm: ManifoldToplevel, m: Manifold, t: number, open: string): Manifold {
  const ball = wasm.Manifold.sphere(t, Math.max(12, Math.min(24, Math.round(t * 6))));
  let inner = m.minkowskiDifference(ball); ball.delete();
  if (inner.isEmpty()) { inner.delete(); throw new Error('Et kalınlığı şekle göre çok büyük'); }
  if (open === 'top' || open === 'bottom') {
    const b = inner.boundingBox(), mb = m.boundingBox(), top = open === 'top', z = top ? b.max[2] - 0.01 : b.min[2] + 0.01, sl = inner.slice(z);
    if (!sl.isEmpty()) { const H = (top ? mb.max[2] - z : z - mb.min[2]) + 1, col = sl.extrude(H).translate([0, 0, top ? z : z - H]), u = inner.add(col); col.delete(); inner.delete(); inner = u; }
    sl.delete();
  }
  const r = m.subtract(inner); inner.delete(); return r;
}

/** Gyroid kafes: wall > 0 ise dış kabuk kalır, içi kafes olur; wall = 0 ise yalnız kafes. */
export function lattice(wasm: ManifoldToplevel, m: Manifold, cell: number, thick: number, wall: number): Manifold {
  const b = m.boundingBox(), k = 2 * Math.PI / cell, half = Math.max(0.05, Math.min(1.2, thick * k * 0.75));
  const pad = cell * 0.25, box = { min: [b.min[0] - pad, b.min[1] - pad, b.min[2] - pad] as P3, max: [b.max[0] + pad, b.max[1] + pad, b.max[2] + pad] as P3 };
  const cells = (box.max[0] - box.min[0]) * (box.max[1] - box.min[1]) * (box.max[2] - box.min[2]) / (cell * cell * cell);
  if (cells > 6000) throw new Error('Kafes çok sık: hücre boyunu büyüt');
  const gy = wasm.Manifold.levelSet(p => { const x = p[0] * k, y = p[1] * k, z = p[2] * k; return half - Math.abs(Math.sin(x) * Math.cos(y) + Math.sin(y) * Math.cos(z) + Math.sin(z) * Math.cos(x)); }, box, cell / 10, 0);
  if (wall <= 0) { const r = gy.intersect(m); gy.delete(); return r; }
  const ball = wasm.Manifold.sphere(wall, 12), inner = m.minkowskiDifference(ball); ball.delete();
  const core = gy.intersect(inner), skin = m.subtract(inner), r = skin.add(core); [gy, inner, core, skin].forEach(x => x.delete());
  return r;
}

/** Vida dişi kesici (delik olarak kullanılır): dış diş için oluk, iç diş için dişli çubuk. Z = 0..len, eksen Z. */
export function threadCutter(wasm: ManifoldToplevel, d: number, pitch: number, length: number, internal: boolean, gap: number): Manifold {
  const rod = (dd: number) => {
    const depth = pitch * 0.6, n = 60, pts: P2[] = Array.from({ length: n }, (_, i) => { const u = i / n, tri = Math.abs(2 * u - 1), r = dd / 2 - depth * Math.min(1, Math.max(0, (tri - 0.12) / 0.76)); return [r * Math.cos(u * 2 * Math.PI), r * Math.sin(u * 2 * Math.PI)]; });
    const cs = wasm.CrossSection.ofPolygons([pts], 'Positive'), m = cs.extrude(length, Math.max(2, Math.ceil(length / pitch * 24)), 360 * length / pitch); cs.delete(); return m;
  };
  if (internal) return rod(d + 2 * gap);
  const r = rod(d - 2 * gap), c = wasm.Manifold.cylinder(length, d / 2 + 1, d / 2 + 1, 96), g = c.subtract(r); c.delete(); r.delete(); return g;
}

/** Gri tonlu ızgaradan kabartma / litofan: values 0..255 (satır satır), w mm genişlik; lith: koyu kalın. */
/** Beyaz PLA'nın ışık sönümü (1/mm, yaklaşık): litofan kalınlığı geçen ışık resmin parlaklığına orantılı olacak şekilde seçilir. */
export const LITHO_K = 1.1;
/** Parlaklık (0..1, sRGB) → kalınlık: litofan Beer–Lambert ile (orta tonlar korunur), kabartma doğrusal. */
export function grayToT(v: number, tMin: number, tMax: number, lith: boolean) {
  if (!lith) return tMin + (tMax - tMin) * v;
  const lin = v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92, a = Math.exp(-LITHO_K * (tMax - tMin));
  return tMin - Math.log(a + (1 - a) * lin) / LITHO_K;
}
export function heightmap(wasm: ManifoldToplevel, gw: number, gh: number, values: Uint8Array, w: number, tMin: number, tMax: number, lith: boolean, frame: number): Manifold {
  const step = w / (gw - 1), H = (i: number, j: number) => grayToT(values[j * gw + i] / 255, tMin, tMax, lith);
  const nx = gw + (frame > 0 ? 2 : 0), ny = gh + (frame > 0 ? 2 : 0), off = frame > 0 ? 1 : 0;
  const X = (i: number) => frame > 0 ? (i === 0 ? -frame : i === nx - 1 ? w + frame : (i - 1) * step) : i * step;
  const Y = (j: number) => frame > 0 ? (j === 0 ? -frame : j === ny - 1 ? (gh - 1) * step + frame : (j - 1) * step) : j * step;
  const Z = (i: number, j: number) => { if (frame > 0 && (i === 0 || j === 0 || i === nx - 1 || j === ny - 1)) return tMax; return H(Math.min(gw - 1, Math.max(0, i - off)), Math.min(gh - 1, Math.max(0, j - off))); };
  const top = nx * ny, pos = new Float32Array(top * 2 * 3), tri: number[] = [], hgt = (gh - 1) * step;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = X(i) - w / 2, y = hgt / 2 - Y(j); pos.set([x, y, Z(i, j)], k * 3); pos.set([x, y, 0], (top + k) * 3); }
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; tri.push(a, c, b, b, c, d); }
  // alt yüz düz: yalnız çevre köşeleriyle üçgenlenir
  const ring: number[] = []; for (let i = 0; i < nx; i++) ring.push(i); for (let j = 1; j < ny; j++) ring.push(j * nx + nx - 1); for (let i = nx - 2; i >= 0; i--) ring.push((ny - 1) * nx + i); for (let j = ny - 2; j > 0; j--) ring.push(j * nx);
  for (const [a, b, c] of earClip(ring.map(k => [pos[k * 3], pos[k * 3 + 1]] as P2))) tri.push(top + ring[a], top + ring[b], top + ring[c]);
  const wall = (a: number, b: number) => tri.push(a, b, top + b, a, top + b, top + a);
  for (let i = 0; i + 1 < nx; i++) { wall(i, i + 1); wall((ny - 1) * nx + i + 1, (ny - 1) * nx + i); }
  for (let j = 0; j + 1 < ny; j++) { wall((j + 1) * nx, j * nx); wall(j * nx + nx - 1, (j + 1) * nx + nx - 1); }
  return meshSolid(wasm, pos, tri);
}
/** Üçgen listesinden gövde; yüzler içe bakıyorsa çevrilir. */
export function meshSolid(wasm: ManifoldToplevel, pos: Float32Array, tri: number[]): Manifold {
  const idx = new Uint32Array(tri); let vol = 0;
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3; vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); }
  if (vol < 0) for (let t = 0; t < idx.length; t += 3) { const x = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = x; }
  return new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: pos, triVerts: idx }));
}
/** Kabartma verisi: "gray:W:H:<base64>". */
export function parseGray(s: string): { w: number; h: number; v: Uint8Array } {
  const m = /^gray:(\d+):(\d+):(.*)$/s.exec(s); if (!m) throw new Error('Resim verisi yok');
  const w = +m[1], h = +m[2], bin = typeof atob === 'function' ? atob(m[3]) : Buffer.from(m[3], 'base64').toString('binary'), v = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) v[i] = bin.charCodeAt(i);
  if (v.length !== w * h || w < 2 || h < 2) throw new Error('Resim verisi bozuk');
  return { w, h, v };
}
