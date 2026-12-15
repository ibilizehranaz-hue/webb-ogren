// Ders 1 — Webb ile tanış: parçalar, etiketler ve uzayda açılma.
import { PARTS } from '../data/parts.js';
import { stageT } from '../scene/webb.js';

const SRC = [
  ['NASA Webb Bilgi Sayfası', 'https://science.nasa.gov/mission/webb/fact-sheet/'],
  ['NASA Webb Açılma', 'https://science.nasa.gov/mission/webb/deployment/'],
];

export default {
  id: 'tanis',
  title: 'Webb ile tanış',
  view: { theta: 0.62, phi: 1.08, zoom: 1.3, target: [0, 2.6, 0], labels: 'tags' },
  thumb: { theta: 0.75, phi: 1.12, zoom: 1.6, target: [0, 2.5, 0] },

  tabs: {
    overview: {
      title: 'James Webb Uzay Teleskobu',
      text: 'Webb, evrenin ilk galaksilerini görmek için yapılmış bir {{kizilotesi|kızılötesi}} teleskop. Uzayda kendini açan bir origamiye benziyor: 6,5 m’lik aynası ve tenis kortu büyüklüğündeki kalkanı açık hâlde hiçbir rokete sığmaz. Bu yüzden katlanarak fırlatıldı ve uzayda iki haftada açıldı.',
      bullets: [
        ['mirror', 'Işığı toplayan dev bir ayna ve onu odaklayan küçük ikincil ayna'],
        ['shield', 'Aynayı ve aletleri yaklaşık −233 °C’de tutan 5 katlı güneş kalkanı'],
        ['rocket', 'Ariane 5’in 5,4 m çaplı burun konisine sığmak için katlandı'],
      ],
      more: 'Webb’i iki yarı olarak düşün. Kalkanın üstündeki **soğuk taraf**ta ayna ve bilim aletleri durur. Altındaki **sıcak taraf**ta Güneş paneli, anten ve uzay aracı gövdesi bulunur. Kalkan ikisini ayırır; Güneş’in ısısı ve ışığı soğuk tarafa geçemez. Derslerin çoğu bu ayrıma dayanıyor.<br><br>Webb, NASA, ESA (Avrupa) ve CSA (Kanada) ortak projesi. Dünya’dan 1,5 milyon km uzakta, {{l2|L2}} noktasının çevresinde dolanıyor.',
    },
    parts: {
      intro: 'Satıra, sahnedeki etikete ya da doğrudan parçaya tıkla: parça parlar ve kartı açılır.',
      rows: PARTS.map((p) => [p.id, p.where, p.what]),
      more: 'Üç ana bölüm var: **Optik Teleskop Elemanı** (aynalar ve kollar), **Bilim Aletleri Modülü** (ISIM) ve **uzay aracı** (gövde, Güneş paneli, anten, kalkan). Gövdeyi teleskoba bağlayan, açılırken uzayan bir kule de var; kule teleskobu kalkandan uzaklaştırarak ısı geçişini azaltır.',
    },
    how: {
      intro: 'Sağdaki betik, Webb’in 25 Aralık 2021 – 8 Ocak 2022 arasındaki gerçek açılma sırasını oynatır.',
      steps: [
        '<code>telescope.stow()</code> teleskobu fırlatma hâline getirir: kalkan paletleri dik, ikincil ayna katlı, ana aynanın iki kanadı arkaya kıvrık.',
        'Önce **Güneş paneli** açılır (pil bitmeden elektrik lazım), sonra **anten** (Dünya ile konuşmak için).',
        'Sonra **güneş kalkanı**: paletler iner, kule uzar, yan kollar kalkanı iki yana açar, 5 katman gerilip birbirinden ayrılır.',
        'Hız seçimini değiştirip ▶’e bas. ■ ile yarıda durdur; sahneyi döndürüp katlı parçaların nasıl iç içe durduğuna bak.',
      ],
      more: 'Açılma, mühendislerin “344 tek noktalı hata” dediği adımlardan oluşuyordu: Bunlardan biri bile başarısız olsaydı görev tehlikeye girerdi. Hepsi sorunsuz tamamlandı. Kalkan açılırken yaklaşık 400 makara ve 90 gergi kablosu çalıştı.',
    },
    specs: {
      rows: [
        ['Fırlatma', '25 Ara 2021 · 12:20 UTC'],
        ['Roket', 'Ariane 5 ECA'],
        ['Kütle (yaklaşık)', '6 200 kg'],
        ['Ana ayna', '6,5 m · 18 parça'],
        ['Toplama alanı', '25 m²'],
        ['Güneş kalkanı', '21,2 × 14,2 m · 5 kat'],
        ['Dalga boyu', '0,6 – 28,5 µm'],
        ['Çalışma sıcaklığı', '< 50 K (−223 °C)'],
        ['Konum', 'L2 · 1,5 milyon km'],
        ['Tasarım ömrü', '5 – 10 yıl'],
      ],
      sources: SRC,
    },
  },

  params: {
    hiz: { type: 'select', label: 'hız', value: 2, options: [[1, '1×'], [2, '2×'], [4, '4×']] },
  },
  code: [
    ['const hız = ', { p: 'hiz' }, ';  // canlandırma hızı'],
    'telescope.stow();             // fırlatma için katla',
    'deploy("güneş_paneli");       // Gün 0',
    'deploy("anten");              // Gün 1',
    'deploy("güneş_kalkanı");      // Gün 3–10',
    'deploy("ikincil_ayna");       // Gün 11',
    'deploy("radyatör");           // Gün 12',
    'deploy("ana_ayna_kanatları"); // Gün 13–14',
  ],

  setup(env) {
    env.model.setDeploy(1);
    return {};
  },

  async run(ctx) {
    const { model, stage } = ctx.env;
    const sp = ctx.params.hiz;
    const T = (ms) => ms / sp;
    const to = async (ms, d1) => {
      const d0 = model.deploy;
      await ctx.tween(T(ms), (k) => model.setDeploy(d0 + (d1 - d0) * k));
    };
    const view = (v) => stage.setView(v);

    // 1) Katla
    ctx.line(2);
    ctx.clock('GÜN −1');
    view({ theta: 0.9, phi: 1.15, zoom: 1.15, target: [0, 1.5, 0] });
    ctx.log('telescope.stow()', 'Webb katlanıyor: açık hâli ~21 m, roketin burun konisi ise 5,4 m genişliğinde.');
    await to(2400, 0);
    await ctx.wait(T(500));
    ctx.clock('GÜN 0');
    ctx.log('launch("Ariane 5 ECA")', '25 Aralık 2021, 12:20 UTC — Kourou, Fransız Guyanası’ndan fırlatma.', 'ok');
    await ctx.wait(T(900));

    // 2) Güneş paneli
    ctx.line(3);
    ctx.clock('GÜN 0');
    view({ theta: 2.4, phi: 1.75, zoom: 1.35, target: [0, -1.5, -2] });
    ctx.log('deploy("güneş_paneli")', 'Roketten ayrıldıktan dakikalar sonra Güneş paneli açılıyor. Artık pil yerine Güneş’ten elektrik.');
    await to(1600, 0.08);
    ctx.log('power.ok', 'Güç üretimi başladı.', 'ok');

    // 3) Anten
    ctx.line(4);
    ctx.clock('GÜN 1');
    ctx.log('deploy("anten")', 'Yüksek kazançlı anten dönebilen kolunda açılıyor; Dünya ile yüksek hızlı bağlantı için.');
    await to(1300, 0.15);

    // 4) Kalkan
    ctx.line(5);
    ctx.clock('GÜN 3–4');
    view({ theta: 0.7, phi: 0.75, zoom: 0.95, target: [0, 0.5, 0] });
    ctx.log('pallet.lower("ön", "arka")', 'Kalkanı taşıyan ön ve arka paletler iniyor (28–29 Aralık).');
    await to(2200, 0.3);
    ctx.log('tower.extend()', 'Kule uzuyor: teleskop, sıcak gövdeden uzaklaşıyor (29 Aralık).');
    await to(1400, 0.4);
    ctx.clock('GÜN 5');
    ctx.log('flap.deploy()', 'Arka denge kanadı açılıyor: Güneş ışığının basıncını dengeler (30 Aralık).');
    await to(700, 0.45);
    ctx.clock('GÜN 6');
    ctx.log('midboom.extend("sol", "sağ")', 'Yan kollar uzuyor, kalkan baklava biçimini alıyor (31 Aralık).');
    await to(2200, 0.6);
    ctx.clock('GÜN 9–10');
    ctx.log('sunshield.tension(1..5)', '5 katman tek tek geriliyor ve birbirinden ayrılıyor (3–4 Ocak).');
    await to(1800, 0.7);
    ctx.log('sunshield.ok', 'Kalkan tamam. Soğuk taraf soğumaya başladı.', 'ok');

    // 5) İkincil ayna
    ctx.line(6);
    ctx.clock('GÜN 11');
    view({ theta: 1.25, phi: 1.2, zoom: 1.2, target: [0, 4.5, 2] });
    ctx.log('deploy("ikincil_ayna")', 'Üç kollu destek öne açılıyor ve kilitleniyor (5 Ocak).');
    await to(2000, 0.8);

    // 6) Radyatör
    ctx.line(7);
    ctx.clock('GÜN 12');
    ctx.log('deploy("radyatör")', 'Bilim aletlerinin arkasındaki radyatör açılıyor; aletlerin ısısını uzaya atacak (6 Ocak).');
    await to(700, 0.84);

    // 7) Kanatlar
    ctx.line(8);
    ctx.clock('GÜN 13');
    view({ theta: 0.15, phi: 1.3, zoom: 1.15, target: [0, 5, 0] });
    ctx.log('wing.deploy("sol")', 'Ana aynanın birinci kanadı yerine dönüyor (7 Ocak).');
    await to(1500, 0.92);
    ctx.clock('GÜN 14');
    ctx.log('wing.deploy("sağ")', 'İkinci kanat da kilitlendi (8 Ocak). 18 ayna parçası artık tek bir ayna gibi duruyor.');
    await to(1500, 1);
    ctx.log('deploy.complete()', 'Webb tamamen açıldı! Sırada soğuma, L2’ye varış ve aynaların hizalanması var.', 'done');
    view({ theta: 0.62, phi: 1.08, zoom: 1.3, target: [0, 2.6, 0] });
    await ctx.wait(T(400));
    return true;
  },
};

// diğer modüller için yardımcı: belirli bir aşamanın ilerlemesi
export { stageT };
