// Tecrübe ve ganimet hesapları: "kaç tecrübe geldi, ne düştü". Yere koymak ve göstermek başka yerin işi.
import { DENGE } from '../denge.js';
import { EFSUN, SINIF, SV_MAX, mobXp, xpGer } from '../veri.js';
import { arasi, rast, secim, yuzde } from './sans.js';

const N = DENGE.nadir, S = DENGE.dusme;

export function canavarTp(m, d, oyuncuSv) {
  const fark = oyuncuSv - m.sv, kat = DENGE.fark.tp.find(q => fark > q[0])?.[1] ?? (fark < -3 ? DENGE.fark.tpUst : 1);
  return Math.round(mobXp(m.sv) * (d.boss ? DENGE.tp.boss : d.can ** .7) * kat * (m.cagri ? .5 : 1));
}
export const tasTp = t => Math.round(mobXp(t.sv) * (t.totem ? 4 : 12));

// Tecrübeyi işler, seviye atlatır. Dönen: { n: işlenen tecrübe, atladi }
export function tpEkle(o, n) {
  if (o.sv >= SV_MAX) return { n: undefined, atladi: false };
  n = Math.round(n * DENGE.tecrube * (1 + o.bon.xp / 100)); o.xp += n; let atladi = false;
  while (o.sv < SV_MAX && o.xp >= xpGer(o.sv)) { o.xp -= xpGer(o.sv); o.sv++; o.puan += 3; o.bp++; atladi = true; }
  return { n, atladi };
}

// Rastgele özellikler: [[özellik, değer], ...]
export function rasEfsun(sv) {
  const L = [...EFSUN], n = 1 + yuzde(N.efsun2 * 100) + yuzde(N.efsun3 * 100), r = [];
  while (r.length < n) {
    const [k, , , a, b] = L.splice(rast() * L.length | 0, 1)[0], t = Math.max(0, Math.min(1, .25 + sv / 40 + arasi(-.25, .35)));
    r.push([k, Math.max(1, Math.round(a + (b - a) * t * arasi(.6, 1)))]);
  }
  return r;
}
// Rastgele giyilecek eşya: [ad, adet, { art, ef }]
export function rasEsya(sv, boss, sinif) {
  const k = N.kad.filter(q => sv >= q).length, kad = Math.max(0, k - (rast() < N.altKad && !boss ? 1 : 0)), t = secim(['silah', 'silah', 'zirh', 'migfer', 'kalkan', 'kolye', 'cizme']);
  const id = (t !== 'silah' ? t : rast() < .7 ? SINIF[sinif].sil : secim(Object.values(SINIF).map(s => s.sil))) + kad;
  return [id, 1, { art: rast() < (boss ? N.artiBoss : N.arti) ? 1 + (rast() * (boss ? 4 : 2.5) | 0) : 0, ef: rast() < (boss ? N.efsunBoss : N.efsun) ? rasEfsun(sv) : [] }];
}

// Ölen canavardan düşenler. sayac.kurak: eşya düşmeyen kesim sayısı, burada güncellenir
export function canavarGanimeti(m, d, sinif, sayac) {
  const L = []; if (m.cagri && rast() >= .3) return L;
  const altin = Math.round(DENGE.altin * (4 + m.sv * 2.6) * arasi(.6, 1.4) * (d.boss ? 22 : 1));
  if (d.boss || yuzde(S.altin)) L.push(['altin', altin]);
  if (d.dus && yuzde(S.malzeme)) L.push([d.dus, 1]);
  if (yuzde(S.iksir)) L.push([rast() < .7 ? 'can' : 'mana', 2]);
  if (d.boss) {
    for (let i = 0; i < 3; i++) L.push(rasEsya(m.sv, 1, sinif));
    L.push(['parsomen', 1], ['efsun', 2], ['metinp', 5]); if (yuzde(S.bossRuh)) L.push(['ruhtasi', 1]);
  } else if (yuzde(S.esya + (sayac.kurak || 0) * DENGE.kurak)) { sayac.kurak = 0; L.push(rasEsya(m.sv, 0, sinif)); }
  else sayac.kurak = (sayac.kurak || 0) + 1;
  return L;
}
export function tasGanimeti(t, sinif) {
  const L = [['metinp', 2 + (rast() * 3 | 0)], ['altin', Math.round(DENGE.altin * (60 + t.sv * 28) * arasi(.8, 1.3))]];
  if (yuzde(S.tasEsya)) L.push(rasEsya(t.sv, rast() < .4, sinif));
  if (yuzde(S.tasEfsun)) L.push(['efsun', 1]); if (yuzde(S.tasParsomen)) L.push(['parsomen', 1]); if (yuzde(S.tasRuh)) L.push(['ruhtasi', 1]);
  return L;
}
