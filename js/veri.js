// Oyunun bütün ayarları burada: hayvanlar, düşmanlar, dalgalar ve harita.
// Güç, fiyat ya da isim değiştirmek için bu dosyayı düzenlemek yeterli.

export const HAYVANLAR = {
  balik: {
    ad: 'Balık', fiyat: 50, boy: 100, sagaBakar: true, zemin: 'su',
    hasar: 9, hiz: 1.1, menzil: 170, ucani: true,
    atis: 'Baloncuk atar, değdiği düşmanı yavaşlatır.',
    guc: { ad: 'Dev Baloncuk', yazi: 'Yakındaki düşmanları baloncuğa hapseder.', sure: 31 },
    dallar: { a: { ad: 'Buz Baloncuğu', yazi: 'Düşmanları çok daha fazla ve uzun yavaşlatır.' }, b: { ad: 'Baloncuk Yağmuru', yazi: 'Aynı anda üç düşmana baloncuk atar.' } },
  },
  armadillo: {
    ad: 'Armadillo', fiyat: 70, boy: 118, sagaBakar: true,
    hasar: 15, hiz: 0.75, menzil: 160, ucani: false,
    atis: 'Top gibi yuvarlanır, önüne gelen herkese çarpar.',
    guc: { ad: 'Dev Yuvarlanma', yazi: 'Bütün yolu yuvarlanarak geçer.', sure: 36 },
    dallar: { a: { ad: 'Dikenli Kabuk', yazi: 'Çok daha sert çarpar.' }, b: { ad: 'Bumerang Top', yazi: 'Gidip geri döner, iki kere çarpar.' } },
  },
  semender: {
    ad: 'Semender', fiyat: 80, boy: 124,
    hasar: 5, hiz: 1.0, menzil: 165, ucani: true, zehir: 7,
    atis: 'Zehir tükürür, düşmanın canı yavaş yavaş azalır.',
    guc: { ad: 'Zehir Gölü', yazi: 'Yola kocaman bir zehir gölü bırakır.', sure: 34 },
    dallar: { a: { ad: 'Bulaşıcı Zehir', yazi: 'Zehir yandaki düşmanlara da bulaşır.' }, b: { ad: 'Eriten Zehir', yazi: 'Zırhı ve kalkanı eritir.' } },
  },
  panda: {
    ad: 'Parti Pandası', fiyat: 100, boy: 116,
    hasar: 18, hiz: 0.6, menzil: 180, ucani: true, patlama: 78,
    atis: 'Konfeti bombası atar, kalabalığa birden vurur.',
    guc: { ad: 'Parti Zamanı', yazi: 'Düşmanlar dans ederek geri geri gider.', sure: 36 },
    dallar: { a: { ad: 'Dev Konfeti', yazi: 'Patlama çok daha geniş olur.' }, b: { ad: 'Yapışkan Konfeti', yazi: 'Vurduğu düşmanları yavaşlatır.' } },
  },
  zurafa: {
    ad: 'Zürafa', fiyat: 110, boy: 128, sagaBakar: true,
    hasar: 10, hiz: 1.0, menzil: 245, ucani: true, hedefSayisi: 3,
    atis: 'Aynı anda üç düşmana yaprak fırlatır.',
    guc: { ad: 'Yaprak Fırtınası', yazi: 'Haritadaki bütün düşmanlara yaprak yağdırır.', sure: 39 },
    dallar: { a: { ad: 'Beş Yaprak', yazi: 'Aynı anda beş düşmana atar.' }, b: { ad: 'Keskin Yaprak', yazi: 'Daha sert vurur ve zırhı deler.' } },
  },
  timsah: {
    ad: 'Timsah', fiyat: 120, boy: 124, sagaBakar: true,
    hasar: 46, hiz: 0.85, menzil: 130, ucani: false,
    atis: 'Yakına gelen düşmanı çok güçlü ısırır.',
    guc: { ad: 'Dev Isırık', yazi: 'En güçlü düşmandan kocaman bir lokma alır.', sure: 34 },
    dallar: { a: { ad: 'Demir Diş', yazi: 'Çok sert ısırır ve zırhı deler.' }, b: { ad: 'Uzun Boyun', yazi: 'Daha uzağa yetişir, uçanları da ısırır.' } },
  },
  kelebek: {
    ad: 'Kelebek Balığı', fiyat: 150, boy: 112, sagaBakar: true, zemin: 'su',
    hasar: 17, hiz: 0.85, menzil: 175, ucani: true, zincir: 4, zirhDeler: true,
    atis: 'Düşmandan düşmana sıçrayan elektrik gönderir.',
    guc: { ad: 'Şimşek Dalgası', yazi: 'Yakındaki herkesi çarpar ve sersemletir.', sure: 36 },
    dallar: { a: { ad: 'Uzun Şimşek', yazi: 'Şimşek sekiz düşmana sıçrar.' }, b: { ad: 'Çarpan Şimşek', yazi: 'Vurduğunu kısa süre sersemletir.' } },
  },
  baykus: {
    ad: 'Ay Baykuşu', fiyat: 180, boy: 126,
    hasar: 75, hiz: 0.45, menzil: 370, ucani: true, zirhDeler: true,
    atis: 'Çok uzaktan ay ışığıyla en güçlü düşmanı vurur.',
    guc: { ad: 'Dolunay', yazi: 'En güçlü beş düşmana ay ışığı indirir.', sure: 39 },
    dallar: { a: { ad: 'Keskin Göz', yazi: 'Çok daha sert vurur.' }, b: { ad: 'Gözcü', yazi: 'Yakınındaki hayvanları güçlendirir.' } },
  },
};

