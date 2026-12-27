# From your room to Nexus · Odandan Nexus’a

[Download Nexus Kit](https://raw.githubusercontent.com/Biyikgokhan/nexus-kit/main/docs/downloads/Nexus-Kit.zip) · [Source](../wizard/) · [Example](../templates/sound-room.json)

Extract the archive. Open **Nexus.html** in a modern desktop browser. You can disconnect from the internet. **Tour the sample** opens a fictional workshop. Close the tour to return to your own draft. The tour keeps links inactive so you stay in the editor.

![The four-step room builder](img/wizard-room.png)

1. **Room.** Name your room and write one sentence about what you do there. Leave out your address. You can reopen your own saved place.json here.
2. **Plan.** If you know the width and depth, enter them in metres. Otherwise start with 8 × 6. Draw walls, the entrance at the bottom and a few numbered pieces of furniture. Use the drawing pad or take a photo of a paper sketch. Crop to the room outline first. Add up to three photos from different corners. JPEG, PNG or WebP up to 10 MB each. All references are optional.
3. **Objects.** Choose an object and tap its position on the plan. The numbers match the object list. Sliders also work with a keyboard. Add a name and a short story. A table can carry a speaker, audio interface or printer. A portal can link to a neighbouring HTTPS site. Leave room to walk. Check the placement yourself, especially if the photo has margins or a different aspect ratio.
4. **Visit.** Try walking, choosing objects and reading the stories. Enter a neighbour or clear the default atlas link. Save the editable backup before closing the tab. The site ZIP contains public files for HTTPS hosting. Editing the exported backup alone does not update that site. Reopen the backup and download a new ZIP. [Hosting](SELF-HOST.md) and atlas review are separate.

## With your own chat account

On the Plan step, expand **Plan with ChatGPT or Claude**. Copy the generated text. If you used images, save the reference sheet, open it and check what it contains. The sheet is a new JPEG of the selected images and sketch. It is private material. Keep faces, mail, screens and personal details out of it.

Open your chosen assistant with the link, paste the text, optionally attach the reviewed sheet and send it in your own chat. Paste the complete response back in the wizard. There is no need to edit JSON or connect a password. Choose **Review suggestion** and check the proposed objects. Applying the suggestion replaces current objects and stories. The wizard imports only types, labels and positions. You choose the web links. If a reply fails, ask for only the object list in the requested JSON format or use manual placement.

The chat account stays with its provider. Its limits and privacy settings apply to anything you share. See [ChatGPT image inputs](https://help.openai.com/en/articles/8400551-chatgpt-image-inputs-faq) and [Claude uploads](https://support.claude.com/en/articles/8241126-upload-files-to-claude).

## Türkçe

ZIP’i aç, **Nexus.html** dosyasına çift tıkla. Masaüstü tarayıcısı yeterli. **Örnek odayı gez** ile başla. Önizlemede dış bağlantılar kapalıdır.

1. **Oda** adımında mekânına bir isim ver. Orada ne yaptığını tek cümleyle anlat. Ev adresini yazma.
2. **Kroki** adımında kâğıda çizdiğin planın fotoğrafını ekle veya ekrana çiz. Giriş aşağıda olsun. Ölçüyü bilmiyorsan 8 × 6 m taslakla devam et. Dilersen farklı köşelerden üç fotoğraf ekle. Yüzleri, adresleri ve ekranları kadrajdan çıkar.
3. **Eşyalar** bölümünde eşyayı seç, krokide duracağı yere dokun. İsmini ve ziyaretçiye anlatmak istediğin hikâyeyi yaz. Geçiş için boşluk bırak. Çizimin kenar boşlukları ve oranları farklı olabileceği için konumu kontrol et.
4. **Gez** adımında odayı dene. Kapının nereye açılacağını seç. Kapatmadan önce yedeğini indir. Daha sonra ilk adımda bu yedeği açabilirsin. İnternette paylaşmak istersen kendi site adresini ekle ve site ZIP’ini indir. Alan adı, barındırma ve atlas incelemesi ayrı işlemlerdir.

**Kendi ChatGPT veya Claude hesabınla** çalışmak için Kroki bölümündeki yardımcıyı aç. Metni kopyala, seçtiğin fotoğraf ve krokiyi birleştiren görseli indirip incele. Sohbetine geç ve paylaşmak istediğin materyali kendin gönder. Yanıtı olduğu gibi geri yapıştır. Öneriyi incele. Uygularsan mevcut eşyaların ve hikâyelerin değişir. Sohbet hesabının parolasını Nexus’a yazma. İstersen tüm yerleşimi elle yapabilirsin.

Görseller ZIP veya yedek dosyasına eklenmez. İndirdiğin referans görseli bilgisayarında kalır. Hikâyeler, isimler ve bağlantılar siteye girer. Yayımlamadan önce tümünü gözden geçir.

## Optional direct API

For developers running the trusted local checkout, set one provider pair in the launching process using your secret manager. OpenAI uses `NEXUS_OPENAI_KEY` and `NEXUS_OPENAI_MODEL`. Anthropic uses `NEXUS_ANTHROPIC_KEY` and `NEXUS_ANTHROPIC_MODEL`. Choose a vision-capable model available in your account. Keep keys outside the repository. These API credentials and charges are separate from a chat subscription.

Run `npm ci --ignore-scripts`, then `npm run wizard`. Open http://127.0.0.1:5195/ and expand the assistant panel. Only configured providers appear. Check the text and reference sheet. Consent and select Request layout for each call. The provider receives the brief and a JPEG of all selected references, if any. Review the reply before applying it. Do not expose this development server through a tunnel or public proxy. Stop it with Ctrl+C.

The server accepts same-origin JSON requests on the IPv4 loopback address. Provider URLs are fixed. The downloadable HTML and static wizard build exclude the bridge. The local adapter tests use fixtures and do not establish live provider availability.

## Build and verify

Run `npm run portable` to rebuild dist-wizard/Nexus.html and docs/downloads/Nexus-Kit.zip. Run `npm test` for data and transport tests. With local Playwright and Chromium available, `node tests/wizard-browser.mjs` exercises the offline desktop and mobile flows. CHROME_PATH can override the browser location. The test uses original sample imagery, submits no chats and checks for unexpected network requests.
