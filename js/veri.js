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
    ad: 'Parti Pandası', kisa: 'Panda', fiyat: 100, boy: 116,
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
    ad: 'Kelebek Balığı', kisa: 'Kelebek', fiyat: 150, boy: 112, sagaBakar: true, zemin: 'su',
    hasar: 17, hiz: 0.85, menzil: 175, ucani: true, zincir: 4, zirhDeler: true,
    atis: 'Düşmandan düşmana sıçrayan elektrik gönderir.',
    guc: { ad: 'Şimşek Dalgası', yazi: 'Yakındaki herkesi çarpar ve sersemletir.', sure: 36 },
    dallar: { a: { ad: 'Uzun Şimşek', yazi: 'Şimşek sekiz düşmana sıçrar.' }, b: { ad: 'Çarpan Şimşek', yazi: 'Vurduğunu kısa süre sersemletir.' } },
  },
  baykus: {
    ad: 'Ay Baykuşu', kisa: 'Baykuş', fiyat: 180, boy: 126,
    hasar: 75, hiz: 0.45, menzil: 370, ucani: true, zirhDeler: true,
    atis: 'Çok uzaktan ay ışığıyla en güçlü düşmanı vurur.',
    guc: { ad: 'Dolunay', yazi: 'En güçlü beş düşmana ay ışığı indirir.', sure: 39 },
    dallar: { a: { ad: 'Keskin Göz', yazi: 'Çok daha sert vurur.' }, b: { ad: 'Gözcü', yazi: 'Yakınındaki hayvanları güçlendirir.' } },
  },
  kopek: {
    ad: 'Kahraman Köpek', kisa: 'Köpek', fiyat: 240, boy: 128,
    hasar: 27, hiz: 0.75, menzil: 175, ucani: true,
    atis: 'Kocaman havlar, çevresindeki bütün düşmanlara birden vurur.',
    guc: { ad: 'Süper Havlama', yazi: 'Haritadaki bütün düşmanlara vurur ve onları geri iter.', sure: 40 },
    dallar: { a: { ad: 'Sürü Lideri', yazi: 'Yakınındaki hayvanlar daha hızlı atar.' }, b: { ad: 'Gök Gürültüsü', yazi: 'Daha sert havlar ve sersemletir.' } },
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
  kardan:{ ad: 'Kardan Robot', can: 190, hiz: 44, para: 20, zarar: 1, zirh: 0, boy: 102, dondurur: 200, yazi: 'Kartopu atıp hayvanları dondurur. Donan hayvana dokun, buzu kır!' },
  roket: { ad: 'Roket Robot', can: 115, hiz: 52, para: 14, zarar: 1, zirh: 0, boy: 98, ateslenir: true, yazi: 'Canı yarıya inince roketi ateşlenir, çok hızlanır. Balıkla yavaşlat.' },
  pil:   { ad: 'Pil Robot', can: 150, hiz: 46, para: 18, zarar: 1, zirh: 1, boy: 92, kalkanVerir: 130, yazi: 'Yanındaki düşmanlara kalkan verir. Önce onu durdur.' },
  canavar: { ad: 'Pizza Canavarı', can: 4600, hiz: 25, para: 300, zarar: 20, zirh: 3, boy: 205, resim: 'pizza', patron: true, asci: true, dilim: 2, icinden: ['pizza', 6], yazi: 'Vuruldukça dilim dilim pizza fırlatır. 3. bölümün patronu.' },
  davulcu: { ad: 'Davulcu Robot', can: 150, hiz: 48, para: 18, zarar: 1, zirh: 0, boy: 96, davul: 150, yazi: 'Davul çalıp yanındaki düşmanları coşturur, hepsi hızlanır. Önce onu sustur.' },
  dinozor: { ad: 'Dinozor Robot', can: 360, hiz: 42, para: 28, zarar: 2, zirh: 3, boy: 124, inat: true, yazi: 'Çok inatçıdır: yavaşlamaz, dans etmez, durmaz. Sert vuran hayvanlar gerekir.' },
  magara: { ad: 'Mağara Adamı', can: 7200, hiz: 28, para: 400, zarar: 20, zirh: 3, boy: 215, patron: true, firlatir: 430, cagirir: ['kalem', 2, 9], yazi: 'Hayvanlara kalem fırlatıp onları karalar. Karalanan hayvana dokun, temizle! Yarı canda öfkelenir, ikişer fırlatır. 4. bölümün patronu.' },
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
  ates:  { ad: 'Kamp ateşi', yazi: 'Buradaki hayvan %35 daha sert vurur ve hiç donmaz.', hasar: 1.35 },
};

