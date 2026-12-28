import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = 'https://www.techverseai.in';
const script = await fs.readFile('public/analytics-consent.js', 'utf8');
const css = await fs.readFile('public/analytics-consent.css', 'utf8');
const browser = await chromium.launch({channel:'chrome', headless:true});
try {
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  let tagLoads=0;
  await context.route('**/*', async route => {
    const u=new URL(route.request().url());
    if(u.hostname==='www.googletagmanager.com'){tagLoads++;return route.fulfill({contentType:'application/javascript',body:''});}
    if(u.origin!==origin)return route.abort();
    if(u.pathname==='/analytics-consent.js')return route.fulfill({contentType:'application/javascript',body:script});
    if(u.pathname==='/analytics-consent.css')return route.fulfill({contentType:'text/css',body:css});
    return route.fulfill({contentType:'text/html',body:'<!doctype html><html><head><title>Test page</title><link rel="canonical" href="'+origin+'/"><link rel="stylesheet" href="/analytics-consent.css"><script defer src="/analytics-consent.js" data-measurement-id="G-7QPP11DXVE"></script></head><body><a href="https://wa.me/123" target="_blank">WhatsApp</a><button data-analytics-preferences>Manage analytics preferences</button></body></html>'});
  });
  await page.goto(origin+'/?email=test@example.invalid');
  await page.getByRole('button',{name:'Decline'}).waitFor();
  assert.equal(tagLoads,0,'No tag before consent');
  await page.getByRole('button',{name:'Decline'}).click();
  await page.reload();
  assert.equal(await page.locator('.tv-analytics-consent').count(),0);
  assert.equal(tagLoads,0,'No tag after decline');
  await page.getByRole('button',{name:'Manage analytics preferences'}).click();
  await page.getByRole('button',{name:'Allow analytics'}).click();
  await page.waitForFunction(()=>window.dataLayer?.some(x=>x[0]==='event'&&x[1]==='page_view'));
  const commands=await page.evaluate(()=>window.dataLayer.map(x=>Array.from(x)));
  assert.ok(!JSON.stringify(commands).includes('test@example.invalid'));
  assert.ok(commands.some(x=>x[0]==='config'&&x[1]==='G-7QPP11DXVE'));
  assert.ok(commands.some(x=>x[0]==='event'&&x[1]==='page_view'));
  await page.evaluate(()=>{document.dispatchEvent(new CustomEvent('techverse:analytics',{detail:'enquiry_form_submit'}));document.dispatchEvent(new CustomEvent('techverse:analytics',{detail:'discovery_call_booked'}));});
  assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x[1]==='generate_lead').length),1);
  assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x[1]==='discovery_call_booked').length),1);
  await page.getByRole('button',{name:'Manage analytics preferences'}).click();
  await page.getByRole('button',{name:'Decline'}).click();
  await page.evaluate(()=>document.dispatchEvent(new CustomEvent('techverse:analytics',{detail:'enquiry_form_submit'})));
  assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x[1]==='generate_lead').length),1);
  await page.reload();
  assert.equal(await page.locator('script[src*="googletagmanager"]').count(),0);
  console.log('PASS: consent, refusal persistence, redacted page URL, GA4 events, withdrawal; external tag mocked.');
} finally {await browser.close();}
const sitemap=await fs.readFile('dist/sitemap.xml','utf8');
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>new URL(x[1]));
for(const u of urls){
 const file=u.pathname==='/'?'dist/index.html':'dist/'+u.pathname.replace(/^\//,'').replace(/\/$/,'')+'/index.html';
 const html=await fs.readFile(file,'utf8');
 assert.equal((html.match(/data-measurement-id="G-7QPP11DXVE"/g)||[]).length,1,file);
 assert.ok(!html.includes('www.googletagmanager.com'),file);
}
assert.equal(urls.length,24);
console.log('PASS: single consent-gated tag on every sitemap page.');
