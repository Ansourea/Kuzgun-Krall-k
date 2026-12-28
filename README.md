# Kuzgun Krallık

Tarayıcıda oynanan, tek kişilik, üç boyutlu ortaçağ aksiyon RPG'si. Three.js ile yazıldı; kurulum veya derleme gerektirmez.

*A single-player 3D medieval action RPG that runs in the browser, built with Three.js. No build step. The game and its code are in Turkish.*

## Özellikler
- Beş sınıf: Savaşçı, Gölge, Okçu, Kara Şövalye, Şaman
- Surlu şehir, kale, köy, ork vadisi, mezarlık ve mahzen
- Görevler, boss'lar, metin taşları, at ve +9'a kadar eşya yükseltme
- Klavye ve dokunmatik kontrol

## Çalıştırma
`index.html` çift tıklanınca açılmaz; dosyalar bir web sunucusundan gelmelidir:

```
python -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini aç.

## Tuşlar
| Tuş | İş |
|---|---|
| W A S D | Hareket |
| 1-4 | Beceriler |
| 5 / F, 6 / G | Can ve mana iksiri |
| Shift | Kaçınma |
| Tab | Hedef değiştirme |
| E | Etkileşim |
| H | Ata binme |
| Z | Yerdekileri toplama |
| C, I, K, J, M | Karakter, çanta, beceri, görev, harita |
| Esc | Ayarlar |

## Klasörler
- `oyun/`: oyun kodu (`oyun/kural/` hasar, ganimet ve şans kuralları)
- `veri/`: model ve simge verileri
- `doku/`: dokular
- `lib/`: Three.js r187

## Lisans
Oyun kodu [MIT](LICENSE) lisanslıdır. Modeller, dokular ve kütüphaneler kendi lisanslarına tabidir: [CREDITS.md](CREDITS.md).
