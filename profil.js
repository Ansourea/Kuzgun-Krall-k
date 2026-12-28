// Görüntü profilleri: bütün ayar burada. Performans / Dengeli / Sinematik
export const PROFIL = [
  // piksel: en yüksek ekran yoğunluğu, carp: çizim boyu çarpanı, golge: gölge haritası, alan: gölge yarıçapı (m), kisi: insan ve hayvan gölgesinin görüldüğü mesafe (m)
  // ornek: kenar yumuşatma örneği (4 yerine 2: kare başına 1 ms kazanç), parlama: 0 = kapalı, ince: ince yüzey dokuları (kapalıysa indirilmez), uzak: görüş mesafesi, fener: gerçek meşale ışığı, kenar: ekran kenarı kararması
  { ad: 'Performans', piksel: 1, carp: .85, golge: 1024, alan: 28, kisi: 13, parlama: 0, ince: 0, uzak: .62, fener: 0, kenar: 0, her: 0 },
  { ad: 'Dengeli', ornek: 2, piksel: 1.25, carp: 1, golge: 2048, alan: 40, kisi: 18, parlama: .32, ince: 1, uzak: .85, fener: 1, kenar: 0, her: 0 },
  { ad: 'Sinematik', ornek: 4, piksel: 1.6, carp: 1, golge: 2048, alan: 48, kisi: 24, parlama: .32, ince: 1, uzak: 1, fener: 1, kenar: 1, her: 1 }, // her: hız yetiyorsa gölge her karede yenilenir
];
const oku = () => { try { return JSON.parse(localStorage.getItem('kuzgun2-ayar'))?.kal; } catch { } };
export const ilkProfil = PROFIL[oku()] ? oku() : matchMedia('(pointer:coarse)').matches ? 0 : 2; // telefonda düşük başlar

// Çizim boyunu kare süresine göre ayarlar; 2,5 saniyede bir çağrılır. d: { olcek, iyi, bekle, artti }, ort: ortalama kare süresi (ms)
// Yavaşsa süreyle orantılı küçülür. Büyütmek yine yavaşlattıysa bir dahaki denemeyi geciktirir ki görüntü sürekli gidip gelmesin.
export const olcekBas = () => ({ olcek: 1, iyi: 0, bekle: 6, artti: 0 });
export function olcekSec(d, ort) {
  if (ort > 20 && d.olcek > .6) { d.olcek = Math.max(.6, d.olcek * Math.max(.8, Math.sqrt(16.6 / ort))); d.iyi = 0; if (d.artti) d.bekle = Math.min(60, d.bekle * 2); d.artti = 0; return true; }
  if (ort < 17.6 && d.olcek < 1) { if (++d.iyi >= d.bekle) { d.iyi = 0; d.olcek = Math.min(1, d.olcek + .1); d.artti = 1; return true; } } else d.iyi = 0;
  return false;
}
