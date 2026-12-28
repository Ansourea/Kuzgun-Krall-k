// Oyunun zarı: dövüş, ganimet ve düşman kararları buradan beslenir. Aynı tohum aynı sonucu verir.
// Görsel süsler (parçacık, sallanma) bunu kullanmaz, yoksa ekrandaki toz ganimeti değiştirirdi.
let durum = (Date.now() ^ Math.random() * 2 ** 32) >>> 0;
export const tohumla = t => { durum = t >>> 0; };
export function rast() { // 0 ile 1 arası (1 hariç), mulberry32
  let t = durum = durum + 0x6D2B79F5 >>> 0;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
export const arasi = (a, b) => a + rast() * (b - a);
export const secim = l => l[rast() * l.length | 0];
export const yuzde = p => rast() * 100 < p;