// Bölümler. Dalga satırı: [düşman, kaç tane, aralarındaki saniye, hangi yol].
// Yol yazılmazsa düşmanlar yollara sırayla dağılır. Yer: [x, y, özel tür].
export const BOLUMLER = [
  {
    ad: 'Yeşil Çayır', yazi: 'Tek yol, 10 dalga',
    yollar: [[[-70, 170], [430, 170], [430, 400], [170, 400], [170, 600], [700, 600], [700, 180], [960, 180], [960, 470], [1165, 470]]],
    yolAdlari: [['Gelenler'], ['Gelenler']],
    son: 'Dev Bıyıklı Robot yenildi',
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
    yolAdlari: [['Üst yol', 'Alt yol'], ['Sol yol', 'Sağ yol']],
    giris: 'Ama robotlar şimdi iki yoldan geliyor!',
    son: 'Kalem Kral yenildi',
    ev: [1180, 352],
    yerler: [[170, 235], [410, 285, 'cicek'], [670, 185], [170, 480], [400, 565], [760, 445, 'tepe'], [925, 235], [925, 480], [1150, 545], [545, 565], [925, 358], [290, 225]],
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
  {
    ad: 'Karlı Dağ', yazi: 'Üç yol, 12 dalga', ekPara: 250, kar: true,
    sonsuzEk: [['roket', 5, 0.8], ['kardan', 2, 1.5], ['pil', 2, 1.5]], sonsuzPatron: 'canavar',
    yollar: [
      [[-70, 110], [1060, 110], [1060, 360], [735, 360]],
      [[1350, 610], [220, 610], [220, 360], [545, 360]],
      [[1350, 360], [735, 360]],
    ],
    // Buzlu parçalar: [yol, başlangıç, bitiş], yolun oranı olarak. Düşmanlar burada kayıp hızlanır.
    buzlar: [[0, 0.32, 0.5], [1, 0.32, 0.5]],
    yolAdlari: [['Sol yol', 'Sağ yol', 'Kestirme'], ['Üst yol', 'Alt yol', 'Kestirme']],
    giris: 'Şimdi evler dağın ortasında ve düşman üç yoldan geliyor!',
    son: 'Pizza Canavarı yenildi',
    ev: [640, 352],
    yerler: [[400, 235, 'tepe'], [880, 235], [400, 485], [880, 485, 'cicek'], [1180, 235], [1180, 485, 'ates'], [105, 235], [105, 485], [640, 230], [640, 490], [105, 360]],
    renk: { zemin: '#c3dbee', tarama: ['#b0cce4', '#d9e9f6', '#bcd5ea', '#e8f3fb'], agac: ['#4f9488', '#2f6b66'], yol: ['#a9a3bd', '#958eac', '#c4bfd4'] },
    dalgalar: [
      [['mini', 6, 1.1, 0], ['mini', 6, 1.1, 1]],
      [['pizza', 5, 1.1, 0], ['kalem', 5, 1.2, 1]],
      [['kalkanli', 3, 1.8, 0], ['mini', 7, 0.8, 1], ['mini', 3, 1.4, 2]],
      [['roket', 4, 1.6, 0], ['ucan', 6, 1, 1]],
      [['kardan', 2, 3, 0], ['kutu', 3, 2.2, 1], ['pizza', 3, 1.4, 2]],
      [['patron', 1, 3, 1], ['mini', 8, 0.7, 0], ['kalem', 4, 1.2, 2]],
      [['pil', 2, 3, 0], ['kalkanli', 4, 1.3, 0], ['kostebek', 5, 1.1, 1], ['ucan', 4, 1.2, 2]],
      [['roket', 9, 0.9], ['robot', 3, 2.2, 1]],
      [['kral', 1, 3, 0], ['kardan', 3, 2, 1], ['mini', 7, 0.8, 2]],
      [['robot', 4, 1.8, 0], ['pil', 2, 2, 0], ['miknatis', 2, 2.5, 1], ['roket', 5, 1, 1], ['ucan', 5, 1, 2]],
      [['kardan', 4, 1.6], ['kutu', 6, 1], ['kostebek', 6, 0.8], ['roket', 3, 1.5, 2]],
      [['canavar', 1, 3, 0], ['robot', 4, 1.8, 1], ['pil', 2, 1.5, 1], ['kardan', 2, 3, 2], ['pizza', 5, 0.9, 2]],
    ],
  },
  {
    ad: 'Mağara Vadisi', yazi: 'Tüneller, 12 dalga', ekPara: 150, tas: true,
    sonsuzEk: [['davulcu', 3, 1.5], ['dinozor', 3, 1.8], ['roket', 5, 0.8]], sonsuzPatron: 'magara',
    yollar: [
      [[1350, 120], [930, 120], [930, 480], [560, 480], [560, 120], [310, 120], [310, 352], [190, 352]],
      [[1350, 610], [745, 610], [745, 250], [435, 250], [435, 352], [190, 352]],
    ],
    // Tüneller: [yol, başlangıç, bitiş], yolun oranı olarak. İçindeki düşmana kimse vuramaz.
    tuneller: [[0, 0.235, 0.335], [1, 0.13, 0.255]],
    yolAdlari: [['Üst yol', 'Alt yol'], ['Sol yol', 'Sağ yol']],
    giris: 'Şimdi sıra Mağara Vadisi\'nde. Orada kocaman, öfkeli biri kalem fırlatıyor!',
    son: 'Mağara Adamı yenildi',
    ev: [150, 345],
    yerler: [[838, 235], [652, 365, 'tepe'], [1050, 360], [838, 365], [435, 470, 'cicek'], [652, 585], [652, 135], [1130, 235], [1130, 490], [300, 470], [800, 120], [180, 130, 'ates']],
    renk: { zemin: '#d99a6c', tarama: ['#c98656', '#e6b088', '#d08f60', '#edbf9c'], agac: ['#a58474', '#75564c'], yol: ['#f3dcae', '#d9b781', '#fdeecb'] },
    dalgalar: [
      [['mini', 6, 1.1, 0], ['mini', 6, 1.1, 1]],
      [['kalem', 5, 1.2, 0], ['pizza', 5, 1.1, 1]],
      [['davulcu', 1, 2, 0], ['mini', 9, 0.7, 0], ['kalkanli', 3, 1.8, 1]],
      [['ucan', 6, 1, 0], ['roket', 4, 1.6, 1]],
      [['dinozor', 2, 3, 1], ['kutu', 3, 2.2, 0], ['pizza', 4, 1, 0]],
      [['patron', 1, 3, 0], ['davulcu', 1, 2, 1], ['kalem', 6, 1, 1]],
      [['davulcu', 2, 3, 0], ['kalkanli', 6, 1.1, 0], ['kostebek', 7, 1, 1]],
      [['dinozor', 4, 2.2, 0], ['roket', 7, 0.9, 1], ['ucan', 6, 0.9, 1]],
      [['kral', 1, 3, 1], ['davulcu', 3, 2.2, 0], ['mini', 12, 0.6, 0]],
      [['robot', 6, 1.6, 0], ['miknatis', 3, 2.5, 0], ['dinozor', 5, 1.8, 1], ['pil', 3, 2, 1]],
      [['davulcu', 4, 1.6], ['kutu', 9, 0.8], ['dinozor', 7, 1.3], ['kostebek', 9, 0.6]],
      [['magara', 1, 3, 0], ['dinozor', 6, 2, 1], ['davulcu', 3, 2, 1], ['roket', 8, 0.8, 1], ['kalkanli', 5, 1.3, 0]],
    ],
  },
];
