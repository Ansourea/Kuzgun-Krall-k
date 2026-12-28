// Ödül anları: ses, kısa duraklama, parıltı ve ekran vurgusu tek yerden çıkar. Yeni bir an eklemek için tabloya satır yaz.
import { ses } from './ses.js';
import * as F from './efekt.js';
import { Z, OL } from './olay.js';
// ses; dur: darbe duraklaması, yavas: ağır çekim (sn); sars; halka [yarıçap, süre]; sutun [yarıçap, boy, süre]; parca: adet; isik: çevreyi aydınlatan çakım; sarmal: dönerek yükselen ışık; kenar: ekran kenarı parıltısı; ui: vurgulanan parça; ara: en az aralık (sn)
const AN = {
  krit: { ses: 'kritv', dur: .03, sars: .06, ara: .22 },
  bitirici: { ses: 'kritik', dur: .07, sars: .28 },
  seviye: { ses: 'seviye', dur: .1, yavas: .5, sars: .25, halka: [5, .8], sutun: [1.5, 9, 1.6], parca: 60, isik: 1, sarmal: 1, renk: 0xffd060, kenar: '#ffc850', ui: '#svk' },
  dustu: { ses: 'nadir', halka: [1.8, .7], parca: 22, renk: 0xffc040, ara: .25 },
  alindi: { ses: 'tak', kenar: '#6ab0ff', ui: '[data-p=canta]' },
  efsane: { ses: 'efsane', yavas: .9, sars: .4, halka: [7, 1], sutun: [1.4, 16, 2], parca: 70, isik: .9, renk: 0xff6a1a, kenar: '#ff7a2a' },
  ticaret: { ses: 'altin', ui: '#panel .akce' },
  kutu: { ses: 'kapan', sutun: [1.1, 6, 1], parca: 40, renk: 0xffc850 },
  uretim: { ses: 'basari', kenar: '#ffc850', ui: '#panel' },
  dovme: { ses: 'basari', kenar: '#ffc850', ui: '#panel' },
};
const son = {}; let kenar, kz = 0;
export function an(ad, o = {}) { // o: { x, y, z, renk, ses }
  const a = AN[ad], t = performance.now() / 1000; if (!a || a.ara && t - (son[ad] || -9) < a.ara) return; son[ad] = t;
  const yer = o.x !== undefined, r = o.renk ?? a.renk; ses(o.ses || a.ses, o.uzakta ? o : undefined);
  if (a.dur) Z.dur = Math.max(Z.dur, a.dur); if (a.yavas) Z.yavas = Math.max(Z.yavas, a.yavas); if (a.sars) OL.sars(a.sars);
  if (yer && a.halka) F.halka(o.x, o.y, o.z, a.halka[0], r, a.halka[1]);
  if (yer && a.sutun) F.sutun(o.x, o.y, o.z, a.sutun[0], a.sutun[1], r, a.sutun[2]);
  if (yer && a.parca) F.parca({ n: a.parca, x: o.x, y: o.y + .8, z: o.z, yay: .5, hiz: 3, yon: [0, 2.2, 0], renk: r, renk2: 0xff9020, boy: .15, sure: 1.2, ag: 2 });
  if (a.isik) F.cakim(a.isik, r); if (yer && a.sarmal) for (let i = 0; i < 48; i++) { const t = i / 48 * 12.6, q = 1.3 - i / 48 * .5; F.parca({ x: o.x + Math.sin(t) * q, y: o.y + .1 + i / 48 * 2.2, z: o.z + Math.cos(t) * q, yay: .03, hiz: .1, yon: [Math.cos(t) * 1.6, 1.5, -Math.sin(t) * 1.6], renk: 0xfff0b0, renk2: r, boy: .17, sure: 1.3, surt: .5 }); } // yükselen sarmal
  if (a.kenar) { if (!kenar) { kenar = document.createElement('div'); kenar.id = 'kenar'; document.body.append(kenar); } kenar.style.setProperty('--r', a.kenar); kenar.classList.add('ac'); clearTimeout(kz); kz = setTimeout(() => kenar.classList.remove('ac'), 260); }
  if (a.ui) setTimeout(() => { const e = document.querySelector(a.ui); if (e) { e.classList.remove('vurgu'); void e.offsetWidth; e.classList.add('vurgu'); setTimeout(() => e.classList.remove('vurgu'), 700); } }); // pencere yeniden çizildikten sonra
}
