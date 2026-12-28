// Dövüş olaylarının görünen ve duyulan yanı: ses, parçacık, sayı, sarsıntı, kısa duraklama. Kural değiştirmez.
import { rnd } from './cekirdek.js';
import { zemin } from './dunya.js';
import * as F from './efekt.js';
import { ses } from './ses.js';
import { an } from './an.js';
import { dinle, OL, Z } from './olay.js';

const ara = {}, seyrek = (ad, sn) => { if (Z.t - (ara[ad] ?? -9) <= sn && Z.t >= (ara[ad] ?? -9)) return false; ara[ad] = Z.t; return true; };

dinle('basOldu', ({ L }) => { for (const k of L) OL.yazi(k, '!', 'krit'); if (L[0].d.hay === 'kurt') ses('kurt', L[0]); });
dinle('vurus', ({ o, m, d, kr, del, ek, a }) => {
  OL.yazi(m, d, del ? 'del' : kr ? 'krit' : 'vur');
  if (ek.beceri && seyrek('beceri', .2)) { Z.dur = Math.max(Z.dur, .045); OL.it?.(o.a, .12); }
  if (kr) { ek.beceri ? ses('kritv') : an('krit'); OL.it?.(o.a, .07); }
  const sx = Math.sin(a), sz = Math.cos(a), y = zemin(m.x, m.z) + (m.boy || 1.1), vx = m.x - sx * m.r * .8, vz = m.z - sz * m.r * .8, renk = m.tas ? m.renk : ek.renk;
  F.yildiz(vx + rnd(-.12, .12), y + rnd(-.15, .2), vz + rnd(-.12, .12), kr ? 1.25 : .7, kr ? 0xff9a28 : renk ?? 0xffc060, kr);
  if (kr) F.parca({ n: 10, x: vx, y, z: vz, yay: .1, hiz: 7, yon: [sx * 3, 1.5, sz * 3], renk: 0xffe08a, renk2: 0xff5a10, boy: .13, sure: .45, ag: 9 });
  if (!m.tas && m.m && m.ud < 40) F.parla(m.m.kok, kr ? .2 : .1, kr ? .13 : .09);
  F.parca({ n: kr ? 14 : 8, x: m.x - sx * m.r * .7, y, z: m.z - sz * m.r * .7, yay: .12, hiz: kr ? 5 : 3.4, renk: renk ?? 0xfff0c0, renk2: m.tas ? m.renk : 0xff7020, boy: .1, sure: .32, ag: 6 });
  if (!m.tas && !ek.beceri) F.parca({ n: 5, x: m.x, y, z: m.z, yay: .15, hiz: 2.2, yon: [sx * 2, 1, sz * 2], renk: 0x7a0c0c, renk2: 0x3a0404, boy: .09, sure: .5, ag: 9, isik: 0 });
});
dinle('oldu', ({ o, m, tp, yakin }) => {
  ses(m.d.hay ? 'olhayvan' : m.d.ses === 'ork' || m.d.zombi ? 'olcanavar' : 'olinsan', m);
  if (!m.d.boss && yakin && seyrek('oldu', .35)) Z.dur = Math.max(Z.dur, .06);
  if (tp !== undefined) OL.yazi(o, '+' + tp + ' TP', 'xp');
  if (m.d.boss) { Z.yavas = 1.2; OL.buyuk(m.d.ad + ' yenildi', 'Yere düşenleri topla (Z).'); ses('zafer'); OL.sars(.8); F.sutun(m.x, zemin(m.x, m.z), m.z, 2.4, 14, 0xffc060, 1.8); }
});
dinle('kacti', ({ o, sessiz }) => { if (!sessiz) OL.yazi(o, 'Kaçındı', 'kac'); ses('kacin'); });
dinle('kabuk', ({ o }) => F.halka(o.x, o.m.kok.position.y + .8, o.z, 1.2, 0x9050ff, .25));
dinle('yansidi', ({ kim, d }) => OL.yazi(kim, d, 'vur'));
dinle('yara', ({ o, d, kim }) => {
  OL.yazi(o, d, 'ben'); ses(o.et.zirh ? 'savus' : d > o.mhp * .16 ? 'yaraA' : 'yara'); OL.sars(Math.min(.5, d / o.mhp * 3));
  if (kim && kim.x !== undefined) OL.it?.(Math.atan2(o.x - kim.x, o.z - kim.z), Math.min(.28, .08 + d / o.mhp));
});
dinle('oyuncuOldu', () => ses('olum'));
dinle('seviye', ({ o }) => an('seviye', { x: o.x, y: o.m.kok.position.y, z: o.z }));
dinle('tasVuruldu', ({ t }) => { ses('tas', t); t.m.rotation.z = rnd(-.04, .04); t.mal.emissiveIntensity = .12 + (1 - t.hp / t.mhp) * .9; });
dinle('tasCagirdi', ({ t, L }) => { for (const k of L) F.sutun(k.x, zemin(k.x, k.z), k.z, .7, 4, t.renk, .7); F.halka(t.x, zemin(t.x, t.z), t.z, 9, t.renk, .7); ses('kir', t); OL.sars(.35); OL.bildir(`${t.d.ad} canavar çağırdı!`, 'kotu'); });
dinle('tasKirildi', ({ o, t, tp }) => {
  const y = zemin(t.x, t.z); ses('kir', t); ses('patla', t); OL.sars(.8); Z.dur = .1;
  F.parca({ n: 70, x: t.x, y: y + 1.4, z: t.z, yay: .8, hiz: 6, renk: t.renk, boy: .3, sure: 1 }); F.parca({ n: 40, x: t.x, y: y + 1, z: t.z, yay: .8, hiz: 5, renk: 0x3a3c44, boy: .24, sure: 1.1, ag: 12, isik: 0 });
  F.sutun(t.x, y, t.z, 2, 18, t.renk, 1.3); F.halka(t.x, y, t.z, 10, t.renk, .7); OL.yazi(o, '+' + tp + ' TP', 'xp');
});
