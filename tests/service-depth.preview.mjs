import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const width of [1440,390]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4187/services/',{waitUntil:'networkidle'});
 await p.locator('.depth-field[data-ready="true"]').waitFor({timeout:15000});
 assert.equal(await p.locator('h1').count(),1);assert.equal(await p.locator('h1').textContent(),'Web, App and AI Development Services');
 assert.equal(await p.getByText('Explore website and mobile development, AI agents, workflow automation, SaaS, design, SEO and branding from Techverse AI in New Delhi.',{exact:true}).count(),0);
 const hero=await p.locator('.services-depth-hero').boundingBox(), title=await p.locator('h1').boundingBox(),btn=await p.locator('.services-depth-copy a').boundingBox();
 assert.ok(Math.abs(hero.width-width)<2);assert.ok(Math.abs(hero.y)<2);const nav=await p.locator('header#top').boundingBox();assert.ok(nav.y>=hero.y-1 && nav.y+nav.height<hero.y+hero.height);assert.ok(Math.abs(hero.x)<9);assert.ok(Math.abs(hero.x+hero.width/2-title.x-title.width/2)<2);assert.ok(Math.abs(hero.x+hero.width/2-btn.x-btn.width/2)<2);
 assert.equal(await p.locator('.services-depth-copy a').getAttribute('href'),'/contact');
 await p.locator('.services-depth-hero').screenshot({path:'work-import/depth-hero-'+width+'.png'});
 const mobile=p.getByRole('link',{name:'Explore Mobile Apps'});await mobile.locator('img').scrollIntoViewIfNeeded();await mobile.locator('img').evaluate(e=>e.decode());assert.match(await mobile.locator('img').getAttribute('src'),/freshcart-concept/);
 const saas=p.getByRole('link',{name:'Explore Custom SaaS & APIs'}); const im=saas.locator('img');await im.scrollIntoViewIfNeeded();await im.evaluate(e=>e.decode());assert.equal(await im.evaluate(e=>getComputedStyle(e).objectFit),'contain');
 const workflow=p.getByRole('link',{name:'Explore Business Workflow Automation'});await workflow.scrollIntoViewIfNeeded();await workflow.locator('img').evaluate(e=>e.decode());assert.match(await workflow.locator('img').getAttribute('src'),/n8n-workflow-concept/);
 await workflow.screenshot({path:'work-import/workflow-card-'+width+'.png'});
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(errors.length,0,errors.join('; '));await p.close();
}
const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto('http://127.0.0.1:4187/services/');await p.locator('.depth-field[data-ready="true"]').waitFor();await p.waitForTimeout(2500);await p.locator('.services-depth-hero').screenshot({path:'work-import/depth-hero-motion.png'});await p.close();await b.close();console.log('PASS: exact Depth Field ready; centered heading and CTA; n8n image; uncropped SaaS; desktop/mobile and reduced motion.');
