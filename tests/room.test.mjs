// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,readFileSync,existsSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {buildRoom} from '../lib/room.mjs';
import {validateManifest,manifestFrom,safeUrl} from '../lib/manifest.mjs';
import {clearAt,entrance,step} from '../templates/site/src/walk.js';
import {publicPlace} from '../templates/site/src/place.js';
import {checkProject} from '../lib/check.mjs';
const example=JSON.parse(readFileSync(new URL('../templates/sound-room.json',import.meta.url)));
const root=mkdtempSync(join(tmpdir(),'nexus-room-'));
const read=(dir,file)=>readFileSync(join(dir,file),'utf8');

test('a short draft defaults to a private preview and dry run creates nothing',async()=>{
  const dir=join(root,'dry');
  const r=await buildRoom({name:'Clay',description:'Tea cup',room:{items:[]}},dir,true);
  assert.equal(r.previewOnly,true);
  assert.equal(r.manifest.url,'https://preview.invalid/');
  assert.deepEqual(r.manifest.room,{width:8,depth:6,items:[]});
  assert.equal(existsSync(dir),false);
});

test('both outputs retain independent stories and only the public portal, including after rebuild',async()=>{
  const dir=join(root,'room');
  const p=structuredClone(example);
  const secret='PRIVATE_FIXTURE';
  Object.assign(p,{address:secret,coordinates:{latitude:12,longitude:20},extensions:{other:secret},photos:['data:image/png;base64,AAAA']});
  p.stories[1].product.note=secret;
  p.description+=' $& $\' $` </script>';
  const result=await buildRoom(p,dir);
  assert.deepEqual(result.check.findings.map(f=>f.rule),['report']);
  const html=read(dir,'dist/index.html');
  assert.equal(JSON.parse(html.match(/id="nexus-place-data"[^>]*>(.*?)<\/script>/s)[1]).description,p.description);
  const data=read(dir,'dist/nexus.json');
  for(const path of ['dist/.well-known/nexus.json','public/nexus.json','public/.well-known/nexus.json']) assert.equal(read(dir,path),data);
  for(const content of [html,data,read(dir,'place.json'),read(dir,'dist/place.json')]) {
    assert.ok(!content.includes(secret)); assert.ok(!content.includes('base64,AAAA'));
  }
  const manifest=JSON.parse(data);
  assert.equal(manifest.coordinates,null);
  assert.equal(manifest.protocol,'nexus-interlink/0.2');
  assert.deepEqual(validateManifest(manifest),[]);
  assert.deepEqual(manifest.links,[{object:'KG Atelier',relation:'portal',url:'https://biyikgokhan.com/'}]);
  assert.ok(!data.includes('audio-interface'));
  const draft=JSON.parse(read(dir,'place.json'));
  assert.deepEqual(draft.links,[]);
  assert.equal(draft.stories[1].product.url,'https://example.com/audio-interface');
  assert.deepEqual(manifestFrom(manifest).links,manifest.links);
  execFileSync(process.execPath,['scripts/manifest.mjs'],{cwd:dir});
  assert.deepEqual(JSON.parse(read(dir,'public/nexus.json')).links,manifest.links);
  writeFileSync(join(dir,'place.json'),'owner edit');
  await assert.rejects(buildRoom(example,dir),{code:'EEXIST'});
  assert.equal(read(dir,'place.json'),'owner edit');
});

test('invalid product, object and named links fail before writing',async()=>{
  for (const value of ['javascript:bad','http://bad.test','https://user:pass@test.example','https://@test.example','https:bad','https://bad.test/ a','https://bad.test/'+'a'.repeat(500),['https://array.example']]) {
    assert.equal(safeUrl(value),null);
    for (const edit of [p=>p.stories[1].product.url=value,p=>p.room.items[3].target=value,p=>p.links.push({url:value})]) {
      const p=structuredClone(example); edit(p);
      await assert.rejects(buildRoom(p,join(root,'bad'),true),/HTTPS/);
    }
  }
  assert.equal(safeUrl('https://shop.example?x=y'),'https://shop.example/?x=y');
});

test('stories require matching ids, a disclosure and a separate destination',()=>{
  for(const edit of [p=>p.stories[1].product.disclosure=' ',p=>p.stories[1].id='missing',
    p=>p.stories.push(p.stories[0]),p=>p.room.items[1].target='https://studio.example/']) {
    const p=structuredClone(example);edit(p);assert.throws(()=>publicPlace(p));
  }
});

test('walking stops before a desk, room edge or blocked entrance',()=>{
  const room=example.room,start=entrance(room);
  assert.ok(clearAt(room,start.x,start.z));
  const end=step(room,start,0,8);
  assert.ok(end.z>.23 && end.z<.31);
  const edge=step(room,start,Math.PI/2,10);
  assert.ok(edge.x>=-room.width/2+.3);
  const items=[-1,0,1].flatMap(z=>[-.7,.7].map(x=>({type:'table',x,z})));
  assert.equal(entrance({width:3,depth:3,items}),undefined);
});

test('check reports malformed lists and null manifests as red without exceptions',()=>{
  const dir=join(root,'malformed');
  mkdirSync(join(dir,'public'),{recursive:true});
  for(const value of [null,{links:{},room:{items:{}}},{links:[null],room:{items:[null]}}]){
    const path=join(dir,'public/nexus.json');
    writeFileSync(path,JSON.stringify(value));
    assert.equal(checkProject(dir).status,'red');
  }
});

test('invalid drafts cannot create a room from null coordinates or empty text',async()=>{
  const p=structuredClone(example);
  p.room.items[0].x=null;
  await assert.rejects(buildRoom(p,root,true),/numeric/);
  await assert.rejects(buildRoom({...example,description:' '},root,true),/description/);
  assert.throws(()=>manifestFrom({...example,links:[{url:'https://a.example',target:'https://b.example'}]}),/Conflicting/);
});
