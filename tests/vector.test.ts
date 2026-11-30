import { expect, test } from 'vitest';
import * as V from '../src/app/vector';
import * as O from '../src/app/vectorOps';
import { kernel } from '../tools/node';

const W = (await kernel()).wasm;
const sq = (x: number, y: number, s = 10): V.Item => ({ id: V.newId(), subs: [V.rectSub(x, y, s, s)], fill: '#ff0000', stroke: null, sw: 0, even: false });
const area = (it: V.Item) => { const c = O.toCS(W, it), a = c.area(); c.delete(); return a; };

test('Corel şekillendirme işlemleri', () => {
  const a = sq(0, 0), b = sq(5, 5); // b önde; ortak alan 25 mm²
  const weld = O.shapeOp(W, [a, b], b.id, 'weld');
  expect(area(weld.add[0])).toBeCloseTo(175, 1); expect(weld.remove.sort()).toEqual([a.id, b.id].sort());
  const trim = O.shapeOp(W, [a, b], a.id, 'trim'); // hedef a: a'dan b oyulur, b kalır
  expect(area(trim.add[0])).toBeCloseTo(75, 1); expect(trim.remove).toEqual([a.id]);
  const x = O.shapeOp(W, [a, b], b.id, 'intersect');
  expect(area(x.add[0])).toBeCloseTo(25, 1); expect(x.remove).toEqual([]);
  const fmb = O.shapeOp(W, [a, b], a.id, 'frontMinusBack'); // öndeki b kalır
  expect(area(fmb.add[0])).toBeCloseTo(75, 1); expect(fmb.add[0].fill).toBe(b.fill); expect(fmb.remove.length).toBe(2);
  const bmf = O.shapeOp(W, [a, b], b.id, 'backMinusFront');
  expect(area(bmf.add[0])).toBeCloseTo(75, 1);
  const bd = O.shapeOp(W, [a, b], b.id, 'boundary');
  expect(bd.add[0].fill).toBeNull(); expect(bd.add[0].stroke).toBeTruthy(); expect(bd.remove).toEqual([]);
});

test('Zarf bükme düz kenarları da büker, köşeler sivri kalır', () => {
  const s = V.warpSub(V.rectSub(0, 0, 100, 20), (x, y) => [x, y + 5 * Math.sin(x / 100 * 2 * Math.PI)], 100 / 48);
  expect(s.pts.length).toBeGreaterThan(40);
  const c = s.pts[0]; expect(c.ix).not.toBeUndefined(); // köşe: tutamaçlar komşuya doğru (düz çıkış)
  expect(Math.abs(c.ix! - c.x) + Math.abs(c.iy! - c.y)).toBeGreaterThan(0);
});

import * as Fx from '../src/app/vectorFx';
test('Canlı efektler: zarf kaldırılınca şekil geri gelir, taşınınca birlikte taşınır', () => {
  const it = sq(0, 0, 20), e = Fx.envPreset(Fx.envNew(it.subs)!, 'arc', 0.6), bent = Fx.regeo({ ...it, fx: { env: e } });
  expect(V.bounds([bent])!.y0).toBeLessThan(-1); // kavis yukarı kabarır
  const back = Fx.dropFx(bent, 'env'); expect(back.fx).toBeUndefined(); expect(back.subs).toEqual(it.subs);
  const moved = V.mapItem(bent, (x, y) => [x + 100, y]);
  expect(Fx.regeo(moved).subs[0].pts[0].x).toBeCloseTo(bent.subs[0].pts[0].x + 100, 6);
});
test('Blok gölge ve kontür dışa aktarmada ayrı nesne olur', () => {
  const it: V.Item = { ...sq(0, 0), fx: { block: { dx: 5, dy: 5, color: '#000000' }, contour: { dist: 1, steps: 2, dir: 'out', join: 'Miter', color: '#ff0000', filled: false } } };
  const out = Fx.withFx(W, [it]);
  expect(out.length).toBe(4); // blok gölge + nesne + 2 kontür
  expect(area(out[0])).toBeCloseTo(100, 0); // süpürülen altıgen 200 mm² − kare 100 mm²
});
test('Bozma: girdap ve itme şekli değiştirir, kaynak saklı', () => {
  const it = sq(0, 0, 20), tw = Fx.regeo({ ...it, fx: { distort: { src: it.subs, kind: 'twist', amt: 90, freq: 8, c: [10, 10] } } });
  expect(tw.subs[0].pts.length).toBeGreaterThan(4); expect(Fx.dropFx(tw, 'distort').subs).toEqual(it.subs);
});

