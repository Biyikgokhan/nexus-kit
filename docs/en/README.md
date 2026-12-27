# Nexus Kit quick start

For a walkable room from plain text or a local JSON example, start with [Your first room](../FIRST-ROOM.md). The hosted wizard may run an earlier build.

1. [Download the editor](https://raw.githubusercontent.com/Biyikgokhan/nexus-kit/main/docs/downloads/Nexus-Kit.zip). Extract and open Nexus.html locally.
2. Select English. Follow the [illustrated setup guide](../WIZARD.md).
3. Visit the room and download your backup. To host it, use your own HTTPS address, download the site ZIP and extract its contents to the site root, including .well-known/.
4. Review your domain-root manifest. [Registry review](../SELF-HOST.md) is optional.

The site needs an HTTP(S) server; double-clicking index.html is not a supported preview. To change the exported place, reimport the included place.json into the wizard and download a fresh ZIP. Editing that backup alone does not update the embedded site.

Put a self-contained GLB at models/place.glb and use the page's model button. Text links work without WebGL. External decoder-dependent GLBs require custom renderer configuration.

## Optional developer workflow

Install Node.js 22.12+ and Git. Clone this repository, run npm ci, then npm run wizard to run the wizard locally. For custom code, select the separate **Source code ZIP**, extract it, then run npm install, npm run dev and npm run build. Host dist/, including hidden files. Source models belong in public/models/; source builds validate place.json and regenerate public manifests.

Share a brief manually or use the optional local API bridge. See [the setup guide](../WIZARD.md).

[TR/EN hosting guide](../SELF-HOST.md) · [Integrations](../INTEGRATIONS.md) · [Licenses](../../NOTICE.md)
