// Oyunu tuvale çizer. Kuralları değiştirmez, sadece Oyun nesnesine bakar.
import { HAYVANLAR, DUSMANLAR, YER_TURLERI } from './veri.js';

const MUREKKEP = '#3b2a35';
const SVGLER = ['mini', 'ucan', 'ev', 'kalkanli', 'kutu', 'kostebek', 'miknatis', 'kardan', 'roket', 'pil', 'davulcu', 'dinozor'];
const ADLAR = [...Object.keys(HAYVANLAR), 'kalem', 'pizza', 'robot', 'magara', 'karpuz', 'manti', 'cocuk', 'baloncuk'];
export const resimYolu = (ad) => `assets/${ad}.${SVGLER.includes(ad) ? 'svg' : 'webp'}`;
const R = {};

export function resimleriYukle() {
  return Promise.all([...ADLAR, ...SVGLER].map((ad) => new Promise((tamam, hata) => {
    const i = new Image();
    i.onload = () => { R[ad] = i; tamam(); };
    i.onerror = () => hata(new Error(`${ad} resmi yüklenemedi`));
    i.src = resimYolu(ad);
  })));
}

// Her açılışta aynı çayır çıksın diye tohumlu rastgele sayı.
function rastgele(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

export class Cizer {
  constructor(tuval) {
    this.tuval = tuval;
    this.c = tuval.getContext('2d');
    this.parca = [];   // uçuşan parçacıklar
    this.iz = [];      // şimşek, ışın, halka gibi kısa ömürlü çizimler
    this.sarsinti = 0;
    this.zaman = 0;
  }

  boyutla(oyun, olcek) {
    this.olcek = olcek;
    this.tuval.width = Math.round(oyun.en * olcek);
    this.tuval.height = Math.round(oyun.boy * olcek);
    this.zeminiHazirla(oyun);
    this.kucukler = {};
    this.parca = [];
    this.iz = [];
  }

  // Çayır ve yol bir kere çizilip saklanır.
  zeminiHazirla(o) {
    const t = document.createElement('canvas');
    t.width = this.tuval.width; t.height = this.tuval.height;
    const c = t.getContext('2d'), r = rastgele(77 + o.bolum), renk = o.b.renk;
    c.scale(this.olcek, this.olcek);
    c.fillStyle = renk.zemin;
    c.fillRect(0, 0, o.en, o.boy);
    c.lineCap = c.lineJoin = 'round';
    // kuru boya taraması
    for (let i = 0; i < 1500; i++) {
      const x = r() * o.en, y = r() * o.boy, u = 30 + r() * 60;
      c.strokeStyle = renk.tarama[(r() * 4) | 0];
      c.globalAlpha = 0.35; c.lineWidth = 2 + r() * 3;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + u * 0.55, y - u); c.stroke();
    }
    c.globalAlpha = 1;
    const yol = () => { for (const y of o.yollar) { c.beginPath(); y.nokta.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); } };
    c.strokeStyle = '#6d5138'; c.lineWidth = 78; yol();
    c.strokeStyle = renk.yol[0]; c.lineWidth = 70; yol();
    // yol taraması ve çakıllar
    o.yollar.forEach((yl, n) => { for (let m = 0; m < yl.boy; m += 5) {
      const p = o.yolNoktasi(m, n), x = p.x + (r() - 0.5) * 50, y = p.y + (r() - 0.5) * 50;
      c.strokeStyle = r() < 0.5 ? renk.yol[1] : renk.yol[2]; c.globalAlpha = 0.6; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x - 7, y + 5); c.lineTo(x + 7, y - 5); c.stroke();
      if (r() < 0.07) { c.globalAlpha = 1; c.fillStyle = renk.yol[1]; c.strokeStyle = '#8f7350'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 5, 3.5, 0, 0, 7); c.fill(); c.stroke(); }
    } });
    c.globalAlpha = 1;
    for (const [n, bas, son] of o.b.buzlar || []) { // buzlu yol parçaları
      const boy = o.yollar[n].boy;
      for (const [en, r1] of [[62, '#7fb6dc'], [55, '#c8ecff']]) {
        c.strokeStyle = r1; c.lineWidth = en; c.beginPath();
        for (let m = boy * bas + 28; m <= boy * son - 28; m += 6) { const p = o.yolNoktasi(m, n); c.lineTo(p.x, p.y); }
        c.stroke();
      }
      c.strokeStyle = '#fff'; c.lineWidth = 4;
      for (let m = boy * bas + 30; m < boy * son - 20; m += 34) { const p = o.yolNoktasi(m, n), x = p.x + (r() - 0.5) * 26, y = p.y + (r() - 0.5) * 26; c.beginPath(); c.moveTo(x - 9, y + 9); c.lineTo(x + 9, y - 9); c.stroke(); }
    }
    for (const [n, bas, son] of o.b.tuneller || []) this.tunel(c, o, n, bas, son, r);
    // çiçek, ot ve ağaçlar: yoldan ve hayvan yerlerinden uzağa
    const bos = (x, y, u) => {
      if (Math.hypot(x - o.ev.x, y - o.ev.y) < 130 + u / 2) return false;
      if (o.yerler.some((s) => Math.hypot(s.x - x, s.y - y) < 48 + u)) return false;
      for (let n = 0; n < o.yollar.length; n++) for (let m = 0; m <= o.yollar[n].boy; m += 20) { const p = o.yolNoktasi(m, n); if (Math.hypot(p.x - x, p.y - y) < 42 + u) return false; }
      return true;
    };
    const agaclar = [];
    for (let i = 0; i < 260 && agaclar.length < 14; i++) {
      const x = 30 + r() * (o.en - 60), y = 60 + r() * (o.boy - 80);
      if (bos(x, y - 20, 34) && agaclar.every((a) => Math.hypot(a.x - x, a.y - y) > 95)) agaclar.push({ x, y, b: 0.8 + r() * 0.4 });
    }
    for (let i = 0; i < 150; i++) {
      const x = r() * o.en, y = r() * o.boy;
      if (!bos(x, y, 6)) continue;
      if (o.b.kar && r() < 0.7) { // kar tanesi
        c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath();
        for (let k = 0; k < 3; k++) { const a = k * 1.047, u = 9; c.moveTo(x - Math.cos(a) * u, y - Math.sin(a) * u); c.lineTo(x + Math.cos(a) * u, y + Math.sin(a) * u); }
        c.stroke();
      } else if (o.b.tas && r() < 0.4) { // yerde kemik
        c.save(); c.translate(x, y); c.rotate(r() * 3);
        for (const [en, rn] of [[8, MUREKKEP], [4.5, '#fffbe8']]) { c.strokeStyle = c.fillStyle = rn; c.lineWidth = en; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke(); for (const [a, b] of [[-10, -3], [-10, 3], [10, -3], [10, 3]]) { c.beginPath(); c.arc(a, b, en * 0.42 + 1.6, 0, 7); c.fill(); } }
        c.restore();
      } else if (!o.b.kar && !o.b.tas && r() < 0.4) {
        c.fillStyle = ['#ff7d95', '#fff', '#ffd23e', '#b48be0'][(r() * 4) | 0]; c.strokeStyle = MUREKKEP; c.lineWidth = 1;
        for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 5, y + Math.sin(k * 1.257) * 5, 3.6, 0, 7); c.fill(); c.stroke(); }
        c.fillStyle = '#f7a52a'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill();
      } else {
        c.strokeStyle = renk.agac[1]; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x - 6, y - 9); c.lineTo(x - 2, y); c.lineTo(x, y - 12); c.lineTo(x + 2, y); c.lineTo(x + 7, y - 8); c.stroke();
      }
    }
    for (const a of agaclar.sort((p, q) => p.y - q.y)) {
      c.save(); c.translate(a.x, a.y); c.scale(a.b, a.b);
      if (o.b.tas) { // ağaç yerine kaya
        c.fillStyle = renk.agac[0]; c.strokeStyle = MUREKKEP; c.lineWidth = 3;
        c.beginPath(); c.moveTo(-36, 2); c.lineTo(-30, -26); c.lineTo(-12, -48); c.lineTo(12, -42); c.lineTo(30, -20); c.lineTo(37, 2); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = renk.agac[1]; c.lineWidth = 2; c.beginPath();
        for (let k = 0; k < 7; k++) { c.moveTo(6 + k * 4, -2); c.lineTo(9 + k * 3, -30 + k * 4); }
        c.moveTo(-14, -44); c.lineTo(-8, -26); c.lineTo(-18, -12); c.stroke();
        c.restore();
        continue;
      }
      c.strokeStyle = MUREKKEP; c.lineWidth = 2.5; c.fillStyle = '#a56f45';
      c.beginPath(); c.moveTo(-7, 0); c.lineTo(-5, -26); c.lineTo(6, -26); c.lineTo(9, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = renk.agac[0]; c.beginPath();
      for (const [x, y, q] of [[-17, -36, 17], [16, -38, 17], [0, -58, 19]]) { c.moveTo(x + q, y); c.arc(x, y, q, 0, 7); }
      c.stroke(); c.fill();
      c.strokeStyle = renk.agac[1]; c.lineWidth = 2;
      for (let k = 0; k < 9; k++) { const x = -20 + k * 4.6; c.beginPath(); c.moveTo(x, -28 - (k % 3) * 4); c.lineTo(x + 9, -48 - (k % 2) * 9); c.stroke(); }
      if (o.b.kar) { // dallarda kar
        c.fillStyle = '#fff'; c.strokeStyle = MUREKKEP; c.lineWidth = 2;
        for (const [x, y, q] of [[-18, -46, 12], [17, -48, 12], [0, -70, 14]]) { c.beginPath(); c.ellipse(x, y, q, q * 0.5, 0, 0, 7); c.fill(); c.stroke(); }
      }
      c.restore();
    }
    this.zemin = t;
  }

  // Yolun üstünü örten kaya tünel; iki ucunda karanlık ağızlar
  tunel(c, o, n, bas, son, r) {
    const boy = o.yollar[n].boy, a = o.yolNoktasi(boy * bas + 6, n), b = o.yolNoktasi(boy * son - 6, n);
    const u = Math.hypot(b.x - a.x, b.y - a.y);
    c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    c.strokeStyle = MUREKKEP; c.lineWidth = 3; c.fillStyle = '#33232c';
    for (const x of [2, u - 2]) { c.beginPath(); c.ellipse(x, 0, 24, 37, 0, 0, 7); c.fill(); c.stroke(); }
    const kenar = [];
    for (let x = 4; x < u; x += 24) kenar.push([x, -50 - r() * 13]);
    kenar.push([u - 4, -48], [u - 13, -20], [u - 15, 18], [u - 4, 48]);
    for (let x = u - 24; x > 0; x -= 24) kenar.push([x, 50 + r() * 13]);
    kenar.push([4, 48], [15, 18], [13, -20]);
    c.fillStyle = '#9b7b6c'; c.beginPath(); for (const p of kenar) c.lineTo(...p); c.closePath(); c.fill(); c.stroke();
    c.clip();
    for (let i = 0; i < u * 0.9; i++) { const x = r() * u, y = (r() - 0.5) * 120; c.strokeStyle = ['#84655a', '#b59686'][(r() * 2) | 0]; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(x - 7, y + 8); c.lineTo(x + 7, y - 8); c.stroke(); }
    c.globalAlpha = 1; c.strokeStyle = '#5f443c'; c.lineWidth = 3;
    for (let x = 34; x < u - 20; x += 46) { const y = (r() - 0.5) * 50; c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x + 9, y - 4); c.lineTo(x - 3, y + 8); c.lineTo(x + 6, y + 24); c.stroke(); }
    c.restore();
  }

  // Büyük resimleri ekrandaki boyuna bir kere küçültür; telefonda hızlı ve net olur.
  kucuk(ad, boy) {
    const anahtar = `${ad}:${boy}`;
    if (this.kucukler[anahtar]) return this.kucukler[anahtar];
    const i = R[ad], k = boy / Math.max(i.width, i.height), t = document.createElement('canvas');
    t.width = Math.ceil(i.width * k * this.olcek); t.height = Math.ceil(i.height * k * this.olcek);
    const c = t.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(i, 0, 0, t.width, t.height);
    return (this.kucukler[anahtar] = { t, en: i.width * k, boy: i.height * k });
  }

  // (x, y) resmin ayak ucu
  resim(ad, boy, x, y, { yon = 1, aci = 0, sx = 1, sy = 1, ortadan = false } = {}) {
    const c = this.c, r = this.kucuk(ad, boy);
    c.save();
    c.translate(x, y); c.rotate(aci); c.scale(sx * yon, sy);
    c.drawImage(r.t, -r.en / 2, ortadan ? -r.boy / 2 : -r.boy, r.en, r.boy);
    c.restore();
    return r;
  }

  golge(x, y, r) { const c = this.c; c.fillStyle = 'rgba(50,40,60,.22)'; c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, 0, 7); c.fill(); }

  // ---- Olaylardan efekt üretme ----
  olay(tip, v, oyun) {
    const sac = (x, y, n, renkler, hiz = 130, yercekimi = 260) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 7, h = hiz * (0.4 + Math.random());
        this.parca.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 40, g: yercekimi, renk: renkler[i % renkler.length], b: 3 + Math.random() * 4, t: 0, s: 0.4 + Math.random() * 0.4 });
      }
    };
    const PARTI = ['#ff5a7a', '#ffd23e', '#35c4d8', '#7ac74f', '#b48be0'];
    switch (tip) {
      case 'kalkan': sac(v.x, v.y - 30, 4, ['#9cc6ff', '#fff'], 120); if (!v.kalkan) this.yazi(v.x, v.y - 80, 'Kalkan kırıldı!', '#9cc6ff'); break;
      case 'havlama': for (let i = 0; i < 3; i++) this.iz.push({ tip: 'halka', x: v.x, y: v.y, r: v.r * (1 - i * 0.22), renk: ['#e8434a', '#fff', '#ffe14d'][i], t: -i * 0.05, s: v.r > 900 ? 0.8 : 0.35 }); if (v.r > 900) this.sarsinti = 0.4; else this.yazi(v.x + 58, v.y - 18, 'Hav!', '#fff', 0.45, 24); break;
      case 'dondu': this.iz.push({ tip: 'isin', noktalar: [{ x: v.x0, y: v.y0 }, { x: v.x, y: v.y - 40 }], t: 0, s: 0.3 }); sac(v.x, v.y - 40, 16, ['#fff', '#a9e6fa'], 150); break;
      case 'buzKirildi': sac(v.x, v.y - 40, 26, ['#fff', '#a9e6fa', '#7fb6dc'], 240); this.yazi(v.x, v.y - 100, 'Buz kırıldı!', '#c8ecff'); break;
      case 'kalemFirladi': this.yazi(v.x, v.y - 200, v.can < v.enCok / 2 ? 'Çok kızdım!' : 'Al sana kalem!', '#ffe14d'); break;
      case 'karalandi': sac(v.x, v.y - 40, 16, ['#ffd23e', '#4a4a5c', '#ff7f93'], 170); break;
      case 'temizlendi': sac(v.x, v.y - 40, 24, ['#fff', '#ff7f93', '#ffd23e'], 230); this.yazi(v.x, v.y - 100, 'Tertemiz!', '#fff'); break;
      case 'ateslendi': sac(v.x, v.y, 14, ['#ff9d3c', '#ffe14d'], 160); this.yazi(v.x, v.y - 90, 'Ateşlendi!', '#ff9d3c'); break;
      case 'kalkanVerdi': this.iz.push({ tip: 'halka', x: v.x, y: v.y, r: v.r, renk: '#7ab4ff', t: 0, s: 0.5 }); break;
      case 'dilim': sac(v.x, v.y - 60, 24, ['#ffd34d', '#d8433a'], 260); this.yazi(v.x, v.y - 170, 'Dilim fırlattı!', '#ffe14d'); break;
      case 'kazdi': sac(v.x, v.y + 12, 14, ['#8a5a3a', '#b98a5c'], 130); break;
      case 'oldu': sac(v.x, v.y - 24, DUSMANLAR[v.tur].patron ? 60 : 9, ['#c5ccd6', '#ffd23e', '#ff9d3c', '#fff']); this.yazi(v.x, v.y - 50, `+${v.para}`, '#ffe14d'); break;
      case 'carpti':
        if (v.tip === 'konfeti') { sac(v.x, v.y, 20, PARTI, 190); this.iz.push({ tip: 'halka', x: v.x, y: v.y, r: v.r, renk: '#ff5a7a', t: 0, s: 0.25 }); }
        else sac(v.x, v.y, 3, { baloncuk: ['#a9e6fa', '#fff'], zehir: ['#8be04a', '#4f9a2a'], yaprak: ['#5fae4e'], top: ['#f0924c', '#fff'] }[v.tip], 90);
        break;
      case 'simsek': this.iz.push({ tip, noktalar: v, t: 0, s: 0.22 }); break;
      case 'isin': this.iz.push({ tip, noktalar: v, t: 0, s: 0.28 }); break;
      case 'ayisigi': this.iz.push({ tip, ...v, t: 0, s: 0.7 }); break;
      case 'isirik': this.iz.push({ tip, ...v, t: 0, s: v.buyuk ? 0.6 : 0.25 }); if (v.buyuk) this.sarsinti = 0.25; break;
      case 'iyilesti': this.yazi(v.x, v.y - 80, 'çiz çiz!', '#fff'); break;
      case 'patronCagirdi': this.yazi(v.x, v.y - 170, { kral: 'Pizza çizdim!', magara: 'Kalemler, hücum!' }[v.tur] || 'Yardıma gelin!', '#fff'); break;
      case 'kondu': sac(v.x, v.y, 10, ['#fff', '#d8b27a'], 100); break;
      case 'gelisti': sac(v.x, v.y - 40, 16, ['#ffe14d', '#fff'], 150, -60); break;
      case 'guc': {
        this.yazi(v.x, v.y - 118, `${HAYVANLAR[v.tur].guc.ad}!`, '#ffe14d', 1.3, 26);
        this.iz.push({ tip: 'halka', x: v.x, y: v.y - 30, r: 130, renk: '#ffe14d', t: 0, s: 0.4 });
        if (v.tur === 'zurafa') for (let i = 0; i < 70; i++) this.parca.push({ x: Math.random() * oyun.en, y: -Math.random() * 300, vx: -60, vy: 620, g: 0, renk: PARTI[3], b: 10, t: 0, s: 1.4, yaprak: true });
        if (v.tur === 'panda') sac(v.x, v.y - 40, 50, PARTI, 330);
        break;
      }
      case 'kahraman': this.iz.push({ tip: 'kahraman', t: 0, s: 1.6 }); break;
      case 'hediyeAlindi': sac(v.x, v.y, 26, v.tip === 'karpuz' ? ['#ff4f5e', '#3fae49', '#fff'] : ['#ff7d95', '#fff'], 220); this.yazi(oyun.en / 2, oyun.boy * 0.3, v.tip === 'karpuz' ? 'Karpuz gücü! Herkes hızlandı' : 'Sıcak mantı! +3 kalp', '#fff', 2, 44); break;
      case 'eveGirdi': this.sarsinti = 0.35; sac(v.x, v.y - 30, 14, ['#ff5a5f', '#fff'], 180); this.yazi(oyun.ev.x, oyun.ev.y - 90, `-${DUSMANLAR[v.tur].zarar}`, '#ff8a8f', 1.1, 34); break;
      case 'kazandi': for (let i = 0; i < 8; i++) sac(oyun.en * Math.random(), oyun.boy * Math.random() * 0.7, 24, PARTI, 300); break;
    }
  }

  yazi(x, y, metin, renk, sure = 0.9, boy = 22) { this.iz.push({ tip: 'yazi', x, y, metin, renk, boy, t: 0, s: sure }); }

  metin(m, x, y, boy, renk, enCok) {
    const c = this.c;
    c.font = `800 ${boy}px "Baloo 2", sans-serif`; c.textAlign = 'center';
    if (enCok) { const g = c.measureText(m).width / 2 + 10; x = Math.max(g, Math.min(enCok - g, x)); }
    c.lineJoin = 'round'; c.lineWidth = boy / 4.5; c.strokeStyle = MUREKKEP; c.strokeText(m, x, y);
    c.fillStyle = renk; c.fillText(m, x, y);
  }

  // ---- Her kare ----
  ciz(o, dt, secim) {
    const c = this.c;
    this.zaman += dt;
    const z = this.zaman;
    c.setTransform(this.olcek, 0, 0, this.olcek, 0, 0);
    if (this.sarsinti > 0) { this.sarsinti -= dt; c.translate(Math.sin(z * 90) * 5, Math.cos(z * 77) * 4); }
    c.drawImage(this.zemin, 0, 0, o.en, o.boy);

    for (const g of o.goller) this.gol(g);
    this.yerler(o, secim);

    // Uzaktakiler önce çizilsin diye herkes aşağıya göre sıralanır
    const sira = [
      ...o.dusmanlar.map((d) => ({ y: d.y, f: () => this.dusman(d, o) })),
      ...o.hayvanlar.map((h) => ({ y: h.y + 14, f: () => { this.hayvan(o, h); this.hayvanAlti(o, h); } })),
      { y: o.ev.y + 50, f: () => { this.resim('ev', 185, o.ev.x, o.ev.y + 62); } },
    ].sort((a, b) => a.y - b.y);
    for (const s of sira) s.f();
    for (const h of o.hayvanlar) this.hayvanUstu(o, h);
    for (const d of o.dusmanlar) if (!o.tunelde(d)) this.canCubugu(d);
    for (const a of o.atislar) this.atis(a);
    if (o.hediye) this.hediye(o.hediye);
    if (o.b.kar) { // yağan kar
      c.fillStyle = '#fff'; c.globalAlpha = 0.8;
      for (let i = 0; i < 46; i++) { const h = 28 + (i % 5) * 11; c.beginPath(); c.arc((i * 211 + Math.sin(z * 0.7 + i) * 26) % o.en, (i * 137 + z * h) % o.boy, 1.8 + (i % 3), 0, 7); c.fill(); }
      c.globalAlpha = 1;
    }
    if (o.durum === 'hazirlik') this.girisler(o);
    this.efektler(o, dt);
    if (o.gucSuresi > 0) { // karpuz etkisi: kenarda kırmızı-yeşil çerçeve
      c.lineWidth = 14; c.globalAlpha = Math.min(1, o.gucSuresi) * (0.7 + Math.sin(z * 8) * 0.2);
      c.strokeStyle = '#3fae49'; c.strokeRect(4, 4, o.en - 8, o.boy - 8);
      c.lineWidth = 7; c.strokeStyle = '#ff4f5e'; c.strokeRect(14, 14, o.en - 28, o.boy - 28);
      c.globalAlpha = 1;
    }
  }

  // Dalga başlamadan önce düşmanın geleceği yolları oklarla gösterir
  girisler(o) {
    const c = this.c, plan = o.siradakiYollar();
    o.yollar.forEach((_, n) => {
      if (!plan.has(n)) return;
      for (let i = 0; i < 3; i++) {
        const p = o.yolNoktasi(95 + i * 34 + ((this.zaman * 30) % 34), n), q = o.yolNoktasi(96 + i * 34 + ((this.zaman * 30) % 34), n);
        c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
        c.strokeStyle = '#e8434a'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 0.85;
        c.beginPath(); c.moveTo(-7, -13); c.lineTo(7, 0); c.lineTo(-7, 13); c.stroke();
        c.restore();
      }
    });
  }

  yerler(o, { yer, tur, hayvan }) {
    const c = this.c;
    o.yerler.forEach((s, i) => {
      const dolu = o.hayvanlar.find((h) => h.yer === i);
      this.golge(s.x, s.y + 16, 44);
      c.strokeStyle = MUREKKEP; c.lineWidth = 2.5;
      if (s.tur === 'tepe') { // toprak yükselti
        c.fillStyle = '#b98a5c'; c.beginPath(); c.moveTo(s.x - 60, s.y + 36); c.quadraticCurveTo(s.x - 46, s.y + 4, s.x, s.y); c.quadraticCurveTo(s.x + 46, s.y + 4, s.x + 60, s.y + 36); c.quadraticCurveTo(s.x, s.y + 52, s.x - 60, s.y + 36); c.fill(); c.stroke();
      }
      if (s.tur === 'cicek') for (let k = 0; k < 9; k++) { // çiçek halkası
        const a = k * 0.7, x = s.x + Math.cos(a) * 50, y = s.y + 12 + Math.sin(a) * 25;
        c.fillStyle = ['#ff7d95', '#ffd23e', '#b48be0'][k % 3]; c.lineWidth = 1.5;
        for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(x + Math.cos(q * 1.257) * 6, y + Math.sin(q * 1.257) * 6, 4.5, 0, 7); c.fill(); c.stroke(); }
        c.lineWidth = 2.5;
      }
      if (dolu && HAYVANLAR[dolu.tur].zemin === 'su') {
        c.fillStyle = '#58bfe6'; c.beginPath(); c.ellipse(s.x, s.y + 10, 46, 21, 0, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = '#d8f3ff'; c.beginPath(); c.ellipse(s.x, s.y + 10, 30 + Math.sin(this.zaman * 2) * 4, 12, 0, 0.4, 2.6); c.stroke();
        return;
      }
      if (s.tur === 'ates') for (const yan of [-1, 1]) { // iki yanda kamp ateşi
        const x = s.x + yan * 56, y = s.y + 20, b = 20 + Math.sin(this.zaman * 11 + yan) * 4;
        c.strokeStyle = '#6d4a30'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 12, y + 5); c.lineTo(x + 12, y - 2); c.moveTo(x - 12, y - 2); c.lineTo(x + 12, y + 5); c.stroke();
        c.strokeStyle = MUREKKEP; c.lineWidth = 2.5;
        for (const [k, rn] of [[1, '#ff7a2e'], [0.55, '#ffe14d']]) { c.fillStyle = rn; c.beginPath(); c.moveTo(x - 11 * k, y); c.quadraticCurveTo(x - 12 * k, y - b * 0.7 * k, x, y - b * 1.6 * k); c.quadraticCurveTo(x + 12 * k, y - b * 0.7 * k, x + 11 * k, y); c.closePath(); c.fill(); if (k === 1) c.stroke(); }
      }
      // ağaç kütüğü
      c.fillStyle = '#a56f45'; c.beginPath(); c.moveTo(s.x - 40, s.y + 2); c.lineTo(s.x - 37, s.y + 17); c.quadraticCurveTo(s.x, s.y + 38, s.x + 37, s.y + 17); c.lineTo(s.x + 40, s.y + 2); c.closePath(); c.fill(); c.stroke();
      const isik = !dolu && (tur || yer === i);
      c.fillStyle = yer === i ? '#ffe14d' : isik ? '#fff2b0' : '#efd0a0';
      c.beginPath(); c.ellipse(s.x, s.y, 40, 19, 0, 0, 7); c.fill(); c.stroke();
      if (dolu) return;
      c.lineWidth = 1.5; c.globalAlpha = 0.45; c.beginPath(); c.ellipse(s.x, s.y, 29, 13, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
      const b = isik ? 9 + Math.sin(this.zaman * 6) * 2 : 8;
      c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(s.x - b, s.y); c.lineTo(s.x + b, s.y); c.moveTo(s.x, s.y - b * 0.7); c.lineTo(s.x, s.y + b * 0.7); c.stroke();
    });
    const halka = (x, y, r) => { c.fillStyle = 'rgba(255,255,255,.22)'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([12, 9]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.setLineDash([]); };
    if (hayvan) halka(hayvan.x, hayvan.y, o.ozellik(hayvan).menzil);
    else if (yer != null && tur) halka(o.yerler[yer].x, o.yerler[yer].y, HAYVANLAR[tur].menzil * (YER_TURLERI[o.yerler[yer].tur]?.menzil || 1));
  }

  hayvan(o, h) {
    const v = HAYVANLAR[h.tur], z = this.zaman + h.yer, yas = o.zaman - h.dogum;
    const p = Math.max(0, 1 - h.vurus / 0.25); // atış anında 1, sonra 0
    let x = h.x, y = h.y + 8, aci = Math.sin(z * 2.2) * 0.03, s = 1 + Math.sin(z * 3) * 0.015;
    if (o.gucSuresi > 0) { aci = Math.sin(z * 14) * 0.08; y -= Math.abs(Math.sin(z * 9)) * 8; }
    if (h.hedef && p > 0) {
      const a = Math.atan2(h.hedef.y - h.y, h.hedef.x - h.x), ileri = h.tur === 'timsah' ? 46 : -8;
      x += Math.cos(a) * ileri * p; y += Math.sin(a) * ileri * p;
    }
    if (yas < 0.3) s *= 0.4 + yas * 2 + Math.sin((yas / 0.3) * Math.PI) * 0.25;
    if (v.zemin === 'su') y += 6 + Math.sin(z * 2.5) * 4;
    const buyuk = 1 + (h.seviye - 1) * 0.06;
    this.resim(h.tur, v.boy, x, y, { yon: v.sagaBakar ? h.yon : 1, aci, sx: s * buyuk * (1 + p * 0.08), sy: (2 - s) * buyuk * (1 - p * 0.08) });
  }

  // Seviye yıldızları ve dolan güç çubuğu. Gövdeyle birlikte çizilir ki öndeki hayvanın yüzüne binmesin.
  hayvanAlti(o, h) {
    const c = this.c, oran = h.sarj / HAYVANLAR[h.tur].guc.sure;
    for (let i = 0; i < h.seviye - 1; i++) this.yildiz(h.x + (i - (h.seviye - 2) / 2) * 17, h.y + 27, 8, { a: '#ff8a5a', b: '#7ad0ff' }[h.dal] || '#ffe14d');
    if (oran < 1 && o.durum === 'savas') {
      c.fillStyle = 'rgba(59,42,53,.55)'; c.fillRect(h.x - 26, h.y + 34, 52, 6);
      c.fillStyle = '#ffe14d'; c.fillRect(h.x - 25, h.y + 35, 50 * oran, 4);
    }
  }

  // Herkesin üstünde görünmesi gerekenler: buz, mıknatıs etkisi, hazır güç yıldızı
  hayvanUstu(o, h) {
    if (h.donuk > 0 && h.karali) { // kalemle karalanmış
      const c = this.c, x = h.x, y = h.y - 40, z = this.zaman;
      c.lineCap = c.lineJoin = 'round';
      for (const [en, rn] of [[9, '#fff'], [5, '#4a4a5c']]) { c.strokeStyle = rn; c.lineWidth = en; c.beginPath(); for (let i = 0; i <= 11; i++) c.lineTo(x + (i % 2 ? 44 : -44) + Math.sin(i * 5) * 9, y - 46 + i * 9); c.stroke(); }
      this.kalem(x + 34 + Math.sin(z * 9) * 9, y + 14 + Math.cos(z * 9) * 6, 2.3, 76);
      this.metin('Dokun!', x, h.y - 108 + Math.sin(z * 7) * 4, 22, '#fff');
      return;
    }
    if (h.donuk > 0) { // buz kalıbı
      const c = this.c, x = h.x, y = h.y;
      c.fillStyle = 'rgba(160,220,250,.62)'; c.strokeStyle = '#4f93c0'; c.lineWidth = 4; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - 48, y + 24); c.lineTo(x - 52, y - 70); c.lineTo(x - 22, y - 104); c.lineTo(x + 34, y - 98); c.lineTo(x + 52, y - 60); c.lineTo(x + 47, y + 24); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 36, y - 30); c.lineTo(x - 14, y - 66); c.moveTo(x - 32, y - 4); c.lineTo(x - 20, y - 24); c.stroke();
      this.metin('Dokun!', x, y - 108 + Math.sin(this.zaman * 7) * 4, 22, '#fff');
      return;
    }
    const c = this.c, oran = h.sarj / HAYVANLAR[h.tur].guc.sure;
    if (h.bozuk && o.durum === 'savas') { // mıknatıs etkisi
      c.strokeStyle = '#ff5a5f'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i < 7; i++) c.lineTo(h.x - 30 + i * 10, h.y - 96 + (i % 2 ? -7 : 7) + Math.sin(this.zaman * 20) * 3);
      c.stroke();
    }
    if (oran >= 1) {
      const y = h.y - Math.max(104, HAYVANLAR[h.tur].boy + 4) + Math.sin(this.zaman * 6) * 5;
      c.fillStyle = 'rgba(255,225,77,.35)'; c.beginPath(); c.arc(h.x, y, 25 + Math.sin(this.zaman * 6) * 3, 0, 7); c.fill();
      this.yildiz(h.x, y, 20, '#ffe14d');
    }
  }

  yildiz(x, y, r, renk) {
    const c = this.c;
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.lineJoin = 'round'; c.fillStyle = renk; c.strokeStyle = MUREKKEP; c.lineWidth = r / 4; c.stroke(); c.fill();
  }

  dusman(d, o) {
    if (o.b.tuneller) { // tünele girerken kaybolur, çıkarken belirir
      const u = Math.min(...o.b.tuneller.map(([y, a, b]) => { const boy = o.yollar[y].boy; return y !== d.yol ? 99 : Math.max(boy * a - d.yolda, d.yolda - boy * b); }));
      if (u <= 0) return;
      this.c.globalAlpha = Math.min(1, u / 30);
    }
    this.dusmanGovde(d);
    this.c.globalAlpha = 1;
  }

  dusmanGovde(d) {
    const c = this.c, v = DUSMANLAR[d.tur], z = this.zaman * (v.hiz / 13) + d.evre, durgun = d.dur > 0;
    if (d.yeralti > 0) { // köstebek yerin altında: sadece toprak tümseği
      c.fillStyle = '#8a5a3a'; c.strokeStyle = MUREKKEP; c.lineWidth = 2.5;
      for (const [x, b] of [[-16, 11], [14, 12], [0, 17]]) { c.beginPath(); c.ellipse(d.x + x, d.y + 20, b + 4, b + Math.sin(this.zaman * 22 + x) * 2, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
      return;
    }
    if (v.bozar && !durgun) {
      c.strokeStyle = '#ff5a5f'; c.lineWidth = 3;
      for (let i = 0; i < 2; i++) { const t = (this.zaman * 0.7 + i / 2) % 1; c.globalAlpha = 0.5 * (1 - t); c.beginPath(); c.arc(d.x, d.y, v.bozar * t, 0, 7); c.stroke(); }
      c.globalAlpha = 1;
    }
    if (v.davul && !durgun) { // davulun ses dalgası
      const t = (this.zaman * 1.6) % 1;
      c.strokeStyle = '#d9793c'; c.lineWidth = 5; c.globalAlpha = 0.6 * (1 - t); c.beginPath(); c.arc(d.x, d.y, v.davul * t, 0, 7); c.stroke(); c.globalAlpha = 1;
    }
    const zipla = durgun ? 0 : Math.abs(Math.sin(z)) * (v.patron ? 5 : 7);
    let y = d.y + 24, aci = durgun ? 0 : Math.sin(z) * 0.08;
    this.golge(d.x, d.y + 22, v.boy * 0.3);
    if (v.ucar) y -= 34 + Math.sin(this.zaman * 5 + d.evre) * 6;
    if (d.dans > 0) aci = Math.sin(this.zaman * 13) * 0.35;
    if (d.vuruldu < 0.1) aci += 0.1;
    if (d.firlatti > 0) aci += Math.sin((d.firlatti / 0.4) * Math.PI) * 0.3;
    const r = this.resim(v.resim || d.tur, v.boy, d.x, y - zipla, { aci, yon: d.tur === 'pizza' ? d.yon : 1, sy: d.vuruldu < 0.1 ? 0.92 : 1 });
    if (d.ates > 0) { // roket alevi
      c.strokeStyle = MUREKKEP; c.lineWidth = 2.5;
      for (const [k, rn] of [[1, '#ff7a2e'], [0.55, '#ffe14d']]) { const u = (34 + Math.sin(this.zaman * 40) * 8) * k; c.fillStyle = rn; c.beginPath(); c.moveTo(d.x - 13 * k, y - 14); c.quadraticCurveTo(d.x - 13 * k, y + u * 0.4, d.x, y + u); c.quadraticCurveTo(d.x + 13 * k, y + u * 0.4, d.x + 13 * k, y - 14); c.closePath(); c.fill(); if (k === 1) c.stroke(); }
    }
    if (v.asci) { // aşçı şapkası
      const ty = y - zipla - r.boy + 14;
      c.fillStyle = '#fff'; c.strokeStyle = MUREKKEP; c.lineWidth = 3;
      for (const dolgu of [false, true]) { c.beginPath(); for (const [x, yy, q] of [[-24, -36, 18], [24, -36, 18], [0, -46, 22]]) { c.moveTo(d.x + x + q, ty + yy); c.arc(d.x + x, ty + yy, q, 0, 7); } if (dolgu) c.fill(); else c.stroke(); }
      c.beginPath(); c.rect(d.x - 28, ty - 26, 56, 26); c.fill(); c.stroke();
    }
    if (v.tacli) { // kralın tacı
      const ty = y - zipla - r.boy + 8;
      c.fillStyle = '#ffd23e'; c.strokeStyle = MUREKKEP; c.lineWidth = 3; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(d.x - 32, ty); c.lineTo(d.x - 38, ty - 36); c.lineTo(d.x - 17, ty - 18); c.lineTo(d.x, ty - 42); c.lineTo(d.x + 17, ty - 18); c.lineTo(d.x + 38, ty - 36); c.lineTo(d.x + 32, ty); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ff5a7a'; c.beginPath(); c.arc(d.x, ty - 11, 6, 0, 7); c.fill(); c.stroke();
    }
    if (d.balon > 0) { c.globalAlpha = 0.55; this.resim('baloncuk', v.boy * 1.35, d.x, y - r.boy / 2 - 6, { ortadan: true }); c.globalAlpha = 1; }
    else if (d.dur > 0) for (let i = 0; i < 3; i++) this.yildiz(d.x + Math.cos(this.zaman * 5 + i * 2.1) * 22, y - r.boy - 6 + Math.sin(this.zaman * 5 + i * 2.1) * 7, 6, '#ffe14d');
    if (d.zehirSure > 0) { c.fillStyle = '#8be04a'; c.strokeStyle = MUREKKEP; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const t = (this.zaman * 1.3 + i / 3) % 1; c.beginPath(); c.arc(d.x + (i - 1) * 13, y - 20 - t * 40, 5 * (1 - t) + 1, 0, 7); c.fill(); c.stroke(); } }
    if (d.yavas > 0 && !d.dur) { c.strokeStyle = '#58bfe6'; c.lineWidth = 4; c.beginPath(); c.ellipse(d.x, d.y + 22, v.boy * 0.32, 8, 0, 0, 7); c.stroke(); }
    if (d.costu) this.metin('♫', d.x - 24, y - r.boy + Math.sin(this.zaman * 11) * 5, 22, '#ffb066');
    if (d.dans > 0) this.metin('♪', d.x + 26, y - r.boy + Math.sin(this.zaman * 9) * 6, 26, '#ff9fb0');
  }

  canCubugu(d) {
    if (d.yeralti > 0 || (d.can >= d.enCok && !(d.kalkan > 0))) return;
    const c = this.c, v = DUSMANLAR[d.tur], en = v.patron ? 120 : 44, y = Math.max(5, d.y + 14 - v.boy - (v.ucar ? 30 : 0));
    c.fillStyle = MUREKKEP; c.fillRect(d.x - en / 2 - 2, y - 2, en + 4, v.patron ? 14 : 9);
    const o = Math.max(0, d.can / d.enCok);
    c.fillStyle = o > 0.5 ? '#7ac74f' : o > 0.25 ? '#ffc02e' : '#ff5a5f';
    c.fillRect(d.x - en / 2, y, en * o, v.patron ? 10 : 5);
    if (d.kalkan > 0) { c.fillStyle = '#7ab4ff'; for (let i = 0; i < d.kalkan; i++) c.fillRect(d.x - en / 2 + (i * en) / v.kalkan, y - 8, en / v.kalkan - 1.5, 5); }
  }

  atis(a) {
    const c = this.c;
    c.strokeStyle = MUREKKEP; c.lineWidth = 2;
    switch (a.tip) {
      case 'baloncuk': this.resim('baloncuk', 28, a.x, a.y, { ortadan: true }); break;
      case 'zehir': c.fillStyle = '#8be04a'; c.beginPath(); c.arc(a.x, a.y, 8, 0, 7); c.fill(); c.stroke(); break;
      case 'kalem': this.kalem(a.x, a.y, a.aci, 92); break;
      case 'yaprak': this.yaprak(a.x, a.y, a.aci, 11); break;
      case 'konfeti':
        c.save(); c.translate(a.x, a.y); c.rotate(a.t * 9);
        c.fillStyle = '#ff5a7a'; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill();
        c.fillStyle = '#ffe14d'; c.fillRect(-13, -4, 26, 8); c.beginPath(); c.arc(0, 0, 13, 0, 7); c.stroke();
        c.restore(); break;
      case 'top': this.golge(a.x, a.y + 20, 22); this.resim('armadillo', 60, a.x, a.y, { ortadan: true, aci: this.zaman * 16 }); break;
      case 'devtop': this.golge(a.x, a.y + 34, 46); this.resim('armadillo', 135, a.x, a.y - 10, { ortadan: true, aci: -this.zaman * 14 }); break;
    }
  }

  // Ucu `aci` yönüne bakan kurşun kalem
  kalem(x, y, aci, boy) {
    const c = this.c, b = boy / 80;
    c.save(); c.translate(x, y); c.rotate(aci); c.scale(b, b);
    c.strokeStyle = MUREKKEP; c.lineWidth = 3; c.lineJoin = 'round';
    for (const [rn, ...n] of [['#ff7f93', -40, -9, -29, -9, -29, 9, -40, 9], ['#c5ccd6', -30, -9, -21, -9, -21, 9, -30, 9], ['#ffd23e', -21, -9, 20, -9, 20, 9, -21, 9], ['#f6cf9c', 20, -9, 40, 0, 20, 9], ['#4a4a5c', 32, -3.5, 40, 0, 32, 3.5]]) {
      c.fillStyle = rn; c.beginPath(); for (let i = 0; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.closePath(); c.fill(); c.stroke();
    }
    c.lineWidth = 2; c.beginPath(); c.moveTo(-20, 2); c.lineTo(20, 2); c.stroke();
    c.restore();
  }

  yaprak(x, y, aci, b) {
    const c = this.c;
    c.save(); c.translate(x, y); c.rotate(aci);
    c.fillStyle = '#5fae4e'; c.strokeStyle = MUREKKEP; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-b, 0); c.quadraticCurveTo(0, -b * 0.9, b, 0); c.quadraticCurveTo(0, b * 0.9, -b, 0); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-b, 0); c.lineTo(b * 0.6, 0); c.stroke();
    c.restore();
  }

  gol(g) {
    const c = this.c, s = Math.min(1, g.kalan, (g.enCok - g.kalan) * 4);
    c.globalAlpha = 0.75; c.fillStyle = '#8be04a'; c.strokeStyle = '#4f9a2a'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(g.x, g.y + 12, g.r * s, g.r * 0.62 * s, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#c4f59a';
    for (let i = 0; i < 7; i++) { const t = (this.zaman * 0.8 + i / 7) % 1; c.beginPath(); c.arc(g.x + Math.cos(i * 2.4) * g.r * 0.6 * s, g.y + 12 + Math.sin(i * 2.4) * g.r * 0.35 * s, 9 * t, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }

  hediye(g) {
    const c = this.c, p = 1 + Math.sin(this.zaman * 6) * 0.07;
    c.save(); c.translate(g.x, g.y); c.rotate(this.zaman * 0.6);
    c.fillStyle = 'rgba(255,240,150,.6)';
    for (let i = 0; i < 10; i++) { c.rotate(Math.PI / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-11, -78); c.lineTo(11, -78); c.fill(); }
    c.restore();
    this.resim(g.tip, 104, g.x, g.y, { ortadan: true, sx: p, sy: p, aci: Math.sin(this.zaman * 3) * 0.15 });
    this.metin('Dokun!', g.x, g.y + 66, 24, '#fff');
  }

  efektler(o, dt) {
    const c = this.c;
    c.lineCap = c.lineJoin = 'round';
    for (const e of this.iz) {
      e.t += dt;
      const t = Math.max(0, Math.min(1, e.t / e.s)), kalan = 1 - t;
      c.globalAlpha = 1;
      if (e.tip === 'simsek') {
        for (const [en, renk] of [[9, MUREKKEP], [5, '#ffe14d'], [2, '#fff']]) {
          c.lineWidth = en * kalan + 1; c.strokeStyle = renk; c.beginPath();
          e.noktalar.forEach((n, i) => {
            if (!i) return c.moveTo(n.x, n.y);
            const b = e.noktalar[i - 1];
            for (let k = 1; k < 5; k++) c.lineTo(b.x + ((n.x - b.x) * k) / 5 + Math.sin(k * 9 + i * 5) * 13, b.y + ((n.y - b.y) * k) / 5 + Math.cos(k * 7 + i * 3) * 13);
            c.lineTo(n.x, n.y);
          });
          c.stroke();
        }
      } else if (e.tip === 'isin') {
        const [a, b] = e.noktalar;
        c.globalAlpha = kalan;
        for (const [en, renk] of [[16, '#fff2b0'], [6, '#fff']]) { c.lineWidth = en; c.strokeStyle = renk; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
      } else if (e.tip === 'ayisigi') {
        c.globalAlpha = kalan * 0.85; c.fillStyle = '#fff2b0';
        c.beginPath(); c.moveTo(e.x - 18, 0); c.lineTo(e.x + 18, 0); c.lineTo(e.x + 40, e.y + 20); c.lineTo(e.x - 40, e.y + 20); c.fill();
      } else if (e.tip === 'isirik') {
        const b = e.buyuk ? 85 : 30, ac = (e.buyuk ? Math.max(0, 1 - t * 2.2) : kalan) * b * 0.8;
        c.globalAlpha = Math.min(1, kalan * 2); c.fillStyle = '#fffbe8'; c.strokeStyle = MUREKKEP; c.lineWidth = b / 16;
        for (const s of [-1, 1]) {
          c.beginPath(); c.moveTo(e.x - b, e.y - 20 + s * (ac + b * 0.55));
          for (let i = 0; i <= 8; i++) c.lineTo(e.x - b + (i * b) / 4, e.y - 20 + s * (ac + (i % 2 ? 0 : b * 0.35)));
          c.lineTo(e.x + b, e.y - 20 + s * (ac + b * 0.55)); c.closePath(); c.fill(); c.stroke();
        }
      } else if (e.tip === 'halka') {
        c.globalAlpha = kalan; c.strokeStyle = e.renk; c.lineWidth = 8 * kalan + 1; c.beginPath(); c.arc(e.x, e.y, e.r * (0.3 + 0.7 * t), 0, 7); c.stroke();
      } else if (e.tip === 'yazi') {
        c.globalAlpha = Math.min(1, kalan * 3);
        const boy = Math.min(e.boy, (o.en / e.metin.length) * 1.7);
        this.metin(e.metin, e.x, e.y - t * 30, boy, e.renk, o.en);
      } else if (e.tip === 'kahraman') {
        const g = Math.min(1, t * 6, kalan * 6);
        c.globalAlpha = g; c.fillStyle = '#3d7be0'; c.fillRect(0, o.boy * 0.5 - 95, o.en, 190);
        c.strokeStyle = '#8fb8ff'; c.lineWidth = 5;
        for (let i = 0; i < 16; i++) { const x = ((i * 173 + this.zaman * 1500) % (o.en + 300)) - 150, y = o.boy * 0.5 - 85 + ((i * 47) % 170); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 130, y); c.stroke(); }
        this.resim('cocuk', 240, o.en * (0.05 + 0.2 * g), o.boy * 0.5 + 95);
        this.metin('Durun bakalım!', o.en * 0.63, o.boy * 0.5 + 18, Math.min(68, o.en / 13), '#fff');
      }
    }
    c.globalAlpha = 1;
    this.iz = this.iz.filter((e) => e.t < e.s);
    for (const p of this.parca) {
      p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.yaprak) { this.yaprak(p.x, p.y, 1.8 + Math.sin(p.t * 12), p.b); continue; }
      c.globalAlpha = Math.max(0, 1 - p.t / p.s); c.fillStyle = p.renk; c.fillRect(p.x - p.b / 2, p.y - p.b / 2, p.b, p.b);
    }
    c.globalAlpha = 1;
    this.parca = this.parca.filter((p) => p.t < p.s);
  }
}
