// GLB modeller (Blender ya da arac/ çıktısı). Eski sıkıştırılmış paketlerin yanında çalışır, onları değiştirmez.
import { T } from './cekirdek.js';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { clone } from '../lib/utils/SkeletonUtils.js';
const HAZIR = {}, SIRA = {};
async function getir(yol) { // .glb düz dosyadır; .json, arac/glb.mjs'nin sıkıştırdığı aynı GLB'dir
  const r = await fetch(yol); if (!r.ok) throw new Error(yol + ' yüklenemedi (' + r.status + ')'); if (!yol.endsWith('.json')) return r.arrayBuffer();
  const b = atob((await r.json()).gz), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
// Dönen: { sahne, klip: { ad: AnimationClip } }. İki kez istenirse bir kez indirilir.
export const glbYukle = yol => SIRA[yol] ??= getir(yol).then(b => new GLTFLoader().parseAsync(b, '')).then(g => HAZIR[yol] = { sahne: g.scene, klip: Object.fromEntries(g.animations.map(k => [k.name, k])) });
export const glbHazir = yol => HAZIR[yol] ?? null;
// Aynı modelden yeni bir beden: geometri ve malzeme ortak, iskelet ayrı
export function glbKopya(yol) { const h = HAZIR[yol]; if (!h) throw new Error(yol + ' daha yüklenmedi'); const kok = clone(h.sahne), kem = {}, ag = []; kok.traverse(o => { if (o.isBone) kem[o.name] = o; if (o.isMesh) ag.push(o); }); return { kok, kem, ag, klip: h.klip, karistir: new T.AnimationMixer(kok) }; }
