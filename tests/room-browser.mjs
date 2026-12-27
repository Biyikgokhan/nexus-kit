// SPDX-License-Identifier: GPL-3.0-or-later
// Optional smoke test. Start the sound-room preview on loopback first.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH, args:['--enable-unsafe-swiftshader']});
const base='http://127.0.0.1:'+(Number(process.env.PORT)||5195);
const target='https://biyikgokhan.com/';
mkdirSync('.runtime/proof',{recursive:true});
try {
  for(const mode of ['desktop','mobile','no-webgl','no-js']) {
    const mobile=mode==='mobile';
    const context=await browser.newContext({
      viewport:mobile?{width:390,height:844}:{width:1280,height:800},
      hasTouch:mobile,isMobile:mobile,javaScriptEnabled:mode!=='no-js',reducedMotion:'reduce'
    });
    const requests=[], errors=[];
    await context.route('**/*',async route=>{
      const url=route.request().url();
      if(new URL(url).origin===base) return route.continue();
      requests.push(url);
      if(url===target) return route.fulfill({contentType:'text/html',body:'<title>Portal test destination</title>'});
      return route.abort();
    });
    if(mode==='no-webgl') await context.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
    const page=await context.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base);
    const button=name=>page.getByRole('button',{name,exact:true});
    const link=page.getByRole('link',{name:/KG Atelier · biyikgokhan.com/});
    assert.equal(await page.title(),'Yağmurdan Sonra');
    assert.equal(await link.getAttribute('href'),target);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if (mode!=='no-js') {
      if (mode==='no-webgl') assert.match(await page.getByRole('status').innerText(),/3B açılamadı/);
      else {
        await page.locator('canvas').waitFor();
        await page.screenshot({path:'.runtime/proof/'+mode+'.png',fullPage:true});
        if (!mobile) {
          await page.mouse.click(454,462);
          assert.match(await page.locator('article').innerText(),/mikrofonla/);
          await page.mouse.click(642,419);
          assert.match(await page.locator('article').innerText(),/İstanbul/);
        }
        await button('İçeri gir').click();
        if(mobile) {await button('İleri').tap();await button('Sola dön').tap();}
        else {await page.keyboard.press('ArrowUp');await page.keyboard.press('a');}
        assert.match(await page.getByRole('status').innerText(),/WASD/);
        await page.screenshot({path:'.runtime/proof/'+mode+'-walk.png',fullPage:true});
        await button('Genel bakış').click();
      }
      if (mobile) await button('Ses kartı').tap();
      else {await button('Ses kartı').focus();await page.keyboard.press('Enter');}
      const story=page.locator('article'), product=story.getByRole('link');
      assert.match(await story.innerText(),/Ürün bağlantısı.*komisyon yok/);
      assert.equal(await product.getAttribute('href'),'https://example.com/audio-interface');
      assert.match(await product.getAttribute('rel'),/noopener noreferrer/);
      assert.equal(await product.getAttribute('referrerpolicy'),'no-referrer');
      await page.screenshot({path:'.runtime/proof/'+mode+'-story.png',fullPage:true});
      await page.getByRole('combobox').selectOption('en');
      assert.match(await story.innerText(),/Product link/);
      await button('KG Atelier').click();
      assert.equal(await product.getAttribute('href'),target);
      assert.deepEqual(requests,[]);
      await product.click();
    } else await link.click();
    await page.waitForURL(target);
    assert.deepEqual(requests,[target]);
    assert.deepEqual(errors,[]);
    console.log(mode,'OK',page.url(),'(intercepted)');
    await context.close();
  }
} finally {await browser.close();}
