// Zorluk dengesini ölçer: basit bir oyuncu taklidi oyunu ekransız oynar.
// Kullanım: node araclar/denge.mjs
import { Oyun } from '../js/oyun.js';
import { HAYVANLAR } from '../js/veri.js';

const SIRA = [4, 1, 6, 9, 3, 10, 7, 0, 13, 5, 11, 2, 8, 12, 14, 15];
function oyna(zorluk, liste, { gucler = true, karpuz = true, dikey = false, acemi = false } = {}) {
  const o = new Oyun(zorluk, dikey);
  const kalpler = [];
  let n = 0;
  // Acemi oyuncu rastgele yere koyar, dalga sırasında para harcamaz, güç kullanmaz.
  const sira = acemi ? [...SIRA].sort(() => Math.random() - 0.5) : SIRA;
  if (acemi) { gucler = karpuz = false; liste = [...liste].sort(() => Math.random() - 0.5); }
  const harca = () => {
    for (;;) {
      const tur = liste[n % liste.length], yer = sira[n];
      const zayif = [...o.hayvanlar].filter((h) => o.gelistirmeFiyati(h) !== null).sort((a, b) => o.gelistirmeFiyati(a) - o.gelistirmeFiyati(b))[0];
      const gelistir = zayif && (yer === undefined || o.hayvanlar.length > 3 * zayif.seviye);
      if (gelistir) { if (!o.gelistir(zayif)) return; }
      else if (yer === undefined || !o.hayvanKoy(tur, yer)) return;
      else n++;
    }
  };
  while (o.durum !== 'kazandi' && o.durum !== 'kaybetti') {
    harca();
    o.dalgaBaslat();
    let t = 0;
    while (o.durum === 'savas' && t < 400) {
      o.adim(1 / 30); t += 1 / 30;
      if (Math.round(t * 30) % 30 === 0) {
        if (!acemi) harca();
        if (gucler) for (const h of o.hayvanlar) o.gucKullan(h);
        if (karpuz) o.hediyeAl();
      }
    }
    if (t >= 400) throw new Error('dalga bitmedi');
    kalpler.push(o.kalp);
  }
  return `${o.durum} dalga ${o.dalga} kalpler ${kalpler.join(',')} para ${o.para}`;
}

const karisik = ['balik', 'armadillo', 'semender', 'panda', 'zurafa', 'timsah', 'kelebek', 'baykus'];
for (const z of ['kolay', 'orta', 'zor']) {
  console.log(`\n${z}`);
  console.log('  karışık, iyi oyuncu  :', oyna(z, karisik));
  console.log('  karışık, dikey       :', oyna(z, karisik, { dikey: true }));
  let kazanan = 0;
  for (let i = 0; i < 200; i++) if (oyna(z, karisik, { acemi: true }).startsWith('kazandi')) kazanan++;
  console.log(`  acemi oyuncu         : %${kazanan / 2} kazanıyor`);
  console.log('  karışık, güçsüz      :', oyna(z, karisik, { gucler: false, karpuz: false }));
}
console.log('\ntek tür (orta)');
for (const t of Object.keys(HAYVANLAR)) console.log('  ', t.padEnd(10), oyna('orta', [t]));
