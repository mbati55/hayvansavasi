// Ekran düğmeleri, dokunma, kayıt ve ana döngü.
import { HAYVANLAR, DUSMANLAR, BOLUMLER, YER_TURLERI, ZORLUKLAR } from './veri.js';
import { Oyun } from './oyun.js';
import { Cizer, resimleriYukle, resimYolu } from './cizim.js';
import { cal, sesiUyandir, sesAcikMi, sesDegistir } from './ses.js';
import { muzikSec, muzikAcikMi, muzikDegistir } from './muzik.js';

const $ = (id) => document.getElementById(id);
const tuval = $('tuval'), panel = $('panel'), perde = $('perde');
const cizer = new Cizer(tuval);
const ADIM = 1 / 60;
let oyun = null, hiz = 1, durdu = true, birikim = 0, onceki = 0, panelImza = '';
let basili = false, seciliBolum = 0, bilgiTur = null, onizlemeAcik = true;
let menude = true; // müzik için: ana menü mü, duran oyun mu
let secim = { yer: null, tur: null, hayvan: null };

const oku = (a) => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } };
const yaz = (a, v) => { try { localStorage.setItem(a, JSON.stringify(v)); } catch { /* gizli sekmede kayıt olmayabilir */ } };
const dikeyMi = () => matchMedia('(orientation: portrait)').matches;

// ---- Oyun başlatma ve kayıt ----
function yeniOyun(zorluk, kayit, bolum = kayit?.bolum ?? seciliBolum) {
  oyun = new Oyun(zorluk, dikeyMi(), olay, bolum);
  if (kayit) oyun.yukle(kayit);
  onizlemeImza = '';
  bilgiTur = null;
  onizlemeAcik = true;
  secim = { yer: null, tur: null, hayvan: null };
  $('oto').setAttribute('aria-pressed', oyun.otoGuc);
  boyutla();
  kaydet();
  pencereKapat();
}
const kayitOku = () => { const k = oku('hs-kayit'); return k?.surum === 2 && BOLUMLER[k.bolum] ? k : null; }; // eski haritanın kayıtları uymaz
const rekorAdi = (bolum, z) => (bolum ? `${bolum + 1}-${z}` : z);
const kaydet = () => { if (oyun.durum === 'hazirlik') yaz('hs-kayit', oyun.kaydet()); };

function olay(tip, v) {
  cizer.olay(tip, v, oyun);
  cal(tip === 'atis' ? v.tur : tip === 'carpti' ? v.tip : tip);
  if (tip === 'eveGirdi') { const s = $('kalp').parentElement; s.classList.remove('salla'); void s.offsetWidth; s.classList.add('salla'); }
  if (['kondu', 'gelisti', 'satildi', 'dalgaBitti'].includes(tip)) kaydet();
  if (tip === 'dalgaBitti') {
    onizlemeAcik = true;
    bilgiTur = null;
    rekorYaz();
    cizer.yazi(oyun.en / 2, oyun.boy * 0.42, `Dalga bitti! +${v}`, '#ffe14d', 2, 50);
  }
  if (tip === 'kazandi') { rekorYaz(); setTimeout(kazandiPenceresi, 1500); }
  if (tip === 'kaybetti') setTimeout(kaybettiPenceresi, 900);
}
function rekorYaz() {
  const r = oku('hs-rekor') || {};
  const ad = rekorAdi(oyun.bolum, oyun.zorluk);
  r[ad] = Math.max(r[ad] || 0, oyun.dalga);
  yaz('hs-rekor', r);
}

function boyutla() {
  if (!oyun) return;
  if (oyun.dikey !== dikeyMi()) oyun.yerlestir(dikeyMi());
  panelCiz(true); // panelin yüksekliği sahanın yerini belirler
  const k = $('saha').getBoundingClientRect();
  const o = Math.max(0.1, Math.min(k.width / oyun.en, k.height / oyun.boy));
  tuval.style.width = `${oyun.en * o}px`;
  tuval.style.height = `${oyun.boy * o}px`;
  cizer.boyutla(oyun, o * Math.min(2, devicePixelRatio || 1));
}

