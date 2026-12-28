import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const [width,height] of [[1440,900],[390,844]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
 await p.goto('http://127.0.0.1:4187/services/',{waitUntil:'networkidle'});
 assert.equal(await p.locator('.service-index-row').count(),14);
 assert.equal(await p.getByText('Related project work',{exact:true}).count(),0);
 assert.equal(await p.getByText('View portfolio',{exact:true}).count(),0);
 await p.screenshot({path:'preview-directory-editorial-'+width+'.png'});
 for(const [label,count] of [['Development',6],['AI & Automation',3],['Design & Growth',3],['Cost Guides',2],['All services',14]]){
  await p.getByRole('button',{name:label,exact:true}).click();
  assert.equal(await p.locator('.service-index-row').count(),count);
 }
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.getByRole('button',{name:'Design & Growth',exact:true}).click();
 await p.getByRole('link',{name:/Explore brand identity design services/i}).click();
 await p.locator('.service-brand-grid').waitFor();
 assert.equal(await p.locator('.service-brand-grid figure').count(),5);
 assert.equal(await p.locator('.service-work-grid').count(),0);
 assert.equal(await p.locator('video source').getAttribute('src'),'/service-work/motion-mark.mp4');
 for(const img of await p.locator('.service-brand-grid img').all()) await img.evaluate(x=>x.decode());
 await p.locator('.service-brand-grid').scrollIntoViewIfNeeded();await p.screenshot({path:'preview-brand-editorial-'+width+'.png'});
 await p.getByRole('button',{name:'Enlarge Hatch'}).click();
 await p.locator('dialog[open]').waitFor();
 await p.screenshot({path:'preview-brand-modal-'+width+'.png'});
 await p.keyboard.press('Escape');await p.locator('dialog[open]').waitFor({state:'hidden'});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.goto('http://127.0.0.1:4187/website-development-company-delhi/',{waitUntil:'networkidle'});
 await p.getByRole('button',{name:'Preview Dyu Solar'}).click();await p.locator('dialog[open]').waitFor();await p.getByRole('button',{name:'Close preview'}).click();
 await p.close();
}
await b.close();console.log('PASS: 14 service links and category counts, no redundant portfolio block, all five branding files, image zoom and responsive layout.');
