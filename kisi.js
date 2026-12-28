// İnsan modelleri: parçaları birleştirir, iskeleti kurar, hareketleri karıştırır
import { T, PAK, hamParca, doku, inceDoku, malz, clamp, model, geo } from './cekirdek.js';
const KM = {}, GC = {}, tmpQ = new T.Quaternion();
export const ham = ad => KM[ad] ??= (() => { const p = PAK.kj.par[ad]; const h = hamParca(p, PAK.kb); h.j = new Uint8Array(PAK.kb, p.j, p.n * 4); h.w = new Uint8Array(PAK.kb, p.w, p.n * 4); return h; })();
const MC = {};
export function kisiMalz(tur, renk = 0xffffff, ek = {}) {
  const k = tur + renk + JSON.stringify(ek); if (MC[k]) return MC[k];
  const kok = tur.replace(/_\d$|_k$/, ''); const o = { color: renk, roughness: .75, metalness: 0, ...ek };
  const m = new T.MeshStandardMaterial(o); m.map = doku(tur, 1);
  if (kok !== 'Goz') inceDoku(m, kok + '_n'); else m.roughness = .25;
  if (kok === 'Ranger' || kok === 'Peasant') { m.roughnessMap = m.metalnessMap = doku(kok + '_r'); m.roughness = ek.roughness ?? 1; m.metalness = ek.metalness ?? 1; }
  if (/^Sac/.test(kok)) { m.side = T.DoubleSide; m.roughness = .6; }
  return MC[k] = m;
}
const varsay = (ad, s) => { const p = PAK.kj.par[ad].m; return p.includes('Ranger') ? (s.ranger || 'Ranger') : p.includes('Peasant') ? (s.peasant || 'Peasant') : p.includes('Eyes') ? 'Goz' : p.includes('Hair_1') ? 'Sac1' : p.includes('Hair_2') ? 'Sac2' : ad[0] === 'K' ? (s.koyu ? 'TenK_k' : 'TenK') : (s.koyu ? 'TenE_k' : 'TenE'); };
function birles(adlar) {
  const k = adlar.join(); if (GC[k]) return GC[k];
  const L = adlar.map(ham), n = L.reduce((a, h) => a + h.n, 0), ni = L.reduce((a, h) => a + h.idx.length, 0);
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4), I = n < 65536 ? new Uint16Array(ni) : new Uint32Array(ni);
  let o = 0, oi = 0; for (const h of L) { P.set(h.pos, o * 3); N.set(h.nor, o * 3); U.set(h.uv, o * 2); J.set(h.j, o * 4); W.set(h.w, o * 4); for (let i = 0; i < h.idx.length; i++) I[oi + i] = h.idx[i] + o; o += h.n; oi += h.idx.length; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2));
  g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true)); g.setIndex(new T.BufferAttribute(I, 1));
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.6); return GC[k] = g;
}
let AKEM, AIX;
const UST = new Set(), ustMu = a => /spine|neck|Head|clavicle|arm|hand|index|middle|ring|pinky|thumb/.test(a);
export function hareket(ad) { const a = PAK.kj.an[ad]; if (!a) throw new Error('hareket yok ' + ad); a.Q ??= new Int16Array(PAK.kb, a.q, a.n * 4 * PAK.kj.akem.length); a.P ??= new Float32Array(PAK.kb, a.p, a.n * 3); return a; }
export class Kisi {
  constructor(s) {
    this.s = s; const sk = s.sk || 'E', I = PAK.kj.isk[sk]; this.kok = new T.Group(); this.kok.userData.canli = 1; this.kem = {};
    if (!AKEM) { AKEM = PAK.kj.akem; AIX = AKEM.map(a => PAK.kj.ad.indexOf(a)); AKEM.forEach((a, i) => ustMu(a) && UST.add(i)); }
    const B = I.map((b, i) => { const x = new T.Bone(); x.name = PAK.kj.ad[i]; x.position.fromArray(b.p); x.quaternion.fromArray(b.q); this.kem[x.name] = x; return x; });
    I.forEach((b, i) => b.u >= 0 ? B[b.u].add(B[i]) : this.kok.add(B[i])); this.B = B; this.AB = AIX.map(i => B[i]);
    this.isk = new T.Skeleton(B, I.map(b => new T.Matrix4().fromArray(b.m)));
    this.pel = B[PAK.kj.ad.indexOf('pelvis')]; this.pel0 = this.pel.position.clone(); this.oran = this.pel0.z / .917;
    const G = {}; for (let p of s.par) { const o = typeof p === 'string' ? { p } : p; const t = o.d || varsay(o.p, s); const r = o.r ?? s.renk?.[t.replace(/_\d$|_k$/, '')] ?? 0xffffff; const k = t + '|' + r + '|' + JSON.stringify(o.ek || {}); (G[k] ??= { t, r, ek: o.ek, l: [] }).l.push(o.p); }
    this.ag = []; for (const g of Object.values(G)) { const m = new T.SkinnedMesh(birles(g.l), kisiMalz(g.t, g.r, g.ek)); m.bind(this.isk, new T.Matrix4()); m.castShadow = g.t !== 'Goz'; m.receiveShadow = true; m.frustumCulled = true; m.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.2); this.kok.add(m); this.ag.push(m); }
    this.kok.scale.setScalar(s.olcek || 1);
    this.t1 = null; this.t0 = null; this.kar = 1; this.u = null; this.uk = 0; this.a = AKEM.map(() => new T.Quaternion()); this.don = 0;
  }
  // taban hareket (döngü)
  oyna(ad, o = {}) {
    if (this.t1?.ad === ad && !o.bastan) { this.t1.hiz = o.hiz ?? 1; return this.t1; }
    this.t0 = this.t1; this.kar = this.t0 ? 0 : 1; this.gecis = o.gecis ?? .18;
    return this.t1 = { ad, a: hareket(ad), t: o.t ?? 0, hiz: o.hiz ?? 1, tek: !!o.tek };
  }
  // tek seferlik hareket; ust: yalnız gövde üstü
  yap(ad, o = {}) { this.u = { ad, a: hareket(ad), t: o.bas ?? 0, hiz: o.hiz ?? 1, ust: !!o.ust, son: o.son, gir: o.gir ?? .08, cik: o.cik ?? .16, kal: !!o.kal, dongu: !!o.dongu }; return this.u; }
  birak() { if (this.u) this.u.kal = this.u.dongu = false, this.u.son = Math.min(this.u.son ?? 9, this.u.t + this.u.cik); }
  ornek(c, q, i, w, ust) { // q'yu w ağırlıkla c hareketine yaklaştır
    const a = c.a, n = a.n, f = clamp(c.t / a.sure, 0, 1) * (n - 1), x = Math.min(f | 0, n - 2), u = f - x, o = (i * n + x) * 4, Q = a.Q;
    let ax = Q[o], ay = Q[o + 1], az = Q[o + 2], aw = Q[o + 3], bx = Q[o + 4], by = Q[o + 5], bz = Q[o + 6], bw = Q[o + 7];
    if (ax * bx + ay * by + az * bz + aw * bw < 0) { bx = -bx; by = -by; bz = -bz; bw = -bw; }
    ax += (bx - ax) * u; ay += (by - ay) * u; az += (bz - az) * u; aw += (bw - aw) * u; const l = 1 / Math.hypot(ax, ay, az, aw); ax *= l; ay *= l; az *= l; aw *= l;
    if (w >= 1) { q.set(ax, ay, az, aw); return; }
    if (q.x * ax + q.y * ay + q.z * az + q.w * aw < 0) { ax = -ax; ay = -ay; az = -az; aw = -aw; }
    q.set(q.x + (ax - q.x) * w, q.y + (ay - q.y) * w, q.z + (az - q.z) * w, q.w + (aw - q.w) * w).normalize();
  }
  yer(c, v) { const a = c.a, f = clamp(c.t / a.sure, 0, 1) * (a.n - 1), x = Math.min(f | 0, a.n - 2), u = f - x, P = a.P; for (let k = 0; k < 3; k++) v[k] = P[x * 3 + k] + (P[x * 3 + 3 + k] - P[x * 3 + k]) * u; return v; }
  adim(dt, ciz = true) {
    const ileri = c => { c.t += dt * c.hiz; if (!c.tek && c.a.sure > 0) { while (c.t > c.a.sure) c.t -= c.a.sure; } };
    const { t0, t1, u } = this; if (!t1) return; ileri(t1); if (t0) ileri(t0); if (this.kar < 1) this.kar = Math.min(1, this.kar + dt / this.gecis); if (this.kar >= 1) this.t0 = null;
    let w = 0; if (u) { u.t += dt * u.hiz; const son = u.son ?? u.a.sure; if (u.dongu) while (u.t > u.a.sure) u.t -= u.a.sure; if (u.kal) { u.t = Math.min(u.t, son); this.uk = Math.min(1, this.uk + dt / u.gir); } else if (u.dongu) this.uk = Math.min(1, this.uk + dt / u.gir); else if (u.t >= son) { this.u = null; } else this.uk = Math.min(1, this.uk + dt / u.gir, (son - u.t) / u.hiz / u.cik + .001); } if (!this.u) this.uk = Math.max(0, this.uk - dt / .15); w = this.uk;
    if (!ciz) return; const A = this.AB, k = this.kar; if (u) this.su = u; const s = w > 0 ? this.su : null;
    for (let i = 0; i < A.length; i++) { const q = A[i].quaternion; if (this.t0) { this.ornek(this.t0, q, i, 1); this.ornek(t1, q, i, k); } else this.ornek(t1, q, i, 1); if (s && (!s.ust || UST.has(i))) this.ornek(s, q, i, w); }
    const v = this.yer(t1, [0, 0, 0]); if (this.t0) { const o = this.yer(this.t0, [0, 0, 0]); for (let c = 0; c < 3; c++) v[c] = o[c] + (v[c] - o[c]) * k; } if (s && !s.ust) { const o = this.yer(s, [0, 0, 0]); for (let c = 0; c < 3; c++) v[c] += (o[c] - v[c]) * w; }
    this.pel.position.set(v[0] * this.oran, v[1] * this.oran, v[2] * this.oran);
  }
  tak(kemik, n) { this.kem[kemik].add(n); return n; }
  yok() { this.kok.parent?.remove(this.kok); this.isk.dispose(); }
}

