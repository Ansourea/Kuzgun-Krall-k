// Dokulu, iskeletli kurt (arac/kurt.mjs üretir). Dışarıya eski Hayvan ile aynı düğmeleri verir; dosyası inmediyse Hayvan'ın kurdu kullanılır.
import { T, clamp, doku, inceDoku } from './cekirdek.js';
import { isik } from './donanim.js';
import { glbYukle, glbHazir, glbKopya } from './glb.js';
import { Hayvan } from './hayvan.js';
const YOL = 'veri/kurt.json', MC = {}, HIZ = { yuru: .94, tiris: 2.34, kos: 6.17 }; // klibin kendi hızı (m/sn): ayak kaymasın diye oynatma hızı buna bölünür
let goz;
const malzeme = renk => { if (MC[renk]) return MC[renk]; const m = MC[renk] = new T.MeshStandardMaterial({ map: doku('Kurt', 1), color: renk, roughness: .92, alphaTest: .5, vertexColors: true, side: T.DoubleSide, envMapIntensity: .7 }); inceDoku(m, 'Kurt_n'); m.name = 'Kurt'; return m; };
export const kurtHazirla = async cizici => { await glbYukle(YOL); const k = new Kurt({ tip: 'kurt' }); await cizici?.(k.kok); k.yok(); }; // malzeme önceden derlenir ki ilk kurtta takılma olmasın
export const hayvanYap = s => s.tip === 'kurt' && glbHazir(YOL) ? new Kurt(s) : new Hayvan(s);
export class Kurt {
  constructor(s) {
    const g = glbKopya(YOL); this.s = s; this.kok = new T.Group(); this.kok.userData.canli = 1; this.kok.add(g.kok); this.kem = g.kem; this.ag = g.ag; this.mix = g.karistir; this.oran = s.olcek || 1; this.kok.scale.setScalar(this.oran);
    for (const a of g.ag) { a.material = malzeme(s.renk ?? 0xffffff); a.castShadow = a.receiveShadow = true; a.boundingSphere = new T.Sphere(new T.Vector3(0, .6, 0), 2); }
    goz ??= new T.SphereGeometry(1, 8, 6); for (const x of [-1, 1]) { const e = new T.Mesh(goz, isik(s.goz ?? 0xffc23a, .9)); e.scale.setScalar(.0125); e.position.set(x * .057, .036, .104); this.kem.bas.add(e); }
    this.E = {}; for (const ad in g.klip) { const e = this.E[ad] = this.mix.clipAction(g.klip[ad]); if (ad in HIZ || ad === 'dur') { e.play(); e.setEffectiveWeight(ad === 'dur' ? 1 : 0); e.time = Math.random() * g.klip[ad].duration; } else { e.setLoop(T.LoopOnce); e.clampWhenFinished = true; } }
    this.v = 0; this.hv = 0; this.tek = null; this.bek = 0; this.adim(0);
  }
  yuru(v) { this.hv = v; }
  oyna(ad, hiz, gir = .08) { if (this.oldu) return; const e = this.E[ad]; if (this.tek && this.tek !== e) this.tek.fadeOut(gir); e.reset().setEffectiveTimeScale(hiz).setEffectiveWeight(1).fadeIn(gir).play(); this.tek = e; }
  eylem(ad, sure = .7) { ad === 'kukre' ? this.oyna('ulu', 2.2 / Math.max(sure, 1.6), .2) : this.oyna('saldir', 1.25); } // ısırma .33 sn'de iner, oyun.js'teki vuruş anı
  sarsil(yon = Math.PI) { this.yat = Math.sin(yon) * -.22; this.it = -Math.cos(yon) * .1; if (this.tek === this.E.saldir && this.tek.time < .45) return; this.oyna('vurul', 1.15, .04); } // hamlesi yarıda kesilmez
  ol() { if (this.oldu) return; this.oyna('ol', 1.1, .06); this.oldu = 1; }
  kalk() { this.oldu = 0; this.tek?.fadeOut(.15); this.tek = null; }
  adim(dt, ciz = true) {
    this.v += (this.hv - this.v) * (1 - Math.exp(-dt * 8)); this.bek += dt; if (!ciz) return; dt = this.bek; this.bek = 0;
    const v = this.oldu ? 0 : this.v / this.oran, E = this.E, a = clamp(v / .7, 0, 1), b = clamp((v - 1.5) / .7, 0, 1), c = clamp((v - 3.2) / 1.2, 0, 1), W = { dur: 1 - a, yuru: a * (1 - b), tiris: b * (1 - c), kos: c };
    if (this.tek && !this.oldu && this.tek.time >= this.tek.getClip().duration - .12) { this.tek.fadeOut(.12); this.tek = null; }
    const alt = this.tek ? (this.tek === E.saldir ? .15 : this.tek === E.vurul ? .5 : .001) : 1; // tek seferlik hareket sürerken yürüyüş geri çekilir
    for (const k in W) { const e = E[k], h = W[k] * alt, s = e.getEffectiveWeight(); e.setEffectiveWeight(this.oldu ? 0 : dt ? s + (h - s) * (1 - Math.exp(-dt * 14)) : h); if (HIZ[k]) e.setEffectiveTimeScale(clamp(v / HIZ[k], .5, 1.9)); }
    this.mix.update(dt); if (this.yat || this.it) { const k = this.kok.children[0], s = Math.exp(-dt * 9); this.yat *= s; this.it *= s; if (Math.abs(this.yat) + Math.abs(this.it) < .004) this.yat = this.it = 0; k.rotation.set(-this.it, 0, this.oldu ? 0 : this.yat); } // darbenin geldiği yöne göre yana ya da geriye savrulur
  }
  yok() { this.mix.stopAllAction(); this.kok.parent?.remove(this.kok); for (const a of this.ag) a.skeleton?.dispose(); }
}
