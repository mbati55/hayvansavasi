// Oyunun kuralları. Çizim ve ses bilmez; olanları `olay` ile dışarı bildirir.
import { HAYVANLAR, DUSMANLAR, BOLUMLER, YER_TURLERI, ZORLUKLAR, EN, BOY, DIKEY_BOY, EN_YUKSEK_SEVIYE, DAL_SEVIYESI } from './veri.js';

const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Oyun {
  constructor(zorluk = 'orta', dikey = false, olay = () => {}, bolum = 0) {
    this.bolum = bolum;
    this.b = BOLUMLER[bolum];
    this.zorluk = zorluk;
    this.olay = olay;
    const z = ZORLUKLAR[zorluk];
    this.kalp = this.enCokKalp = z.kalp;
    this.para = z.para + (this.b.ekPara || 0);
    this.dalga = 0;            // bitirilen ya da oynanan dalga
    this.durum = 'hazirlik';   // hazirlik | savas | kazandi | kaybetti
    this.sonsuz = false;
    this.hayvanlar = [];
    this.dusmanlar = [];
    this.atislar = [];
    this.goller = [];
    this.hediye = null;
    this.hediyeSayaci = 14;
    this.gucSuresi = 0;        // karpuz etkisi
    this.kahraman = 0;         // kahramanın bekleme süresi
    this.kuyruk = [];
    this.otoGuc = false;
    this.zaman = 0;
    this.kimlik = 1;
    this.yerlestir(dikey);
  }

  // Haritayı yatay ya da dikey kurar. Dikeyde x ile y yer değiştirir.
  yerlestir(dikey) {
    this.dikey = dikey;
    const cevir = ([x, y]) => (dikey ? { x: y, y: (x * DIKEY_BOY) / EN } : { x, y });
    this.en = dikey ? BOY : EN;
    this.boy = dikey ? DIKEY_BOY : BOY;
    const eskiler = this.yollar;
    this.ev = cevir(this.b.ev);
    this.yerler = this.b.yerler.map((y) => ({ ...cevir(y), tur: y[2] }));
    this.yollar = this.b.yollar.map((yol) => {
      const nokta = yol.map(cevir), parcalar = [];
      let boy = 0;
      for (let i = 1; i < nokta.length; i++) {
        const a = nokta[i - 1], b = nokta[i], u = uzak(a, b);
        parcalar.push({ a, b, u, bas: boy });
        boy += u;
      }
      return { nokta, parcalar, boy };
    });
    for (const h of this.hayvanlar) { h.x = this.yerler[h.yer].x; h.y = this.yerler[h.yer].y; }
    for (const d of this.dusmanlar) { d.yolda *= this.yollar[d.yol].boy / eskiler[d.yol].boy; this.konumla(d); }
    this.atislar = [];
    this.goller = [];
    this.hediye = null;
  }

  yolNoktasi(m, yol = 0) {
    const { parcalar } = this.yollar[yol];
    const p = parcalar.find((p) => m <= p.bas + p.u) || parcalar.at(-1);
    const t = (m - p.bas) / p.u;
    return { x: p.a.x + (p.b.x - p.a.x) * t, y: p.a.y + (p.b.y - p.a.y) * t, yon: Math.sign(p.b.x - p.a.x) };
  }

  konumla(d) {
    const n = this.yolNoktasi(d.yolda, d.yol);
    d.x = n.x; d.y = n.y;
    if (n.yon) d.yon = n.yon;
  }

  // ---- Hayvan alma, geliştirme, satma ----
  yerBos(yer) { return !this.hayvanlar.some((h) => h.yer === yer); }

  hayvanKoy(tur, yer) {
    const v = HAYVANLAR[tur];
    if (!v || !this.yerler[yer] || !this.yerBos(yer) || this.para < v.fiyat) return null;
    this.para -= v.fiyat;
    const h = { tur, yer, x: this.yerler[yer].x, y: this.yerler[yer].y, seviye: 1, dal: null, hedefleme: tur === 'baykus' ? 'guclu' : 'ilk', harcanan: v.fiyat, bekle: 0.3, sarj: 0, vurus: 9, yon: 1, dogum: this.zaman };
    this.hayvanlar.push(h);
    this.olay('kondu', h);
    return h;
  }

  // Seviye, gelişim yolu, özel yer ve gözcü baykuş hesaba katılmış değerler
  ozellik(h) {
    const v = HAYVANLAR[h.tur], n = h.seviye - 1, k = 1.7 ** n, dal = h.dal && h.tur + h.dal;
    const o = { hasar: v.hasar * k, zehir: (v.zehir || 0) * k, kat: k, hiz: v.hiz * 1.1 ** n, menzil: v.menzil * 1.06 ** n * (YER_TURLERI[this.yerler[h.yer].tur]?.menzil || 1),
      patlama: v.patlama, zincir: v.zincir, hedefSayisi: v.hedefSayisi || 1, ucani: v.ucani, zirhDeler: !!v.zirhDeler };
    o.hasar *= YER_TURLERI[this.yerler[h.yer].tur]?.hasar || 1;
    if (dal === 'balikb') o.hedefSayisi = 3;
    if (dal === 'armadilloa') o.hasar *= 1.8;
    if (dal === 'pandaa') o.patlama *= 1.5;
    if (dal === 'zurafaa') o.hedefSayisi = 5;
    if (dal === 'zurafab') { o.hasar *= 1.6; o.zirhDeler = true; }
    if (dal === 'timsaha') { o.hasar *= 1.6; o.zirhDeler = true; }
    if (dal === 'timsahb') { o.menzil *= 1.5; o.ucani = true; }
    if (dal === 'kelebeka') o.zincir = 8;
    if (dal === 'baykusa') o.hasar *= 1.6;
    if (dal === 'kopekb') o.hasar *= 1.3;
    if (this.suruVar(h)) o.hiz *= 1.25;
    if (this.gozcuVar(h)) { o.hasar *= 1.25; o.zehir *= 1.25; o.menzil *= 1.1; }
    return o;
  }

  gozcuVar(h) { return this.hayvanlar.some((b) => b !== h && b.tur === 'baykus' && b.dal === 'b' && uzak(b, h) < 270); }

  suruVar(h) { return this.hayvanlar.some((k) => k !== h && k.tur === 'kopek' && k.dal === 'a' && uzak(k, h) < 270); }

  gelistirmeFiyati(h) {
    return h.seviye >= EN_YUKSEK_SEVIYE ? null : Math.round((HAYVANLAR[h.tur].fiyat * [0, 0.9, 1.6, 2.6][h.seviye]) / 5) * 5;
  }

  dalGerekli(h) { return h.seviye === DAL_SEVIYESI - 1 && !h.dal; }

  gelistir(h, dal) {
    const f = this.gelistirmeFiyati(h);
    if (f === null || this.para < f || (this.dalGerekli(h) && !HAYVANLAR[h.tur].dallar[dal])) return false;
    if (this.dalGerekli(h)) h.dal = dal;
    this.para -= f; h.harcanan += f; h.seviye++;
    this.olay('gelisti', h);
    return true;
  }

  satisFiyati(h) { return Math.round(h.harcanan * 0.7); }

  sat(h) {
    if (!this.hayvanlar.includes(h)) return;
    this.para += this.satisFiyati(h);
    this.hayvanlar = this.hayvanlar.filter((o) => o !== h);
    this.olay('satildi', h);
  }

  // ---- Dalgalar ----
  dalgaIcerigi(n) {
    const { dalgalar } = this.b;
    if (n <= dalgalar.length) return dalgalar[n - 1];
    const e = n - dalgalar.length; // sonsuz mod
    const havuz = [['pizza', 8 + e, 0.5], ['ucan', 6 + e, 0.7], ['kalkanli', 4 + e, 0.9], ['kutu', 3 + e, 1.2], ['kostebek', 4 + e, 0.9], ['kalem', 6 + e, 0.6]];
    for (const [tur, adet, ara] of this.b.sonsuzEk || []) havuz.push([tur, adet + (tur === 'pil' ? Math.floor(e / 2) : e), ara]);
    const l = [['robot', 4 + e, 1.4], havuz[n % havuz.length], havuz[(n * 2 + 1) % havuz.length], ['miknatis', 1 + Math.floor(e / 3), 2.5]];
    if (e % 4 === 0) l.push([e % 8 === 0 ? (this.b.sonsuzPatron || 'kral') : 'patron', Math.ceil(e / 8), 6]);
    return l;
  }

  // Dalgadaki her düşmanın hangi yoldan ve kaçıncı saniyede geleceği
  dalgaPlani(n) {
    const sayi = this.yollar.length, saat = Array(sayi).fill(0.4), plan = [];
    for (const [tur, adet, ara, yol] of this.dalgaIcerigi(n)) {
      if (yol === undefined) saat.fill(Math.max(...saat));
      for (let i = 0; i < adet; i++) {
        const y = yol ?? i % sayi;
        plan.push({ t: saat[y], tur, yol: y });
        if (yol === undefined) saat.fill(saat[y] + ara); else saat[y] += ara;
      }
      if (yol === undefined) saat.fill(saat[0] + 1.2); else saat[yol] += 1.2;
    }
    return plan.sort((a, b) => a.t - b.t);
  }

  siradakiYollar() { return new Set(this.dalgaPlani(this.dalga + 1).map((d) => d.yol)); }

  dalgaBaslat() {
    if (this.durum !== 'hazirlik') return false;
    this.dalga++;
    this.durum = 'savas';
    this.kuyruk = this.dalgaPlani(this.dalga);
    this.olay('dalga', this.dalga);
    return true;
  }

  dusmanEkle(tur, yolda = 0, yol = 0) {
    const v = DUSMANLAR[tur], n = this.dalga;
    const kat = ZORLUKLAR[this.zorluk].can * (1 + 0.11 * (n - 1) + 0.065 * (n - 1) ** 2) * (n > 12 ? 1.13 ** (n - 12) : 1);
    const can = v.can * (v.patron ? kat / 7.2 : kat);
    const d = { id: this.kimlik++, tur, yol, yolda, can, enCok: can, kalkan: v.kalkan || 0, yavas: 0, yavasKat: 0.55, dur: 0, dans: 0, zehir: 0, zehirSure: 0, yeralti: 0, ates: 0, dilim: 0.8, sayac: v.kazar ? 2.5 : 2, cagri: v.cagirir ? 4 : 0, firlat: 5, vuruldu: 9, yon: 1, evre: Math.random() * 6 };
    this.konumla(d);
    this.dusmanlar.push(d);
    return d;
  }

  // ---- Hasar ----
  vur(d, hasar, zirhDeler = false) {
    if (d.oldu) return;
    if (d.kalkan > 0) { // kalkan, gücüne bakmadan bir vuruşu tutar
      d.kalkan--; d.vuruldu = 0;
      this.olay('kalkan', d);
      return;
    }
    const zirh = zirhDeler || d.eridi > 0 ? 0 : DUSMANLAR[d.tur].zirh;
    d.can -= Math.max(hasar * 0.3, hasar - zirh);
    d.vuruldu = 0;
    if (d.can <= 0) this.oldur(d);
  }

  // Buz üstündeki düşman kayar
  buzda(d) { const o = d.yolda / this.yollar[d.yol].boy; return !!this.b.buzlar?.some(([y, a, b]) => y === d.yol && o >= a && o <= b); }

  // Tüneldeki düşman görünmez ve vurulamaz
  tunelde(d) { const o = d.yolda / this.yollar[d.yol].boy; return !!this.b.tuneller?.some(([y, a, b]) => y === d.yol && o >= a && o <= b); }

  oldur(d) {
    d.oldu = true;
    const { para: p, icinden } = DUSMANLAR[d.tur];
    this.para += p;
    if (icinden) for (let i = 0; i < icinden[1]; i++) this.dusmanEkle(icinden[0], Math.max(12, d.yolda - i * 26), d.yol);
    this.olay('oldu', { ...d, para: p });
  }

  vurulabilir(d) { return !d.oldu && d.yolda > 10 && !(d.yeralti > 0) && !this.tunelde(d); }

  yakindakiler(n, r, ucani = true) {
    return this.dusmanlar.filter((d) => this.vurulabilir(d) && (ucani || !DUSMANLAR[d.tur].ucar) && uzak(d, n) <= r);
  }

  // ---- Normal atış ----
  atisYap(h) {
    const o = this.ozellik(h), dal = h.tur + (h.dal || '');
    const kalan = (d) => this.yollar[d.yol].boy - d.yolda;
    const olcu = { ilk: (a, b) => kalan(a) - kalan(b), guclu: (a, b) => b.can - a.can, zayif: (a, b) => a.can - b.can }[h.hedefleme];
    const l = this.yakindakiler(h, o.menzil, o.ucani).sort(olcu);
    if (!l.length) return false;
    const guc = this.gucSuresi > 0 ? 1.5 : 1, hasar = o.hasar * guc;
    // Balık ve semender, etkisi bitmemiş olanı atlayıp yenisini seçer
    if (h.tur === 'semender') l.sort((a, b) => (a.zehirSure > 0.5) - (b.zehirSure > 0.5));
    if (h.tur === 'balik') l.sort((a, b) => (a.yavas > 0.3) - (b.yavas > 0.3));
    const hedef = l[0];
    h.vurus = 0;
    h.hedef = { x: hedef.x, y: hedef.y };
    if (Math.abs(hedef.x - h.x) > 6) h.yon = Math.sign(hedef.x - h.x);
    const bas = { x: h.x, y: h.y - 30 };
    switch (h.tur) {
      case 'balik': for (const d of l.slice(0, o.hedefSayisi)) this.atislar.push({ tip: 'baloncuk', ...bas, hedef: d, hiz: 330, hasar, buz: dal === 'balika' }); break;
      case 'semender': this.atislar.push({ tip: 'zehir', ...bas, hedef, hiz: 380, hasar, zehir: o.zehir * guc, bulasir: dal === 'semendera', eritir: dal === 'semenderb' }); break;
      case 'zurafa': for (const d of l.slice(0, o.hedefSayisi)) this.atislar.push({ tip: 'yaprak', ...bas, hedef: d, hiz: 460, hasar, zirhDeler: o.zirhDeler }); break;
      case 'panda': {
        const s = 0.55, y = this.yolNoktasi(Math.min(this.yollar[hedef.yol].boy, hedef.yolda + (hedef.dur > 0 ? 0 : DUSMANLAR[hedef.tur].hiz * s * 0.8)), hedef.yol);
        this.atislar.push({ tip: 'konfeti', ...bas, x0: bas.x, y0: bas.y, x1: y.x, y1: y.y, t: 0, sure: s, hasar, r: o.patlama, yapiskan: dal === 'pandab' });
        break;
      }
      case 'armadillo': {
        const a = Math.atan2(hedef.y - h.y, hedef.x - h.x);
        this.atislar.push({ tip: 'top', x: h.x, y: h.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, kalan: 0.95, donus: dal === 'armadillob', hasar, r: 40, vurulan: new Set() });
        break;
      }
      case 'kopek':
        for (const d of l) { this.vur(d, hasar); if (dal === 'kopekb') d.dur = Math.max(d.dur, DUSMANLAR[d.tur].patron ? 0.08 : 0.35); }
        this.olay('havlama', { x: h.x, y: h.y - 40, r: o.menzil });
        break;
      case 'timsah': this.vur(hedef, hasar, o.zirhDeler); this.olay('isirik', { x: hedef.x, y: hedef.y, buyuk: false }); break;
      case 'kelebek': {
        const noktalar = [bas], vurulan = new Set();
        let d = hedef;
        for (let i = 0; i < o.zincir && d; i++) {
          vurulan.add(d); noktalar.push({ x: d.x, y: d.y - 20 });
          const son = d;
          this.vur(d, hasar * 0.88 ** i, true);
          if (dal === 'kelebekb') d.dur = Math.max(d.dur, DUSMANLAR[d.tur].patron ? 0.1 : 0.4);
          d = this.yakindakiler(son, 125).filter((x) => !vurulan.has(x)).sort((a, b) => uzak(a, son) - uzak(b, son))[0];
        }
        this.olay('simsek', noktalar);
        break;
      }
      case 'baykus': this.vur(hedef, hasar, true); this.olay('isin', [bas, { x: hedef.x, y: hedef.y - 20 }]); break;
    }
    this.olay('atis', h);
    return true;
  }

  // ---- Özel güçler ----
  gucHazir(h) { return h.sarj >= HAYVANLAR[h.tur].guc.sure; }

  gucKullan(h) {
    if (h.donuk > 0 || !this.gucHazir(h) || this.durum !== 'savas') return false;
    const o = this.ozellik(h), k = o.kat;
    const hepsi = this.dusmanlar.filter((d) => this.vurulabilir(d));
    if (!hepsi.length) return false;
    const yakin = (c) => this.yakindakiler(h, o.menzil * c);
    let l;
    switch (h.tur) {
      case 'balik':
        l = yakin(1.4); if (!l.length) return false;
        for (const d of l) { d.dur = Math.max(d.dur, DUSMANLAR[d.tur].patron ? 1.5 : 3); d.balon = d.dur; this.vur(d, 18 * k); }
        break;
      case 'armadillo':
        this.yollar.forEach((y, yol) => this.atislar.push({ tip: 'devtop', yol, yolda: y.boy - 40, x: this.ev.x, y: this.ev.y, hasar: 55 * k, r: 62, vurulan: new Set() }));
        break;
      case 'semender': {
        const merkez = hepsi.map((d) => [d, this.yakindakiler(d, 110).length]).sort((a, b) => b[1] - a[1])[0][0];
        const y = this.yolNoktasi(Math.min(this.yollar[merkez.yol].boy, merkez.yolda + 35), merkez.yol);
        this.goller.push({ x: y.x, y: y.y, r: 115, kalan: 6, enCok: 6, hasar: 20 * k });
        break;
      }
      case 'panda':
        l = yakin(1.5); if (!l.length) return false;
        for (const d of l) d.dans = DUSMANLAR[d.tur].patron ? 1.2 : 2.6;
        break;
      case 'kopek':
        for (const d of hepsi) {
          d.yolda = Math.max(11, d.yolda - (DUSMANLAR[d.tur].patron ? 70 : 190));
          this.konumla(d);
          this.vur(d, 45 * k);
        }
        this.olay('havlama', { x: h.x, y: h.y - 40, r: 1300 });
        break;
      case 'zurafa':
        for (const d of hepsi) this.vur(d, 26 * k);
        break;
      case 'timsah': {
        l = hepsi.filter((d) => !DUSMANLAR[d.tur].ucar); if (!l.length) return false;
        const d = l.reduce((a, b) => (b.can > a.can ? b : a));
        this.olay('isirik', { x: d.x, y: d.y, buyuk: true });
        this.vur(d, 330 * k, true);
        break;
      }
      case 'kelebek':
        l = yakin(1.6); if (!l.length) return false;
        for (const d of l) { d.dur = Math.max(d.dur, 1.4); this.olay('simsek', [{ x: h.x, y: h.y - 30 }, { x: d.x, y: d.y - 20 }]); this.vur(d, 42 * k, true); }
        break;
      case 'baykus':
        for (const d of [...hepsi].sort((a, b) => b.can - a.can).slice(0, 5)) { this.olay('ayisigi', { x: d.x, y: d.y }); this.vur(d, 125 * k, true); }
        break;
    }
    h.sarj = 0; h.vurus = 0;
    this.olay('guc', h);
    return true;
  }

  buzKir(h) {
    if (!(h.donuk > 0)) return false;
    h.donuk = 0;
    this.olay(h.karali ? 'temizlendi' : 'buzKirildi', h);
    return true;
  }

  kahramanHazir() { return this.kahraman <= 0 && this.durum === 'savas' && this.dusmanlar.length > 0; }

  kahramanCagir() {
    if (!this.kahramanHazir()) return false;
    for (const d of this.dusmanlar) if (!(d.yeralti > 0)) d.dur = Math.max(d.dur, 3);
    this.kahraman = 45;
    this.olay('kahraman');
    return true;
  }

  // ---- Karpuz ve mantı ----
  hediyeGetir(tip) {
    tip ||= this.kalp < this.enCokKalp && Math.random() < 0.4 ? 'manti' : 'karpuz';
    const soldan = Math.random() < 0.5;
    this.hediye = { tip, x: soldan ? -70 : this.en + 70, taban: this.boy * (0.25 + Math.random() * 0.5), y: this.boy / 2, vx: ((soldan ? 1 : -1) * (this.en + 140)) / 10, t: 0 };
    this.olay('hediyeGeldi', this.hediye);
  }

  hediyeAl() {
    const g = this.hediye;
    if (!g) return;
    this.hediye = null;
    if (g.tip === 'karpuz') this.gucSuresi = 9;
    else this.kalp = Math.min(this.enCokKalp, this.kalp + 3);
    this.olay('hediyeAlindi', g);
  }

  // ---- Zaman ilerletme ----
  adim(dt) {
    if (this.durum === 'kazandi' || this.durum === 'kaybetti') return;
    this.zaman += dt;
    for (const h of this.hayvanlar) h.vurus += dt;
    if (this.durum === 'savas') this.savasAdimi(dt);
    this.atisAdimi(dt);
    for (const d of this.dusmanlar) if (DUSMANLAR[d.tur].inat) d.dur = d.dans = d.yavas = d.balon = 0;
    if (this.hediye) {
      const g = this.hediye;
      g.t += dt; g.x += g.vx * dt; g.y = g.taban + Math.sin(g.t * 2) * 30;
      if (g.t > 10) this.hediye = null;
    }
  }

  savasAdimi(dt) {
    this.gucSuresi = Math.max(0, this.gucSuresi - dt);
    this.kahraman = Math.max(0, this.kahraman - dt);
    if (!this.hediye && (this.hediyeSayaci -= dt) <= 0) { this.hediyeSayaci = 24 + Math.random() * 10; this.hediyeGetir(); }

    for (const k of this.kuyruk) k.t -= dt;
    while (this.kuyruk.length && this.kuyruk[0].t <= 0) { const k = this.kuyruk.shift(); this.dusmanEkle(k.tur, 0, k.yol); }

    for (const d of [...this.dusmanlar]) if (!d.oldu) this.dusmanAdimi(d, dt);
    for (const g of this.goller) {
      g.kalan -= dt;
      for (const d of this.yakindakiler(g, g.r)) { d.can -= g.hasar * dt; d.zehirSure = Math.max(d.zehirSure, 0.3); if (d.can <= 0) this.oldur(d); }
    }
    this.goller = this.goller.filter((g) => g.kalan > 0);

    const hizKat = this.gucSuresi > 0 ? 2 : 1;
    for (const h of this.hayvanlar) {
      h.sarj = Math.min(HAYVANLAR[h.tur].guc.sure, h.sarj + dt * hizKat * (YER_TURLERI[this.yerler[h.yer].tur]?.sarj || 1));
      if (h.donuk > 0) { h.donuk -= dt; continue; }
      h.bozuk = this.dusmanlar.some((d) => DUSMANLAR[d.tur].bozar && !d.oldu && !d.dur && uzak(d, h) < DUSMANLAR[d.tur].bozar);
      h.bekle -= dt * hizKat * (h.bozuk ? 0.45 : 1);
      if (h.bekle <= 0) h.bekle = this.atisYap(h) ? 1 / this.ozellik(h).hiz : 0.1;
      if (this.otoGuc && this.gucHazir(h) && this.yakindakiler(h, this.ozellik(h).menzil).length) this.gucKullan(h);
    }

    this.dusmanlar = this.dusmanlar.filter((d) => !d.oldu);
    if (this.kalp <= 0) { this.kalp = 0; this.durum = 'kaybetti'; this.olay('kaybetti'); return; }
    if (!this.dusmanlar.length && !this.kuyruk.length) this.dalgaBitti();
  }

  dusmanAdimi(d, dt) {
    const v = DUSMANLAR[d.tur];
    d.vuruldu += dt;
    for (const s of ['yavas', 'dur', 'dans', 'zehirSure', 'balon', 'eridi']) d[s] = Math.max(0, (d[s] || 0) - dt);
    if (d.zehirSure > 0 && d.zehir) { d.can -= d.zehir * dt; if (d.can <= 0) return this.oldur(d); }
    if (d.zehirSure <= 0) d.zehir = 0;
    if (v.iyilestirir && (d.sayac -= dt) <= 0) {
      d.sayac = 2.5;
      const l = this.yakindakiler(d, 100).filter((x) => x !== d && x.can < x.enCok);
      for (const x of l) x.can = Math.min(x.enCok, x.can + Math.min(30, x.enCok * 0.1));
      if (l.length) this.olay('iyilesti', { x: d.x, y: d.y });
    }
    if (v.dondurur && !d.dur && (d.sayac -= dt) <= 0) {
      const h = this.hayvanlar.filter((h) => !(h.donuk > 0) && this.yerler[h.yer].tur !== 'ates' && uzak(h, d) < v.dondurur).sort((a, b) => uzak(a, d) - uzak(b, d))[0];
      d.sayac = h ? 6 : 0.5;
      if (h) { h.donuk = 5; h.karali = false; this.olay('dondu', { x: h.x, y: h.y, x0: d.x, y0: d.y - 50 }); }
    }
    if (v.firlatir && !d.dur && !this.tunelde(d) && (d.firlat -= dt) <= 0) { // mağara adamı kalem fırlatır
      const l = this.hayvanlar.filter((h) => !(h.donuk > 0) && uzak(h, d) < v.firlatir).sort(() => Math.random() - 0.5).slice(0, d.can < d.enCok / 2 ? 2 : 1);
      d.firlat = l.length ? 5 : 0.5;
      for (const h of l) this.atislar.push({ tip: 'kalem', hayvan: h, x: d.x, y: d.y - 150, x0: d.x, y0: d.y - 150, t: 0, aci: 0 });
      if (l.length) { d.firlatti = 0.4; this.olay('kalemFirladi', d); }
    }
    d.firlatti = Math.max(0, (d.firlatti || 0) - dt);
    if (v.kalkanVerir && (d.sayac -= dt) <= 0) {
      const l = this.yakindakiler(d, v.kalkanVerir).filter((x) => x !== d && !DUSMANLAR[x.tur].patron && x.tur !== 'pil' && x.kalkan < 3);
      d.sayac = l.length ? 4.5 : 0.5;
      for (const x of l) x.kalkan = Math.max(x.kalkan, 3);
      if (l.length) this.olay('kalkanVerdi', { x: d.x, y: d.y, r: v.kalkanVerir });
    }
    if (v.ateslenir && !d.atesledi && d.can < d.enCok / 2) { d.atesledi = true; d.ates = 2.2; this.olay('ateslendi', d); }
    d.ates = Math.max(0, d.ates - dt);
    while (v.dilim && d.can / d.enCok < d.dilim && d.dilim > 0.05) { // canavar her beşte birde dilim fırlatır
      d.dilim -= 0.2;
      for (let i = 0; i < v.dilim; i++) this.dusmanEkle('pizza', Math.min(this.yollar[d.yol].boy - 60, d.yolda + 30 + i * 30), d.yol);
      this.olay('dilim', d);
    }
    if (v.cagirir && (d.cagri -= dt) <= 0) {
      const [tur, adet, sure] = v.cagirir;
      d.cagri = sure;
      for (let i = 1; i <= adet; i++) this.dusmanEkle(tur, Math.max(0, d.yolda - i * 28), d.yol);
      this.olay('patronCagirdi', d);
    }
    if (v.kazar && !d.dur && !d.dans) {
      if (d.yeralti > 0) { if ((d.yeralti -= dt) <= 0) { d.yeralti = 0; d.sayac = 3; this.olay('kazdi', d); } }
      else if ((d.sayac -= dt) <= 0) { d.yeralti = 2; this.olay('kazdi', d); }
    }
    let hiz = v.hiz;
    if (d.ates > 0) hiz *= 2.6;
    if (this.buzda(d)) hiz *= 1.6;
    d.costu = !v.davul && !v.patron && this.dusmanlar.some((k) => DUSMANLAR[k.tur].davul && !k.oldu && !k.dur && uzak(k, d) < DUSMANLAR[k.tur].davul);
    if (d.costu) hiz *= 1.45;
    if (d.dans > 0) hiz *= -0.6;
    else if (d.dur > 0) hiz = 0;
    else if (d.yavas > 0) hiz *= v.patron ? 0.8 : d.yavasKat;
    d.yolda = Math.max(0, d.yolda + hiz * dt);
    if (d.yolda >= this.yollar[d.yol].boy) {
      d.oldu = true;
      this.kalp -= v.zarar;
      this.olay('eveGirdi', d);
    } else this.konumla(d);
  }

  atisAdimi(dt) {
    for (const a of this.atislar) {
      if (a.hedef) { // hedefi takip eden atışlar
        const h = { x: a.hedef.x, y: a.hedef.y - 20 }, u = uzak(a, h), m = a.hiz * dt;
        a.aci = Math.atan2(h.y - a.y, h.x - a.x);
        if (u > m) { a.x += Math.cos(a.aci) * m; a.y += Math.sin(a.aci) * m; continue; }
        a.bitti = true;
        if (!this.vurulabilir(a.hedef)) continue;
        if (a.tip === 'baloncuk') this.yavaslat(a.hedef, a.buz ? 3 : 1.8, a.buz ? 0.32 : 0.55);
        if (a.tip === 'zehir') for (const d of a.bulasir ? this.yakindakiler(a.hedef, 80) : [a.hedef]) {
          d.zehir = Math.max(d.zehir, a.zehir); d.zehirSure = 3;
          if (a.eritir) { d.eridi = 3; d.kalkan = Math.max(0, d.kalkan - 3); }
        }
        this.vur(a.hedef, a.hasar, a.zirhDeler);
        this.olay('carpti', { tip: a.tip, x: h.x, y: h.y });
      } else if (a.tip === 'kalem') { // düşmanın attığı kalem, hayvanı karalar
        a.t = Math.min(1, a.t + dt / 0.9);
        const h = a.hayvan, x = a.x, y = a.y;
        a.x = a.x0 + (h.x - a.x0) * a.t;
        a.y = a.y0 + (h.y - 40 - a.y0) * a.t - Math.sin(a.t * Math.PI) * 110;
        a.aci = Math.atan2(a.y - y, a.x - x);
        if (a.t < 1) continue;
        a.bitti = true;
        if (this.durum !== 'savas' || !this.hayvanlar.includes(h)) continue;
        h.donuk = 5; h.karali = true;
        this.olay('karalandi', h);
      } else if (a.tip === 'konfeti') {
        a.t += dt / a.sure;
        const t = Math.min(1, a.t);
        a.x = a.x0 + (a.x1 - a.x0) * t;
        a.y = a.y0 + (a.y1 - a.y0) * t - Math.sin(t * Math.PI) * 90;
        if (t >= 1) {
          a.bitti = true;
          for (const d of this.yakindakiler({ x: a.x1, y: a.y1 }, a.r)) { this.vur(d, a.hasar); if (a.yapiskan) this.yavaslat(d, 1.6, 0.5); }
          this.olay('carpti', { tip: 'konfeti', x: a.x1, y: a.y1, r: a.r });
        }
      } else { // armadillo topları
        if (a.tip === 'devtop') {
          a.yolda -= 420 * dt;
          if (a.yolda <= 0) a.bitti = true; else Object.assign(a, this.yolNoktasi(a.yolda, a.yol));
        } else {
          a.x += a.vx * dt; a.y += a.vy * dt;
          if ((a.kalan -= dt) <= 0) {
            if (a.donus) Object.assign(a, { donus: false, kalan: 0.95, vx: -a.vx, vy: -a.vy, vurulan: new Set() });
            else a.bitti = true;
          }
        }
        for (const d of this.yakindakiler(a, a.r, false)) if (!a.vurulan.has(d)) {
          a.vurulan.add(d);
          this.vur(d, a.hasar);
          this.olay('carpti', { tip: 'top', x: d.x, y: d.y - 20 });
        }
      }
    }
    this.atislar = this.atislar.filter((a) => !a.bitti);
  }

  yavaslat(d, sure, kat) {
    if (d.yavas > 0 && d.yavasKat < kat) return; // daha güçlü yavaşlatma sürüyor
    d.yavas = Math.max(d.yavas, sure); d.yavasKat = kat;
  }

  dalgaBitti() {
    const odul = 25 + Math.min(this.dalga, 12) * 6;
    this.para += odul;
    this.gucSuresi = 0;
    for (const h of this.hayvanlar) h.donuk = 0;
    this.goller = [];
    if (this.dalga === this.b.dalgalar.length && !this.sonsuz) { this.durum = 'kazandi'; this.olay('kazandi'); return; }
    this.durum = 'hazirlik';
    this.olay('dalgaBitti', odul);
  }

  sonsuzaGec() { this.sonsuz = true; this.durum = 'hazirlik'; }

  // ---- Kayıt: sadece dalga aralarında alınır ----
  kaydet() {
    return { surum: 2, bolum: this.bolum, zorluk: this.zorluk, dalga: this.dalga, para: this.para, kalp: this.kalp, sonsuz: this.sonsuz, otoGuc: this.otoGuc,
      hayvanlar: this.hayvanlar.map(({ tur, yer, seviye, dal, hedefleme, harcanan, sarj }) => ({ tur, yer, seviye, dal, hedefleme, harcanan, sarj })) };
  }

  yukle(k) {
    for (const a of ['dalga', 'para', 'kalp', 'sonsuz', 'otoGuc']) this[a] = k[a];
    this.hayvanlar = k.hayvanlar.filter((h) => HAYVANLAR[h.tur] && this.yerler[h.yer])
      .map((h) => ({ ...h, x: this.yerler[h.yer].x, y: this.yerler[h.yer].y, bekle: 0.3, vurus: 9, yon: 1, dogum: -9 }));
  }
}
