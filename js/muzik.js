// Arka plan müziği. Ses dosyası yok: notalar sekizlik adımlarla yazılı, tarayıcı çalar.
// '.' sus, '-' önceki nota uzasın. Bas ve akor her ölçüde bir kez yazılır.
import { sesHatti } from './ses.js';

const EZGILER = {
  // Ana menü: sakin
  menu: { hiz: 100, olcu: 8, tip: 'triangle', guc: 0.05, akor: 'C Am F G',
    ezgi: 'E5 - G5 - C5 - - . | C5 - E5 - A4 - - . | A4 - C5 - F5 - E5 - | D5 - - - . . . .' },
  // 1. Yeşil Çayır: neşeli yürüyüş
  0: { hiz: 124, olcu: 8, tip: 'triangle', guc: 0.055, akor: 'C F C G C F G C', davul: 'k . s . k k s .',
    ezgi: 'E5 G5 C6 G5 E5 G5 C5 . | A5 - F5 A5 C6 - A5 . | G5 E5 C5 E5 G5 - E5 . | D5 E5 F5 D5 G5 - - . | E5 G5 C6 G5 E5 G5 C5 . | A5 C6 A5 F5 A5 - F5 . | B4 D5 G5 F5 E5 D5 B4 . | C5 E5 G5 E5 C5 - - .' },
  // 2. Sonbahar Ormanı: üç vuruşlu, biraz hüzünlü vals
  1: { hiz: 138, olcu: 6, tip: 'sine', guc: 0.075, akor: 'Am Dm G C F Dm E Am', davul: 'k . h . h .',
    ezgi: 'A4 - C5 - E5 - | F5 - E5 D5 - . | G5 - F5 - D5 - | E5 - - - . . | A5 - G5 F5 - C5 | D5 - F5 - A5 - | G#5 - E5 - B4 - | A4 - - - . .' },
  // 3. Karlı Dağ: çan sesleri
  2: { hiz: 108, olcu: 8, tip: 'can', guc: 0.05, akor: 'D Bm G A D Bm Em A', davul: '. . h . . . h h',
    ezgi: 'F#6 . D6 . A5 . D6 . | F#6 . E6 . D6 . B5 . | G5 . B5 . D6 . G6 . | E6 . - . C#6 . A5 . | A5 D6 F#6 . A6 . F#6 . | B5 D6 F#6 . D6 . B5 . | G6 . E6 . B5 . E6 . | C#6 . E6 . A5 . . .' },
  // 4. Mağara Vadisi: davullu, tok
  3: { hiz: 132, olcu: 8, tip: 'square', guc: 0.022, akor: 'Em Em G D Em Em C D', davul: 'k t . t k . t t',
    ezgi: 'E4 . E4 G4 . A4 G4 . | E4 . D4 . B3 . D4 . | G4 . G4 B4 . D5 B4 . | A4 - F#4 . D4 . . . | E4 . E4 G4 . A4 B4 . | D5 . B4 . A4 . G4 . | E4 . G4 . C5 . B4 . | A4 . B4 A4 F#4 . D4 .' },
};