const panelSecmeli = (h) => oyun.dalGerekli(h) && !(oyun.gucHazir(h) && oyun.durum === 'savas');

// ---- Alt/yan panel: dükkân ya da seçili hayvan ----
function panelCiz(zorla = false) {
  const h = secim.hayvan;
  const imza = h
    ? `h${h.yer}-${h.seviye}-${oyun.para >= (oyun.gelistirmeFiyati(h) ?? 0)}-${oyun.gucHazir(h)}-${oyun.durum}-${h.hedefleme}-${oyun.gozcuVar(h)}-${oyun.suruVar(h)}`
    : `d${secim.tur}-${secim.yer}-${Object.values(HAYVANLAR).map((v) => +(oyun.para >= v.fiyat)).join('')}`;
  if (!zorla && (imza === panelImza || basili)) return; // basılıyken yenilersek dokunuş boşa gider
  panelImza = imza;
  if (h) {
    const v = HAYVANLAR[h.tur], f = oyun.gelistirmeFiyati(h);
    const dal = v.dallar[h.dal], ozel = YER_TURLERI[oyun.yerler[h.yer].tur], az = oyun.para < f ? 'disabled' : '';
    const guclendir = f === null ? '<button disabled>En güçlü!</button>'
      : oyun.dalGerekli(h) ? `<div class="dallar">${['a', 'b'].map((d) => `<button class="dal ${d}" data-is="gelistir" data-dal="${d}" ${az}><b>${v.dallar[d].ad}</b><small>${v.dallar[d].yazi}</small><span class="fiyat">${f}</span></button>`).join('')}</div>`
      : `<button class="ana" data-is="gelistir" ${az}>Güçlendir <span class="fiyat">${f}</span></button>`;
    panel.innerHTML = `<div class="secili ${panelSecmeli(h) ? 'secmeli' : ''}"><img src="${resimYolu(h.tur)}" alt=""><div><h2>${v.ad}</h2><div class="seviye">Seviye ${h.seviye} / 4${dal ? `, ${dal.ad}` : ''}</div></div>
      <div class="bilgi"><p>${dal ? dal.yazi : v.atis}</p><p><b>${v.guc.ad}:</b> ${v.guc.yazi}</p>${ozel ? `<p><b>${ozel.ad}:</b> ${ozel.yazi}</p>` : ''}</div>
      <div class="dugmeler">
        ${oyun.gucHazir(h) && oyun.durum === 'savas' ? '<button class="ana" data-is="guc">Gücü kullan!</button>' : guclendir}
        <button class="genis" data-is="hedef">Hedef: ${{ ilk: 'en öndeki', guclu: 'en güçlü', zayif: 'en zayıf' }[h.hedefleme]}</button>
        <button data-is="sat">Sat <span class="fiyat">${oyun.satisFiyati(h)}</span></button>
        <button data-is="kapat">Geri</button>
      </div></div>`;
    return;
  }
  const kay = panel.querySelector('.dukkan')?.scrollLeft || 0;
  const v = HAYVANLAR[secim.tur], ozelYer = YER_TURLERI[oyun.yerler[secim.yer]?.tur];
  const ipucu = v ? `<b>${v.ad}:</b> ${v.atis} ${secim.yer === null ? 'Koymak için bir kütüğe dokun.' : ''}`
    : secim.yer !== null ? `${ozelYer ? `<b>${ozelYer.ad}:</b> ${ozelYer.yazi}` : 'Buraya hangi hayvan gelsin?'} Birini seç.`
    : '';
  panel.innerHTML = `<div class="dukkan">${Object.entries(HAYVANLAR).map(([t, a]) =>
    `<button class="kart ${oyun.para < a.fiyat ? 'pahali' : ''}" data-tur="${t}" aria-pressed="${secim.tur === t}"><img src="${resimYolu(t)}" alt="" draggable="false"><span class="ad">${a.kisa || a.ad}</span><span class="fiyat">${a.fiyat}</span></button>`).join('')}</div>${ipucu && `<div class="ipucu">${ipucu}</div>`}`;
  panel.querySelector('.dukkan').scrollLeft = kay;
}

