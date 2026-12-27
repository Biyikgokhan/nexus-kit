# Local room verification

Scope: a checkout based on 770aef0. No registry, deployment or account change. The distributable example is fictional. It uses only geometry from the templates.

## Reproduction

Run the [first-room steps](FIRST-ROOM.md), `npm test`, `npm run build:wizard` and `npm pack --dry-run`. Use the optional browser checks described in the same guide. Rebuild the generated project with `npm run build` to exercise the independent source path.

| Check | Observed locally on Windows with Node 22.20 |
| --- | --- |
| Node tests | 16 baseline tests and 7 new tests passed |
| Standalone project and editor | Both production builds completed. Vite flagged JavaScript chunks above 500 kB. |
| Room and studio manifests | Both local examples matched the repository's JSON Schema 2020-12 with Ajv and formats. Each pair of JSON files matched byte for byte. The sound project also passed after an independent source build. |
| Desktop and mobile | Chromium at 1280 × 800 and emulated 390 × 844. Tested selection, keyboard, touch, walking, language change, overflow and explicit navigation. |
| WebGL unavailable | Object buttons, disclosure and the portal remained usable. |
| JavaScript disabled | The ready export retained its heading, description and portal. Source builds need JS for the page content. |
| External traffic | The isolated browser test intercepted the expected portal and observed zero product requests. A separate clean browser followed the selected door to the public KG Atelier document and received HTTP 200. Subresources were blocked in that check. |
| Editor round trip | Reimported the sound draft and downloaded two ready ZIPs, with and without the product. Both had one portal and retained the place ID. |
| Independent skill trial | A Turkish pottery brief without measurements produced a proposed 5 × 4 m layout, a table story and one Fudō portal. Verified the text and link locally. No separate cup mesh. |

## Scope and limitations

The starter checks focus on this room format. The standalone kit validator is a lightweight check. Use the published schema for independent consumers. The room and wizard exporters select public fields. The general-purpose manifest command still supports intentionally supplied public addresses, coordinates and photos. Review the full output before hosting.

A yellow check for a missing Blender report leaves Blender geometry budgets unmeasured. Render counters describe the current view only. No physical mobile performance, arbitrary GLB navigation, multiplayer session, reciprocal link, automatic listing or production rollout was tested.
