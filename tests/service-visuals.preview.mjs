import assert from 'node:assert/strict';import {chromium} from 'playwright';
const browser=await chromium.launch({channel:'chrome',headless:true});
for(const width of [1440,390]){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
await p.goto('http://127.0.0.1:4187/services/');await p.locator('.service-bento-card').last().waitFor();
assert.equal(await p.locator('.service-bento-card .service-visual').count(),10);
for(const img of await p.locator('.service-bento-card img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(e=>e.decode());assert.ok(await img.evaluate(e=>e.naturalWidth>0))}
assert.equal(await p.locator('.service-bento-card svg').count(),0);
await p.goto('http://127.0.0.1:4187/website-development-company-delhi/');
await p.locator('.service-faq summary').first().click();assert.equal(await p.locator('.service-faq details[open]').count(),1);
assert.equal(await p.locator('.related-card').count(),3);
for(const img of await p.locator('.related-card img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(e=>e.decode());assert.ok(await img.evaluate(e=>e.naturalWidth>0))}
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
await p.goto('http://127.0.0.1:4187/ai-agent-development-company-india/');
assert.equal(await p.getByText(/interface inspired by/i).count(),0);
assert.ok(await p.locator('.service-editorial-work article').first().evaluate(e=>e.getBoundingClientRect().width<=420));
await p.close();
}await browser.close();console.log('PASS: all ten service visuals load, FAQs expand, related cards load, mobile layout, compact portfolio and credit removal.');
