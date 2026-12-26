// Oyunun bütün ayarları burada: hayvanlar, düşmanlar, dalgalar ve harita.
// Güç, fiyat ya da isim değiştirmek için bu dosyayı düzenlemek yeterli.

export const HAYVANLAR = {
  balik: {
    ad: 'Balık', fiyat: 50, boy: 100, sagaBakar: true, zemin: 'su',
    hasar: 9, hiz: 1.1, menzil: 170, ucani: true,
    atis: 'Baloncuk atar, değdiği düşmanı yavaşlatır.',
    guc: { ad: 'Dev Baloncuk', yazi: 'Yakındaki düşmanları baloncuğa hapseder.', sure: 22 },
  },
  armadillo: {
    ad: 'Armadillo', fiyat: 70, boy: 118, sagaBakar: true,
    hasar: 15, hiz: 0.75, menzil: 160, ucani: false,
    atis: 'Top gibi yuvarlanır, önüne gelen herkese çarpar.',
    guc: { ad: 'Dev Yuvarlanma', yazi: 'Bütün yolu yuvarlanarak geçer.', sure: 26 },
  },
  semender: {
    ad: 'Semender', fiyat: 80, boy: 124,
    hasar: 5, hiz: 1.0, menzil: 165, ucani: true, zehir: 9,
    atis: 'Zehir tükürür, düşmanın canı yavaş yavaş azalır.',
    guc: { ad: 'Zehir Gölü', yazi: 'Yola kocaman bir zehir gölü bırakır.', sure: 24 },
  },
  panda: {
    ad: 'Parti Pandası', fiyat: 100, boy: 116,
    hasar: 18, hiz: 0.6, menzil: 180, ucani: true, patlama: 78,
    atis: 'Konfeti bombası atar, kalabalığa birden vurur.',
    guc: { ad: 'Parti Zamanı', yazi: 'Düşmanlar dans ederek geri geri gider.', sure: 26 },
  },
  zurafa: {
    ad: 'Zürafa', fiyat: 110, boy: 128, sagaBakar: true,
    hasar: 10, hiz: 1.0, menzil: 245, ucani: true, hedefSayisi: 3,
    atis: 'Aynı anda üç düşmana yaprak fırlatır.',
    guc: { ad: 'Yaprak Fırtınası', yazi: 'Haritadaki bütün düşmanlara yaprak yağdırır.', sure: 28 },
  },
  timsah: {
    ad: 'Timsah', fiyat: 120, boy: 124, sagaBakar: true,
    hasar: 46, hiz: 0.85, menzil: 130, ucani: false,
    atis: 'Yakına gelen düşmanı çok güçlü ısırır.',
    guc: { ad: 'Dev Isırık', yazi: 'En güçlü düşmandan kocaman bir lokma alır.', sure: 24 },
  },
  kelebek: {
    ad: 'Kelebek Balığı', fiyat: 150, boy: 112, sagaBakar: true, zemin: 'su',
    hasar: 17, hiz: 0.85, menzil: 175, ucani: true, zincir: 4, zirhDeler: true,
    atis: 'Düşmandan düşmana sıçrayan elektrik gönderir.',
    guc: { ad: 'Şimşek Dalgası', yazi: 'Yakındaki herkesi çarpar ve sersemletir.', sure: 26 },
  },
  baykus: {
    ad: 'Ay Baykuşu', fiyat: 180, boy: 126,
    hasar: 75, hiz: 0.45, menzil: 370, ucani: true, zirhDeler: true,
    atis: 'Çok uzaktan ay ışığıyla en güçlü düşmanı vurur.',
    guc: { ad: 'Dolunay', yazi: 'En güçlü beş düşmana ay ışığı indirir.', sure: 28 },
  },
};

export const DUSMANLAR = {
  mini:  { ad: 'Mini Robot', can: 30, hiz: 68, para: 6, zarar: 1, zirh: 0, boy: 66, yazi: 'Küçük ama kalabalık gelir.' },
  kalem: { ad: 'Çılgın Kalem', can: 62, hiz: 58, para: 9, zarar: 1, zirh: 0, boy: 96, iyilestirir: true, yazi: 'Yanındaki düşmanları çizip onarır.' },
  pizza: { ad: 'Kaçak Pizza', can: 44, hiz: 120, para: 8, zarar: 1, zirh: 0, boy: 88, yazi: 'Çok hızlı koşar.' },
  ucan:  { ad: 'Uçan Robot', can: 64, hiz: 76, para: 11, zarar: 1, zirh: 0, boy: 72, ucar: true, yazi: 'Uçar. Timsah ve Armadillo ona yetişemez.' },
  robot: { ad: 'Bıyıklı Robot', can: 260, hiz: 40, para: 24, zarar: 2, zirh: 4, boy: 116, yazi: 'Zırhlı ve çok dayanıklı.' },
  patron:{ ad: 'Dev Bıyıklı Robot', can: 2300, hiz: 27, para: 200, zarar: 10, zirh: 5, boy: 190, resim: 'robot', patron: true, yazi: 'Yanına mini robot çağıran büyük patron.' },
};

// Her dalga: [düşman, kaç tane, aralarındaki saniye]
export const DALGALAR = [
  [['mini', 8, 1.1]],
  [['mini', 8, 0.9], ['kalem', 3, 1.4]],
  [['pizza', 8, 0.9], ['mini', 6, 0.8]],
  [['kalem', 8, 1.1], ['ucan', 3, 1.4]],
  [['mini', 10, 0.6], ['robot', 2, 3], ['kalem', 4, 1]],
  [['ucan', 8, 0.9], ['pizza', 8, 0.6]],
  [['kalem', 10, 0.8], ['robot', 4, 2.4]],
  [['pizza', 15, 0.45], ['ucan', 8, 0.8]],
  [['robot', 7, 1.9], ['kalem', 8, 0.7], ['mini', 10, 0.4]],
  [['mini', 12, 0.5], ['patron', 1, 3], ['robot', 4, 3], ['pizza', 8, 0.7]],
];

export const ZORLUKLAR = {
  kolay: { ad: 'Kolay', kalp: 20, para: 190, can: 0.75 },
  orta:  { ad: 'Orta',  kalp: 15, para: 150, can: 1.05 },
  zor:   { ad: 'Zor',   kalp: 10, para: 130, can: 1.5 },
};

export const EN = 1280, BOY = 720, DIKEY_BOY = 1120; // dik ekranda harita 720x1120 olur
export const YOL = [[-70, 170], [430, 170], [430, 400], [170, 400], [170, 600], [700, 600], [700, 180], [960, 180], [960, 470], [1165, 470]];
export const EV = [1180, 462];
export const YERLER = [[120, 285], [300, 285], [560, 110], [560, 240], [560, 375], [300, 500], [445, 500], [570, 500], [830, 90], [830, 300], [830, 430], [830, 570], [1085, 200], [1085, 330], [960, 610], [1110, 620]];
export const EN_YUKSEK_SEVIYE = 4;