const YARIM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const frekans = (n) => { const [, h, d, o] = n.match(/([A-G])(#?)(\d)/); return 440 * 2 ** ((YARIM[h] + (d ? 1 : 0) + (o - 4) * 12 - 9) / 12); };

// Yazıyı [adım, frekans, uzunluk] listesine çevirir
for (const e of Object.values(EZGILER)) {
  const l = e.ezgi.replaceAll('|', ' ').trim().split(/\s+/);
  e.notalar = Array(l.length).fill(null);
  l.forEach((n, i) => { if (n === '.' || n === '-') return; let u = 1; while (l[i + u] === '-') u++; e.notalar[i] = [frekans(n), u]; });
  e.akorlar = e.akor.split(' ').map((a) => { const k = frekans(`${a[0]}2`); return [k, k * 2 ** ((a[1] === 'm' ? 3 : 4) / 12), k * 2 ** (7 / 12)]; });
  e.vurus = e.davul?.split(' ');
}

let acik = true, calan = null, savas = false, patron = false, hat = null, adim = 0, zaman = 0, hisirti = null;
try { acik = localStorage.getItem('hs-muzik') !== '0'; } catch { /* gizli sekme */ }
export const muzikAcikMi = () => acik;
export function muzikDegistir() { acik = !acik; try { localStorage.setItem('hs-muzik', acik ? '1' : '0'); } catch { /* gizli sekme */ } return acik; }

// Ne çalacağını söyler: 'menu', bölüm sırası ya da null (sus). Savaşta davul girer, patron gelince hızlanır.
let istenen = null;
export function muzikSec(ad, savasta = false, patronVar = false) { istenen = ad; savas = savasta; patron = patronVar; }

function ses(ctx, f, t, sure, tip, guc) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tip === 'can' ? 'sine' : tip;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(guc, t + 0.012);
  if (tip !== 'can') g.gain.setValueAtTime(guc, t + Math.max(0.015, sure * 0.45));
  g.gain.exponentialRampToValueAtTime(0.0001, t + (tip === 'can' ? sure + 0.5 : sure));
  o.connect(g).connect(hat);
  o.start(t); o.stop(t + sure + 0.55);
  if (tip === 'can') ses(ctx, f * 2.76, t, 0.05, 'sine', guc * 0.3); // çanın tınısı
}

function vur(ctx, v, t) {
  if (v === 'k' || v === 't') { // davul ve tamtam
    const o = ctx.createOscillator(), g = ctx.createGain(), [a, b, u, s] = v === 'k' ? [130, 45, 0.16, 0.16] : [210, 120, 0.12, 0.09];
    o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + u);
    g.gain.setValueAtTime(s, t); g.gain.exponentialRampToValueAtTime(0.0001, t + u);
    o.connect(g).connect(hat); o.start(t); o.stop(t + u);
    return;
  }
  if (!hisirti) { hisirti = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate); const d = hisirti.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const k = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), u = v === 's' ? 0.09 : 0.035;
  k.buffer = hisirti; f.type = 'highpass'; f.frequency.value = v === 's' ? 1500 : 6000;
  g.gain.setValueAtTime(v === 's' ? 0.05 : 0.025, t); g.gain.exponentialRampToValueAtTime(0.0001, t + u);
  k.connect(f).connect(g).connect(hat); k.start(t); k.stop(t + u);
}

// Saatten biraz önden giderek notaları sıraya koyar
function ilerlet() {
  const ctx = sesHatti(), ad = acik && ctx && !document.hidden ? istenen : null;
  if (ad !== calan) {
    if (hat) { const h = hat; h.gain.setTargetAtTime(0, ctx.currentTime, 0.08); setTimeout(() => h.disconnect(), 700); hat = null; }
    calan = ad;
    if (ad === null) return;
    hat = ctx.createGain(); hat.gain.value = 0.8; hat.connect(ctx.destination);
    adim = 0; zaman = ctx.currentTime + 0.15;
  }
  if (calan === null) return;
  const e = EZGILER[calan];
  if (zaman < ctx.currentTime) zaman = ctx.currentTime + 0.05; // sekme takıldıysa arayı kapatmaya çalışma
  while (zaman < ctx.currentTime + 0.35) {
    const s = 30 / (e.hiz * (patron ? 1.18 : 1)), i = adim % e.notalar.length, n = e.notalar[i], v = i % e.olcu, akor = e.akorlar[Math.floor(i / e.olcu) % e.akorlar.length];
    if (n) ses(ctx, n[0], zaman, n[1] * s * 0.95, e.tip, e.guc);
    if (v === 0 || (e.olcu === 8 && v === 4)) ses(ctx, akor[v ? 2 : 0], zaman, s * 1.8, 'triangle', 0.09);
    else if (v % 2 === 0) for (const f of akor) ses(ctx, f * 2, zaman, s * 0.7, 'triangle', 0.018);
    if (patron && v % 2) ses(ctx, akor[0], zaman, s * 0.6, 'sawtooth', 0.022); // patron gerilimi
    if (savas && e.vurus && e.vurus[v] !== '.') vur(ctx, e.vurus[v], zaman);
    zaman += s; adim++;
  }
}
setInterval(ilerlet, 100);
