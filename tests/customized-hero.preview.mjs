import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const width of [1440,390]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 await p.goto('http://127.0.0.1:4187/customized',{waitUntil:'domcontentloaded'});
 await p.getByRole('heading',{name:/Customized Development From Scratch/}).waitFor();
 assert.equal(await p.locator('img[src="/common/object1.png"],img[src="/common/object2.png"]').count(),0);
 assert.equal(await p.getByText('Develop it Once',{exact:false}).count(),0);
 assert.equal(await p.getByText('We transform your unique ideas',{exact:false}).count(),1);
 const hero=await p.locator('.customized-hero').boundingBox();
 assert.ok(hero.height<460);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.screenshot({path:'preview-customized-simple-'+width+'.png'});
 assert.equal(await p.locator('h3').count(),7);
 await p.getByRole('button',{name:'Websites',exact:true}).click();assert.equal(await p.locator('h3').count(),5);
 await p.getByRole('button',{name:'Applications',exact:true}).click();assert.equal(await p.locator('h3').count(),2);
 await p.close();
}
await b.close();console.log('PASS: compact customized hero, removed decorations/ticker, preserved text and 7/5/2 filters.');
