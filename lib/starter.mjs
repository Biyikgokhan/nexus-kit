// SPDX-License-Identifier: GPL-3.0-or-later
// Shared by the browser wizard and the CLI. Generated site sources are Apache-2.0.
import { manifestFrom, validateManifest, slug } from './manifest.mjs';
import {publicPlace} from '../templates/site/src/place.js';
export function starterFiles(place, sources) {
  // Project private fields must never be copied into either public manifest.
  const {id,name,kind,url,description,room,links}=place;
  if (!room || !Array.isArray(room.items)) throw Error('Expected room.items.');
  const manifest = manifestFrom({id,name,kind,url,description,room,links,engine:'nexus-starter',nexusKit:{path:'easy'}});
  const errors = validateManifest(manifest,place.language);
  if(errors.length) throw new Error(errors.join('\n'));
  // References are private inputs, never site payload. No provider credentials belong here.
  const clean = publicPlace({...manifest, links, language:place.language, palette:place.palette,
    controls:place.controls, stories:place.stories, translations:place.translations});
  const publicManifest={...manifest,photos:[],extensions:{nexusKit:manifest.extensions.nexusKit}};
  const files={...sources, 'place.json':JSON.stringify(clean,null,2)+'\n', 'public/nexus.json':JSON.stringify(publicManifest,null,2)+'\n', 'public/.well-known/nexus.json':JSON.stringify(publicManifest,null,2)+'\n', '.gitignore':'node_modules/\ndist/\n.env\n.env.*\n.runtime/\nreference/photos/\nreference/sketch.*\n'};
  const pkg=JSON.parse(files['package.json']);pkg.name=slug(place.name);files['package.json']=JSON.stringify(pkg,null,2)+'\n';
  files['README.md']=`# ${clean.name}\n\nEditable Nexus Interlink starter. Requires Node 22.12 or newer.\n\n\`\`\`sh\nnpm install\nnpm run dev\nnpm run build\n\`\`\`\n\nEdit place.json. npm run build validates it and regenerates public/nexus.json and public/.well-known/nexus.json automatically. Host dist/ on your HTTPS domain, including .well-known/ and .nojekyll. Project-subpath hosting alone cannot serve the required root manifest; use a custom domain.\n\nWalk through this interpreted layout with the arrow keys. Select an object to read its story. Product links require a disclosure and a separate click. The browser wizard does not upload photos. Source photographs, private addresses, API keys and server services are not included.\n\nBlender: export glTF binary to public/models/place.glb; the page has a load-model button. Other tools that export GLB work too.\n\nRegistration: https://github.com/Biyikgokhan/nexus-kit/issues/new?template=place-connection.yml (requires maintainer review; not automatic listing).\n\nTemplate code: Apache-2.0, see LICENSE. Three.js: MIT. Your original artwork and content remain yours.\n`;
  files['README.tr.md']=`# ${clean.name}\n\nDüzenlenebilir Nexus Interlink başlangıcı. Node 22.12+ gerekir.\n\n1. npm install\n2. npm run dev\n3. npm run build\n\nplace.json dosyasını düzenle. Derleme, public/nexus.json ve public/.well-known/nexus.json dosyalarını yeniler. dist/ klasörünü gizli .well-known/ diziniyle birlikte kendi HTTPS alan adına yükle.\n\nBu stilize odada yön tuşlarıyla ilerle. Hikâyeyi okumak için nesneyi seç. Ürün bağlantısı için açıklama ve ayrı bir tıklama gerekir. Fotoğraflar ve anahtarlar dışa aktarılmaz.\n\nBlender veya başka bir araçtan GLB dosyasını public/models/place.glb konumuna aktar. Sayfadaki model düğmesiyle yükle. Arayüz TR/EN seçimini destekler; özgün ad ve açıklaman otomatik çevrilmez. İstersen place.json içine translations.tr ve translations.en altında name/description ekle.\n\nAtlas kaydı için https://github.com/Biyikgokhan/nexus-kit/issues/new?template=place-connection.yml adresinde başvuru aç; bakımcı incelemesi gerekir.\n\nŞablon Apache-2.0, Three.js MIT lisanslıdır. Özgün eserlerin sana aittir. LICENSE dosyasını koru.\n`;
  return files;
}
export function aiBrief(place) {
 const prompt=place.language==='tr'
 ? 'Küçük, stilize bir Nexus Interlink mekânı tasarlamama yardım et. Yalnız açıkça paylaştığım kendi fotoğraf ve krokilerimi kullan. Görünmeyen odalar, ölçüler, kesin koordinatlar veya eser hakları uydurma. Genişlik/derinlik 3–16 metre, nesne sayısı en fazla 24 olsun. Türler: table, seat, plant, frame, portal. x/z oda merkezine göre metre, +z ön yöndür. name, kind, HTTPS url, description, room ve links alanlarıyla tam place.json döndür. Seçimlerimi koru; AI isteğe bağlıdır. API anahtarı, base64 fotoğraf, özel altyapı veya konuşma ekleme. Türkçe yanıt ver; JSON alan adlarını İngilizce tut. Mevcut açık tasarımım:'
 : 'Help me create a small stylized Nexus Interlink place. Use my own photos and sketch only when explicitly supplied. Do not invent unseen rooms, measurements, exact coordinates or artwork rights. Width/depth: 3–16 m; at most 24 objects of type table, seat, plant, frame or portal. x/z are metres around the room centre; +z is front. Return a complete place.json with name, kind, HTTPS url, description, room and links. Preserve my choices; AI is optional. Exclude API keys, base64 photos, private infrastructure and conversations. Reply in English. My current public design:';
 return prompt+'\n\n'+JSON.stringify({name:place.name,kind:place.kind,url:place.url,description:place.description,room:place.room,links:place.links||[]},null,2);
}
