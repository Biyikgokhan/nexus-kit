# From your room to Nexus · Odandan Nexus’a

[Download Nexus Kit](https://raw.githubusercontent.com/Biyikgokhan/nexus-kit/main/docs/downloads/Nexus-Kit.zip) · [Source](../wizard/) · [Example](../templates/sound-room.json)

Extract the archive. Open **Nexus.html** in a modern desktop browser. You can disconnect from the internet. **Tour the sample** opens a fictional workshop. Close the tour to return to your own draft. The tour keeps links inactive so you stay in the editor.

![The two routes and real-world examples](img/wizard-start.png)

## Pick a first experience

You can build the first room without coding, modelling, a chat subscription or a streaming account. The screenshots link to [Open Atelier](https://biyikgokhan.com/) and [Fudō Tattoo](https://fudo.tattoo/). These independent sites have custom content. The buttons below the screenshots add a new object to your editable room. Existing furniture stays in place.

- **Try walking** adds a sound desk and starts the visit inside. Choose **Try these changes**, walk closer and select the desk. Play three notes with no network request. Drag to look, hold WASD or the arrow buttons to move, Shift to run and E to inspect. Space or Jump works when enabled. Esc returns to the overview. Floor and furniture collisions stay active when jumping. The object list also works without aiming.
- **Add a listening spot** adds a speaker table. Paste the public share URL of your own Spotify track, playlist, album, episode or show, or a public SoundCloud track or set. Use the full address. No developer key or login belongs in the form. The offline tour blocks outside players. On your hosted site a visitor selects the object, chooses to load the player and presses play. Loading shares data with the provider. Availability, previews and login depend on the service. See [Spotify embeds](https://developer.spotify.com/documentation/embeds/tutorials/creating-an-embed) and [SoundCloud widgets](https://developers.soundcloud.com/docs/api/html5-widget).
- **Start without code** lets you tell a story on any object. Try a light switch on a frame. For gear you actually use, select **Add a product link**, enter a public HTTPS address and explain any commission or sponsorship. The visitor chooses whether to follow it. Keep products off portals.
- **Bring code or a model** gives you the editable Three.js project. Use Node 22.12+, run `npm install` and `npm run dev` in the extracted folder. Change the scene in `src/world.js`, the movement rules in `src/walk.js` and interactions in `src/visitor.js`. Load your own GLB from `public/models/place.glb`. The GLB viewer is separate from the generated room and needs custom collision and selection logic for your model. Keep code edits under version control. Reimporting a backup restores the room data only.

## Build and revise

1. **Room.** Name your room and write one sentence about what you do there. Leave out your address. You can reopen your own saved place.json here.
2. **Plan.** If you know the width and depth, enter them in metres. Otherwise start with 8 × 6. Draw walls, the entrance at the bottom and a few numbered pieces of furniture. Use the drawing pad or take a photo of a paper sketch. Crop to the room outline first. Add up to three photos from different corners. JPEG, PNG or WebP up to 10 MB each. All references are optional.
3. **Objects.** Choose an object and tap its position on the plan. The numbers match the object list. Sliders also work with a keyboard. Add a name and a short story. A table can carry a speaker, audio interface or printer. A portal can link to a neighbouring HTTPS site. Leave room to walk. Check the placement yourself, especially if the photo has margins or a different aspect ratio.
4. **Visit.** Try walking, choosing objects and reading the stories. Enter a neighbour or clear the default atlas link. Save the editable backup before closing the tab. The site ZIP contains public files for HTTPS hosting. Editing the exported backup alone does not update that site. Reopen the backup and download a new ZIP. [Hosting](SELF-HOST.md) and atlas review are separate.

## With your own chat account

On the Plan step, expand **Design with ChatGPT, Claude or a local agent**. Copy the generated text. If you used images, save the reference sheet, open it and check what it contains. The sheet is a new JPEG of the selected images and sketch. It is private material. Keep faces, mail, screens and personal details out of it.

Open your chosen assistant with the link, paste the text, optionally attach the reviewed sheet and send it in your own chat. Paste the complete response back in the wizard. There is no need to edit JSON or connect a password. Choose **Review suggestion** and check the proposed objects. Applying the suggestion replaces current objects and stories. The wizard accepts positions, labels, props, stories, walking preferences and a fixed set of actions. Review every detail. A requested streaming action needs your own URL afterwards. The model cannot supply executable code or configure a player URL. If a reply fails, ask for only the object list in the requested JSON format or use manual placement.

The chat account stays with its provider. Its limits and privacy settings apply to anything you share. See [ChatGPT image inputs](https://help.openai.com/en/articles/8400551-chatgpt-image-inputs-faq) and [Claude uploads](https://support.claude.com/en/articles/8241126-upload-files-to-claude).

## Türkçe

ZIP’i aç, **Nexus.html** dosyasına çift tıkla. Masaüstü tarayıcısı yeterli. **Örnek odayı gez** ile başla. Önizlemede dış bağlantılar kapalıdır.

1. **Oda** adımında mekânına bir isim ver. Orada ne yaptığını tek cümleyle anlat. Ev adresini yazma.
2. **Kroki** adımında kâğıda çizdiğin planın fotoğrafını ekle veya ekrana çiz. Giriş aşağıda olsun. Ölçüyü bilmiyorsan 8 × 6 m taslakla devam et. Dilersen farklı köşelerden üç fotoğraf ekle. Yüzleri, adresleri ve ekranları kadrajdan çıkar.
3. **Eşyalar** bölümünde eşyayı seç, krokide duracağı yere dokun. İsmini ve ziyaretçiye anlatmak istediğin hikâyeyi yaz. Geçiş için boşluk bırak. Çizimin kenar boşlukları ve oranları farklı olabileceği için konumu kontrol et.
4. **Gez** adımında odayı dene. Kapının nereye açılacağını seç. Kapatmadan önce yedeğini indir. Daha sonra ilk adımda bu yedeği açabilirsin. İnternette paylaşmak istersen kendi site adresini ekle ve site ZIP’ini indir. Alan adı, barındırma ve atlas incelemesi ayrı işlemlerdir.

**Kodsuz başla** ile programlama veya modelleme bilmeden çalışabilirsin. **Yürüyüşü dene** bir ses masası ekler. **Değişiklikleri dene** ile içeri gir. Sürükleyerek bak, WASD veya ok düğmeleriyle yürü, Shift ile koş, E ile incele. Zıplamayı açtıysan boşluk tuşunu kullan. Ses masasını seçip üç notayı dinle. Tablona ışık düğmesi de ekleyebilirsin.

**Müzik köşesi kur** ile hoparlöre Spotify paylaşım bağlantını veya SoundCloud parça ya da set adresini ekle. Tam ve herkese açık adresi kullan. Çevrimdışı turda dış oynatıcı kapalıdır. Sitede ziyaretçi önce oynatıcıyı yükler, ardından çalmayı başlatır. İçerik ve oturum koşulları sağlayıcıya bağlıdır. Bir ürüne yönlendiriyorsan ürün alanında satış ilişkisini ve komisyonu açıkla.

**Kodum veya modelim var** yoluyla kaynak projeyi indir. Kurulum komutları sihirbazda. Kendi GLB modelin için çarpışma ve etkileşimleri ayrıca tanımla. Yedek dosyası oda ayarlarını saklar. Kod ve model dosyalarını ayrı koru.

**ChatGPT, Claude veya yerel ajanla** çalışmak için Kroki bölümündeki yardımcıyı aç. Metni kopyala, seçtiğin fotoğraf ve krokiyi birleştiren görseli indirip incele. Sohbetine geç ve paylaşmak istediğin materyali kendin gönder. Yanıtı olduğu gibi geri yapıştır. Öneriyi incele. Uygularsan mevcut eşyaların ve hikâyelerin değişir. Sohbet hesabının parolasını Nexus’a yazma. İstersen tüm yerleşimi elle yapabilirsin.

Görseller ZIP veya yedek dosyasına eklenmez. İndirdiğin referans görseli bilgisayarında kalır. Hikâyeler, isimler ve bağlantılar siteye girer. Yayımlamadan önce tümünü gözden geçir.

## Local agents

Paste the brief into a local assistant and bring its reply back for review. For direct use with [Ollama](https://docs.ollama.com/api/chat), use a locally installed model. For pictures choose a [vision model](https://docs.ollama.com/capabilities/vision). For example, in a PowerShell session with dependencies installed and the example model already available locally, run

```powershell
$env:NEXUS_OLLAMA_MODEL = "qwen3.5:4b"
npm run wizard
```

In **Plan**, open the assistant panel, choose Ollama, review the inputs and give consent for this request. The bridge checks model metadata on the loopback service at port 11434 and rejects known remote aliases. Only use a trusted local runtime. Models can misread drawings or propose extra objects. Review the result before applying it. On rejection, simplify the request or edit manually.

**Yerel ajan** için aynı metni sohbetine yapıştırabilir veya kaynak sürümünde yukarıdaki komutla bilgisayarında kurulu bir Ollama modelini seçebilirsin. Kroki adımında yardımcıyı aç. Ollama’yı seçip göndereceğin metni ve görselleri kontrol et. Öneriyi incele ve uygula. Kullandığın yerel hizmetin ve modelin gerçekten çevrimdışı çalıştığından emin ol.

## Optional direct API

For developers running the trusted local checkout, set one provider pair in the launching process using your secret manager. OpenAI uses `NEXUS_OPENAI_KEY` and `NEXUS_OPENAI_MODEL`. Anthropic uses `NEXUS_ANTHROPIC_KEY` and `NEXUS_ANTHROPIC_MODEL`. Choose a vision-capable model available in your account. Keep keys outside the repository. These API credentials and charges are separate from a chat subscription.

Run `npm ci --ignore-scripts`, then `npm run wizard`. Open http://127.0.0.1:5195/ and expand the assistant panel. Only configured providers appear. Check the text and reference sheet. Consent and select Request layout for each call. The provider receives the brief and a JPEG of all selected references, if any. Review the reply before applying it. Do not expose this development server through a tunnel or public proxy. Stop it with Ctrl+C.

The server accepts same-origin JSON requests on the IPv4 loopback address. Provider URLs are fixed. The downloadable HTML and static wizard build exclude the bridge. The automated adapter tests use fixtures. A configured provider can still reject a request.

## Build and verify

Run `npm run portable` to rebuild dist-wizard/Nexus.html and docs/downloads/Nexus-Kit.zip. Run `npm test` for data and transport tests. With local Playwright and Chromium available, `node tests/wizard-browser.mjs` exercises the offline desktop and mobile flows. CHROME_PATH can override the browser location. The test uses original sample imagery, submits no chats and checks for unexpected network requests.

Run `node tests/experience-browser.mjs` to exercise both starting routes, visitor controls, disclosed product links, backup recovery and the player consent boundary with intercepted requests.
