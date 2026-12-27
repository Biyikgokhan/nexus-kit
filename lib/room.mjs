// SPDX-License-Identifier: GPL-3.0-or-later
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {starterFiles} from './starter.mjs';
import {renderReadySite} from './ready-site.mjs';
import {buildReadyRuntime} from './ready-site-build.mjs';
import {checkProject} from './check.mjs';

function templates() {
  const root = fileURLToPath(new URL('../templates/site/',import.meta.url));
  const files = {LICENSE:readFileSync(new URL('../LICENSE-APACHE',import.meta.url),'utf8')};
  for (const path of ['index.html','package.json','vite.config.js','public/.nojekyll','scripts/manifest.mjs',
    ...readdirSync(join(root,'src')).filter(f=>/\.(js|css)$/.test(f)).map(f=>'src/'+f)])
    files[path] = readFileSync(join(root,path),'utf8');
  return files;
}

export async function buildRoom(input, dir, dryRun=false) {
  const place = {kind:'studio',url:'https://preview.invalid/',...input,
    room:{width:8,depth:6,...input.room}};
  if (typeof place.name!=='string' || typeof place.description!=='string' || !place.description.trim())
    throw Error('Supply a name and a short public description.');
  if (!Array.isArray(place.room.items) || !place.room.items.every(o=>Number.isFinite(o?.x) && Number.isFinite(o?.z)))
    throw Error('Use numeric x and z for every item in room.items.');
  const sources = templates();
  const project = starterFiles(place,sources);
  const manifest = JSON.parse(project['public/nexus.json']);
  const previewOnly = /\.(invalid|example|test)$/.test(new URL(manifest.url).hostname);
  if (dryRun) return {dryRun:true,previewOnly,manifest};
  const site = renderReadySite(project,await buildReadyRuntime());
  mkdirSync(dir); // exclusive, including on a repeated invocation
  for (const [base,files] of [[dir,project],[join(dir,'dist'),site]]) {
    for (const [path,content] of Object.entries(files)) {
      const dest = join(base,path);
      mkdirSync(dirname(dest),{recursive:true});
      writeFileSync(dest,content,{flag:'wx'});
    }
  }
  return {dir,previewOnly,check:checkProject(dir)};
}
