# Your first room

Start with something you do. One table and a story are enough. A visitor can return to the same address, pick a detail and leave through a door you choose.

## Ask Codex

Open the Nexus Kit folder in Codex. Paste this request. The file path also works as an instruction when the skill is not installed.

> Use plugins/nexus-interlink/skills/nexus-place/SKILL.md. Build a local Nexus room called First Cup. I make pottery. My first cup has an uneven rim and I still use it every morning. Put that memory on the worktable. Give the room a door to https://fudo.tattoo/. I have no photos, measurements or domain. Show me the preview and test it. Keep it local.

Codex translates your description into a public draft. Tell it which details to keep or change. It can use a frame to represent a work or a table for a memory. It cannot know the shape of your cup from that sentence. The CLI takes JSON. Codex handles the language step.

If you want the skill available in another project, see [project setup](INTEGRATIONS.md). Keep the kit checkout available. Avoid including a real home address, photos of other people, customer artwork, passwords or private URLs.

## Run the included example yourself

With Node 22.12+ and npm, open a terminal at the kit root. These commands install the locked dependencies, create a **new** directory and serve only the built site on your computer.

```sh
npm ci --ignore-scripts
node bin/nexus-kit.mjs room templates/sound-room.json my-room --json
node node_modules/vite/bin/vite.js preview my-room --host 127.0.0.1 --port 5195 --strictPort
```

Open [the local room](http://127.0.0.1:5195/). Stop the server with Ctrl+C. If the port is busy, choose another number in the command and URL. A second build needs a fresh directory. The starter also includes editable source files.

1. Drag to orbit. Select **İçeri gir** or **Walk in**. Use the arrow keys, WASD or the on-screen buttons. Select **Genel bakış** or press Escape with the scene focused to return.
2. Tap the middle desk. **Ses kartı** tells you why the gain was turned down. The product action shows its destination and disclosure. The example uses a placeholder, with no store behind it. Changing the interface language preserves the author's original story.
3. Select **KG Atelier** in the room or the object list. Read the destination before leaving. The separate text link works without WebGL. In the ready export the door also works without JavaScript.
4. Open [the local manifest](http://127.0.0.1:5195/.well-known/nexus.json). Look for `nexus-interlink/0.2`, one portal to the studio and no product. A yellow report about Blender is expected for a procedural room without a Blender report. It leaves the model budget unverified.

## Make it yours

Ask Codex to edit a copy of [the draft](../templates/sound-room.json) and build a fresh preview. Example follow-up prompts:

> Make the room five metres wide and four deep. Keep the path from the entrance clear. Replace the sound desks with one pottery table and use my cup story. Remove all products.

> Link only the door to my neighbour's HTTPS site. Leave the story on the table. Show me the new destination before I publish.

A draft needs a name, description and room.items. A missing url becomes `https://preview.invalid/`. The default floor is 8 × 6 metres. Dimensions can range from 3 to 16 metres. Place objects in metres relative to the centre. Positive z faces the entrance. The five shapes are table, seat, plant, frame and portal. Use stable, unique item IDs. The kit checks positions, but a centre inside the room does not guarantee an unobstructed route. Walk your layout.

A story belongs to a matching item id. Try this entry in the top-level stories list for a table with id mix.

```json
{
  "id": "mix",
  "prop": "interface",
  "text": "I turned the gain down until the loudest drop stopped clipping.",
  "product": {
    "url": "https://example.com/audio-interface",
    "disclosure": "Fictional example. No sale or commission."
  }
}
```

Delete the entire product field to keep just the story. The three optional table props are speaker, interface and printer. If there is a commercial relationship, describe it in the visitor's language. Use a public HTTPS destination you have reviewed. The kit checks URL syntax, not merchant conduct or future redirects. Product URLs are public page data. They stay out of the Interlink graph. A story never requires a purchase.

For a source project, edit its root place.json, then run `npm install` once and `npm run build` in that project. This regenerates dist/ from source. For the ready export, treat dist/place.json as a backup. Editing the backup alone cannot change the page. The local wizard can reimport the backup, edit the layout and remove a product under Layout.

## Connect when you choose

Replace the preview address with your own HTTPS address and rebuild. Review the entire dist/ folder, including text, story details, URLs, hidden files and the two equal manifests. Keep licensing notices. A site lives at its own address. Its domain root serves both /nexus.json and /.well-known/nexus.json. A neighbour can add a link back separately. [Hosting and optional atlas review](SELF-HOST.md) are separate decisions. The local build performs neither.

## Reproduce the browser checks

The optional [browser script](../tests/room-browser.mjs) uses Playwright Chromium in a clean context. With Playwright and its browser available locally and the untouched example running on 5195, run `node tests/room-browser.mjs`. PORT and CHROME_PATH can override the defaults. It intercepts outgoing navigation and checks the exact URL, keyboard and touch controls, the product disclosure, and both fallback modes. It stores screenshots in .runtime/proof/. Desktop mesh clicks are calibrated for the sample at 1280 × 800.
