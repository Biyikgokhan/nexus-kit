// SPDX-License-Identifier: GPL-3.0-or-later
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {zipSync,strToU8} from 'fflate';
import {offlinePage} from '../wizard/guide.js';
const read=p=>readFileSync(p,'utf8');
const files={'index.html':read('dist-wizard/index.html')};
for(const asset of readdirSync('dist-wizard/assets'))files['assets/'+asset]=read('dist-wizard/assets/'+asset);
const html=offlinePage(files);
const pack={'Nexus.html':html,'NOTICE.md':read('NOTICE.md'),LICENSE:read('LICENSE'),'LICENSE-APACHE':read('LICENSE-APACHE'),
  'THIRD-PARTY.txt':['three','fflate'].map(name=>name+'\n'+read('node_modules/'+name+'/LICENSE')).join('\n\n'),
  'START.txt':'Open Nexus.html in a modern desktop browser. No installation needed.\nNexus.html dosyasını masaüstü tarayıcında aç. Kurulum gerekmez.\nGPL-3.0-or-later. Corresponding source and instructions: https://github.com/Biyikgokhan/nexus-kit\n'};
mkdirSync('docs/downloads',{recursive:true});
writeFileSync('dist-wizard/Nexus.html',html);
writeFileSync('docs/downloads/Nexus-Kit.zip',zipSync(Object.fromEntries(Object.entries(pack).map(([k,v])=>[k,strToU8(v)])),{level:9,mtime:new Date(2020,0,1)}));
