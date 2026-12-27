# İlk Nexus odan

Başlangıç için bir eşya ve onunla yaşadığın bir an yeter. Nexus Kit klasörünü Codex’te aç ve şunu yaz.

> plugins/nexus-interlink/skills/nexus-place/SKILL.md dosyasını kullan. Küçük bir seramik atölyem var. İlk çay kâsemin kenarı yamuk, her sabah ondan çay içerim. Bu hikâyeyi çalışma masasına koy. https://fudo.tattoo/ adresine bir kapı aç. Ölçüm ve fotoğrafım yok. Yerelde kur, dene ve önizlemeyi göster. Yayınlama.

Codex anlatımını düzenlenebilir bir plana çevirir. Ölçü vermezsen 8 × 6 m varsayılan bir taslaktır. Odanın gerçek ölçüsünü sonradan değiştirebilirsin. Ev adresi, müşteri görseli veya konum bilgisi gerekmez.

**Hazır örneği denemek için** Node 22.12+ ile depo klasöründe şu komutları çalıştır.

```sh
npm ci --ignore-scripts
node bin/nexus-kit.mjs room templates/sound-room.json benim-odam
node node_modules/vite/bin/vite.js preview benim-odam --host 127.0.0.1 --port 5195 --strictPort
```

1. [Odayı aç](http://127.0.0.1:5195/). **İçeri gir** düğmesine bas. Oklarla yürü, sağa veya sola dön. Genel bakışa dönmek için sahne odaktayken Esc’ye bas.
2. **Ses kartı** nesnesini seç. Hikâyenin altında örnek ürün açıklamasını ve hedef alan adını görürsün. Ürün isteğe bağlıdır. Sihirbazda **Yerleşim** bölümünden kaldırılabilir.
3. **KG Atelier** kapısını seç. Bağlantıya ayrıca tıklarsan atölyeye gidersin. 3B çalışmazsa aynı kapı metin olarak da var.
4. [Açık kaydı kontrol et](http://127.0.0.1:5195/.well-known/nexus.json). Geçit burada görünür. Ürün burada yer almaz. Blender raporu yoksa sarı uyarı geometri bütçesinin doğrulanmadığını söyler.

Ctrl+C ile önizlemeyi kapat. Her yeni denemeye farklı bir klasör adı ver. Düzenlenebilir ana dosya benim-odam/place.json. dist/ içine yalnızca paylaşmak istediğin verilerin girdiğini kontrol et. Örnek alan adı sana ait bir adresle değiştirilmeden siteyi yayımlama. [Barındırma ve atlas incelemesi](SELF-HOST.md) ayrıca yapılır.