export const DUSMANLAR = {
  mini:  { ad: 'Mini Robot', can: 30, hiz: 68, para: 6, zarar: 1, zirh: 0, boy: 66, yazi: 'Küçük ama kalabalık gelir. Panda ve Kelebek Balığı iyi gelir.' },
  kalem: { ad: 'Çılgın Kalem', can: 62, hiz: 58, para: 9, zarar: 1, zirh: 0, boy: 96, iyilestirir: true, yazi: 'Yanındaki düşmanları çizip onarır. Önce onu vur.' },
  pizza: { ad: 'Kaçak Pizza', can: 44, hiz: 120, para: 8, zarar: 1, zirh: 0, boy: 88, yazi: 'Çok hızlı koşar. Balık onu yavaşlatır.' },
  ucan:  { ad: 'Uçan Robot', can: 64, hiz: 76, para: 11, zarar: 1, zirh: 0, boy: 72, ucar: true, yazi: 'Uçar. Timsah ve Armadillo ona yetişemez.' },
  kalkanli: { ad: 'Kalkanlı Robot', can: 85, hiz: 50, para: 14, zarar: 1, zirh: 0, boy: 92, kalkan: 8, yazi: 'Kalkanı ilk 8 vuruşu tutar. Çok atan Zürafa ya da zehirli Semender iyi gelir.' },
  kutu:  { ad: 'Kutu Robot', can: 130, hiz: 44, para: 10, zarar: 2, zirh: 1, boy: 92, icinden: ['mini', 3], yazi: 'Kırılınca içinden 3 mini robot çıkar. Evden uzakta kır.' },
  kostebek: { ad: 'Köstebek Robot', can: 95, hiz: 54, para: 14, zarar: 1, zirh: 0, boy: 84, kazar: true, yazi: 'Yerin altına girince kimse vuramaz. Hayvanları yola yay.' },
  miknatis: { ad: 'Mıknatıs Robot', can: 190, hiz: 42, para: 20, zarar: 1, zirh: 2, boy: 96, bozar: 150, yazi: 'Yanından geçtiği hayvanları yavaşlatır. Baykuşla uzaktan vur.' },
  robot: { ad: 'Bıyıklı Robot', can: 260, hiz: 40, para: 24, zarar: 2, zirh: 4, boy: 116, yazi: 'Zırhlı. Zayıf atışlar işlemez, Timsah ve Kelebek Balığı iyi gelir.' },
  patron:{ ad: 'Dev Bıyıklı Robot', can: 3600, hiz: 27, para: 150, zarar: 10, zirh: 5, boy: 190, resim: 'robot', patron: true, cagirir: ['mini', 3, 7], yazi: 'Yanına mini robot çağıran büyük patron.' },
  kral:  { ad: 'Kalem Kral', can: 4200, hiz: 25, para: 250, zarar: 15, zirh: 3, boy: 200, resim: 'kalem', patron: true, tacli: true, iyilestirir: true, cagirir: ['pizza', 3, 8], yazi: 'Kaçak pizzalar çizer ve arkadaşlarını onarır. 2. bölümün patronu.' },
};

export const ZORLUKLAR = {
  kolay: { ad: 'Kolay', kalp: 20, para: 190, can: 0.6 },
  orta:  { ad: 'Orta',  kalp: 15, para: 150, can: 1.05 },
  zor:   { ad: 'Zor',   kalp: 10, para: 130, can: 1.2 },
};

export const EN = 1280, BOY = 720, DIKEY_BOY = 1120; // dik ekranda harita 720x1120 olur
export const EN_YUKSEK_SEVIYE = 4;
export const DAL_SEVIYESI = 3; // bu seviyeye geçerken iki gelişim yolundan biri seçilir

