# Webb'i Öğren

James Webb Uzay Teleskobu'nun nasıl çalıştığını tarayıcıda, 3D ve etkileşimli derslerle öğreten Türkçe bir site.
Dilum Sanjaya'nın [Learn Arduino](https://learn-arduino-red.vercel.app/) sitesinden esinlenen kişisel bir öğrenme projesi.

## Çalıştırma

```bash
npm install
npm run dev      # http://localhost:5181
npm run build    # dist/ klasörüne statik site
```

## Dersler

| # | Ders | Elle dene | Konsolda |
|---|---|---|---|
| 1 | Webb ile tanış | 8 etiketli parça, döndür, katla/aç | Gerçek açılma takvimi (25 Ara 2021 – 8 Oca 2022) |
| 2 | Işığı topla | Ayna çapı kaydırıcısı, foton yağmuru | Derin alanda kaç galaksi göründü |
| 3 | Aynaları hizala | 18 nokta → tek keskin yıldız, hata kaydırıcısı | 2022 hizalama adımları |
| 4 | Hedefe kilitlen | Görüş bölgesi (85°–135°), hedef seçimi | Dönüş, yıldız izleyici, FGS kilidi |
| 5 | Neden kızılötesi? | Hubble ↔ Webb sürgüsü, kırmızıya kayma | Lyman kırılmasının kayması |
| 6 | Soğuk kal | Katman sayısı, kriyosoğutucu | 105 günlük soğuma |
| 7 | Filtreleri birleştir | Filtreleri aç/kapat, renk sırası | Filtre çarkı, birleştirme |
| 8 | Dedektörü oku | Grup sayısı, kozmik ışın ayıklama | Rampa okuma |
| 9 | Işığı parçala | Molekülleri aç/kapat | WASP-39 b geçiş tayfı |
| 10 | L2 ve eve veri | İstasyon ve hız seçimi | Derin Uzay Ağı, indirme |
| 11 | Görev: bir gözlem yap | Hedef ve süre | Baştan sona gözlem, gerçek görüntü |

Ayrıca: **Parçalar** (8 parçanın ayrıntısı), **Simülatör** (tüm kontroller serbest), **Ayarlar**.
İlerleme yalnızca tarayıcıda (`localStorage`) saklanır.

## Yapı

```
src/
  main.js            uygulama, yönlendirme (#ders-adı), ders yaşam döngüsü
  scene/stage.js     renderer, izometrik kamera, kontroller, küçük resimler
  scene/webb.js      kodla çizilmiş Webb modeli ve açılma aşamaları
  ui/                panel, etiketler, ders şeridi, görüntü penceresi, yıldızlar
  lessons/lNN-*.js   her ders: sekmeler, betik + parametreler, setup(), run()
  lessons/runtime.js Çalıştır/Durdur akışı (log, wait, tween)
  data/              parçalar ve sözlük
public/img/          ESA/Webb görüntüleri (CC BY 4.0)
```

Yeni ders eklemek için `lessons/` içine aynı biçimde bir dosya yazıp `lessons/index.js` listesine ekle.

## Kaynaklar ve atıf

- Sayılar: [NASA Webb](https://science.nasa.gov/mission/webb/), [STScI JWST belgeleri (JDox)](https://jwst-docs.stsci.edu/), her dersin ÖZELLİKLER sekmesinde ayrıca listelenir.
- Görüntüler (CC BY 4.0): NASA, ESA, CSA, STScI — weic2205a, weic2207a (Webb ERO Production Team), weic2208a, weic2209a, weic2216d (J. DePasquale, A. Koekemoer, A. Pagan).
- Bazı canlandırmalar eğitim amaçlı yaklaşıktır ve ilgili derste belirtilmiştir: derin alan sayımları, katman–sıcaklık modeli, filtre katmanları, dedektör gürültüsü, WASP-39 b tayf noktaları.
- NASA, ESA veya STScI ile bağlantısı yoktur.


---

## Yapımcı

Bu proje **[@cosmonotivy](https://x.com/cosmonotivy)** tarafından yapıldı.
Yeni projelerimden haberdar olmak için beni X'te (Twitter) takip edebilirsin: [x.com/cosmonotivy](https://x.com/cosmonotivy)