import * as IO from '../src/app/vectorIO';
test('SVG dışa aktarma: gölge, iç gölge ve geçişli şeffaflık yazılır', () => {
  const it: V.Item = { ...sq(0, 0), shadow: { dx: 2, dy: 2, blur: 1, color: '#000000', opacity: 0.5, persp: true }, fx: { inner: { dx: 1, dy: 1, size: 1, color: '#000000', opacity: 0.5 }, transp: { a: [0, 0], b: [10, 0], from: 0, to: 1 }, block: { dx: 3, dy: 3, color: '#333333' } } };
  const svg = IO.exportSvg(Fx.withFx(W, [it]), { free: true });
  expect(svg).toContain('feGaussianBlur'); expect(svg).toContain('mask="url(#tm'); expect(svg).toContain('clip-path="url(#ic'); expect(svg).toContain('#333333');
});

import * as Br from '../src/app/vectorBrush';
test('Fırça: hazır profil, kaligrafi ve basınç kapalı şekil verir; püskürtme kopyalar dizer', () => {
  const pts: V.V[] = Array.from({ length: 30 }, (_, i) => [i * 2, Math.sin(i / 5) * 10]);
  for (const mode of ['preset', 'calli', 'pressure'] as const) {
    const subs = Br.brushStroke(W, pts, pts.map(() => 0.5), { ...Br.BRUSH0, mode, w: 4 });
    expect(subs.length).toBeGreaterThan(0); expect(subs.every(s => s.closed)).toBe(true);
    const b = V.bounds([{ id: 0, subs, fill: '#000', stroke: null, sw: 0, even: false }])!; expect(b.x1 - b.x0).toBeGreaterThan(55);
  }
  const sp = Br.sprayItems(pts, { ...Br.BRUSH0, mode: 'spray', spray: { ...Br.BRUSH0.spray, gap: 10 } }, [V.rectSub(0, 0, 1, 1)], { fill: '#f00', stroke: null, sw: 0, even: false });
  expect(sp.length).toBeGreaterThan(4); expect(new Set(sp.map(q => q.group)).size).toBe(1);
});

import * as Fx2 from '../src/app/vectorFx';
test('Köşeler: dört köşe ayrı ölçü, kaldırınca dikdörtgen geri gelir', () => {
  const r = sq(0, 0, 20), c: V.CornerFx = { src: r.subs, r: [5, 0, 0, 0], kind: 'round', lock: false };
  const one = Fx2.regeo({ ...r, fx: { corners: c } }); expect(one.subs[0].pts.length).toBe(5); // yalnız sol üst köşe ikiye bölünür
  const all = Fx2.regeo({ ...r, fx: { corners: { ...c, lock: true, kind: 'chamfer' } } }); expect(all.subs[0].pts.length).toBe(8);
  expect(area(all)).toBeCloseTo(400 - 4 * 12.5, 0);
  expect(Fx2.dropFx(all, 'corners').subs).toEqual(r.subs);
});
test('Yola oturt: kapalı yolda konum başa sarar, uzaklık harfleri yoldan ayırır', () => {
  const pts: V.V[] = [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]];
  const a = O.projectPath(pts, 10.5, 5); expect(a.s).toBeCloseTo(15, 5);
  expect(O.along(pts, 45).p[0]).toBeCloseTo(O.along(pts, 5).p[0], 5);
});

test('Orantısız ölçek, eğme ve aynalama yazıyı yazı olarak bırakır', async () => {
  const k = await kernel(), t: V.TextMeta = { value: 'Ab', size: 10, font: '', x: 0, y: 0 };
  const it: V.Item = { id: 1, subs: O.layoutText(k, t).subs, fill: '#000', stroke: null, sw: 0, even: false, text: t };
  const b0 = V.bounds([it])!, s = V.linearItem(it, [2, 0, 0, 1], 0, 0);
  expect(s.text?.tm).toBeDefined();
  const b1 = V.bounds([s])!; expect(b1.x1 - b1.x0).toBeCloseTo((b0.x1 - b0.x0) * 2, 3); expect(b1.y1 - b1.y0).toBeCloseTo(b0.y1 - b0.y0, 3);
  // yeniden dizilince (yazı düzenlenince) aynı geometri çıkar
  const re = V.bounds([{ ...s, subs: O.layoutText(k, s.text!).subs }])!; expect(re.x1 - re.x0).toBeCloseTo(b1.x1 - b1.x0, 3);
  // döndürülmüş orantısız yazı: döndürme matrisi tutarlı kalır
  const r = V.rotateItem(s, 30, 0, 0), rb = V.bounds([{ ...r, subs: O.layoutText(k, r.text!).subs }])!, gb = V.bounds([r])!;
  expect(rb.x0).toBeCloseTo(gb.x0, 3); expect(rb.y1).toBeCloseTo(gb.y1, 3);
  expect(V.linearItem(V.linearItem(it, [-1, 0, 0, 1], 0, 0), [-1, 0, 0, 1], 0, 0).text?.tm).toBeUndefined();
});

