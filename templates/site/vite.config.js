// SPDX-License-Identifier: Apache-2.0
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {defineConfig} from 'vite';
import {publicPlace} from './src/place.js';

export default defineConfig({
  base:'./',
  plugins:[{
    name:'nexus-public-place',
    enforce:'pre',
    generateBundle() {
      const three = createRequire(import.meta.url).resolve('three');
      const license = readFileSync(join(dirname(three),'../LICENSE'),'utf8');
      this.emitFile({type:'asset',fileName:'LICENSE',source:readFileSync(new URL('./LICENSE',import.meta.url),'utf8')});
      this.emitFile({type:'asset',fileName:'THIRD-PARTY.txt',source:'Three.js (MIT)\n\n'+license});
    },
    transform(code,id) {
      if (id.replaceAll('\\','/').endsWith('/place.json')) {
        return JSON.stringify(publicPlace(JSON.parse(code)));
      }
    }
  }]
});
