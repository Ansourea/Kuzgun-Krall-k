// Denge ayarları: oyunun bütün ince ayarı burada. Sayıyı değiştir, sayfayı yenile. 1 = olduğu gibi.
export const DENGE = {
  tecrube: 1,            // kazanılan bütün tecrübe
  tp: { ger: [55, 1.92, 45], mob: [8, 8.4, 1.22], boss: 14 }, // seviye bedeli: a·sv^b + c; canavar tecrübesi: a + b·sv^c; boss katı
  altin: 1,              // canavar ve taşlardan düşen altın
  // ölçekler: canavar canı a + b·sv^c, canavar gücü a + b·sv; kritik katı; zirh: hasarı yarıya indiren savunma
  olcek: { can: [24, 13, 1.17], guc: [6, 2.7], krit: 2, zirh: 100, arti: [.075, .06] }, // arti: her + için güç payı, +6'dan sonra eklenen pay
  fark: { vur: [4, .07, .35], yara: [3, .06], tp: [[8, .15], [5, .5]], tpUst: 1.25 }, // seviye farkı: kaç seviyeden sonra, seviye başına ceza, en düşük kat; tp: sen bu kadar üstünsen tecrübe katı
  canavarCan: 1, canavarHasar: 1,
  bossCan: 1, bossHasar: 1,
  kosu: 1.45,            // dövüş dışında koşu hızı çarpanı
  dovBedel: [60, 34],    // dövme bedeli: a + eşya seviyesi·b, her basamakta dovArtis katı
  dovSans: [100, 95, 90, 82, 72, 62, 52, 42, 33], dovArtis: 1.55, // +1..+9 dövme şansı (%), her basamakta bedelin katı
  sabir: 8,              // dövme tutmadıkça sonraki denemeye eklenen şans (%)
  onarim: .035,          // düştüğün yerde kalkmanın bedeli: giydiklerinin dükkân değerine oran (cebindekinden çok olamaz)
  satis: .28,            // giyilen eşyanın satış değeri (dükkân fiyatına oran)
  kurak: .12,            // eşya düşmeyen her canavarda eşya şansına eklenen (%); düşünce sıfırlanır
  nadir: { arti: .35, artiBoss: .8, efsun: .22, efsunBoss: .7, efsun2: .55, efsun3: .3, altKad: .35, kad: [7, 16, 24] }, // düşen eşya: artılı gelme, özellikli gelme, 2. ve 3. özellik, bir alt sınıf gelme, sınıfların başladığı seviye
  dusme: { altin: 55, malzeme: 30, iksir: 9, esya: 1.5, bossRuh: 60, tasEsya: 75, tasEfsun: 35, tasParsomen: 20, tasRuh: 16 }, // düşme şansları (%)
  kutu: [.05, .13, .28, .5, .75], // hazine kutusu: binek/pelerin, ruh taşı, parşömen, efsun, eşya; kalanı altın (üst üste toplam)
  efsane: [8, 5],        // efsane düşme şansı, her boş kesimde eklenen (%)
  olay: { ilk: 150, ara: [420, 600], sv: 3 }, // dünya olayı: ilk bekleme, sonraki aralık (saniye), en düşük seviye
  uretim: { altin: .35, satis: .12,           // üretimin altın bedeli ve üretilen eşyanın satış değeri (dükkân fiyatına oran)
    malzeme: [[['kurtdis', 6]], [['zehir', 6], ['kese', 5]], [['orknisan', 10], ['kemik', 5]], [['boynuz', 12], ['kemik', 8]]], // Acemi, Muhafız, Kuzgun, Ejder
    tarif: [['efsun', [['metinp', 8]], 500], ['parsomen', [['efsun', 2]], 400], ['ruhtasi', [['parsomen', 1], ['metinp', 6]], 800]], // çıkan, girenler, altın
    muhur: [['efsun', 2, 2], ['parsomen', 2, 3], ['ruhtasi', 1, 3], ['kutu', 2, 4]] }, // alınan, adet, mühür bedeli
};
