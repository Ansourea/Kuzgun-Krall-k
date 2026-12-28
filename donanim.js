// Silahlar, zırh plakaları, miğferler: elde yontulmuş parçalar
import { T, malz, model, geo, inceDoku, inceKopya, TAU, PAK, clamp } from './cekirdek.js';
import { ham } from './kisi.js';
const MC = {};
export const metal = (renk = 0xb8bec8, p = .34, isi = 0, isk = 0) => MC['m' + renk + p + isi + isk] ??= (() => { const m = new T.MeshStandardMaterial({ color: renk, roughness: p, metalness: .92, emissive: isi, emissiveIntensity: isk }); inceDoku(m, 'Trim_Metal_n'); m.normalScale.set(.25, .25); return m; })();
export const deri = (renk = 0x4a2f1e) => MC['d' + renk] ??= new T.MeshStandardMaterial({ color: renk, roughness: .8 });
export const isik = (renk, k = 2) => MC['i' + renk + k] ??= new T.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: k, roughness: .4 });
const ag = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; return o; };
const grup = (...l) => { const g = new T.Group(); g.add(...l); return g; };
const kay = (y, ...l) => { const i = grup(...l); i.position.y = y; return grup(i); };
const GC = {}; const G = (k, f) => GC[k] ??= f();
// ağzı keskin namlu: y boyunca, profil [y, genişlik]
export function namlu(pr, kal = .018) {
  const P = [], I = [], N = pr.length; for (const [y, w, k = 1, dx = 0] of pr) P.push(-w + dx, y, 0, 0 + dx, y, kal * k, w + dx, y, 0, 0 + dx, y, -kal * k);
  for (let i = 0; i < N - 1; i++) for (let c = 0; c < 4; c++) { const a = i * 4 + c, b = i * 4 + (c + 1) % 4, d = a + 4, e = b + 4; I.push(a, b, d, b, e, d); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g;
}
const sap = (u, r = .017, renk) => ag(G('sap' + u + r, () => new T.CylinderGeometry(r, r * 1.1, u, 8)), deri(renk));
const topuz = (y, r, m) => ag(G('tp' + r, () => new T.OctahedronGeometry(r, 1)), m, 0, y, 0);
const korkuluk = (w, m, y = .1, egri = 0) => { const g = G('kk' + w + egri, () => { const g = new T.BoxGeometry(w, .035, .045, 8, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2); p.setY(i, p.getY(i) * (1 - .35 * Math.abs(x)) + egri * x * x); p.setZ(i, p.getZ(i) * (1 - .3 * Math.abs(x))); } g.computeVertexNormals(); return g; }); return ag(g, m, 0, y, 0); };
const D = 0xc39a4a, C = 0xc4cad4, K = 0x3a3d46;
export const SILAH = {
  // tek el kılıçlar
  kilic0: () => grup(ag(G('n0', () => namlu([[.1, .028], [.72, .024], [.82, 0, .3]])), metal(C)), korkuluk(.2, metal(0x8a8f99, .5)), sap(.2), topuz(-.12, .028, metal(0x8a8f99, .5))),
  kilic1: () => grup(ag(G('n1', () => namlu([[.1, .034], [.3, .03], [.75, .032], [.92, 0, .3]], .02)), metal(0xd4dae2, .25)), korkuluk(.26, metal(D, .35), .1, .03), sap(.2, .017, 0x27324f), topuz(-.12, .032, metal(D, .35)), ag(G('o1', () => new T.OctahedronGeometry(.02)), isik(0x2f6fd0, .8), 0, .1, .026)),
  kilic2: () => grup(ag(G('n2', () => namlu([[.1, .03], [.2, .045], [.3, .032], [.78, .04], [.98, 0, .3]], .022)), metal(0x9fa8b8, .22)), ag(G('n2i', () => namlu([[.16, .008], [.8, .006]], .026)), isik(0xff5a2a, 1.6)), korkuluk(.32, metal(K, .4), .1, -.05), sap(.22, .018, 0x5a1b1b), topuz(-.14, .036, metal(K, .4))),
  kilic3: () => grup(ag(G('n3', () => namlu([[.1, .036], [.18, .055], [.26, .036], [.5, .044], [.84, .05], [1.06, 0, .3]], .024)), metal(0xf0e6cc, .18)), ag(G('n3i', () => namlu([[.16, .01], [.9, .008]], .029)), isik(0xffc84a, 1.8)), korkuluk(.38, metal(0xe0b040, .22), .1, .07), sap(.23, .019, 0x1f1a30), topuz(-.15, .042, isik(0xffc84a, 1))),
  // çift hançer
  hancer0: () => grup(ag(G('h0', () => namlu([[.08, .024], [.3, .022], [.42, 0, .3, .015]], .014)), metal(C)), korkuluk(.12, metal(K, .4), .08), sap(.16)),
  hancer1: () => grup(ag(G('h1', () => namlu([[.08, .026], [.2, .03, 1, .01], [.36, .026, 1, .03], [.52, 0, .3, .075]], .015)), metal(0xc9d4e4, .22)), korkuluk(.14, metal(D, .3), .08, -.03), sap(.16, .016, 0x2b2b2b), topuz(-.1, .024, metal(D, .3))),
  hancer2: () => grup(ag(G('h2', () => namlu([[.08, .03], [.18, .038, 1, .01], [.36, .03, 1, .04], [.58, 0, .3, .12]], .016)), metal(0x6e7688, .2)), ag(G('h2i', () => namlu([[.12, .008, 1, .004], [.4, .006, 1, .045]], .02)), isik(0x54e08a, 1.6)), korkuluk(.17, metal(K, .3), .08, -.05), sap(.16, .016, 0x15251d), topuz(-.1, .026, isik(0x54e08a, 1))),
  // ağır balta ve iki el
  balta0: () => grup(ag(G('bs', () => new T.CylinderGeometry(.02, .024, 1.15, 8)), deri(0x5a3d25), 0, .3), ag(G('b0', () => baltaAg(.24, .26)), metal(C, .4), 0, .74)),
  balta1: () => grup(ag(G('bs', () => new T.CylinderGeometry(.02, .024, 1.15, 8)), deri(0x3b2a22), 0, .3), ag(G('b1', () => baltaAg(.3, .34)), metal(0xaab2c0, .3), 0, .76), ag(G('b1', () => baltaAg(.3, .34)), metal(0xaab2c0, .3), 0, .76, 0, 0, Math.PI), topuz(.92, .035, metal(D, .3))),
  // yay
  yay0: () => yay(0x7a5232, 0x8a8f99), yay1: () => yay(0x3a2a20, D), yay2: () => yay(0x2a3144, 0x6fd0ff, 1),
  // asa / çan
  asa0: () => asa(0x6a4a2c, 0x7ad0ff, .07), asa1: () => asa(0x4a3a50, 0xffb84a, .085), asa2: () => asa(0x25283a, 0xc07aff, .1),
  mizrak: () => grup(ag(G('ms', () => new T.CylinderGeometry(.018, .02, 2.2, 8)), deri(0x5a3d25), 0, .35), ag(G('mu', () => namlu([[0, .02], [.08, .045], [.32, 0, .3]], .018)), metal(C), 0, 1.45)),
  cekic: () => grup(ag(G('cs', () => new T.CylinderGeometry(.016, .02, .55, 8)), deri(0x5a3d25), 0, .12), ag(G('cb', () => new T.BoxGeometry(.24, .11, .11)), metal(0x7c828c, .45), 0, .4)),
  sopa: () => grup(ag(G('so', () => new T.CylinderGeometry(.09, .03, 1.2, 9)), deri(0x4b3520), 0, .4), ...[0, 1, 2, 3, 4, 5].map(i => ag(G('dv', () => new T.ConeGeometry(.025, .1, 5)), metal(0x7c7f86, .5), Math.cos(i * 2.1) * .09, .7 + i * .05, Math.sin(i * 2.1) * .09, Math.sin(i * 2.1) * 1.5, 0, -Math.cos(i * 2.1) * 1.5))),
};
function baltaAg(w, h) { const s = new T.Shape(); s.moveTo(0, -.05); s.quadraticCurveTo(w * .5, -.05, w * .9, -h * .55); s.quadraticCurveTo(w * 1.15, 0, w * .9, h * .55); s.quadraticCurveTo(w * .5, .05, 0, .06); const g = new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -.01); return g; }
function yay(r, uc, isi) {
  const e = new T.CatmullRomCurve3([[-.02, -.72, -.02], [.0, -.6, .1], [0, -.3, .17], [0, 0, .1], [0, .3, .17], [0, .6, .1], [-.02, .72, -.02]].map(p => new T.Vector3(0, p[1], p[2]))); const g = G('yay', () => new T.TubeGeometry(e, 28, .017, 6));
  const ip = ag(G('ip', () => new T.CylinderGeometry(.003, .003, 1.44, 4)), deri(0xe8e0c8), 0, 0, -.02); const o = grup(ag(g, deri(r)), ip, ag(G('yt', () => new T.CylinderGeometry(.024, .024, .16, 8)), deri(0x2a1a12), 0, 0, .1)); for (const s of [-1, 1]) o.add(ag(G('yu', () => new T.ConeGeometry(.022, .12, 6)), isi ? isik(uc, 1.2) : metal(uc, .35), 0, s * .72, -.01, 0, 0, s < 0 ? Math.PI : 0)); return o;
}
function asa(r, tas, b) { const m = metal(D, .35), o = grup(ag(G('as', () => new T.CylinderGeometry(.016, .022, 1.5, 8)), deri(r), 0, .25), ag(G('at' + b, () => new T.IcosahedronGeometry(b, 1)), isik(tas, 1.7), 0, 1.12)); for (let i = 0; i < 4; i++) { const h = ag(G('ah', () => new T.TorusGeometry(.12, .012, 5, 14, Math.PI * .9)), m, 0, 1.12, 0, 0, i * TAU / 8, -Math.PI / 2 + .15); o.add(h); } o.add(ag(G('ab', () => new T.CylinderGeometry(.03, .024, .09, 8)), m, 0, .98)); return o; }
export function kalkan(t = 0) {
  const gen = v => v < .35 ? .27 + .03 * Math.sin(v * 9) : .29 * Math.sqrt(Math.max(0, 1 - ((v - .35) / .65) ** 2.2)), bom = x => -x * x * 1.1;
  const r = [0x6d2222, 0x22406d, 0x24242c, 0xd8d0bc][t % 4], k = [0x8a8f99, D, 0x7c1a12, 0xe0b040][t % 4], Y = v => .34 - v * .8;
  const yuz = G('kly', () => { const g = new T.PlaneGeometry(1, 1, 10, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i), x = p.getX(i) * 2 * gen(v); p.setXYZ(i, x, Y(v), bom(x)); } g.computeVertexNormals(); return g; });
  const kenar = G('klk', () => { const P = []; for (let i = 0; i <= 14; i++) { const v = i / 14; P.push(new T.Vector3(gen(v), Y(v), bom(gen(v)))); } for (let i = 13; i >= 0; i--) { const v = i / 14; P.push(new T.Vector3(-gen(v), Y(v), bom(gen(v)))); } return new T.TubeGeometry(new T.CatmullRomCurve3(P, true, 'catmullrom', .2), 70, .016, 6); });
  const ser = (k2, w, h, x, y) => G(k2, () => { const g = new T.PlaneGeometry(w, h, 12, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + x, p.getY(i) + y, bom(p.getX(i) + x) + .006); g.computeVertexNormals(); return g; });
  const on = MC['kln' + r] ??= new T.MeshStandardMaterial({ color: r, roughness: .55, metalness: .25, side: T.DoubleSide }), mt = cift(metal(k, .35));
  return grup(ag(yuz, on), ag(kenar, metal(k, .35)), ag(ser('kls1', .05, .7, 0, 0), mt), ag(ser('kls2', .52, .05, 0, .1), mt), ag(G('kb', () => new T.SphereGeometry(.065, 12, 8, 0, TAU, 0, 1.4)), metal(k, .3), 0, .1, 0, Math.PI / 2));
}
// ---- plaka zırh: kemiklere oturan kabuklar
const kabuk = (k, prf, n = 16, a0 = 0, a = TAU, ez = 1, eg = 0) => G(k, () => { const g = new T.LatheGeometry(prf.map(([r, y]) => new T.Vector2(r, y)), n, a0, a); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setZ(i, z * ez + (z > 0 ? eg * Math.max(0, 1 - Math.abs(x) * 9) : 0)); } g.computeVertexNormals(); return g; });
function cift(m) { return cift_(m); }
const cift_ = m => { const k = 'c' + m.uuid; return MC[k] ??= (() => { const c = inceKopya(m, m.clone()); c.side = T.DoubleSide; return c; })(); };
export const ZIRH_RENK = [[0x9aa0aa, 0x6b5a45], [0xc4cad4, D], [0x4a5268, 0x9fb6d8], [0x2b2730, 0xb03024], [0xe6dcc4, 0xe0b040], [0x6b5a45, 0x8a8f99], [0x5a6a64, 0x3a4a44]];
const KG = {};
function giyKabuk(sk, tur) { // gövdeyi saran çelik: beden ağının seçili yerleri dışarı şişirilir
  const kk = sk + tur; if (KG[kk]) return KG[kk]; const h = ham(sk + '_beden'), A = PAK.kj.ad;
  const sec = { govde: [/spine_0[123]|clavicle/, .034], bacak: [/^thigh/, .03], kol: [/^lowerarm/, .026], baldir: [/^calf/, .05] }[tur]; const okk = A.map(a => sec[0].test(a)); const uy = new Float32Array(h.n);
  for (let i = 0; i < h.n; i++) for (let c = 0; c < 4; c++) if (okk[h.j[i * 4 + c]]) uy[i] += h.w[i * 4 + c] / 255;
  // normalleri konuma göre yumuşat (dikişlerde yarılmasın)
  const N = new Map(), an = i => Math.round(h.pos[i * 3] * 500) + ',' + Math.round(h.pos[i * 3 + 1] * 500) + ',' + Math.round(h.pos[i * 3 + 2] * 500);
  for (let i = 0; i < h.n; i++) { const k = an(i), v = N.get(k) || [0, 0, 0]; for (let c = 0; c < 3; c++) v[c] += h.nor[i * 3 + c]; N.set(k, v); }
  const P = new Float32Array(h.pos.length); for (let i = 0; i < h.n; i++) { const v = N.get(an(i)), l = Math.hypot(...v) || 1; for (let c = 0; c < 3; c++) P[i * 3 + c] = h.pos[i * 3 + c] + v[c] / l * sec[1]; }
  const I = [], es = tur === 'govde' ? .72 : .6; for (let i = 0; i < h.idx.length; i += 3) { const a = h.idx[i], b = h.idx[i + 1], c = h.idx[i + 2]; if (Math.min(uy[a], uy[b], uy[c]) < es) continue; if (tur === 'govde' && Math.max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]) > 1.53) continue; I.push(a, b, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(h.uv, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(h.j, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(h.w, 4, true)); g.setIndex(I);
  const M = new Float32Array(h.nor.length); for (let i = 0; i < h.n; i++) { const v = N.get(an(i)), l = Math.hypot(...v) || 1; for (let c = 0; c < 3; c++) M[i * 3 + c] = v[c] / l; } g.setAttribute('normal', new T.BufferAttribute(M, 3)); return KG[kk] = g;
}
export function deriAg(k, g, m) { const a = new T.SkinnedMesh(g, m); a.bind(k.isk, new T.Matrix4()); a.castShadow = a.receiveShadow = true; a.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.2); k.kok.add(a); k.ag.push(a); return a; }
export function plaka(k, t = 1, o = {}) {
  const [r1, r2] = ZIRH_RENK[t % 7], m = cift(metal(o.r1 ?? r1, .33)), s = cift(metal(o.r2 ?? r2, .3)); const K3 = k.kem;
  const sk = k.s.sk || 'E'; const gog = new T.Group(); gog.add(ag(kabuk('gyaka', [[.118, .175], [.105, .2], [.1, .23], [.106, .24]], 16, 0, TAU, .95), s)); K3.spine_03.add(gog);
  for (const t of ['govde', 'kol', 'bacak', ...(o.baldir === 0 ? [] : ['baldir'])]) deriAg(k, giyKabuk(sk, t), m);
  k.zirhAg = [gog];
  for (const y of ['l', 'r']) {
    const sg = y === 'l' ? 1 : -1; const om = new T.Group(); const sz = o.omuz ?? 1;
    for (let i = 0; i < 3; i++) om.add(ag(kabuk('om' + i, [[.02, .06], [.07, .045], [.1 - i * .006, 0], [.105 - i * .006, -.055]], 14), i === 0 ? s : m, 0, .02 - i * .045, 0));
    if (o.diken) om.add(ag(G('odk', () => new T.ConeGeometry(.026, .16, 7)), s, 0, .1, 0));
    om.scale.setScalar(sz); om.rotation.set(Math.PI, 0, 0); om.position.set(0, .015, 0); K3['upperarm_' + y].add(om); om.userData.omuz = sg; k.zirhAg.push(om);
    const dz = ag(G('diz', () => new T.SphereGeometry(.088, 12, 8, 0, TAU, 0, 1.4)), s, 0, .0, -.018, -Math.PI / 2); K3['calf_' + y].add(dz); k.zirhAg.push(dz);
  }
  return k;
}
// etek / tabard
export function etek(k, renk = 0x6d2222, uzun = .42) {
  const A = PAK.kj.ad, ix = ['pelvis', 'thigh_l', 'thigh_r'].map(a => A.indexOf(a));
  const g = G('etek' + uzun, () => { const g = new T.CylinderGeometry(.19, .29 + uzun * .06, uzun, 26, 7, true), p = g.attributes.position, n = p.count, J = new Uint8Array(n * 4), W = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), t = .5 - p.getY(i) / uzun, d = 1 + .05 * t * Math.sin(a * 7); p.setXYZ(i, x * d, 1.0 + .03 - t * uzun, z * d * .84 + .01); const y = clamp(t * uzun / .3, 0, .85) * (1 - .35 * Math.abs(Math.cos(a))), l = clamp(.5 + x * 5, 0, 1); J.set([ix[0], ix[1], ix[2], 0], i * 4); W.set([1 - y, y * l, y * (1 - l), 0], i * 4); }
    g.computeVertexNormals(); g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); return g; });
  const m = MC['et' + renk] ??= new T.MeshStandardMaterial({ color: renk, roughness: .92, side: T.DoubleSide }); return deriAg(k, g, m); }
