// Dövüş hesapları. Three.js, ses ve ekran bilmez: sayı alır, sayı verir.
import { DENGE } from '../denge.js';
import { ESYA, SINIF, TAKIM, artiK, mobCan, mobGuc } from '../veri.js';
import { arasi, yuzde } from './sans.js';

const zirhKati = def => DENGE.olcek.zirh / (DENGE.olcek.zirh + def);

// Oyuncunun vuruşu. o: oyuncu (atk, bk, krit, sv, bon), m: hedef (def, sv, tas, boss), v: { k, beceri, krit }
export function oyuncuHasari(o, m, v) {
  let d = o.atk * v.k * arasi(.9, 1.1) * (v.beceri ? o.bk : 1);
  const kr = !!v.krit || yuzde(o.krit), del = yuzde(o.bon.delis);
  if (kr) d *= DENGE.olcek.krit;
  if (!del) d *= zirhKati(m.def);
  if (m.tas) d *= 1 + o.bon.metin / 100;
  if (m.boss) d *= 1 + o.bon.boss / 100;
  const [esik, ceza, en] = DENGE.fark.vur, f = m.sv - o.sv;
  if (f > esik) d *= Math.max(en, 1 - (f - esik) * ceza);
  return { d: Math.max(1, Math.round(d)), kr, del };
}

// Oyuncunun yediği darbe. Dönen: { kacti } ya da { d }
export function alinanHasar(o, guc, kimSv, { alanli, kabuk } = {}) {
  if (yuzde(o.kac) && !alanli) return { kacti: true, d: 0 };
  let d = guc * arasi(.88, 1.12) * zirhKati(o.def);
  const [esik, artis] = DENGE.fark.yara, f = kimSv - o.sv;
  if (f > esik) d *= 1 + (f - esik) * artis;
  if (kabuk) d *= .35;
  return { kacti: false, d: Math.max(1, Math.round(d)) };
}
export const yansiyan = guc => Math.round(guc * .8); // Karanlık Zırh'ın vurana geri verdiği

// d: canavar tablosundaki satır
export const canavarGucu = (d, sv) => ({
  mhp: Math.round(mobCan(sv) * d.can * (d.boss ? DENGE.bossCan : DENGE.canavarCan)),
  guc: mobGuc(sv) * d.guc * (d.boss ? DENGE.bossHasar : DENGE.canavarHasar),
});

// Donanım, stat ve etkilerden oyuncunun bütün değerlerini çıkarır, O üstüne yazar
export function statHesap(O) { const s = SINIF[O.sinif], b = O.bon = { atkY: 0, defY: 0, hp: 0, krit: 0, delis: 0, emme: 0, hiz: 0, xp: 0, metin: 0, boss: 0 }; let atk = 0, def = 0, yur = 0; for (const [k, e] of Object.entries(O.giy)) { if (!e) continue; const d = ESYA[e.id], c = artiK(e.art || 0); if (d.atk) atk += d.atk * c; if (d.def) def += d.def * c; if (d.hp) b.hp += d.hp * c; if (d.hiz) yur += d.hiz; for (const [q, w] of [...(e.ef || []), ...(e.ruh || []), ...(d.oz || [])]) b[q] += w; } { const n = Object.values(O.giy).filter(e => e && ESYA[e.id].efs).length; for (const [k, , L] of TAKIM) if (n >= k) for (const [q, w] of L) b[q] += w; } for (const [k, w] of Object.entries(O.kal)) b[k] += w; const st = O.stat, e = O.et; if (e.ofke) { b.atkY += 30 + O.bec[2] * 4; b.hiz += 25; } if (e.kutsa) { b.atkY += 18 + O.bec[2] * 3; b.defY += 25; b.krit += 15; } if (e.tuy) { b.hiz += 30; yur += 35; }
  O.atk = (6 + O.sv * 1.4 + st.guc * 1.1 + st.cev * .35 + st.zek * .35 + atk) * s.atk * (1 + b.atkY / 100); O.def = (4 + st.can * .4 + O.sv * .6 + def) * (1 + b.defY / 100); O.mhp = Math.round((110 + O.sv * 19 + st.can * 9) * s.can + b.hp); O.mmp = Math.round((55 + O.sv * 5 + st.zek * 5) * s.mp); O.krit = 5 + st.cev * .32 + b.krit; O.kac = Math.min(30, st.cev * .22); O.shiz = s.hiz * (1 + (b.hiz + st.cev * .25) / 100); O.yhiz = 6.3 * (1 + yur / 100); O.bk = 1 + st.zek * .013; O.hp = Math.min(O.hp, O.mhp); O.mp = Math.min(O.mp, O.mmp); }
