import assert from 'node:assert/strict';
import {createServer} from 'vite';
process.env.VITE_SUPABASE_URL='https://contact-preview.example.test';
process.env.VITE_SUPABASE_PUBLISHABLE_KEY='preview-test-key';
const original=globalThis.fetch;const rows=[];const seen=[];
globalThis.fetch=async(input,init)=>{const req=new Request(input,init);const url=new URL(req.url);assert.equal(url.hostname,'contact-preview.example.test');assert.equal(url.pathname,'/rest/v1/contact_queries');seen.push(req.method);if(req.method==='POST'){assert.ok(!(req.headers.get('prefer')||'').includes('return=representation'));assert.equal(url.searchParams.has('select'),false);const row=await req.json();rows.push({...row,id:'mock-id',date:'2026-12-28T00:00:00Z',status:'new'});return new Response(null,{status:201});}if(req.method==='GET')return new Response(JSON.stringify(rows),{status:200,headers:{'content-type':'application/json'}});throw Error('Unexpected mock request');};
const vite=await createServer({configFile:false,envFile:false,server:{middlewareMode:true,hmr:false},appType:'custom'});
try{
 const {saveQuery,getStoredQueries}=await vite.ssrLoadModule('/src/services/queryService.ts');
 await saveQuery({name:' Example ',phone:'0000000000',email:'test@example.invalid',subject:'Website',message:'Mock test only',source:'Contact Us Page'});
 assert.equal(rows[0].name,'Example');assert.equal(rows[0].source,'Contact Us Page');
 const adminRows=await getStoredQueries();
 assert.equal(adminRows[0].subject,'Website');assert.deepEqual(seen,['POST','GET']);
 console.log('PASS: isolated mock inserts into contact_queries without SELECT; same existing admin retrieval reads inserted mock record. No live database access.');
}finally{await vite.close();globalThis.fetch=original;}
