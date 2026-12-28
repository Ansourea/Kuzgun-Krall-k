// Çekirdek: paket yükleme, malzemeler, çizim ayarları
import * as T from 'three';
import { PROFIL, ilkProfil } from './profil.js';
export { T };
export const TAU = Math.PI * 2;
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, k) => a + (b - a) * k;
export const yumus = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const rnd = (a, b) => a + Math.random() * (b - a);
export const sec = l => l[Math.random() * l.length | 0];
export const aciF = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const uzak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function tohum(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---- yükleme
export const yukIlerleme = { bitti: 0, top: 0, ad: '' };
let ilerCb = () => {};
export const ilerlemeDinle = f => ilerCb = f;
// Sıkıştırılmış model paketi: sayılar bir öncekinden fark olarak, baytları ayrı ayrı dizili durur. Burada eski düzenine açılır.
// plan satırı: [tür, yer, adet, ek…]; tür 0 konum, 1 yön, 2 doku yeri, 3 düz bayt, 4 üçgen, 5 hareket
function ac({ boy, plan }, u) {
  const buf = new ArrayBuffer(boy + 3 & ~3), B = new Uint8Array(buf), H = new Uint16Array(buf), F = new Float32Array(buf); let o = 0;
  const iki = (n, k, yaz) => { const m = n / k, s = new Uint16Array(k); for (let i = 0; i < m; i++) for (let c = 0; c < k; c++) { const v = s[c] += u[o + c * 2 * m + i] | u[o + (c * 2 + 1) * m + i] << 8; yaz(i, c, v & 65535); } o += n * 2; };
  for (const [t, y, n, ...e] of plan) {
    if (t === 0) { const b = y >> 1; iki(n * 3, 3, (i, c, v) => { H[b + i * 4 + c] = v; }); }
    else if (t === 1) { for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < n; i++) B[y + i * 4 + c] = v = v + u[o++] & 255; } }
    else if (t === 2) { const b = y >> 2; iki(n * 2, 2, (i, c, v) => { F[b + i * 2 + c] = v / 65535 * e[c + 2] + e[c]; }); }
    else if (t === 3) { for (let c = 0; c < 4; c++) for (let i = 0; i < n; i++) B[y + i * 4 + c] = u[o++]; }
    else { const k = t === 4 ? 3 : e[0], b = y >> 1, l = o; for (let i = 0; i < n; i++) H[b + i] = (u[l + i] | u[l + n + i] << 8) + (i < k ? 0 : H[b + i - k]); o += n * 2; }
  }
  if (o !== u.length) throw new Error('model paketi bozuk'); return buf;
}
// Yüzde gerçek bayttan gelir. Boylar açılmış dosya boyu; dosya değişirse yaklaşık kalması yeter
const BOY = { 'veri/simge.json': 139797, 'veri/dunya.json': 30911, 'veri/dunya-ag.json': 1226273, 'veri/kisi.json': 44178, 'veri/kisi-ag.json': 2255965 }, GEL = {}, BOYT = Object.values(BOY).reduce((a, b) => a + b);
async function oku(yol, r) { if (!r.body?.getReader) return r.json(); const o = r.body.getReader(), L = []; let n = 0; for (; ;) { const { done, value } = await o.read(); if (done) break; L.push(value); n += value.length; GEL[yol] = Math.min(n, BOY[yol]); yukIlerleme.oran = Object.values(GEL).reduce((a, b) => a + b, 0) / BOYT; if (yukIlerleme.oran > .8) onDoku(); ilerCb(yukIlerleme); } return new Response(new Blob(L)).json(); }
async function al(yol, tur) {
  yukIlerleme.top++;
  let v; for (let d = 0; ; d++) try { // bağlantı koparsa üç kez dener
    const r = await (!d && window.ONCE?.[yol] || fetch(yol)); if (!r.ok) throw new Error(yol + ' yüklenemedi (' + r.status + ')');
    v = await oku(yol, r); GEL[yol] = BOY[yol]; if (tur === 'ag') { const b = atob(v.gz), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); v = ac(v, new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())); } break;
  } catch (e) { if (d > 2) throw e; await new Promise(r => setTimeout(r, 400 * (d + 1))); }
  yukIlerleme.bitti++; delete window.ONCE?.[yol]; ilerCb(yukIlerleme);
  return v;
}
export const PAK = {};
export async function paketleriYukle() {
  const [sm, dj, db, kj, kb] = await Promise.all([al('veri/simge.json', 'json').catch(() => ({})), al('veri/dunya.json', 'json'), al('veri/dunya-ag.json', 'ag'), al('veri/kisi.json', 'json'), al('veri/kisi-ag.json', 'ag')]);
  onDoku(); Object.assign(PAK, { sm, dj, db, kj, kb });
}

