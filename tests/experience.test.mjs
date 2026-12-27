import test from 'node:test';
import assert from 'node:assert/strict';
import {player,controlsFor} from '../templates/site/src/experience.js';
import {motion,clearAt,step,nearest} from '../templates/site/src/walk.js';
import {suggestion,assistantBrief} from '../wizard/guide.js';
import {requestLayout} from '../wizard/provider.mjs';
import {starterFiles} from '../lib/starter.mjs';

const desk={type:'table',x:0,z:0,label:'Music desk',id:'desk'};
const room={width:8,depth:6,items:[desk]};
const controls={start:'walk',speed:'fast',nearby:true,jump:true};
const url='https://open.spotify.com/playlist/1234567890123456789012';
test('music accepts only public canonical links and drops tracking',()=>{
  assert.equal(player(url+'?si=TRACK').url,url);
  assert.equal(player('https://open.spotify.com/intl-tr/playlist/1234567890123456789012').src,url.replace('/playlist','/embed/playlist'));
  assert.match(player('https://soundcloud.com/artist/sets/summer/').src,/^https:\/\/w\.soundcloud\.com\/player\//);
  for(const v of ['https://soundcloud.com/a/b?secret_token=t','https://soundcloud.com/a/b/s-secret','https://soundcloud.com/a/../b','https://soundcloud.com@other.org/a/b','https://open.spotify.com/track/1','javascript:alert(1)',url.replace('.com/','.com.example/'),null,{}])assert.throws(()=>player(v));
});
test('AI interaction suggestions stay declarative and links are supplied by the owner',()=>{
  const item={...desk,story:'Drums',prop:'speaker',action:'music'};
  const proposal=(o,c=controls)=>suggestion(JSON.stringify({controls:c,items:[o]}),8,6);
  assert.equal(proposal(item).stories[0].action,'music');
  assert.deepEqual(proposal(item).controls,controls);
  for(const extra of [{action:'eval'},{music:url},{script:'javascript'},{story:'<iframe>'},{prop:'unknown'}])assert.throws(()=>proposal({...item,...extra}));
  assert.throws(()=>controlsFor({jump:'true'}));assert.throws(()=>controlsFor({speed:'infinite'}));
  assert.match(assistantBrief({name:'Tea',wishes:'A light switch',room}),/A light switch/);
});
test('public place keeps interactions, never forwards them into the interlink manifest',()=>{
  const data={name:'Demo',description:'Test',kind:'studio',url:'https://demo.example/',room,controls:{...controls,key:'PRIVATE'},stories:[{id:'desk',action:'music',music:url+'?si=PRIVATE',text:'Listen',prop:'speaker'}]};
  const files=starterFiles(data,{'package.json':'{}'});
  const p=JSON.parse(files['place.json']);assert.deepEqual(p.controls,controls);assert.equal(p.stories[0].music,url);
  assert.doesNotMatch(files['place.json'],/PRIVATE/);
  assert.doesNotMatch(files['public/nexus.json'],/spotify|controls|stories/);
  assert.equal(starterFiles(p,{'package.json':'{}'})['place.json'],files['place.json']);
});
test('first person walking slides along walls, normalizes diagonals and lands',()=>{
  const b={x:0,z:2,yaw:0};
  const a=motion(room,b,{forward:1},.05),d=motion(room,b,{side:1,forward:1},.05);
  assert.ok(Math.abs(Math.hypot(d.x,d.z-2)-(2-a.z))<1e-6);
  assert.ok(motion(room,b,{forward:1,run:true},.05).z<a.z);
  const wall=step(room,{x:3.69,z:1},-Math.PI/4,2);
  assert.ok(wall.z<0&&clearAt(room,wall.x,wall.z));
  let body=motion(room,b,{jump:true},.04);
  assert.ok(body.height>0);
  for(let k=0;k<75;k++)body=motion(room,body,{forward:1},.04);
  assert.equal(body.height,0);assert.ok(body.z>=.64);
  assert.equal(nearest(room,[desk],body),desk);
  assert.equal(nearest(room,[],body),undefined);
});
test('local Ollama sends only to loopback without keys and needs no cloud provider',async()=>{
  const result=await requestLayout('local','table','data:image/jpeg;base64,QQ==',{NEXUS_OLLAMA_MODEL:'local-vision',NEXUS_OPENAI_KEY:'PRIVATE'},async(url,options)=>{
    if(url==='http://127.0.0.1:11434/api/show')return {ok:true,json:async()=>({capabilities:['vision']})};
    assert.equal(url,'http://127.0.0.1:11434/api/chat');assert.equal(options.redirect,'error');
    assert.doesNotMatch(JSON.stringify(options),/PRIVATE|Authorization/);
    assert.deepEqual(JSON.parse(options.body).messages[0].images,['QQ==']);
    return {ok:true,json:async()=>({message:{content:'OK'}})};
  });
  assert.equal(result,'OK');
  await assert.rejects(requestLayout('local','desk','',{NEXUS_OLLAMA_MODEL:'alias'},async()=>({ok:true,json:async()=>({remote_host:'remote.example'})})),/installed/);
  await assert.rejects(requestLayout('local','desk','',{NEXUS_OLLAMA_MODEL:'test:cloud'}));
});
