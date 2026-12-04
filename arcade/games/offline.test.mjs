import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const source=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
function worker(){const events={},cached={body:'cached response'},context={URL,Promise,Request:class {constructor(path,options){this.url=path;this.cache=options.cache}},self:{registration:{scope:'https://example.test/arcade/play/'},addEventListener:(type,fn)=>events[type]=fn},caches:{open:async()=>({addAll:async list=>{context.assets=list.map(r=>r.url);context.reloadAssets=list.every(r=>r.cache==='reload')},match:async()=>cached}),keys:async()=>[],match:async()=>cached},fetch:()=>{throw Error('offline')}};vm.runInNewContext(source,context);return {events,context,cached}}
test('Offline installation includes every referenced local application module',async()=>{const {events,context}=worker();let result;events.install({waitUntil:p=>result=p});await result;assert.ok(context.reloadAssets);assert.ok(context.assets.some(a=>a.startsWith('./runtime.mjs?')));assert.equal(context.assets.filter(a=>a.includes('.mjs')).length,1);for(const asset of context.assets)assert.ok(existsSync(fileURLToPath(new URL('../'+asset,import.meta.url))),asset)});
test('Arcade worker never intercepts other app routes or write requests',()=>{const {events}=worker();for(const [url,method] of [['https://example.test/','GET'],['https://example.test/api/rating','POST'],['https://other.test/arcade/play/app.mjs','GET'],['https://example.test/arcade/play/new-score','POST']]){let intercepted=false;events.fetch({request:{url,method},respondWith:()=>intercepted=true});assert.equal(intercepted,false)}});
test('A cached game module is returned while network access is unavailable',async()=>{const {events,cached}=worker();let response;events.fetch({request:{url:'https://example.test/arcade/play/app.mjs',method:'GET'},respondWith:p=>response=p});assert.deepEqual(await response,cached)});

test('Worker activates an update only after the explicit idle-update message',()=>{const {events,context}=worker();let activated=0;context.self.skipWaiting=()=>activated++;events.message({data:{type:'other'}});assert.equal(activated,0);events.message({data:{type:'ACTIVATE_WHEN_IDLE'}});assert.equal(activated,1)});
test('offline cache includes the exact versioned entry module graph',async()=>{
 const {events,context}=worker();let pending;events.install({waitUntil:p=>pending=p});await pending;
 const base=new URL('../',import.meta.url),assets=new Set(context.assets.map(path=>new URL(path,base).href));
 for(const asset of context.assets){
  const url=new URL(asset,base);if(!url.pathname.endsWith('.mjs'))continue;
  const text=readFileSync(fileURLToPath(url),'utf8');
  for(const match of text.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g))if(match[1].startsWith('.'))assert(assets.has(new URL(match[1],url).href),'Offline dependency missing: '+match[1]);
 }
});

test('the entry imports the exact offline runtime and the bundle has no network module dependencies',async()=>{
 const {events,context}=worker();let pending;events.install({waitUntil:p=>pending=p});await pending;
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const entry=html.match(/import\('([^']+)'\)/)[1];assert(context.assets.includes(entry));
 const runtime=readFileSync(new URL('../'+entry,import.meta.url),'utf8');
 assert(!/\bimport\s*\(/.test(runtime));assert(!/\bfrom\s*['"]\./.test(runtime));
});
