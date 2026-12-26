// Oyunun kuralları. Çizim ve ses bilmez; olanları `olay` ile dışarı bildirir.
import { HAYVANLAR, DUSMANLAR, DALGALAR, ZORLUKLAR, EN, BOY, DIKEY_BOY, YOL, EV, YERLER, EN_YUKSEK_SEVIYE } from './veri.js';

const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Oyun {
  constructor(zorluk = 'orta', dikey = false, olay = () => {}) {
    this.zorluk = zorluk;
    this.olay = olay;
    const z = ZORLUKLAR[zorluk];
    this.kalp = this.enCokKalp = z.kalp;
    this.para = z.para;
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
    const oran = this.yolBoyu;
    this.yol = YOL.map(cevir);
    this.ev = cevir(EV);
    this.yerler = YERLER.map(cevir);
    this.yolBoyu = 0;
    this.parcalar = [];
    for (let i = 1; i < this.yol.length; i++) {
      const a = this.yol[i - 1], b = this.yol[i], u = uzak(a, b);
      this.parcalar.push({ a, b, u, bas: this.yolBoyu });
      this.yolBoyu += u;
    }
    for (const h of this.hayvanlar) Object.assign(h, this.yerler[h.yer]);
    for (const d of this.dusmanlar) { d.yolda *= this.yolBoyu / oran; this.konumla(d); }
    this.atislar = [];
    this.goller = [];
    this.hediye = null;
  }

  yolNoktasi(m) {
    const p = this.parcalar.find((p) => m <= p.bas + p.u) || this.parcalar.at(-1);
    const t = (m - p.bas) / p.u;
    return { x: p.a.x + (p.b.x - p.a.x) * t, y: p.a.y + (p.b.y - p.a.y) * t, yon: Math.sign(p.b.x - p.a.x) };
  }

  konumla(d) {
    const n = this.yolNoktasi(d.yolda);
    d.x = n.x; d.y = n.y;
    if (n.yon) d.yon = n.yon;
  }

  // ---- Hayvan alma, geliştirme, satma ----
  yerBos(yer) { return !this.hayvanlar.some((h) => h.yer === yer); }

  hayvanKoy(tur, yer) {
    const v = HAYVANLAR[tur];
    if (!v || !this.yerler[yer] || !this.yerBos(yer) || this.para < v.fiyat) return null;
    this.para -= v.fiyat;
    const h = { tur, yer, ...this.yerler[yer], seviye: 1, harcanan: v.fiyat, bekle: 0.3, sarj: 0, vurus: 9, yon: 1, dogum: this.zaman };
    this.hayvanlar.push(h);
    this.olay('kondu', h);
    return h;
  }

  ozellik(h, seviye = h.seviye) {
    const v = HAYVANLAR[h.tur], n = seviye - 1, k = 1.6 ** n;
    return { hasar: v.hasar * k, zehir: (v.zehir || 0) * k, kat: k, hiz: v.hiz * 1.1 ** n, menzil: v.menzil * 1.07 ** n };
  }

  gelistirmeFiyati(h) {
    return h.seviye >= EN_YUKSEK_SEVIYE ? null : Math.round((HAYVANLAR[h.tur].fiyat * (0.45 + 0.4 * h.seviye)) / 5) * 5;
  }

  gelistir(h) {
    const f = this.gelistirmeFiyati(h);
    if (f === null || this.para < f) return false;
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
    if (n <= DALGALAR.length) return DALGALAR[n - 1];
    const e = n - DALGALAR.length; // sonsuz mod
    const l = [['mini', 10 + e * 2, 0.4], ['kalem', 6 + e, 0.7], ['ucan', 5 + e, 0.7], ['pizza', 8 + e, 0.5], ['robot', 4 + e, 1.6]];
    if (n % 5 === 0) l.push(['patron', Math.ceil(e / 5), 6]);
    return l;
  }

  dalgaBaslat() {
    if (this.durum !== 'hazirlik') return false;
    this.dalga++;
    this.durum = 'savas';
    let t = 0.4;
    for (const [tur, adet, ara] of this.dalgaIcerigi(this.dalga)) {
      for (let i = 0; i < adet; i++) { this.kuyruk.push({ t, tur }); t += ara; }
      t += 1.2;
    }
    this.olay('dalga', this.dalga);
    return true;
  }

  dusmanEkle(tur, yolda = 0) {
    const v = DUSMANLAR[tur], n = this.dalga;
    const kat = ZORLUKLAR[this.zorluk].can * (1 + 0.14 * (n - 1)) * (n > 10 ? 1.13 ** (n - 10) : 1);
    const can = v.can * (v.patron ? kat / 2.26 * (n > 10 ? 1.5 : 1) : kat);
    const d = { id: this.kimlik++, tur, yolda, can, enCok: can, yavas: 0, dur: 0, dans: 0, zehir: 0, zehirSure: 0, sayac: 2, vuruldu: 9, yon: 1, evre: Math.random() * 6 };
    this.konumla(d);
    this.dusmanlar.push(d);
    return d;
  }

  // ---- Hasar ----
  vur(d, hasar, zirhDeler = false) {
    if (d.oldu) return;
    const zirh = zirhDeler ? 0 : DUSMANLAR[d.tur].zirh;
    d.can -= Math.max(hasar * 0.3, hasar - zirh);
    d.vuruldu = 0;
    if (d.can <= 0) this.oldur(d);
  }

  oldur(d) {
    d.oldu = true;
    const p = DUSMANLAR[d.tur].para;
    this.para += p;
    this.olay('oldu', { ...d, para: p });
  }

  yakindakiler(n, r, ucani = true) {
    return this.dusmanlar.filter((d) => !d.oldu && d.yolda > 10 && (ucani || !DUSMANLAR[d.tur].ucar) && uzak(d, n) <= r);
  }

  // ---- Normal atış ----
  atisYap(h) {
    const v = HAYVANLAR[h.tur], o = this.ozellik(h);
    const l = this.yakindakiler(h, o.menzil, v.ucani).sort((a, b) => b.yolda - a.yolda);
    if (!l.length) return false;
    const guc = this.gucSuresi > 0 ? 1.5 : 1, hasar = o.hasar * guc;
    let hedef = l[0];
    if (h.tur === 'semender') hedef = l.find((d) => d.zehirSure <= 0.5) || hedef;
    if (h.tur === 'balik') hedef = l.find((d) => d.yavas <= 0.3) || hedef;
    if (h.tur === 'baykus') hedef = l.reduce((a, b) => (b.can > a.can ? b : a));
    h.vurus = 0;
    h.hedef = { x: hedef.x, y: hedef.y };
    if (Math.abs(hedef.x - h.x) > 6) h.yon = Math.sign(hedef.x - h.x);
    const bas = { x: h.x, y: h.y - 30 };
    switch (h.tur) {
      case 'balik': this.atislar.push({ tip: 'baloncuk', ...bas, hedef, hiz: 330, hasar }); break;
      case 'semender': this.atislar.push({ tip: 'zehir', ...bas, hedef, hiz: 380, hasar, zehir: o.zehir * guc }); break;
      case 'zurafa': for (const d of l.slice(0, v.hedefSayisi)) this.atislar.push({ tip: 'yaprak', ...bas, hedef: d, hiz: 460, hasar }); break;
      case 'panda': {
        const s = 0.55, y = this.yolNoktasi(Math.min(this.yolBoyu, hedef.yolda + (hedef.dur > 0 ? 0 : DUSMANLAR[hedef.tur].hiz * s * 0.8)));
        this.atislar.push({ tip: 'konfeti', ...bas, x0: bas.x, y0: bas.y, x1: y.x, y1: y.y, t: 0, sure: s, hasar, r: v.patlama });
        break;
      }
      case 'armadillo': {
        const a = Math.atan2(hedef.y - h.y, hedef.x - h.x);
        this.atislar.push({ tip: 'top', x: h.x, y: h.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, kalan: 0.95, hasar, r: 40, vurulan: new Set() });
        break;
      }
      case 'timsah': this.vur(hedef, hasar); this.olay('isirik', { x: hedef.x, y: hedef.y, buyuk: false }); break;
      case 'kelebek': {
        const noktalar = [bas], vurulan = new Set();
        let d = hedef;
        for (let i = 0; i < v.zincir && d; i++) {
          vurulan.add(d); noktalar.push({ x: d.x, y: d.y - 20 });
          const son = d;
          this.vur(d, hasar * 0.88 ** i, true);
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
    if (!this.gucHazir(h) || this.durum !== 'savas') return false;
    const o = this.ozellik(h), k = o.kat;
    const hepsi = this.dusmanlar.filter((d) => !d.oldu && d.yolda > 10);
    if (!hepsi.length) return false;
    const yakin = (c) => this.yakindakiler(h, o.menzil * c);
    let l;
    switch (h.tur) {
      case 'balik':
        l = yakin(1.4); if (!l.length) return false;
        for (const d of l) { d.dur = Math.max(d.dur, DUSMANLAR[d.tur].patron ? 1.5 : 3); d.balon = d.dur; this.vur(d, 18 * k); }
        break;
      case 'armadillo':
        this.atislar.push({ tip: 'devtop', yolda: this.yolBoyu - 40, x: this.ev.x, y: this.ev.y, hasar: 55 * k, r: 62, vurulan: new Set() });
        break;
      case 'semender': {
        const merkez = hepsi.map((d) => [d, this.yakindakiler(d, 110).length]).sort((a, b) => b[1] - a[1])[0][0];
        const y = this.yolNoktasi(Math.min(this.yolBoyu, merkez.yolda + 35));
        this.goller.push({ x: y.x, y: y.y, r: 115, kalan: 6, enCok: 6, hasar: 20 * k });
        break;
      }
      case 'panda':
        l = yakin(1.5); if (!l.length) return false;
        for (const d of l) d.dans = DUSMANLAR[d.tur].patron ? 1.2 : 2.6;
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

  kahramanHazir() { return this.kahraman <= 0 && this.durum === 'savas' && this.dusmanlar.length > 0; }

  kahramanCagir() {
    if (!this.kahramanHazir()) return false;
    for (const d of this.dusmanlar) d.dur = Math.max(d.dur, 3);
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
    while (this.kuyruk.length && this.kuyruk[0].t <= 0) this.dusmanEkle(this.kuyruk.shift().tur);

    for (const d of [...this.dusmanlar]) if (!d.oldu) this.dusmanAdimi(d, dt);
    for (const g of this.goller) {
      g.kalan -= dt;
      for (const d of this.yakindakiler(g, g.r)) { d.can -= g.hasar * dt; d.zehirSure = Math.max(d.zehirSure, 0.3); if (d.can <= 0) this.oldur(d); }
    }
    this.goller = this.goller.filter((g) => g.kalan > 0);

    const hizKat = this.gucSuresi > 0 ? 2 : 1;
    for (const h of this.hayvanlar) {
      h.sarj = Math.min(HAYVANLAR[h.tur].guc.sure, h.sarj + dt * hizKat);
      h.bekle -= dt * hizKat;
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
    for (const s of ['yavas', 'dur', 'dans', 'zehirSure', 'balon']) d[s] = Math.max(0, (d[s] || 0) - dt);
    if (d.zehirSure > 0 && d.zehir) { d.can -= d.zehir * dt; if (d.can <= 0) return this.oldur(d); }
    if (d.zehirSure <= 0) d.zehir = 0;
    if ((d.sayac -= dt) <= 0) {
      if (v.iyilestirir) {
        d.sayac = 2.5;
        const l = this.yakindakiler(d, 100).filter((x) => x !== d && x.can < x.enCok);
        for (const x of l) x.can = Math.min(x.enCok, x.can + Math.min(30, x.enCok * 0.1));
        if (l.length) this.olay('iyilesti', { x: d.x, y: d.y });
      } else if (v.patron) {
        d.sayac = 7;
        for (let i = 1; i <= 3; i++) this.dusmanEkle('mini', Math.max(0, d.yolda - i * 28));
        this.olay('patronCagirdi', d);
      } else d.sayac = 99;
    }
    let hiz = v.hiz;
    if (d.dans > 0) hiz *= -0.6;
    else if (d.dur > 0) hiz = 0;
    else if (d.yavas > 0) hiz *= v.patron ? 0.8 : 0.55;
    d.yolda = Math.max(0, d.yolda + hiz * dt);
    if (d.yolda >= this.yolBoyu) {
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
        if (a.hedef.oldu) continue;
        if (a.tip === 'baloncuk') a.hedef.yavas = 1.8;
        if (a.tip === 'zehir') { a.hedef.zehir = Math.max(a.hedef.zehir, a.zehir); a.hedef.zehirSure = 3; }
        this.vur(a.hedef, a.hasar);
        this.olay('carpti', { tip: a.tip, x: h.x, y: h.y });
      } else if (a.tip === 'konfeti') {
        a.t += dt / a.sure;
        const t = Math.min(1, a.t);
        a.x = a.x0 + (a.x1 - a.x0) * t;
        a.y = a.y0 + (a.y1 - a.y0) * t - Math.sin(t * Math.PI) * 90;
        if (t >= 1) {
          a.bitti = true;
          for (const d of this.yakindakiler({ x: a.x1, y: a.y1 }, a.r)) this.vur(d, a.hasar);
          this.olay('carpti', { tip: 'konfeti', x: a.x1, y: a.y1, r: a.r });
        }
      } else { // armadillo topları
        if (a.tip === 'devtop') {
          a.yolda -= 420 * dt;
          if (a.yolda <= 0) a.bitti = true; else Object.assign(a, this.yolNoktasi(a.yolda));
        } else {
          a.x += a.vx * dt; a.y += a.vy * dt;
          if ((a.kalan -= dt) <= 0) a.bitti = true;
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

  dalgaBitti() {
    const odul = 25 + Math.min(this.dalga, 12) * 6;
    this.para += odul;
    this.gucSuresi = 0;
    this.goller = [];
    if (this.dalga === DALGALAR.length && !this.sonsuz) { this.durum = 'kazandi'; this.olay('kazandi'); return; }
    this.durum = 'hazirlik';
    this.olay('dalgaBitti', odul);
  }

  sonsuzaGec() { this.sonsuz = true; this.durum = 'hazirlik'; }

  // ---- Kayıt: sadece dalga aralarında alınır ----
  kaydet() {
    return { zorluk: this.zorluk, dalga: this.dalga, para: this.para, kalp: this.kalp, sonsuz: this.sonsuz, otoGuc: this.otoGuc,
      hayvanlar: this.hayvanlar.map(({ tur, yer, seviye, harcanan, sarj }) => ({ tur, yer, seviye, harcanan, sarj })) };
  }

  yukle(k) {
    for (const a of ['dalga', 'para', 'kalp', 'sonsuz', 'otoGuc']) this[a] = k[a];
    this.hayvanlar = k.hayvanlar.filter((h) => HAYVANLAR[h.tur] && this.yerler[h.yer])
      .map((h) => ({ ...h, ...this.yerler[h.yer], bekle: 0.3, vurus: 9, yon: 1, dogum: -9 }));
  }
}