function ustuCiz() {
  const yazdir = (id, m) => { if ($(id).textContent !== String(m)) $(id).textContent = m; };
  const no = oyun.dalga + (oyun.durum === 'hazirlik' ? 1 : 0);
  yazdir('kalp', oyun.kalp);
  yazdir('para', oyun.para);
  yazdir('dalga', oyun.sonsuz ? no : `${no}/${oyun.b.dalgalar.length}`);
  const b = $('baslat'), hazir = oyun.durum === 'hazirlik';
  b.disabled = !hazir;
  b.classList.toggle('bekliyor', hazir && oyun.hayvanlar.length > 0);
  yazdir('baslat', hazir ? `${no}. dalgayı başlat` : `Kalan düşman: ${oyun.dusmanlar.length + oyun.kuyruk.length}`);
  $('kahraman').disabled = !oyun.kahramanHazir();
  yazdir('kahramanYazi', oyun.kahraman > 0 ? Math.ceil(oyun.kahraman) : 'Durdur!');
  if (secim.hayvan && !oyun.hayvanlar.includes(secim.hayvan)) secim.hayvan = null;
  onizlemeCiz();
  panelCiz();
}

// Dalga aralarında sıradaki düşmanları gösterir ki hazırlık yapılabilsin
let onizlemeImza = '';
function onizlemeCiz() {
  const kutu = $('onizleme'), n = oyun.dalga + 1, goster = oyun.durum === 'hazirlik' && secim.yer === null && !secim.tur && !secim.hayvan;
  const ipucu = !oyun.hayvanlar.length ? 'Önce bir hayvan seç, sonra haritada bir kütüğe dokun.' : n < 4 ? 'Güçlendirmek için hayvana dokun. Üstünde yıldız çıkınca dokun, özel gücünü kullansın!' : '';
  const imza = `${goster}-${onizlemeAcik}-${oyun.bolum}-${n}-${bilgiTur}-${ipucu}`;
  if (imza === onizlemeImza) return;
  onizlemeImza = imza;
  kutu.hidden = !goster;
  if (!goster) return;
  if (!onizlemeAcik) { kutu.innerHTML = '<button class="ac" data-ac>Gelen düşmanlar</button>'; return; }
  const sayilar = oyun.yollar.map(() => ({}));
  for (const d of oyun.dalgaPlani(n)) sayilar[d.yol][d.tur] = (sayilar[d.yol][d.tur] || 0) + 1;
  const eski = new Set();
  for (let i = 1; i < n; i++) for (const [t] of oyun.dalgaIcerigi(i)) eski.add(t);
  const yeni = oyun.dalgaIcerigi(n).map(([t]) => t).find((t) => !eski.has(t));
  const bilgi = bilgiTur && sayilar.some((s) => s[bilgiTur]) ? bilgiTur : yeni;
  const yolAdi = oyun.b.yolAdlari[+oyun.dikey];
  kutu.innerHTML = `<div class="gelenler">${sayilar.map((s, i) => (Object.keys(s).length ? `<div class="sira"><b>${yolAdi[i]}</b>${Object.entries(s).map(([t, a]) => `<button data-bilgi="${t}" class="${t === bilgi ? 'secik' : ''}" aria-label="${DUSMANLAR[t].ad}, ${a} tane"><img src="${resimYolu(DUSMANLAR[t].resim || t)}" alt="">${a}</button>`).join('')}</div>` : '')).join('')}</div>${bilgi ? `<p>${bilgi === yeni ? '<em>Yeni!</em> ' : ''}<b>${DUSMANLAR[bilgi].ad}:</b> ${DUSMANLAR[bilgi].yazi}</p>` : ''}${ipucu && `<p class="nasil">${ipucu}</p>`}`;
}
$('onizleme').addEventListener('click', (e) => { const b = e.target.closest('[data-bilgi]'); if (b) bilgiTur = b.dataset.bilgi; else onizlemeAcik = !onizlemeAcik; });