// Özel yerler: hangi kütüğe kimi koyacağın önemli olsun diye.
export const YER_TURLERI = {
  tepe:  { ad: 'Tepe', yazi: 'Buradaki hayvan %30 daha uzağa atar.', menzil: 1.3 },
  cicek: { ad: 'Çiçekli yer', yazi: 'Buradaki hayvanın özel gücü iki kat hızlı dolar.', sarj: 2 },
};

// Bölümler. Dalga satırı: [düşman, kaç tane, aralarındaki saniye, hangi yol].
// Yol yazılmazsa düşmanlar yollara sırayla dağılır. Yer: [x, y, özel tür].
export const BOLUMLER = [
  {
    ad: 'Yeşil Çayır', yazi: 'Tek yol, 10 dalga',
    yollar: [[[-70, 170], [430, 170], [430, 400], [170, 400], [170, 600], [700, 600], [700, 180], [960, 180], [960, 470], [1165, 470]]],
    ev: [1180, 462],
    yerler: [[300, 285], [560, 290, 'tepe'], [300, 500], [565, 485], [830, 88], [830, 350, 'cicek'], [1085, 325], [970, 600]],
    renk: { zemin: '#9ed07a', tarama: ['#8cc268', '#aedb8a', '#93cb74', '#b9e096'], agac: ['#5fae4e', '#3f8a3a'], yol: ['#f0d59c', '#dfbd7c', '#f9e6bb'] },
    dalgalar: [
      [['mini', 8, 1.1]],
      [['mini', 8, 0.9], ['kalem', 3, 1.4]],
      [['pizza', 8, 0.9], ['mini', 6, 0.8]],
      [['kalkanli', 3, 1.8], ['kalem', 5, 1]],
      [['ucan', 6, 1], ['kutu', 2, 2.5], ['mini', 6, 0.6]],
      [['robot', 3, 2.6], ['kalem', 4, 0.9], ['pizza', 6, 0.6]],
      [['kostebek', 5, 1.4], ['kalkanli', 5, 1.2]],
      [['miknatis', 2, 3], ['kutu', 4, 1.6], ['ucan', 6, 0.8]],
      [['robot', 5, 1.9], ['miknatis', 2, 2], ['kostebek', 5, 1], ['kalem', 6, 0.7]],
      [['mini', 10, 0.5], ['patron', 1, 3], ['kalkanli', 4, 1.6], ['pizza', 8, 0.7]],
    ],
  },
  {
    ad: 'Sonbahar Ormanı', yazi: 'İki yol, 12 dalga', ekPara: 80,
    yollar: [
      [[-70, 120], [520, 120], [520, 290], [820, 290], [820, 120], [1030, 120], [1030, 360], [1165, 360]],
      [[-70, 600], [300, 600], [300, 440], [640, 440], [640, 610], [1030, 610], [1030, 360], [1165, 360]],
    ],
    ev: [1180, 352],
    yerler: [[170, 235], [410, 285, 'cicek'], [670, 185], [170, 480], [470, 565], [760, 445, 'tepe'], [925, 235], [925, 480], [1150, 545]],
    renk: { zemin: '#e3bd6c', tarama: ['#d5a850', '#efcf8a', '#dcb05c', '#f3d99b'], agac: ['#e2703a', '#b5482a'], yol: ['#d9c6b0', '#c2a98d', '#ecdfcf'] },
    dalgalar: [
      [['mini', 6, 1.1, 0], ['mini', 6, 1.1, 1]],
      [['pizza', 5, 1.1, 0], ['kalem', 4, 1.3, 1]],
      [['mini', 8, 0.8, 0], ['kalkanli', 2, 2.5, 1]],
      [['ucan', 6, 1, 0], ['kutu', 3, 2.4, 1]],
      [['kostebek', 8, 0.9], ['kalem', 4, 1]],
      [['patron', 1, 3, 0], ['mini', 8, 0.7, 1], ['kalkanli', 3, 1.5, 1]],
      [['pizza', 10, 0.6, 0], ['miknatis', 2, 3, 1], ['kalkanli', 4, 1.4, 1]],
      [['robot', 5, 2, 0], ['ucan', 9, 0.8, 1]],
      [['kutu', 8, 1.2], ['kalem', 8, 0.6]],
      [['miknatis', 3, 2.5, 0], ['kostebek', 5, 0.9, 0], ['robot', 5, 2, 1]],
      [['robot', 6, 1.4], ['kalkanli', 8, 0.8], ['ucan', 8, 0.6]],
      [['kral', 1, 3, 1], ['kutu', 4, 1.5, 0], ['kostebek', 5, 1, 0], ['pizza', 8, 0.6, 0], ['robot', 3, 2, 1]],
    ],
  },
];
