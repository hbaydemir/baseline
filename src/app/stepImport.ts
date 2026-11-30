// STEP içe aktarma: OpenCascade (occt-import-js, LGPL) yalnız STEP açılınca yüklenir; üçgen ağı STL'e çevrilip normal model gibi içe alınır.
import wasmUrl from 'occt-import-js/dist/occt-import-js.wasm?url';

type Occt = { ReadStepFile(data: Uint8Array, params: null): { success: boolean; meshes: { attributes: { position: { array: number[] } }; index: { array: number[] } }[] } };
let occt: Promise<Occt> | null = null;

export async function stepToStl(data: Uint8Array): Promise<Uint8Array> {
  occt ??= import('occt-import-js').then(m => ((m as unknown as { default: (o: object) => Promise<Occt> }).default)({ locateFile: () => wasmUrl }));
  const r = (await occt).ReadStepFile(data, null);
  if (!r.success || !r.meshes.length) throw new Error('STEP dosyası okunamadı');
  const tris = r.meshes.reduce((s, m) => s + m.index.array.length / 3, 0), out = new Uint8Array(84 + tris * 50), dv = new DataView(out.buffer);
  dv.setUint32(80, tris, true); let o = 84;
  for (const m of r.meshes) { const p = m.attributes.position.array, ix = m.index.array; for (let t = 0; t < ix.length; t += 3) { o += 12; for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) { dv.setFloat32(o, p[ix[t + k] * 3 + c], true); o += 4; } o += 2; } }
  return out;
}
