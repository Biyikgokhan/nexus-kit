# Nexus Kit

Build a small 3D place around a real activity, a memory or a work in progress. Give it a lasting address on your own domain. Visitors choose what to inspect and when to step through a door to another place. Nexus Interlink connects independently hosted places through HTTPS and an open JSON manifest.

**[Download the offline wizard · ZIP](https://raw.githubusercontent.com/Biyikgokhan/nexus-kit/main/docs/downloads/Nexus-Kit.zip)**

Extract the ZIP and double-click **Nexus.html** in a desktop browser. Choose English or Turkish. Click **Tour the sample** to enter the studio immediately. Sketch your own room, place objects and take a private walk before exporting. No terminal, account or installation needed.

**Start without code** opens the guided route. Pick **Try walking** for a desk with a playable chime or **Add a listening spot** for your own Spotify or SoundCloud link. Choose **Bring code or a model** for editable Three.js source and the Blender workflow. You can switch routes without losing your draft.

**Türkçe** · [Sihirbazı indir](https://raw.githubusercontent.com/Biyikgokhan/nexus-kit/main/docs/downloads/Nexus-Kit.zip), ZIP’i aç ve **Nexus.html** dosyasına çift tıkla. İlk deneme için **Örnek odayı gez** seçeneğini kullan.

[Four-step guide / Dört adım](docs/WIZARD.md) · [Make your first room](docs/FIRST-ROOM.md) · [Kısa Türkçe rehber](docs/ILK-ODA.md) · [Codex skill](plugins/nexus-interlink/skills/nexus-place/SKILL.md) · [Integrations](docs/INTEGRATIONS.md) · [Roadmap](ROADMAP.md)

![A fictional sound workshop with an audio interface selected and the destination disclosed](docs/img/after-rain.png)

## Start with one sentence

Open this checkout in Codex and ask:

> Use plugins/nexus-interlink/skills/nexus-place/SKILL.md. Make a local room for my pottery table. I still drink tea from the first uneven cup I made. Tell that story on the table and give the room a door to https://fudo.tattoo/. I have no measurements. Test it without publishing.

Codex writes the layout. The kit validates it and builds a walkable room. No modelling experience, photos, game engine setup or hosted AI integration is required. If you already have a draft, run the kit directly without AI.

## Try After Rain locally

Use Node.js 22.12+ and npm in this checkout. Choose a new directory for each export.

```sh
npm ci --ignore-scripts
node bin/nexus-kit.mjs room templates/sound-room.json my-room
node node_modules/vite/bin/vite.js preview my-room --host 127.0.0.1 --port 5195 --strictPort
```

Open [the preview](http://127.0.0.1:5195/). Walk in with the on-screen controls or arrow keys. Select **Ses kartı** to read the recording story. An optional product link needs a disclosure and a separate click. This example points to a placeholder. Choose **KG Atelier** to visit a real neighbour. The same destinations are accessible from text controls.

The [fictional room](templates/sound-room.json) uses original procedural models and a reserved example address. Its editable source lives in my-room/ and its ready preview in my-room/dist/. A yellow Blender report warning means the model budget is unverified. Inspect the [public record](http://127.0.0.1:5195/.well-known/nexus.json) before sharing anything. This workflow makes no deployment or application.

## Use your own assistant

Draw on the plan or photograph a paper sketch. Add up to three photos. The offline wizard can prepare a text request and a single reference sheet. Review both before sharing in [ChatGPT](https://chatgpt.com/) or [Claude](https://claude.ai/new). Paste the reply back to inspect the proposal before applying it. You can also place everything by hand. This is an interpreted layout. No automatic reconstruction or account linking is required.

A local assistant can use the same brief. With an installed Ollama model you can [connect directly](docs/WIZARD.md#local-agents). Describe what a visitor can do, review the proposed movement, objects and actions, then test the result. Media and purchase links stay under the owner's control.

The [local server option](docs/WIZARD.md#optional-direct-api) can send one request to a configured OpenAI or Anthropic API after explicit consent. It requires a separate API account and may cost money. The offline download never calls those APIs.

The [hosted editor](https://biyikgokhan.com/nexus-kit/?lang=en) may be an earlier version. The offline ZIP above and `npm run wizard` use this checkout's design.

### Optional developer workflow / İsteğe bağlı kaynak kod yolu

Running the wizard locally or building the separate **Source code ZIP** requires **Node.js 22.12+** and npm. Blender is optional. No npm registry package or approved app-store listing is claimed.

```sh
git clone https://github.com/Biyikgokhan/nexus-kit.git
cd nexus-kit
npm ci
npm run wizard
```

For code-level customization, extract the **Source code ZIP**, then run:

```sh
npm install
npm run dev
npm run build
```

Host the source project's dist/ directory, including hidden files. Builds validate place.json and regenerate public manifests. Keep /.well-known/nexus.json at your domain root.

To edit a ready-to-publish export, reimport its place.json backup into the wizard and download a fresh ZIP. Editing that backup alone does not change the embedded site. Preview through an HTTP(S) server, not by double-clicking index.html.

**Türkçe:** Kodla düzenleme için ayrı kaynak ZIP’ini indir, yukarıdaki komutlarla derle ve dist/ klasörünü yayınla. Hazır paketi değiştirmek için yedek place.json dosyasını sihirbaza geri aktar ve yeni paket indir. Siteyi HTTP(S) sunucusunda aç; index.html dosyasına çift tıklamak desteklenen önizleme değildir.

## What the kit includes

- TR/EN wizard with an overhead sketch, reference sheet, reviewable layout suggestions, object stories, an in-browser tour and two ZIP exports.
- Apache-licensed standalone starter: responsive text navigation, procedural room, rendered triangle/draw-call counters, GLB loading and manifests.
- CLI scaffolding, offline sketch grids, checks, Blender export script and provider-neutral harness.
- Claude Code and Codex skills, portable plugin manifests, three read-only local MCP tools.
- Public bilingual [connection requests](https://github.com/Biyikgokhan/nexus-kit/issues/new?template=place-connection.yml), with human review and a private maintenance registry.

The procedural room supports orbit, walking with simple footprint collisions, selectable stories and clickable portals. An imported GLB uses orbit and text controls. Photos are private references. Photogrammetry, automatic atlas enrollment, hosted AI and the complete Fudō engine are outside this starter.

## Bring your creative tools

Own photographs + a rough plan + your description form the brief. Model in Blender or any GLB exporter, put `place.glb` in `models/` in the ready site (or `public/models/` in the source project), then use the starter’s load-model button. You can replace the renderer: Nexus Interlink is JSON and HTTPS, not a mandatory engine.

```sh
node bin/nexus-kit.mjs init ../my-studio --yes --name="My Studio" --url=https://studio.example
cd ../my-studio
npm install
npm run dev
node ../nexus-kit/bin/nexus-kit.mjs harness --provider=codex
# alternatively: --provider=claude-code
```

[Integrations](docs/INTEGRATIONS.md) covers Blender, Claude, Codex and ChatGPT. You choose whether to share references with an AI provider. The portable wizard makes no provider calls.

## Host yourself, request a connection / Kendin barındır, bağlantı iste

[Self-hosting and the open protocol / Kendi sunucunda kurulum ve açık protokol](docs/SELF-HOST.md). Each place uses its own HTTPS host. No paid AI or Nexus-hosted server is required. Hosting costs stay with each participant. / Her mekân kendi HTTPS sunucusunu kullanır; ücretli AI veya Nexus sunucusu gerekmez. Domain/hosting gideri katılımcıya aittir.

## Why this exists

Participants can introduce Nexus and recommend other places through ordinary links on their own sites. Each owner chooses their neighbours; reciprocal links are optional. The [TR/EN HTML example](docs/SELF-HOST.md#discovery-through-your-own-site--kendi-siten-üzerinden-keşif) adds visible links beside any 3D view without a tracking script. / Katılımcılar kendi sitelerinde Nexus'u tanıtıp seçtikleri komşu mekânlara bağlantı verebilir. Karşı bağlantı isteğe bağlıdır; rehberde takip betiği gerektirmeyen Türkçe/İngilizce HTML örneği var.

[KG Atelier](https://biyikgokhan.com/) and [fudo.tattoo](https://fudo.tattoo) interpret recognizable creative spaces as stylized worlds. The aim is a network where studios, galleries and artists reference one another while owning their hosting and work.

[KG Atelier’s manifest](https://biyikgokhan.com/.well-known/nexus.json) lists gokhanbiyik.com as an alias. Fudō’s WARP link uses that alias and redirects to [the atlas](https://biyikgokhan.com/nexus/?from=fudo). See also [Fudō’s manifest](https://fudo.tattoo/.well-known/nexus.json) and the [0.2 schema](schema/nexus-interlink-0.2.schema.json).

Production artwork, private references and services are separate from the toolkit. See the [release review](docs/RELEASE-REVIEW.md). Numbered Turkish design documents preserve the broader goals; this README and the roadmap define shipped scope.

## Contribute and license

```sh
npm ci
npm test
npm run build:wizard
npm pack --dry-run
```

Read [CONTRIBUTING](CONTRIBUTING.md), [SECURITY](SECURITY.md) and [GOVERNANCE](GOVERNANCE.md). Help with accessibility, mobile measurements, translations, GLB workflows or protocol interoperability.

Tooling, wizard, editor, harness, skills and MCP: **GPL-3.0-or-later**. Standalone templates, schema and protocol: **Apache-2.0**. Original artwork stays yours; dependency licenses and notices still apply. Commercial use is permitted under these licenses. Names and demo media have separate terms: [scope](NOTICE.md), [third parties](THIRD-PARTY.md), [assets](ASSETS.md), [trademarks](TRADEMARKS.md).

This is a maintainer-led project working toward community stewardship, not an incorporated foundation or an affiliate of Blender, Anthropic or OpenAI.


Language coverage / Dil kapsamı: [English & Türkçe](docs/BILINGUAL.md).