// iki kemikli kol: eli dünya noktasına götürür
const vS = new T.Vector3(), vE = new T.Vector3(), vH = new T.Vector3(), vD = new T.Vector3(), vP = new T.Vector3(), vA = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion();
const cevir = (b, simdi, hedef) => { q1.setFromUnitVectors(simdi.normalize(), hedef.normalize()); b.getWorldQuaternion(q2); q1.multiply(q2); b.parent.getWorldQuaternion(q2).invert(); b.quaternion.copy(q2.multiply(q1)); b.updateMatrixWorld(true); };
export function kolIK(k, y, T_, kutup) {
  const u = k.kem['upperarm_' + y], l = k.kem['lowerarm_' + y], h = k.kem['hand_' + y]; k.kok.updateMatrixWorld(true); u.getWorldPosition(vS); l.getWorldPosition(vE); h.getWorldPosition(vH); const a = vS.distanceTo(vE), b = vE.distanceTo(vH); vD.copy(T_).sub(vS); const d = clamp(vD.length(), .05, a + b - .005); vD.normalize(); const c = (a * a + d * d - b * b) / (2 * a * d), s = Math.sqrt(Math.max(0, 1 - c * c)); vP.copy(kutup).addScaledVector(vD, -kutup.dot(vD)).normalize(); const E = vS.clone().addScaledVector(vD, a * c).addScaledVector(vP, a * s); cevir(u, vE.sub(vS), vA.copy(E).sub(vS)); l.getWorldPosition(vE); h.getWorldPosition(vH); cevir(l, vH.sub(vE), vA.copy(vS).addScaledVector(vD, d).sub(vE));
}
