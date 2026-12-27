import test from 'node:test';
import assert from 'node:assert/strict';
import {assistantBrief,parseLayout,fromPlan,offlinePage} from '../wizard/guide.js';
import {requestLayout,localAssistant} from '../wizard/provider.mjs';
import {Readable} from 'node:stream';

test('sketch taps translate to centered metres and stay within bounds',()=>{
  assert.deepEqual(fromPlan(.5,.5,8,6),{x:0,z:0});
  assert.deepEqual(fromPlan(-1,2,8,6),{x:-4,z:3});
  assert.deepEqual(fromPlan(.25,.75,6,4),{x:-1.5,z:1});
});
test('the chat brief leaves out private files, site identifiers and links',()=>{
  const brief=assistantBrief({language:'en',name:'Clay',description:'Tea',url:'PRIVATE',room:{width:6,depth:4,items:['PRIVATE']},photos:['PRIVATE']});
  assert.ok(!brief.includes('PRIVATE'));assert.match(brief,/Clay/);
});
test('layout suggestions cannot introduce a site identity, private fields or links',()=>{
  const item={type:'seat',x:1,z:1,label:'My chair'};
  const valid=JSON.stringify({url:'PRIVATE',links:[{}],room:{items:[{...item,note:'PRIVATE'}]}});
  const result=parseLayout('```json\n'+valid+'\n```',6,5);
  assert.deepEqual(result,[{...item,id:'plan-0',target:''}]);
  for(const props of [{x:9},{x:null},{type:'script'},{target:'https://example.org'},{product:{}},{label:'<img>'}]){
    assert.throws(()=>parseLayout(JSON.stringify({items:[{...item,...props}]}),6,5));
  }
  assert.throws(()=>parseLayout('bad',6,5));
});
test('provider adapters send only a bounded local brief and optional JPEG to their own host',async()=>{
  for(const id of ['openai','anthropic']){
    const prefix='NEXUS_'+id.toUpperCase(),env={[prefix+'_KEY']:'fixture',[prefix+'_MODEL']:'vision'};
    let calls=0;
    const send=async(url,opts)=>{
      assert.equal(url,id==='openai'?'https://api.openai.com/v1/responses':'https://api.anthropic.com/v1/messages');
      assert.equal(opts.redirect,'error');assert.ok(!opts.body.includes('fixture'));
      assert.match(opts.body,/QUJD/);calls++;
      const content=[{text:'layout'}];
      return {ok:true,json:async()=>id==='openai'?{output:[{content}]}:{content}};
    };
    assert.equal(await requestLayout(id,'desk','data:image/jpeg;base64,QUJD',env,send),'layout');
    await assert.rejects(requestLayout(id,'desk','https://example.org',env,send));
    assert.equal(calls,1);
  }
});
test('local helper rejects unsolicited requests and requires consent',async()=>{
  let handler,calls=0;
  localAssistant({},()=>{calls++;}).configureServer({middlewares:{use(path,f){handler=f;}}});
  for(const origin of ['https://other.example','http://127.0.0.1:5195']){
    const req=Readable.from(['{"provider":"openai"}']);
    req.method='POST';req.headers={'content-type':'application/json','x-nexus-local':'1',host:'127.0.0.1:5195',origin};
    const res={setHeader(){},end(){}};
    await handler(req,res);assert.equal(res.statusCode,origin.startsWith('https')?403:400);
  }
  assert.equal(calls,0);
});
test('offline packager requires both bundled assets',()=>{
  assert.throws(()=>offlinePage({'index.html':'<div></div>'}));
});
