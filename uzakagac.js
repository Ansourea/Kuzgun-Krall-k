// Uzaktaki ağaçlar: her türün resmi açılışta bir kez çekilir, uzakta çapraz iki düz yüzeye basılır.
// Bütün harita tek çizim çağrısı. Yakındaki gerçek ağaç görünürken resmi gizlidir (aynı kümeye, aynı uzaklığa bakarlar).
import { T, malz, model, geo } from './cekirdek.js';
const KARE = 512, SIRA = 4, L = [], TUR = [];
const uKam = { value: new T.Vector2(1e6, 0) }, uKat = { value: 1 };
export const agacEkle = (ad, l, cx, cz, uz) => { let t = TUR.indexOf(ad); if (t < 0) t = TUR.push(ad) - 1; for (const [x, y, z, a, s, r] of l) L.push({ t, x, y, z, a, s, r: typeof r === 'number' ? r : 1, cx, cz, uz }); };
export const agacAdim = (x, z, kat) => { uKam.value.set(x, z); uKat.value = kat; }; // görünürlük seçimiyle aynı anda çağrılır

export function agacKur(rd, sahne) {
  if (TUR.length > SIRA * SIRA) throw new Error('uzak ağaç resmi sığmadı');
  const rt = new T.WebGLRenderTarget(KARE * SIRA, KARE * SIRA, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: 4 }), s = new T.Scene(), k = new T.OrthographicCamera(-1, 1, 1, -1, .1, 100), boy = [], eskiR = new T.Color(), eskiA = rd.getClearAlpha(), oto = rd.autoClear; rd.getClearColor(eskiR);
  rd.setRenderTarget(rt); rd.setClearColor(0x33441e, 0); rd.clear(); rd.autoClear = false; rt.scissorTest = true;
  TUR.forEach((ad, t) => {
    const g = new T.Group(); for (const h of model(ad)) { const m = malz(h.m), c = m.color.clone(); g.add(new T.Mesh(h.g ??= geo(h), new T.MeshBasicMaterial({ map: m.map, color: c, alphaTest: m.alphaTest, side: T.DoubleSide }))); }
    s.add(g); const b = new T.Box3().setFromObject(g), r = Math.max(b.max.y - b.min.y, (b.max.x - b.min.x), (b.max.z - b.min.z)) / 2 * 1.03, cy = (b.max.y + b.min.y) / 2; boy[t] = [r, cy];
    k.left = k.bottom = -r; k.right = k.top = r; k.position.set((b.max.x + b.min.x) / 2, cy, 50); k.updateProjectionMatrix(); k.updateMatrixWorld();
    const X = t % SIRA * KARE, Y = (t / SIRA | 0) * KARE; rt.viewport.set(X, Y, KARE, KARE); rt.scissor.set(X, Y, KARE, KARE); rd.setRenderTarget(rt); rd.render(s, k); s.remove(g); for (const m of g.children) m.material.dispose();
  });
  rd.setRenderTarget(null); rd.setClearColor(eskiR, eskiA); rd.autoClear = oto;
  const g = new T.BufferGeometry(), P = [], U = [], N = []; for (const a of [0, Math.PI / 2]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(x * Math.cos(a), y, -x * Math.sin(a)); U.push((x + 1) / 2, (y + 1) / 2); N.push(0, 1, 0); }
  for (const [ad, v, n] of [['position', P, 3], ['uv', U, 2], ['normal', N, 3]]) g.setAttribute(ad, new T.Float32BufferAttribute(v, n));
  const m = new T.MeshLambertMaterial({ map: rt.texture, alphaTest: .5, side: T.DoubleSide }), kume = new Float32Array(L.length * 3), kare = new Float32Array(L.length * 2);
  m.onBeforeCompile = q => { q.uniforms.uKam = uKam; q.uniforms.uKat = uKat; q.vertexShader = 'attribute vec3 kume;attribute vec2 kare;uniform vec2 uKam;uniform float uKat;\n' + q.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv=(vMapUv*.98+.01+kare)/${SIRA}.;`).replace('#include <project_vertex>', 'if(distance(kume.xy,uKam)<kume.z*uKat)transformed*=0.;\n#include <project_vertex>'); q.fragmentShader = q.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.8)*vec3(1.05,1.,.74);').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 nonPerturbedNormal=normal;'); };
  const im = new T.InstancedMesh(g, m, L.length), O = new T.Object3D(), c = new T.Color();
  L.forEach((a, i) => { const [r, cy] = boy[a.t]; O.position.set(a.x, a.y - .05 + cy * a.s, a.z); O.rotation.set(0, a.a, 0); O.scale.setScalar(r * a.s); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, c.setScalar(a.r)); kume.set([a.cx, a.cz, a.uz], i * 3); kare.set([a.t % SIRA, a.t / SIRA | 0], i * 2); });
  g.setAttribute('kume', new T.InstancedBufferAttribute(kume, 3)); g.setAttribute('kare', new T.InstancedBufferAttribute(kare, 2)); im.frustumCulled = false; im.matrixAutoUpdate = false; im.name = 'uzakAgac'; sahne.add(im); return im;
}
