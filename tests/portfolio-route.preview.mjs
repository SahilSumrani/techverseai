import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
const base='http://127.0.0.1:4187';
const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
await p.goto(base+'/',{waitUntil:'networkidle'});await p.getByRole('link',{name:'Portfolio',exact:true}).first().click();
await p.getByRole('heading',{name:'Our Top Projects',exact:true}).waitFor();assert.equal(new URL(p.url()).pathname,'/portfolio');
assert.deepEqual(await p.locator('.portfolio-counts dd').allTextContents(),['7','5','2']);
for(const [label,n] of [['All Work',7],['Websites',5],['Apps',2],['All Work',7]]){await p.getByRole('button',{name:label,exact:true}).click();assert.equal(await p.locator('#work article').count(),n)}
await p.getByRole('button',{name:'View details for Dyu Solar'}).click();assert.equal(await p.locator('dialog').evaluate(e=>e.open),true);await p.keyboard.press('Escape');
await p.reload({waitUntil:'networkidle'});await p.getByRole('heading',{name:'Our Top Projects',exact:true}).waitFor();
await p.locator('#work article img').first().evaluate(img=>img.decode());await p.screenshot({path:'preview-portfolio-desktop.png'});
const m=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});await m.goto(base+'/',{waitUntil:'networkidle'});await m.getByRole('button',{name:'Toggle Navigation Menu'}).click();await m.getByRole('link',{name:'Portfolio',exact:true}).first().click();await m.getByRole('heading',{name:'Our Top Projects',exact:true}).waitFor();assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);await m.getByRole('button',{name:'Apps',exact:true}).click();assert.equal(await m.locator('#work article').count(),2);await m.getByRole('button',{name:'All Work',exact:true}).click();await m.evaluate(()=>window.scrollTo(0,0));await m.screenshot({path:'preview-portfolio-mobile.png'});
await b.close(); console.log('PASS: desktop and mobile navbar Portfolio link, route reload, counters 7/5/2, tab filters, modal, no overflow.');
