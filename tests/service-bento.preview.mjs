import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const [width,height] of [[1440,900],[390,844]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
 await p.goto('http://127.0.0.1:4187/services/',{waitUntil:'networkidle'});
 assert.equal(await p.locator('.service-index-row').count(),14);
 const development=p.locator('.development-bento');
 assert.equal(await development.locator('a').count(),4);
 if(width===1440){const rects=await development.locator('a').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}));assert.equal(rects[0].y,rects[1].y);assert.ok(rects[2].y>rects[1].y);assert.ok(rects[0].h>rects[1].h);assert.equal(rects[0].h,rects[3].h);}
 await development.scrollIntoViewIfNeeded();await p.screenshot({path:'preview-newral-bento-'+width+'.png'});
 for(const [label,n] of [['Development',6],['AI & Automation',3],['Design & Growth',3],['Cost Guides',2],['All services',14]]){await p.getByRole('button',{name:label,exact:true}).click();assert.equal(await p.locator('.service-index-row').count(),n);}
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.getByRole('link',{name:'Explore website development company in Delhi'}).click();await p.getByRole('heading',{name:/Website development company in Delhi/}).waitFor();
 await p.close()
}await b.close();console.log('PASS: asymmetrical development bento, 14 links, responsive groups and navigation.');
