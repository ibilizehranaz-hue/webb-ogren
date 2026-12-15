// Webb'in etiketlenen 8 parçası. Sayılar NASA/STScI kaynaklarından (bkz. data/sources.js).
export const PARTS = [
  {
    id: 'primary',
    name: 'Ana ayna',
    icon: 'mirror',
    short: '18 altıgen, altın kaplı parça. Uzaktan gelen ışığı toplar.',
    where: 'Ön yüz, kalkanın üstünde',
    what: 'Işığı toplar ve ikincil aynaya odaklar',
    long:
      'Webb’in ışık kovası. 6,5 m çapında; 18 altıgen {{berilyum|berilyum}} parçadan oluşur, her biri kenardan kenara 1,32 m. Yüzeyi yalnızca 100 nm kalınlığında altınla kaplı. Altın, {{kizilotesi|kızılötesi}} ışığı çok iyi yansıtır. Kanatlar fırlatmada geriye katlıydı.',
  },
  {
    id: 'secondary',
    name: 'İkincil ayna',
    icon: 'secondary',
    short: 'Toplanan ışığı geri, aynanın ortasındaki delikten içeri yansıtır.',
    where: 'Üç kolun ucunda, ana aynanın önünde',
    what: 'Işığı ana aynanın ortasından bilim aletlerine yollar',
    long:
      '0,74 m çapında, dışbükey (tümsek) bir ayna. Ana aynadan gelen ışık burada geri döner ve ortadaki delikten geçerek aletlere ulaşır. Arkasında, konumunu ayarlayan 6 {{aktuator|aktüatör}} vardır.',
  },
  {
    id: 'struts',
    name: 'Ayna kolları',
    icon: 'struts',
    short: 'İkincil aynayı tam doğru yerde tutan üç ayaklı destek.',
    where: 'Ana aynanın kenarlarından öne uzanır',
    what: 'İkincil aynayı sabit ve hizalı tutar',
    long:
      'Resmî adı “ikincil ayna destek yapısı”. Fırlatma sırasında katlıydı; 5 Ocak 2022’de açılıp kilitlendi. Kollardan biri dikey durduğu için Webb fotoğraflarındaki yıldızlarda altı büyük ışınım çizgisine ek olarak iki küçük yatay çizgi görünür.',
  },
  {
    id: 'sunshield',
    name: 'Güneş kalkanı',
    icon: 'shield',
    short: 'Tenis kortu büyüklüğünde 5 katlı şemsiye. Teleskobu serin tutar.',
    where: 'Teleskobun altında, gövdenin üstünde',
    what: 'Güneş, Dünya ve Ay’ın ısısını keser',
    long:
      '21,2 m × 14,2 m. Saç telinden ince, alüminyum kaplı 5 {{kapton|Kapton}} katman. Güneş’e bakan taraf yaklaşık +85 °C, teleskop tarafı yaklaşık −233 °C olur. Alttaki iki katmandaki silisyum kaplama onlara leylak/pembe rengini verir.',
  },
  {
    id: 'isim',
    name: 'Bilim aletleri bölmesi',
    icon: 'instrument',
    short: 'Işığı görüntüye ve tayfa çeviren dört alet burada.',
    where: 'Ana aynanın arkası',
    what: 'Kameralar, tayfölçerler ve kılavuz sensörü taşır',
    long:
      '{{nircam|NIRCam}} (yakın kızılötesi kamera), {{nirspec|NIRSpec}} (tayfölçer), {{miri|MIRI}} (orta kızılötesi alet) ve {{fgs|FGS/NIRISS}} (ince yönlendirme sensörü + kamera/tayfölçer). Yakın kızılötesi aletler yaklaşık 39 K’de, MIRI ise bir {{kriyo|kriyosoğutucu}} ile 7 K’de çalışır.',
  },
  {
    id: 'bus',
    name: 'Uzay aracı gövdesi',
    icon: 'bus',
    short: 'Teleskobun beyni ve kasları: bilgisayar, yakıt, yön kontrolü.',
    where: 'Kalkanın altında, sıcak tarafta',
    what: 'Güç, iletişim, yön ve yörünge kontrolü',
    long:
      'Bilgisayar, veri kaydedici, yakıt tankları, iticiler, {{reaksiyon|reaksiyon tekerleri}} ve 2 {{yildizizleyici|yıldız izleyici}} burada. Kalkanın sıcak tarafında durur, böylece ürettiği ısı teleskoba ulaşmaz.',
  },
  {
    id: 'solar',
    name: 'Güneş paneli',
    icon: 'solar',
    short: 'Teleskobun elektriğini üretir, hep Güneş’e döner.',
    where: 'Gövdeden arkaya uzanır',
    what: 'Güneş ışığından elektrik üretir',
    long:
      'Fırlatmadan yaklaşık yarım saat sonra açılan ilk parçaydı; o ana kadar Webb pille çalışıyordu. Kalkanın sıcak tarafında kaldığı için teleskobu ısıtmaz.',
  },
  {
    id: 'antenna',
    name: 'Anten',
    icon: 'antenna',
    short: 'Verileri Dünya’ya gönderir, komutları alır.',
    where: 'Gövdenin altında, dönebilen kolda',
    what: 'Bilim verisini Dünya’ya indirir',
    long:
      '0,6 m’lik yüksek kazançlı {{kaband|Ka-bant}} anten, saniyede 3,5 MB’a kadar veri gönderir. Komutlar ise daha yavaş S-bant üzerinden gelir. Karşısında NASA’nın {{dsn|Derin Uzay Ağı}} var: Kanberra, Madrid ve Goldstone.',
  },
];

export const PART_BY_ID = Object.fromEntries(PARTS.map((p) => [p.id, p]));
