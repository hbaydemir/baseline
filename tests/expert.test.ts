import { expect, test } from 'vitest';
import { apply, newDoc, type Command } from '../src/core/doc';
import { featureEdges, chains, filletEdges, shell } from '../src/core/solidops';
import { conePoint, spherePoint, fitCone, fitSphere } from '../src/core/cylfit';
import { kernel } from '../tools/node';

const k = await kernel(), W = k.wasm;
const make = (cmds: Command[]) => { const { doc } = apply(newDoc(), cmds, k.bounds); return k.build(doc); };
const vol = (cmds: Command[]) => { const b = make(cmds)[0]; if (b.error) throw new Error(b.error); return b.volume; };

test('Döndürerek oluştur: dikdörtgen profil silindir verir; açı yarısı hacmin yarısı', () => {
  const svg = '<svg><path d="M0 0H10V-20H0Z"/></svg>'; // yarıçap 10, yükseklik 20
  const full = vol([{ op: 'add', type: 'revolve', params: { svg, seg: 128 } }]);
  expect(full).toBeCloseTo(Math.PI * 100 * 20, -1);
  expect(vol([{ op: 'add', type: 'revolve', params: { svg, seg: 128, angle: 180 } }])).toBeCloseTo(full / 2, -1);
  expect(make([{ op: 'add', type: 'revolve', params: { svg: '<svg><path d="M-10 0H-2V-5H-10Z"/></svg>' } }])[0].error).toBeTruthy();
});
test('Yol boyunca süpür: düz yolda kare profil kutu olur; kapalı yolda halka', () => {
  const sq = '<svg><path d="M-2 -2H2V2H-2Z"/></svg>';
  expect(vol([{ op: 'add', type: 'sweep', params: { svg: sq, path: '<svg><path d="M0 0H30" fill="none" stroke="#000"/></svg>' } }])).toBeCloseTo(16 * 30, 0);
  const ring = vol([{ op: 'add', type: 'sweep', params: { svg: sq, path: '<svg><path d="M-20 -20H20V20H-20Z" fill="none" stroke="#000"/></svg>' } }]);
  expect(ring).toBeCloseTo(16 * 160, -1); // gönye köşeler: orta çizgi boyu × kesit
});
test('Kesitler arası geçiş: kareden kareye aynı kesit prizma; kareden daireye arada', () => {
  const sq = '<svg><path d="M-10 -10H10V10H-10Z"/></svg>';
  expect(vol([{ op: 'add', type: 'loft', params: { svg: sq, svg2: sq, h: 10 } }])).toBeCloseTo(4000, -1);
  const v = vol([{ op: 'add', type: 'loft', params: { svg: sq, h: 10 } }]); // üst: çap 16 daire
  expect(v).toBeGreaterThan(Math.PI * 64 * 10); expect(v).toBeLessThan(4000);
  expect(vol([{ op: 'add', type: 'loft', params: { svg: sq, svg2: sq, h: 10, twist: 45 } }])).toBeGreaterThan(3500);
});
test('Kenar yuvarlatma ve pah: kutunun bir kenarından doğru hacim gider, iç köşeye malzeme eklenir', () => {
  const box = W.Manifold.cube([20, 20, 20]), edge = { pts: [[0, 0, 0], [0, 0, 20]] as [number, number, number][], closed: false };
  const r = filletEdges(W, box, [edge], 2, 'round'); expect(r.missed).toBe(0);
  expect(8000 - r.m.volume()).toBeCloseTo((1 - Math.PI / 4) * 4 * 20, 0);
  const c = filletEdges(W, box, [edge], 2, 'chamfer'); expect(8000 - c.m.volume()).toBeCloseTo(2 * 20, 0);
  // L biçimi: iç köşe (concave) dolar
  const L = W.Manifold.union([W.Manifold.cube([20, 5, 10]), W.Manifold.cube([5, 20, 10])]), inner = { pts: [[5, 5, 0], [5, 5, 10]] as [number, number, number][], closed: false };
  const f = filletEdges(W, L, [inner], 2, 'round'); expect(f.missed).toBe(0); expect(f.m.volume() - L.volume()).toBeCloseTo((1 - Math.PI / 4) * 4 * 10, 0);
  // silindir üst çemberi: dikişsiz döndürme ile
  const cyl = W.Manifold.cylinder(10, 10, 10, 64), top = chains(featureEdges(cyl.getMesh().vertProperties, cyl.getMesh().triVerts, 30)).find(ch => ch.closed && ch.pts.every(p => Math.abs(p[2] - 10) < 1e-6))!;
  const cf = filletEdges(W, cyl, [top], 1, 'round'); expect(cf.missed).toBe(0); expect(cf.m.volume()).toBeLessThan(cyl.volume() - 1); expect(cf.m.volume()).toBeGreaterThan(cyl.volume() - 20);
  [box, r.m, c.m, L, f.m, cyl, cf.m].forEach(x => x.delete());
});
test('Kenar zincirleri: kutuda 12 düz kenar', () => {
  const box = W.Manifold.cube([10, 10, 10]), g = box.getMesh();
  expect(chains(featureEdges(g.vertProperties, g.triVerts, 30)).length).toBe(12); box.delete();
});
test('Gerçek et kalınlığı: kutuda iç boşluk t kadar içeride; üstü açık seçeneği', () => {
  const box = W.Manifold.cube([20, 20, 20]), s = shell(W, box, 2, 'none');
  expect(s.volume()).toBeCloseTo(8000 - 16 ** 3, -2);
  const o = shell(W, box, 2, 'top'); expect(o.volume()).toBeLessThan(s.volume()); expect(o.volume()).toBeCloseTo(8000 - 16 * 16 * 18, -2);
  [box, s, o].forEach(x => x.delete());
});
test('Efektler belgede çalışır: et kalınlığı, kafes, kenar yuvarlatma', () => {
  const base: Command = { op: 'add', type: 'box', params: { w: 20, d: 20, h: 20 } };
  expect(vol([{ ...base, effects: [{ type: 'shell', params: { t: 2 } }] }])).toBeCloseTo(8000 - 16 ** 3, -2);
  const lat = vol([{ ...base, effects: [{ type: 'lattice', params: { cell: 10, thick: 1, wall: 1.5 } }] }]); expect(lat).toBeGreaterThan(8000 - 17 ** 3); expect(lat).toBeLessThan(8000);
  const edges = JSON.stringify([{ pts: [[-10, -10, 0], [-10, -10, 20]], closed: false }]);
  expect(8000 - vol([{ ...base, effects: [{ type: 'fillet', params: { r: 2, kind: 'chamfer', edges } }] }])).toBeCloseTo(40, 0);
});
test('Diş açma kesicisi ve resimden kabartma', () => {
  const ext = make([{ op: 'add', type: 'cylinder', id: 'c', params: { dia: 10, top: 10, h: 10 } }, { op: 'add', type: 'threadCut', id: 't', params: { d: 10, pitch: 1.5, len: 10 } }, { op: 'group', ids: ['c', 't'], mode: 'fused' }])[0];
  expect(ext.error).toBeUndefined(); expect(ext.volume).toBeLessThan(Math.PI * 25 * 10); expect(ext.volume).toBeGreaterThan(Math.PI * 16 * 10);
  const px = new Uint8Array(16).map((_, i) => (i % 4) * 80), data = 'gray:4:4:' + Buffer.from(px).toString('base64');
  const { doc } = apply(newDoc(), [{ op: 'asset', id: 'img', data }, { op: 'add', type: 'heightmap', params: { asset: 'img', w: 30, tmin: 1, tmax: 3 } }], k.bounds);
  const hm = k.build(doc)[0]; expect(hm.error).toBeUndefined(); expect(hm.volume).toBeGreaterThan(30 * 30 * 1); expect(hm.volume).toBeLessThan(30 * 30 * 3);
});
test('Koni ve küre: tanıma ve sarma eşlemesi', () => {
  const p = [0, 0, 0.2]; conePoint(p, 20, 0.3, 1, 0.2); expect(p[0]).toBeCloseTo(0, 6); expect(p[1]).toBeCloseTo(0, 6); expect(p[2]).toBeCloseTo(0.2, 6);
  const q = [0, 0, 0.2]; spherePoint(q, 10, 0.2); expect(q).toEqual([0, 0, 0.2]);
  const cone = W.Manifold.cylinder(20, 15, 5, 64), g = cone.getMesh(), side: { a: [number, number, number]; b: [number, number, number]; c: [number, number, number] }[] = [];
  for (let t = 0; t < g.triVerts.length; t += 3) { const v = [0, 1, 2].map(i => [...g.vertProperties.slice(g.triVerts[t + i] * 3, g.triVerts[t + i] * 3 + 3)] as [number, number, number]); if (v.some(x => Math.abs(x[2]) > 1e-6 && Math.abs(x[2] - 20) > 1e-6) || !v.every(x => Math.abs(x[2]) < 1e-6 || Math.abs(x[2] - 20) < 1e-6) || new Set(v.map(x => x[2])).size > 1) side.push({ a: v[0], b: v[1], c: v[2] }); }
  const fc = fitCone(side)!; expect(fc).not.toBeNull(); expect(fc.alpha).toBeCloseTo(Math.atan(10 / 20), 2); expect(fc.apex[2]).toBeCloseTo(30, 0); expect(fc.full).toBe(true);
  const sph = W.Manifold.sphere(12, 48), sg = sph.getMesh(), st: typeof side = [];
  for (let t = 0; t < sg.triVerts.length; t += 3) { const v = [0, 1, 2].map(i => [...sg.vertProperties.slice(sg.triVerts[t + i] * 3, sg.triVerts[t + i] * 3 + 3)] as [number, number, number]); st.push({ a: v[0], b: v[1], c: v[2] }); }
  const fs = fitSphere(st)!; expect(fs.r).toBeCloseTo(12, 0); cone.delete(); sph.delete();
});
import { toStep } from '../src/core/export';
import { createRequire } from 'node:module';
test('STEP: dışa verilen dosyayı OpenCascade okur, üçgen sayısı ve ölçü korunur', async () => {
  const built = make([{ op: 'add', type: 'cylinder', params: { dia: 20, top: 20, h: 10, seg: 32 } }]), text = toStep(built, 'deneme');
  expect(text.startsWith('ISO-10303-21;')).toBe(true);
  const occt = await createRequire(import.meta.url)('occt-import-js')(), r = occt.ReadStepFile(new TextEncoder().encode(text), null);
  expect(r.success).toBe(true);
  const tris = r.meshes.reduce((s: number, m: { index: { array: number[] } }) => s + m.index.array.length / 3, 0); expect(tris).toBe(built[0].parts[0].indices.length / 3);
  const xs = r.meshes.flatMap((m: { attributes: { position: { array: number[] } } }) => m.attributes.position.array.filter((_: number, i: number) => i % 3 === 0));
  expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(20, 1);
});
import { solve, consError, segLen, cornerAngle } from '../src/app/sketchSolve';
test('Ölçülü çizim: boy, yatay / dikey, açı, eşit ve dik kısıtları çözülür', () => {
  const quad = { closed: true, pts: [{ x: 0, y: 0 }, { x: 31, y: 2 }, { x: 29, y: 18 }, { x: -1, y: 21 }] };
  const cons = [{ k: 'h' as const, s: 0 }, { k: 'v' as const, s: 1 }, { k: 'h' as const, s: 2 }, { k: 'v' as const, s: 3 }, { k: 'len' as const, s: 0, v: 40 }, { k: 'len' as const, s: 1, v: 25 }];
  const r = solve(quad, cons, [0]); expect(consError(r, cons)).toBeLessThan(1e-5);
  expect(segLen(r, 0)).toBeCloseTo(40, 4); expect(segLen(r, 1)).toBeCloseTo(25, 4); expect(cornerAngle(r, 1)).toBeCloseTo(90, 3);
  expect(r.pts[0]).toEqual({ x: 0, y: 0 }); // sabit nokta yerinde
  const tri = { closed: true, pts: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 4, y: 7 }] }, c2 = [{ k: 'eq' as const, s: 0, s2: 1 }, { k: 'eq' as const, s: 1, s2: 2 }, { k: 'len' as const, s: 0, v: 10 }];
  const t2 = solve(tri, c2, [0]); expect(segLen(t2, 2)).toBeCloseTo(10, 3); expect(cornerAngle(t2, 1)).toBeCloseTo(60, 2);
  const L = solve({ closed: false, pts: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 13, y: 9 }] }, [{ k: 'perp', s: 0, s2: 1 }], [0, 1]); expect(cornerAngle(L, 1)).toBeCloseTo(90, 3);
});