// pelerin: sırttan sarkan kumaş; dalga() ile kıpırdar
export function pelerin(k, renk = 0x7a1f1f) { const g = G('pel', () => { const g = new T.PlaneGeometry(.62, 1.05, 8, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = .5 - p.getY(i) / 1.05; p.setXYZ(i, x * (.72 + t * .55), -t * 1.05, -Math.cos(x * 4) * .05 - t * .12 + Math.sin(x * 22) * .018 * t); } g.computeVertexNormals(); return g; });
  const m = MC['et' + renk] ??= new T.MeshStandardMaterial({ color: renk, roughness: .92, side: T.DoubleSide }); const a = ag(g, m, 0, .15, -.11); k.kem.spine_03.add(a); k.pel_ = a; return a; }
// ---- miğferler (Head yerelinde)
export const MIGFER = {
  kova: t => { const [a, b] = ZIRH_RENK[t % 7]; return kay(.018, ag(kabuk('mk', [[.112, -.06], [.122, .06], [.12, .16], [.09, .235], [.0, .262]], 18, 0, TAU, 1.12), cift(metal(a, .3))), ag(G('mkb', () => new T.BoxGeometry(.17, .016, .03)), new T.MeshBasicMaterial({ color: 0x050505 }), 0, .085, .125), ag(G('mkd', () => new T.BoxGeometry(.018, .25, .02)), metal(b, .3), 0, .06, .137)); },
  acik: t => { const [a, b] = ZIRH_RENK[t % 7]; return kay(.052, ag(kabuk('ma', [[.124, .08], [.127, .13], [.11, .2], [.06, .245], [0, .262]], 18, 0, TAU, 1.14), cift(metal(a, .3))), ag(kabuk('mab', [[.13, .07], [.133, .085], [.13, .1]], 18, 0, TAU, 1.14), metal(b, .3)), ag(kabuk('mae', [[.128, -.05], [.126, .08]], 14, Math.PI * .28, Math.PI * 1.44, 1.14), cift(metal(a, .33))), ag(G('man', () => new T.BoxGeometry(.018, .1, .014)), metal(b, .3), 0, .055, .148)); },
  sorguc: (t, r = 0xa02020) => { const g = MIGFER.kova(t); for (let i = 0; i < 7; i++) g.add(ag(G('sg', () => new T.SphereGeometry(.035, 8, 6)), deri(r), 0, .27 + Math.sin(i / 6 * 3) * .06, .05 - i * .035)); return g; },
  boynuz: t => { const g = MIGFER.acik(t); for (const s of [-1, 1]) { const e = new T.CatmullRomCurve3([[.11, .16, 0], [.2, .19, 0], [.25, .28, .01], [.23, .37, .03]].map(p => new T.Vector3(p[0] * s, p[1], p[2]))); const q = G('by' + s, () => { const g = new T.TubeGeometry(e, 12, .028, 8), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { const u = (i / 9 | 0) / 12; const c = e.getPointAt(Math.min(1, u)); v.fromBufferAttribute(p, i).sub(c).multiplyScalar(1 - u * .9).add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }); g.add(ag(q, deri(0xd8ccb0))); } return g; },
  tac: (r = 0xe0b040, tas = 0xc02030) => { const g = grup(ag(kabuk('tc', [[.118, .13], [.122, .15], [.124, .185]], 24, 0, TAU, 1.12), cift(metal(r, .22)))); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.add(ag(G('tcu', () => new T.ConeGeometry(.022, .08, 4)), metal(r, .22), Math.sin(a) * .123, .215, Math.cos(a) * .137), ag(G('tct', () => new T.OctahedronGeometry(.012)), isik(tas, .8), Math.sin(a) * .127, .163, Math.cos(a) * .142)); } return g; },
  sapka: r => grup(ag(kabuk('sp', [[.26, .115], [.24, .125], [.13, .13], [.12, .2], [.09, .24], [0, .25]], 20, 0, TAU, 1.05), cift(deri(r)))),
};
export const tacliBoynuz = (r = 0x2a1a18) => { const g = new T.Group(); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 6; g.add(ag(G('sb' + i, () => new T.CylinderGeometry(.03 * (1 - u) + .002, .035 * (1 - u) + .006, .075, 7)), deri(r), s * (.08 + u * .09), .17 + u * .2, -.02 - u * u * .12, -.5 * u, 0, -s * (.9 - u))); } return g; };

