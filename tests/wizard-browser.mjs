// Run after npm run portable, with Playwright Chromium available.
import {readFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {unzipSync,strFromU8} from 'fflate';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
const dir='.runtime/wizard';mkdirSync(dir,{recursive:true});
try{
  for(const en of [false,true]){
    const mode=en?'en':'tr', page=await b.newPage({viewport:en?{width:390,height:844}:{width:1440,height:900},isMobile:en,hasTouch:en});
    const requests=[],errors=[];
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message);});
    page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    await page.goto(pathToFileURL('dist-wizard/Nexus.html').href+'?lang='+mode);
    const el=id=>page.locator('#'+id);
    const click=async id=>{await el(id).click();};
    const shot=async name=>{
      await page.screenshot({path:dir+'/'+mode+'-'+name+'.png',fullPage:true});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    };
    await shot('start');
    await click('sample');
    const frame=page.frameLocator('iframe');
    await frame.locator('canvas').waitFor();
    await frame.getByRole('button',{name:'Ses kartı'}).click();
    assert.match(await frame.locator('article').innerText(),/mikrofonla/);
    await click('close');
    await el('name').fill(en?'My studio':'Ses odam');
    await click('next');
    await el('sketch').setInputFiles('docs/img/after-rain.png');
    await el('photos').setInputFiles('docs/img/after-rain.png');
    await el('references').locator('canvas').waitFor();
    await click('clear');
    const r=await el('paper').boundingBox();
    await page.mouse.move(r.x+20,r.y+30);await page.mouse.down();await page.mouse.move(r.x+110,r.y+30,{steps:8});await page.mouse.up();
    await page.locator('#assistant summary').click();
    const [download]=await Promise.all([page.waitForEvent('download'),click('sheet')]);
    assert.ok(readFileSync(await download.path()).length>2000);
    await shot('plan');
    await el('reply').fill('{"items":[{"type":"table","x":0,"z":0,"label":"Desk","target":"https://bad.example"}]}');
    await click('review');assert.ok(await el('apply').isHidden());
    await el('reply').fill('{"items":[{"type":"table","x":0,"z":0,"label":"Desk"}]}');
    await click('review');await click('apply');
    await el('map').click({position:{x:100,y:70}});
    await el('story').fill('The first recording');
    await el('prop').selectOption('speaker');
    await shot('objects');
    await click('next');await shot('finish');await click('visit');
    await frame.getByRole('button',{name:'Desk'}).click();
    assert.match(await frame.locator('article').innerText(),/first recording/);
    await click('close');
    for(const id of ['download','download-source']){
      if(id==='download-source')await page.locator('[data-panel="3"] summary').click();
      const result=page.waitForEvent('download',{timeout:12000});
      await click(id);
      console.log(id,await el('message').innerText());
      const z=await result;
      const files=unzipSync(readFileSync(await z.path()));
      const backup=JSON.parse(strFromU8(files['place.json']));
      assert.ok(!files['nexus-reference.jpg']);assert.equal(backup.stories[0].prop,'speaker');
      assert.equal(backup.room.items.length,1);assert.notEqual(backup.room.items[0].x,0);
      const root=id==='download'?'':'public/';
      assert.equal(strFromU8(files[root+'nexus.json']),strFromU8(files[root+'.well-known/nexus.json']));
      assert.equal(JSON.parse(strFromU8(files[root+'nexus.json'])).links.length,1);
    }
    await page.locator('[data-step="0"]').click();
    await el('import').setInputFiles('templates/sound-room.json');
    await el('selected').selectOption('1');
    await page.getByRole('button',{name:en?'Remove product link':'Ürün bağlantısını kaldır'}).click();
    await click('next');
    assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
    console.log(mode,'offline tour, sketch, photos, suggestion, story, exports, reimport OK');
    await page.close();
  }
} finally {await b.close();}
