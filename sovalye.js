// Savaşçının zırhlı bedeni. Model: "Armored Guard Knight Rig", DM-913 (SuperKapoo913), CC BY 4.0; arac/sovalye.mjs oyunun iskeletine giydirdi.
// Dosyası inmezse sovalyeHazir() boş döner ve oyun.js eski savaşçıyı kurar.
import { T, doku } from './cekirdek.js';
import { deriAg } from './donanim.js';
import { glbYukle, glbHazir } from './glb.js';
const YOL = 'veri/savasci.json', MC = {}; let geo;
// Zırh kademesi: [renk, dokunun kendi renginin payı, parlaklık, metal, pürüz]. Deri, çelik, kara çelik, altın
const KADE = [[0x8a7a68, .35, 1, .55, 1.25], [0xc8d0dc, 0, 1.5, .9, 1.05], [0x6a7f9f, 0, 1.9, .95, .95], [0xffffff, 1, 1.1, 1, .9]];
export const sovalyeYukle = () => glbYukle(YOL).catch(e => console.warn('Yeni savaşçı yüklenemedi, eskisi kullanılacak:', e));
export const sovalyeHazir = () => !!glbHazir(YOL);
function malzeme(kd) {
  if (MC[kd]) return MC[kd]; const [renk, oz, parlak, metalness, roughness] = KADE[kd], r = doku('Sovalye_r'), m = MC[kd] = new T.MeshStandardMaterial({ map: doku('Sovalye', 1), roughnessMap: r, metalnessMap: r, metalness, roughness }); m.name = 'Sovalye' + kd;
  const u = { zr: { value: new T.Color(renk).multiplyScalar(parlak) }, zo: { value: oz } };
  m.onBeforeCompile = h => { Object.assign(h.uniforms, u); h.fragmentShader = 'uniform vec3 zr; uniform float zo;\n' + h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ float g = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(g) * 1.6, diffuseColor.rgb, zo) * zr, smoothstep(.02, .12, g)); }'); }; // koyu kumaş boyanmaz
  m.customProgramCacheKey = () => 'sovalye'; return m;
}
export function sovalyeTak(k, kademe) { geo ??= (() => { let g; glbHazir(YOL).sahne.traverse(o => { if (o.isMesh) g = o.geometry; }); return g; })(); return deriAg(k, geo, malzeme(Math.max(0, Math.min(3, kademe)))); }