// ele / kola takma
export function eleTak(k, o, el = 'r') { const g = new T.Group(); g.add(o); g.position.set(el === 'r' ? -.028 : .028, .088, 0); g.rotation.set(Math.PI / 2, Math.PI / 2, 0); k.kem['hand_' + el].add(g); return g; }
export function kolaTak(k, o) { const g = new T.Group(); g.add(o); const z = new T.Vector3(-1, 0, 0), y = new T.Vector3(0, -.75, .66).normalize(), x = new T.Vector3().crossVectors(y, z); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); g.position.set(-.07, .15, .0); k.kem.lowerarm_l.add(g); return g; }
export function yayTak(k, o) { const g = new T.Group(); g.add(o); g.position.set(.028, .088, -.1 * 0); g.rotation.set(Math.PI / 2, 0, 0); o.rotation.y = Math.PI; o.position.y = 0; const h = new T.Group(); h.add(o); o.position.z = .1; g.add(h); k.kem.hand_l.add(g); return g; }

// +7 ve üstü parıltı
const PAR = {}; export function parla(n, art) { if (art < 7) return n; const r = [0x4aa8ff, 0xb46aff, 0xffb02a][art - 7], m = PAR[r] ??= new T.MeshBasicMaterial({ color: r, transparent: true, opacity: .32, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }); const L = []; n.traverse(o => o.isMesh && L.push(o)); for (const o of L) { const c = new T.Mesh(o.geometry, m); c.scale.set(1.35, 1.04, 2.2); o.add(c); } n.userData.parla = r; return n; }
// ork dişi ve kulak
export function orkBas(k) { const b = k.kem.Head, d = MC.ds ??= new T.MeshStandardMaterial({ color: 0xe8dcc0, roughness: .5 }); for (const s of [-1, 1]) { b.add(ag(G('orkd', () => new T.ConeGeometry(.013, .06, 6)), d, s * .032, .035, .118, .15)); const r = k.s.par[0].r, m = MC['kk' + r] ??= new T.MeshStandardMaterial({ color: new T.Color(r).multiplyScalar(.75), roughness: .8 }); b.add(ag(G('orkk', () => { const g = new T.ConeGeometry(.035, .15, 6); g.scale(1, 1, .45); return g; }), m, s * .135, .115, .0, 0, 0, -s * 1.15)); } }
