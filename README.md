# Hayvan Savaşı

Bir çocuğun çizdiği hayvanların evlerini robotlara karşı koruduğu kale savunma oyunu. Bütün karakterler gerçek kalem çizimlerinden kesilip renklendirildi.

**Oyna:** https://mbati55.github.io/hayvansavasi/

Telefon, tablet ve bilgisayarda tarayıcıdan açılır, kurulum gerekmez. İlerleme oynanan cihazda saklanır.

## Nasıl oynanır

1. Bir hayvan seç, sonra yol kenarındaki kütüğe dokun (ya da kartı sürükle).
2. Gelen düşmanlara bak, ona göre hazırlan ve dalgayı başlat. Yok edilen düşmanlar para bırakır.
3. Hayvana dokunup güçlendir; 3. seviyede iki gelişim yolundan birini seç. Üstünde yıldız çıkınca dokun, özel gücünü kullansın.
4. Karpuz geçerse yakala: bütün hayvanlar bir süre hızlanır.

## Değiştirmek için

- `js/veri.js`: isimler, güçler, fiyatlar, bölümler (harita ve dalgalar)
- `js/oyun.js`: kurallar
- `js/cizim.js`: çizim ve efektler
- `js/ses.js`, `js/muzik.js`: ses efektleri ve bölüm müzikleri (notalar yazıyla)
- `js/ana.js`: düğmeler, pencereler, kayıt

Yeni hayvan eklemek için `js/veri.js` içine tanımı, `assets/` içine aynı adla `.webp` resmi konur.

Kendi bilgisayarında açmak için `npm start`, sonra http://localhost:8000. Zorluk ayarını ölçmek için `npm run denge`.

Yazı tipi: Baloo 2 (SIL Open Font License, `assets/baloo-2-LICENSE.txt`).
