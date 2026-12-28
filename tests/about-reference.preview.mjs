import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const [width,height] of [[1440,900],[390,844]]){
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
await p.goto('http://127.0.0.1:4187/',{waitUntil:'domcontentloaded'});
await p.getByRole('link',{name:/Read our story/}).click();
await p.getByRole('heading',{name:/We design it.*We build it/s}).waitFor();
assert.equal(new URL(p.url()).pathname,'/about-us');
assert.equal(await p.locator('.about-values-grid article').count(),4);
assert.equal(await p.locator('main img').count(),1);
assert.equal(await p.locator('main img').getAttribute('src'),'/about/studio-blueprint.svg');
await p.locator('main img').evaluate(img=>img.decode());
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
await p.screenshot({path:'preview-about-reference-'+width+'.png'});
await p.getByRole('link',{name:'Discover our story'}).click();
assert.equal(new URL(p.url()).hash,'#bootstrapped');
await p.locator('.about-new-values').scrollIntoViewIfNeeded();
await p.screenshot({path:'preview-about-values-'+width+'.png'});
await p.close()
}await b.close();console.log('PASS: unique About page, original illustration loaded, no personal photos, linked story, four values and no overflow on desktop/mobile.');
