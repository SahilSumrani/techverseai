import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const [width,height] of [[1440,900],[390,844]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
 await p.goto('http://127.0.0.1:4187/',{waitUntil:'domcontentloaded'});
 await p.getByRole('link',{name:/Read our story/}).click();
 await p.getByRole('heading',{name:/We turn ideas into digital products/}).waitFor();
 assert.equal(new URL(p.url()).pathname,'/about-us');
 assert.equal(await p.locator('.about-process-grid article').count(),4);
 assert.equal(await p.locator('main img').count(),0);
 assert.equal(await p.locator('#bootstrapped').count(),1);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.screenshot({path:'preview-about-simple-'+width+'.png',fullPage:true});
 await p.getByRole('link',{name:'Explore our work'}).click();
 assert.equal(new URL(p.url()).pathname,'/portfolio');
 await p.goto('http://127.0.0.1:4187/about-us');
 await p.getByRole('link',{name:'Get in touch',exact:true}).first().click();
 assert.equal(new URL(p.url()).pathname,'/contact');
 await p.close();
}
await b.close(); console.log('PASS: simple photo-free About page, story, process, portfolio/contact links and responsive layout.');
