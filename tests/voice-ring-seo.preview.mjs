import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const [width,height] of [[1440,900],[390,844]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4187/ai-agent-development-company-india/',{waitUntil:'networkidle'});
 await p.getByRole('heading',{name:'AI Agents & Voice Automation',exact:true}).waitFor();
 assert.match(await p.title(),/AI Agent & Voice Agent Development in India/);
 await p.locator('.service-ring-visual canvas').first().waitFor();
 await p.getByRole('button',{name:'Customer support',exact:true}).click();
 await p.getByRole('button',{name:'Play sample conversation',exact:true}).click();
 await p.getByText('Simulated response',{exact:true}).waitFor({timeout:10000});
 await p.getByText('Sample complete',{exact:true}).first().waitFor({timeout:10000});
 await p.getByText('I can help with that.',{exact:false}).waitFor();
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator('.voice-demo').scrollIntoViewIfNeeded();await p.screenshot({path:'preview-voice-ring-'+width+'.png'});
 await p.goto('http://127.0.0.1:4187/website-development-cost-delhi/',{waitUntil:'networkidle'});
 await p.getByRole('heading',{name:'Website Project Pricing',exact:true}).waitFor();assert.match(await p.title(),/Website Development Cost in Delhi/);
 assert.ok(!(await p.locator('main').innerText()).toLowerCase().includes('website development cost in delhi'));
 await p.goto('http://127.0.0.1:4187/app-development-cost-india/',{waitUntil:'networkidle'});await p.getByRole('heading',{name:'Mobile App Project Pricing',exact:true}).waitFor();assert.match(await p.title(),/App Development Cost in India/);
 assert.ok(!(await p.locator('main').innerText()).toLowerCase().includes('app development cost in india'));
 assert.deepEqual(errors,[]);await p.close();
}
await b.close();console.log('PASS: animated Voice Ring, selectable scenarios, simulated replies, clean visitor headings and retained metadata.');
