// Zorluk dengesini ölçer: basit oyuncu taklitleri oyunu ekransız oynar.
// Kullanım: node araclar/denge.mjs [oyun sayısı] [bölüm: 1-4] [kolay | orta | zor: yalnız o zorluk; tek: tek tür hayvanla da dene]
import { Oyun } from '../js/oyun.js';
import { HAYVANLAR, BOLUMLER } from '../js/veri.js';

const N = Number(process.argv[2]) || 60;
const karistir = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

// iyi: güçleri ve karpuzu kullanır, dalga sırasında da para harcar.
// normal: güçleri ara sıra kullanır, sadece dalga arasında harcar.
// acemi: güç kullanmaz, sadece dalga arasında harcar.
function oyna(bolum, zorluk, oyuncu, turler = Object.keys(HAYVANLAR)) {
  const o = new Oyun(zorluk, false, () => {}, bolum);
  const liste = karistir(turler), sira = karistir(o.yerler.map((_, i) => i));
  let n = 0;
  const harca = () => {
    for (;;) {
      const ucuz = o.hayvanlar.filter((h) => o.gelistirmeFiyati(h) !== null).sort((a, b) => o.gelistirmeFiyati(a) - o.gelistirmeFiyati(b))[0];
      if (ucuz && (sira[n] === undefined || o.hayvanlar.length > 2 * ucuz.seviye)) { if (!o.gelistir(ucuz, Math.random() < 0.5 ? 'a' : 'b')) return; }
      else {
        // Sıradakine para yetmiyorsa ve az hayvan varsa beklemek yerine alabildiğini alır
        const tur = o.hayvanlar.length < 4 ? liste.find((t, i) => i >= n % liste.length && HAYVANLAR[t].fiyat <= o.para) : liste[n % liste.length];
        if (sira[n] === undefined || !o.hayvanKoy(tur, sira[n])) return;
        n++;
      }
    }
  };
  while (o.durum === 'hazirlik') {
    harca();
    if (!o.dalgaBaslat()) break;
    let kare = 0;
    while (o.durum === 'savas') {
      o.adim(1 / 30);
      if (oyuncu !== 'acemi' && kare % 45 === 0) for (const h of o.hayvanlar) o.buzKir(h);
      if (++kare > 15000) throw new Error('dalga bitmedi');
      if (kare % 30) continue;
      if (oyuncu === 'iyi') harca();
      if (oyuncu !== 'acemi') { if (oyuncu === 'iyi' || kare % 300 === 0) for (const h of o.hayvanlar) o.gucKullan(h); o.hediyeAl(); if (o.kalp < o.enCokKalp / 2) o.kahramanCagir(); }
    }
  }
  return o;
}

const ozet = (l) => {
  const k = l.filter((o) => o.durum === 'kazandi');
  const kayip = l.filter((o) => o.durum !== 'kazandi').map((o) => o.dalga).sort((a, b) => a - b);
  return `%${String(Math.round((k.length / l.length) * 100)).padStart(3)} kazandı, kalan kalp ${(k.reduce((t, o) => t + o.kalp, 0) / (k.length || 1)).toFixed(1)}${kayip.length ? `, kaybedince ortanca dalga ${kayip[kayip.length >> 1]}` : ''}`;
};
BOLUMLER.forEach((b, i) => {
  if (Number(process.argv[3]) && Number(process.argv[3]) !== i + 1) return;
  console.log(`\n${b.ad}`);
  for (const z of ['kolay', 'orta', 'zor'].filter((z, _, l) => !l.includes(process.argv[4]) || z === process.argv[4])) for (const oy of ['iyi', 'normal', 'acemi']) console.log(`  ${z.padEnd(6)}${oy.padEnd(7)}`, ozet(Array.from({ length: N }, () => oyna(i, z, oy))));
  if (process.argv[4] === 'tek') for (const t of Object.keys(HAYVANLAR)) console.log(`  hep ${t.padEnd(10)}`, ozet(Array.from({ length: 20 }, () => oyna(i, 'orta', 'iyi', [t]))));
});