// ---- Dokunma ----
function koy(tur, yer) {
  if (oyun.hayvanKoy(tur, yer)) { secim = { yer: null, tur: null, hayvan: null }; return true; }
  cal('olmaz');
  if (oyun.para < HAYVANLAR[tur].fiyat) cizer.yazi(oyun.yerler[yer].x, oyun.yerler[yer].y - 30, 'Para yetmiyor', '#fff', 1);
  return false;
}
const haritaNoktasi = (e) => { const k = tuval.getBoundingClientRect(); return { x: ((e.clientX - k.left) / k.width) * oyun.en, y: ((e.clientY - k.top) / k.height) * oyun.boy }; };
function yakinYer(n, r = 62) {
  let en = null, u0 = r;
  oyun.yerler.forEach((s, i) => { const u = Math.hypot(s.x - n.x, s.y - 6 - n.y); if (u < u0) { u0 = u; en = i; } });
  return en;
}

tuval.addEventListener('pointerdown', (e) => {
  sesiUyandir();
  if (durdu) return;
  onizlemeAcik = false; // harita açılsın
  const n = haritaNoktasi(e), g = oyun.hediye;
  if (g && Math.hypot(g.x - n.x, g.y - n.y) < 80) return oyun.hediyeAl();
  // önce güç yıldızı, sonra gövde
  const yildiz = oyun.hayvanlar.find((h) => (h.donuk > 0 || oyun.gucHazir(h)) && Math.hypot(h.x - n.x, h.y - Math.max(104, HAYVANLAR[h.tur].boy + 4) - n.y) < 34);
  const hayvan = yildiz || [...oyun.hayvanlar].sort((a, b) => b.y - a.y).find((h) => Math.abs(h.x - n.x) < 50 && n.y > h.y - 88 && n.y < h.y + 36);
  if (hayvan) {
    if (oyun.buzKir(hayvan)) return;
    if (oyun.gucHazir(hayvan) && oyun.gucKullan(hayvan)) return;
    secim = { yer: null, tur: null, hayvan: secim.hayvan === hayvan ? null : hayvan };
    return;
  }
  const yer = yakinYer(n);
  if (yer !== null && oyun.yerBos(yer)) {
    if (secim.tur) koy(secim.tur, yer);
    else secim = { yer: secim.yer === yer ? null : yer, tur: null, hayvan: null };
  } else secim = { yer: null, tur: null, hayvan: null };
});

// Karta dokunup seçme ya da karttan haritaya sürükleme
let surukle = null;
panel.addEventListener('pointerdown', () => { basili = true; });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { basili = false; }, 0));
panel.addEventListener('pointerdown', (e) => {
  const k = e.target.closest('.kart');
  if (k) { surukle = { tur: k.dataset.tur, x: e.clientX, y: e.clientY, basladi: false }; if (k.hasPointerCapture?.(e.pointerId)) k.releasePointerCapture(e.pointerId); }
});
addEventListener('pointermove', (e) => {
  if (!surukle) return;
  if (!surukle.basladi && Math.hypot(e.clientX - surukle.x, e.clientY - surukle.y) > 14) surukle.basladi = true;
  if (surukle.basladi) { const y = yakinYer(haritaNoktasi(e), 90); secim = { tur: surukle.tur, yer: y !== null && oyun.yerBos(y) ? y : null, hayvan: null }; }
});
addEventListener('pointerup', (e) => {
  const s = surukle;
  surukle = null;
  if (!s?.basladi) return;
  const y = yakinYer(haritaNoktasi(e), 90);
  secim = { yer: null, tur: s.tur, hayvan: null };
  if (y !== null && oyun.yerBos(y)) koy(s.tur, y);
});
addEventListener('pointercancel', () => { if (surukle?.basladi) secim = { yer: null, tur: null, hayvan: null }; surukle = null; });

