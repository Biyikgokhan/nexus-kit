// Run after npm run portable. All third-party requests are intercepted.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {unzipSync,strFromU8} from 'fflate';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
const out='.runtime/experience/';mkdirSync(out,{recursive:true});
try{
for(const lang of ['tr','en']){
 const mobile=lang==='en',errors=[],external=[];
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:960},hasTouch:mobile,isMobile:mobile});
 p.setDefaultTimeout(6500);p.on('pageerror',e=>errors.push(e.message));
 let files;
 await p.route(/^https?:/,r=>{
   const u=new URL(r.request().url());
   if(u.hostname==='studio.example'){
     const path=u.pathname.slice(1)||'index.html';
     return r.fulfill({body:Buffer.from(files[path]),contentType:path.endsWith('.js')?'text/javascript':path.endsWith('css')?'text/css':'text/html'});
   }
   external.push(u.href);return r.fulfill({contentType:'text/html',body:'Player fixture'});
 });
 const el=id=>p.locator('#'+id),click=id=>el(id).click();
 const shot=async name=>{
   await p.screenshot({path:out+lang+'-'+name+'.png'});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 };
 const url=pathToFileURL('dist-wizard/Nexus.html').href+'?lang='+lang;
 await p.goto(url);
 assert.ok(await p.locator('.examples img').evaluateAll(nodes=>nodes.every(n=>n.naturalWidth>500)));
 await shot('intro');await click('pro');assert.ok(await el('dev-guide').isVisible());
 await click('simple');await click('atelier-preset');assert.equal(await el('action').inputValue(),'chime');
 await el('shop').locator('summary').click();
 await el('shop-url').fill('https://example.com/gear');
 await click('next');assert.ok(await el('visit').isHidden());
 await el('disclosure').fill('No commission');
 await click('try');
 const f=p.frameLocator('#tour iframe');
 await f.locator('#steps').waitFor();await f.locator('#choices button').first().click();
 assert.match(await f.locator('#detail').innerText(),/No commission/);
 await f.locator('#detail button').click();await click('close');
 await p.locator('[data-step="0"]').click();await click('studio-preset');
 await el('music').fill('https://example.org/bad');await click('next');
 assert.ok(await el('visit').isHidden());await el('music').fill('https://soundcloud.com/test/sets/mix');
 await click('next');await click('visit');
 await f.locator('#choices button').last().click();
 assert.ok(await f.locator('#detail button').isDisabled());await click('close');
 await p.locator('[data-step="1"]').click();await p.locator('#assistant summary').click();
 await el('wishes').fill('Walk and light a lamp');assert.match(await el('prompt').inputValue(),/Walk and light/);
 const controls={start:'walk',speed:'normal',jump:true,nearby:true};
 await el('reply').fill(JSON.stringify({controls,items:[{label:'Lamp',x:0,z:1,type:'table',action:'light',story:'The workbench'},{label:'Album',x:2,z:-1,type:'table',prop:'speaker',story:'Our music',action:'music'}]}));
 await click('review');await click('apply');
 assert.equal(await el('action').inputValue(),'music');
 await el('music').fill('https://open.spotify.com/track/0Lr4kGOYn9l83EjuK6cZFQ?si=private');
 await click('next');
 const result=p.waitForEvent('download');await click('download');
 files=unzipSync(readFileSync(await (await result).path()));
 assert.doesNotMatch(strFromU8(files['place.json']),/private/);
 assert.deepEqual(JSON.parse(strFromU8(files['place.json'])).controls,controls);
 await p.locator('[data-step="0"]').click();
 await el('import').setInputFiles({name:'place.json',mimeType:'application/json',buffer:Buffer.from(files['place.json'])});
 assert.equal(await el('start').inputValue(),'walk');assert.ok(await el('jump').isChecked());
 assert.deepEqual(external,[]);
 await p.goto('https://studio.example/');
 await el('near').waitFor();await shot('walk');
 await el('world').focus();await p.keyboard.press('e');await el('detail').locator('button').click();
 await el('world').focus();await p.keyboard.down('a');await p.waitForTimeout(240);await p.keyboard.up('a');
 await click('jump');await p.waitForTimeout(140);await shot('jump');
 await p.locator('#choices button').last().click();assert.deepEqual(external,[]);
 await el('detail').locator('button').click();await p.waitForTimeout(350);
 assert.deepEqual(external,['https://open.spotify.com/embed/track/0Lr4kGOYn9l83EjuK6cZFQ']);
 await el('detail').locator('button').click();assert.equal(await p.locator('iframe').count(),0);
 assert.deepEqual(errors,[]);await p.close();console.log(lang,'presets, AI controls, sound, movement, reimport and consent OK');
}
}finally{await b.close();}