import { fitCylinder, wrapPoint } from '../src/core/cylfit';
type T3 = [number, number, number];
/** Yan yüzü üçgenlenmiş silindir (eksen Z, merkez cx,cy), a0..a1 açı aralığı. */
const cylTris = (r: number, h: number, seg: number, a0 = 0, a1 = 2 * Math.PI, cx = 5, cy = -3) => {
  const out: { a: T3; b: T3; c: T3 }[] = [], P = (a: number, z: number): T3 => [cx + r * Math.cos(a), cy + r * Math.sin(a), z];
  for (let i = 0; i < seg; i++) { const u = a0 + (a1 - a0) * i / seg, w = a0 + (a1 - a0) * (i + 1) / seg; out.push({ a: P(u, 0), b: P(w, 0), c: P(w, h) }, { a: P(u, 0), b: P(w, h), c: P(u, h) }); }
  return out;
};
test('Silindir tanıma: tam tur, yarım tur; düz yüz ve küre silindir sayılmaz', () => {
  const c = fitCylinder(cylTris(12, 30, 64))!;
  expect(c).not.toBeNull(); expect(c.r).toBeCloseTo(12, 1); expect(c.full).toBe(true); expect(Math.abs(c.axis[2])).toBeCloseTo(1, 5);
  expect(c.center[0]).toBeCloseTo(5, 1); expect(c.center[1]).toBeCloseTo(-3, 1); expect(c.z1 - c.z0).toBeCloseTo(30, 3);
  const half = fitCylinder(cylTris(8, 10, 32, 0, Math.PI))!; expect(half.full).toBe(false); expect(half.arc).toBeCloseTo(Math.PI, 2);
  const flat: { a: T3; b: T3; c: T3 }[] = []; for (let i = 0; i < 8; i++) flat.push({ a: [i, 0, 0], b: [i + 1, 0, 0], c: [i, 1, 0] });
  expect(fitCylinder(flat)).toBeNull();
  // içi (normaller eksene bakan tüp yüzeyi): sarma yok
  expect(fitCylinder(cylTris(12, 30, 64).map(t => ({ a: t.a, b: t.c, c: t.b })))).toBeNull();
  const sph: { a: T3; b: T3; c: T3 }[] = [], S = (u: number, v: number): T3 => [10 * Math.cos(u) * Math.cos(v), 10 * Math.sin(u) * Math.cos(v), 10 * Math.sin(v)];
  for (let i = 0; i < 24; i++) for (let j = -5; j < 5; j++) { const u = i / 24 * 2 * Math.PI, u2 = (i + 1) / 24 * 2 * Math.PI, v = j / 12 * Math.PI, v2 = (j + 1) / 12 * Math.PI; sph.push({ a: S(u, v), b: S(u2, v), c: S(u2, v2) }); }
  expect(fitCylinder(sph)).toBeNull();
});
test('Sarma: yay boyu açıya, yükseklik yarıçapa gider; ortadaki nokta yerinde kalır', () => {
  const r = 10, e = 0.2, p = [0, 4, e]; wrapPoint(p, r, e); expect(p).toEqual([0, 4, e]);
  const q = [Math.PI * r / 2, 0, e + 1]; wrapPoint(q, r, e); // çeyrek tur, yüzeyden 1 mm yukarı
  expect(q[0]).toBeCloseTo(r + 1, 6); expect(q[2]).toBeCloseTo(-r + e, 6);
  const f = [Math.PI * r, 0, e]; wrapPoint(f, r, e); expect(f[0]).toBeCloseTo(0, 6); expect(f[2]).toBeCloseTo(-2 * r + e, 6); // arka yüz
});