// ---- dokular
const dokuCache = {}, yonet = new T.LoadingManager();
yonet.itemS = 0;
export const dokularBitti = () => new Promise(r => { const b = performance.now(), f = () => { const L = Object.values(dokuCache), n = L.filter(t => t.image || t.hata).length; yukIlerleme.dokuBitti = n; yukIlerleme.dokuTop = L.length; yukIlerleme.doku = n / L.length; ilerCb(yukIlerleme); if (n >= L.length || performance.now() - b > 30000) r(); else setTimeout(f, 60); }; f(); });
const yuk = new T.TextureLoader(yonet);
export function doku(ad, renk) {
  const k = ad + (renk ? 'r' : '');
  if (dokuCache[k]) return dokuCache[k];
  const t = yuk.load('doku/' + ad + '.webp', undefined, undefined, () => { t.hata = 1; });
  t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
  if (renk) t.colorSpace = T.SRGBColorSpace;
  return dokuCache[k] = t;
}
// ---- malzemeler. [renk, normal, pürüz-metal, ayar]
const std = (m, n, r, o = {}) => [m, n, r, o];
const MT = {
  MI_WoodTrim: std('WoodTrim', 'WoodTrim_n', 'WoodTrim_r'), MI_RockTrim: std('RockTrim', 'RockTrim_n', 'RockTrim_r'),
  MI_Plaster: std('Plaster', 'Plaster_n', 0, { roughness: .95 }), MI_UnevenBrick: std('UnevenBrick', 'UnevenBrick_n', 'UnevenBrick_r', { color: 0xc3cede }),
  MI_RoundTiles: std('RoundTiles', 'RoundTiles_n', 'RoundTiles_r'), MI_RoundTiles_mavi: std('RoundTiles_mavi', 'RoundTiles_n', 'RoundTiles_r'), MI_Brick: std('Brick', 'Brick_n', 'Brick_r', { color: 0xc3cede }), MI_RedBrick: std('RedBrick', 'Brick_n', 'Brick_r'),
  MI_MetalOrnaments: std('MetalOrnaments', 0, 'MetalOrnaments_r', { metalness: .7, color: 0x9a9aa2 }),
  MI_WindowGlass: std(0, 0, 0, { color: 0x2c3a44, roughness: .15, metalness: .4, emissive: 0xffb45a, emissiveIntensity: 0 }),
  MI_Vine: std('Vine', 0, 0, { color: 0x5f8f3a, alphaTest: .45, yaprak: 1 }),
  Bark_DeadTree: std('Bark_DeadTree', 'Bark_DeadTree_n'), Bark_NormalTree: std('Bark_NormalTree', 'Bark_NormalTree_n'), Bark_TwistedTree: std('Bark_TwistedTree', 'Bark_TwistedTree_n'),
  Leaves_Pine: std('Leaf_Pine_C', 0, 0, { alphaTest: .4, yaprak: 1, salla: 1 }), Leaves_NormalTree: std('Leaves_NormalTree_C', 0, 0, { alphaTest: .4, yaprak: 1, salla: 1 }),
  Leaves_TwistedTree: std('Leaves_TwistedTree_C', 0, 0, { alphaTest: .4, yaprak: 1, salla: 1 }), Leaves: std('Leaves', 0, 0, { alphaTest: .4, yaprak: 1, salla: 1 }),
  Flowers: std('Flowers', 0, 0, { alphaTest: .4, yaprak: 1, salla: 1 }), Grass: std('Grass', 0, 0, { yaprak: 1, salla: 2 }), Mushrooms: std('Mushrooms'), PathRocks: std('PathRocks_Diffuse'), Rocks: std('Rocks_Diffuse'),
  MI_Trim_Metal: std('Trim_Metal', 'Trim_Metal_n', 'Trim_Metal_r', { metalness: 1 }), MI_Trim_Props: std('Trim_Props', 'Trim_Props_n', 'Trim_Props_r'), MI_Trim_Furniture: std('Trim_Furniture', 'Trim_Furniture_n', 'Trim_Furniture_r'),
  MI_Trim_Cloth: std('Trim_Cloth', 'Trim_Cloth_n', 'Trim_Cloth_r'), MI_Banner: std('Trim_Cloth', 'Trim_Cloth_n', 'Trim_Cloth_r', { vertexColors: true }),
  MI_Trim_Props_Vertex: std('Trim_Props', 'Trim_Props_n', 'Trim_Props_r', { vertexColors: true }), MI_Trim_Metal_Vertex: std('Trim_Metal', 'Trim_Metal_n', 'Trim_Metal_r', { vertexColors: true, metalness: 1 }),
  MI_Page_Empty: std(0, 0, 0, { color: 0xd8c7a0 }),
};
export const RUZGAR = { t: { value: 0 } };
const MC = {};
// ince yüzey dokuları profile bağlı: kapalıyken hiç indirilmez, açılınca resimler gelince takılır
const INCE = []; let ince = PROFIL[ilkProfil].ince;
export function inceDoku(m, ad) { INCE.push([m, ad]); if (ince) m.normalMap = doku(ad); }
export function inceKopya(a, b) { const k = INCE.find(q => q[0] === a); if (k) INCE.push([b, k[1]]); return b; }
export async function inceAyar(v) { if (v === ince) return; ince = v; if (v) { for (const [, ad] of INCE) doku(ad); await dokularBitti(); if (!ince) return; } for (const [m, ad] of INCE) { m.normalMap = v ? doku(ad) : null; m.needsUpdate = true; } }
// resimler model paketleri bitmeye yakınken istenir: ne onların hattını yer, ne dünyanın kurulmasını bekler
const DOKU = 'Bez Bez_n Bark_DeadTree Bark_DeadTree_n Bark_NormalTree Bark_NormalTree_n Bark_TwistedTree Bark_TwistedTree_n Brick Brick_n Brick_r Flowers Goz Grass Leaf_Pine_C Leaves Leaves_NormalTree_C Leaves_TwistedTree_C MetalOrnaments MetalOrnaments_r Mushrooms PathRocks_Diffuse Plaster Plaster_n Ranger Ranger_2 Ranger_3 Ranger_n Ranger_r RockTrim RockTrim_n RockTrim_r Rocks_Diffuse RoundTiles RoundTiles_mavi RoundTiles_n RoundTiles_r Sac1 Sac1_n Sac2 Sac2_n TenE TenE_n TenK TenK_n Trim_Cloth Trim_Cloth_n Trim_Cloth_r Trim_Furniture Trim_Furniture_n Trim_Furniture_r Trim_Metal Trim_Metal_n Trim_Metal_r Trim_Props Trim_Props_n Trim_Props_r UnevenBrick UnevenBrick_n UnevenBrick_r Vine WoodTrim WoodTrim_n WoodTrim_r'.split(' ');
let istendi = 0; const onDoku = () => { if (istendi++) return; for (const a of DOKU) if (!/_n$/.test(a)) doku(a, !/_r$/.test(a)); else if (ince) doku(a); };
export function malz(ad, ek) {
  const k = ad + (ek ? JSON.stringify(ek) : ''); if (MC[k]) return MC[k];
  const [a, n, r, o] = MT[ad] || std(ad);
  const { yaprak, salla, ...p } = { ...o, ...ek };
  const m = new T.MeshStandardMaterial({ roughness: r ? 1 : .88, metalness: 0, side: yaprak ? T.DoubleSide : T.FrontSide, ...p });
  if (a) m.map = doku(a, 1); if (n) inceDoku(m, n);
  if (r) { m.roughnessMap = doku(r); if (p.metalness) m.metalnessMap = m.roughnessMap; }
  if (salla) sallan(m, salla);
  if (yaprak) m.envMapIntensity = .6;
  if (yaprak || salla) { const eski = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { eski?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n{ float yk = length(vViewPosition); if (yk < 6.5 && smoothstep(3.2, 6.5, yk) < fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard; }'); }; m.customProgramCacheKey = () => 'yaprak' + (salla || ''); } // kameraya giren yaprak seyrelir, görüşü kapatmaz
  m.name = ad; return MC[k] = m;
}
function sallan(m, tip) {
  m.onBeforeCompile = s => {
    s.uniforms.uT = RUZGAR.t;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 yp = vec4(transformed,1.);
      #ifdef USE_INSTANCING
      yp = instanceMatrix * yp;
      #endif
      yp = modelMatrix * yp;
      float yk = ${tip === 2 ? 'clamp(position.y*.9,0.,1.6)' : '.35+.05*position.y'};
      yp.x += sin(uT*1.5+yp.x*.35+yp.z*.22)*.07*yk + sin(uT*3.7+yp.z*1.7)*.025*yk;
      yp.z += cos(uT*1.2+yp.z*.31)*.05*yk;
      vec4 mvPosition = viewMatrix * yp; gl_Position = projectionMatrix * mvPosition;`);
    // yaprakta iki yüz de aynı ışığı alsın
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(mix(normal, normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz), .55));');
  };
}
// ---- paketten model
export function hamParca(p, buf) {
  const q = new Uint16Array(buf, p.p, p.n * 4), pos = new Float32Array(p.n * 3), nq = new Int8Array(buf, p.nr, p.n * 4), nor = new Float32Array(p.n * 3);
  for (let i = 0; i < p.n; i++) for (let c = 0; c < 3; c++) { pos[i * 3 + c] = q[i * 4 + c] / 65535 * p.s[c] + p.mn[c]; nor[i * 3 + c] = nq[i * 4 + c] / 127; }
  return { pos, nor, uv: new Float32Array(buf, p.u, p.n * 2), idx: p.n < 65536 ? new Uint16Array(buf, p.i, p.ic) : new Uint32Array(buf, p.i, p.ic), n: p.n };
}
const HM = {};
export const model = ad => HM[ad] ??= PAK.dj[ad].map(p => { const h = hamParca(p, PAK.db); h.m = p.m; if (p.c !== undefined) h.col = new Uint8Array(PAK.db, p.c, p.n * 4); return h; });
export function geo(h) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(h.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(h.nor, 3)); g.setAttribute('uv', new T.BufferAttribute(h.uv, 2));
  if (h.col) g.setAttribute('color', new T.BufferAttribute(h.col, 4, true));
  g.setIndex(new T.BufferAttribute(h.idx, 1)); return g;
}
export function nesne(ad, ek) { const g = new T.Group(); for (const h of model(ad)) { const m = new T.Mesh(h.g ??= geo(h), malz(h.m, ek)); m.castShadow = m.receiveShadow = true; g.add(m); } return g; }
