// Ses dosyası kullanmadan, tarayıcının kendi ses üreticisiyle kısa efektler.
let ctx = null, acik = localStorage.getItem('hs-ses') !== '0';
const son = {};

export const sesAcikMi = () => acik;
// Müziğin kullanacağı ses üretici; ses kapalıyken ya da henüz dokunulmamışken null
export const sesHatti = () => (acik && ctx?.state === 'running' ? ctx : null);
export function sesDegistir() { acik = !acik; localStorage.setItem('hs-ses', acik ? '1' : '0'); return acik; }

// Telefonlar sesi ancak ilk dokunuştan sonra açar.
export function sesiUyandir() {
  const S = window.AudioContext || window.webkitAudioContext;
  if (!S) return;
  ctx ||= new S();
  if (ctx.state === 'suspended') ctx.resume();
}

function nota(f1, f2, sure, tip = 'sine', guc = 0.12, gecikme = 0) {
  const t = ctx.currentTime + gecikme, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tip;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + sure);
  g.gain.setValueAtTime(guc, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + sure);
}
const ezgi = (l, ara = 0.1, tip = 'triangle') => l.forEach((f, i) => nota(f, f, 0.22, tip, 0.13, i * ara));

const SESLER = {
  balik: () => nota(500, 900, 0.09, 'sine', 0.05),
  armadillo: () => nota(160, 90, 0.18, 'triangle', 0.1),
  semender: () => nota(420, 180, 0.1, 'sawtooth', 0.025),
  panda: () => nota(240, 520, 0.12, 'triangle', 0.06),
  zurafa: () => nota(900, 600, 0.06, 'triangle', 0.05),
  timsah: () => nota(220, 60, 0.1, 'square', 0.06),
  kelebek: () => nota(1300, 300, 0.1, 'sawtooth', 0.03),
  baykus: () => { nota(420, 380, 0.14, 'sine', 0.09); nota(330, 300, 0.2, 'sine', 0.09, 0.14); },
  kopek: () => { nota(420, 170, 0.09, 'sawtooth', 0.09); nota(380, 140, 0.11, 'sawtooth', 0.08, 0.12); },
  konfeti: () => nota(180, 50, 0.16, 'square', 0.05),
  oldu: () => { nota(700, 1050, 0.07, 'square', 0.03); nota(1050, 1400, 0.09, 'square', 0.03, 0.06); },
  kalkan: () => nota(1500, 1200, 0.05, 'square', 0.025),
  kazdi: () => nota(110, 60, 0.2, 'sawtooth', 0.05),
  dondu: () => { nota(1800, 2400, 0.08, 'triangle', 0.07); nota(2400, 1500, 0.16, 'triangle', 0.06, 0.08); },
  buzKirildi: () => { nota(2600, 900, 0.07, 'square', 0.05); nota(1900, 500, 0.12, 'square', 0.04, 0.05); },
  kalemFirladi: () => nota(300, 900, 0.3, 'triangle', 0.09),
  karalandi: () => { for (let i = 0; i < 4; i++) nota(700 + (i % 2) * 260, 500, 0.06, 'sawtooth', 0.04, i * 0.06); },
  temizlendi: () => ezgi([880, 1175, 1568], 0.05, 'sine'),
  ateslendi: () => nota(120, 700, 0.35, 'sawtooth', 0.05),
  kalkanVerdi: () => nota(700, 1300, 0.18, 'sine', 0.05),
  dilim: () => nota(500, 150, 0.2, 'square', 0.05),
  kondu: () => nota(300, 600, 0.12, 'triangle', 0.14),
  gelisti: () => ezgi([523, 659, 784], 0.07),
  satildi: () => nota(600, 300, 0.15, 'triangle', 0.1),
  guc: () => { nota(300, 1200, 0.35, 'sawtooth', 0.05); ezgi([784, 988, 1175], 0.06); },
  dalga: () => ezgi([392, 392, 523], 0.13, 'square'),
  dalgaBitti: () => ezgi([523, 659, 784, 1047], 0.1),
  hediyeGeldi: () => ezgi([880, 1108], 0.12, 'sine'),
  hediyeAlindi: () => ezgi([659, 784, 988, 1318], 0.07),
  kahraman: () => ezgi([392, 523, 659, 784], 0.08, 'square'),
  eveGirdi: () => nota(300, 70, 0.4, 'sawtooth', 0.09),
  olmaz: () => nota(170, 130, 0.14, 'square', 0.05),
  kazandi: () => ezgi([523, 523, 659, 784, 659, 784, 1047], 0.15),
  kaybetti: () => ezgi([392, 349, 311, 262], 0.22),
};

export function cal(ad) {
  if (!acik || !ctx || ctx.state !== 'running' || !SESLER[ad]) return;
  if (ctx.currentTime - (son[ad] ?? -1) < 0.07) return; // aynı ses üst üste binmesin
  son[ad] = ctx.currentTime;
  SESLER[ad]();
}