panel.addEventListener('click', (e) => {
  sesiUyandir();
  const k = e.target.closest('.kart'), is = e.target.closest('[data-is]')?.dataset.is;
  if (k) {
    const t = k.dataset.tur;
    if (secim.yer !== null) koy(t, secim.yer);
    else secim = { yer: null, tur: secim.tur === t ? null : t, hayvan: null };
  } else if (is === 'gelistir') { if (!oyun.gelistir(secim.hayvan, e.target.closest('[data-is]').dataset.dal)) cal('olmaz'); }
  else if (is === 'hedef') { const h = secim.hayvan, l = ['ilk', 'guclu', 'zayif']; h.hedefleme = l[(l.indexOf(h.hedefleme) + 1) % 3]; kaydet(); }
  else if (is === 'guc') { if (!oyun.gucKullan(secim.hayvan)) cizer.yazi(secim.hayvan.x, secim.hayvan.y - 60, 'Yakında düşman yok', '#fff', 1); }
  else if (is === 'sat') oyun.sat(secim.hayvan);
  else if (is === 'kapat') secim = { yer: null, tur: null, hayvan: null };
});

$('baslat').onclick = () => { sesiUyandir(); kaydet(); oyun.dalgaBaslat(); };
$('kahraman').onclick = () => oyun.kahramanCagir();
$('hiz').onclick = () => { hiz = hiz === 1 ? 2 : 1; $('hiz').textContent = `${hiz}x`; $('hiz').setAttribute('aria-pressed', hiz === 2); };
$('oto').onclick = () => { oyun.otoGuc = !oyun.otoGuc; $('oto').setAttribute('aria-pressed', oyun.otoGuc); kaydet(); };
const sesDugmesi = () => { $('ses').innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/>${sesAcikMi() ? '<path d="M16.500 8.500a5 5 0 0 1 0 7M19 5.500a9 9 0 0 1 0 13"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`; };
$('ses').onclick = () => { sesDegistir(); sesDugmesi(); sesiUyandir(); };
$('dur').onclick = () => duraklatPenceresi();
document.addEventListener('visibilitychange', () => { if (document.hidden && !durdu && oyun.durum === 'savas') duraklatPenceresi(); });
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ---- Pencereler ----
function pencere(html, isler, menu = false) {
  durdu = true;
  menude = menu;
  $('oyun').inert = true;
  perde.hidden = false;
  perde.innerHTML = `<div class="defter" role="dialog" aria-modal="true">${html}</div>`;
  perde.scrollTop = 0;
  perde.onclick = (e) => { const b = e.target.closest('button'); if (b) { sesiUyandir(); isler[b.dataset.is]?.(b); } };
  perde.querySelector('.ana, button')?.focus({ preventScroll: true });
}
function pencereKapat() { perde.hidden = true; $('oyun').inert = false; durdu = false; onceki = performance.now(); birikim = 0; }

function acilisPenceresi() {
  const k = kayitOku(), r = oku('hs-rekor') || {};
  const sinir = (z) => { const n = r[rekorAdi(seciliBolum, z)]; return n ? `En iyi: ${n}. dalga` : { kolay: 'İlk kez oynayanlara', orta: 'Plan yapmak lazım', zor: 'Ustalara' }[z]; };
  const kucukHarita = (b) => `<svg viewBox="0 0 1280 720" aria-hidden="true"><rect width="1280" height="720" fill="${b.renk.zemin}"/>${b.yollar.map((y) => `<polyline points="${y.join(' ')}" fill="none" stroke="${b.renk.yol[0]}" stroke-width="80" stroke-linejoin="round"/>`).join('')}${b.yerler.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="#8a5a3a"/>`).join('')}<path d="M${b.ev[0] - 75} ${b.ev[1] + 60}v-90l75-65 75 65v90z" fill="#e8434a"/></svg>`;
  pencere(`<h1>Hayvan Savaşı</h1><p>Robotlar hayvanların evlerine saldırıyor. Az yerin var: hangi hayvanı nereye koyacağını iyi düşün!</p>
    <div class="kadro">${['kopek', 'zurafa', 'panda', 'timsah', 'baykus', 'kelebek'].map((t) => `<img src="${resimYolu(t)}" alt="${HAYVANLAR[t].ad}">`).join('')}</div>
    ${k ? `<div class="secenek"><button class="ana" data-is="devam">Devam et<small>${BOLUMLER[k.bolum].ad}, ${ZORLUKLAR[k.zorluk].ad}, ${k.dalga + 1}. dalga</small></button></div>` : ''}
    <div class="bolumler">${BOLUMLER.map((b, i) => `<button data-is="bolum" data-b="${i}" aria-pressed="${i === seciliBolum}">${kucukHarita(b)}<span>${i + 1}. ${b.ad}<small>${b.yazi}</small></span></button>`).join('')}</div>
    <div class="secenek">${Object.entries(ZORLUKLAR).map(([z, v]) => `<button class="${z[0]}" data-is="yeni" data-z="${z}">${v.ad}<small>${sinir(z)}</small></button>`).join('')}</div>
    <div class="secenek"><button data-is="album">Karakterler ve güçleri</button><button data-is="muzik">${muzikYazisi()}</button></div>`,
  { devam: () => yeniOyun(k.zorluk, k), bolum: (b) => { seciliBolum = +b.dataset.b; acilisPenceresi(); }, yeni: (b) => yeniOyun(b.dataset.z), album: () => albumPenceresi(acilisPenceresi, true), muzik: muzikDugmesi }, true);
}

const muzikYazisi = () => `Müzik: ${muzikAcikMi() ? 'açık' : 'kapalı'}`;
const muzikDugmesi = (b) => { muzikDegistir(); b.textContent = muzikYazisi(); };

function albumPenceresi(geri, menu = false) {
  const kart = (r, ad, yazi, ek = '', son = '') => `<article><img src="${resimYolu(r)}" alt=""><div><h3>${ad}</h3>${yazi}${ek && ` <em>${ek}</em>`}${son}</div></article>`;
  pencere(`<div class="secenek geri"><button class="ana" data-is="geri">Geri dön</button></div><h2>Ev koruyucuları</h2><div class="album">
    ${Object.entries(HAYVANLAR).map(([t, v]) => kart(t, v.ad, v.atis, `Özel güç: ${v.guc.yazi}`, `<small>3. seviyede seç: <b>${v.dallar.a.ad}</b> ya da <b>${v.dallar.b.ad}</b></small>`)).join('')}</div>
    <h2>Yardımcılar</h2><div class="album">
    ${kart('karpuz', 'Karpuz', 'Arada uçarak geçer. Dokunursan bütün hayvanlar 9 saniye çok hızlı ve güçlü olur.')}
    ${kart('manti', 'Sıcak Mantı', 'Evler zarar görünce gelebilir. Dokunursan 3 kalp verir.')}
    ${kart('cocuk', 'Kahraman', 'Düğmesine basınca bütün düşmanları 3 saniye durdurur.')}</div>
    <h2 style="margin-top:18px">Düşmanlar</h2><div class="album">
    ${Object.entries(DUSMANLAR).map(([t, v]) => kart(v.resim || t, v.ad, v.yazi)).join('')}</div>`, { geri }, menu);
}

function duraklatPenceresi() {
  if (durdu) return;
  pencere(`<h2>Oyun durdu</h2><p>Oyun dalga aralarında kendiliğinden kaydedilir.</p><div class="secenek"><button class="ana" data-is="devam">Devam et</button><button data-is="album">Karakterler</button><button data-is="muzik">${muzikYazisi()}</button><button data-is="menu">Ana menü</button></div>`,
    { devam: pencereKapat, album: () => albumPenceresi(() => { durdu = false; duraklatPenceresi(); }), muzik: muzikDugmesi, menu: acilisPenceresi });
}

function kazandiPenceresi() {
  localStorage.removeItem('hs-kayit');
  const sonraki = BOLUMLER[oyun.bolum + 1];
  pencere(`<h1>Evler kurtuldu!</h1><p>${oyun.b.son}, ${oyun.kalp} kalp kaldı. ${sonraki ? sonraki.giris : 'Hayvanlar parti yapıyor.'}</p>
    <div class="kadro">${Object.keys(HAYVANLAR).slice(-6).map((t) => `<img src="${resimYolu(t)}" alt="">`).join('')}</div>
    <div class="secenek">${sonraki ? `<button class="ana" data-is="sonraki">${oyun.bolum + 2}. bölüme geç<small>${sonraki.ad}</small></button>` : ''}<button ${sonraki ? '' : 'class="ana"'} data-is="sonsuz">Sonsuz mod<small>Dalgalar hiç bitmez</small></button><button data-is="menu">Ana menü</button></div>`,
  { sonraki: () => { seciliBolum = oyun.bolum + 1; yeniOyun(oyun.zorluk, null, seciliBolum); }, sonsuz: () => { oyun.sonsuzaGec(); pencereKapat(); kaydet(); }, menu: acilisPenceresi });
}

function kaybettiPenceresi() {
  const k = kayitOku();
  pencere(`<h2>Robotlar eve girdi!</h2><p>${oyun.dalga}. dalgaya kadar dayandın. Aynı dalgayı 60 para yardımla tekrar deneyebilirsin. Gelen düşmanlara bakıp hayvanları ya da yerlerini değiştirmeyi dene.</p>
    <div class="secenek">${k ? '<button class="ana" data-is="tekrar">Bu dalgayı tekrar dene</button>' : ''}<button data-is="menu">Ana menü</button></div>`,
  { tekrar: () => yeniOyun(k.zorluk, { ...k, para: k.para + 60, kalp: Math.max(k.kalp, 5) }), menu: acilisPenceresi });
}

// ---- Ana döngü ----
function kare(t) {
  requestAnimationFrame(kare);
  if (durdu) muzikSec(menude ? 'menu' : null);
  else muzikSec(oyun.bolum, oyun.durum === 'savas', oyun.dusmanlar.some((d) => DUSMANLAR[d.tur].patron));
  if (!oyun) return;
  const dt = Math.min(0.05, (t - onceki) / 1000);
  onceki = t;
  if (durdu) return;
  birikim += dt * hiz;
  while (birikim >= ADIM) { oyun.adim(ADIM); birikim -= ADIM; }
  cizer.ciz(oyun, dt, secim);
  ustuCiz();
}

let bekleyen;
addEventListener('resize', () => { clearTimeout(bekleyen); bekleyen = setTimeout(boyutla, 120); });
sesDugmesi();
try {
  await Promise.all([resimleriYukle(), document.fonts.load('800 20px "Baloo 2"', 'Aşğ')]);
  acilisPenceresi();
  requestAnimationFrame(kare);
} catch (h) {
  perde.innerHTML = '<div class="yukleniyor">Resimler yüklenemedi. İnterneti kontrol edip sayfayı yenile.</div>';
  console.error(h);
}
// Tarayıcı konsolundan denemek için
Object.defineProperty(window, 'hayvanSavasi', { get: () => oyun });
