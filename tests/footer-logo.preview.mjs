import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const width of [1440,390]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 for(const route of ['/', '/about-us','/portfolio','/contact']){
  await p.goto('http://127.0.0.1:4187'+route,{waitUntil:'domcontentloaded'});
  const f=p.locator('footer .studio-footer-name');await f.waitFor();
  const img=f.locator('img');assert.equal(await img.getAttribute('src'),'/logo.png');
  assert.equal(await f.innerText(),'');await img.evaluate(e=>e.decode());
  assert.equal(await f.getAttribute('href'),'/');
  assert.ok(await p.locator('nav img[src="/logo.png"]').count());
  if(route==='/about-us'){await p.locator('footer').scrollIntoViewIfNeeded();await p.locator('footer').screenshot({path:'preview-footer-logo-'+width+'.png'});}
 }
 await p.close();
}
await b.close();console.log('PASS: identical header/footer logo, working home link, no text logo on four pages at desktop and mobile widths.');
