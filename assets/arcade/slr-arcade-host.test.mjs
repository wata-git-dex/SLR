import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('./slr-arcade-host.mjs',import.meta.url),'utf8');
function fixture(){
 const events={},timers=new Map(),nodes={},messages=[],navigations=[];let tick=0;
 function element(id){return nodes[id]??= {id,hidden:true,inert:false,isConnected:true,style:{},handlers:{},focus(){this.focused=true},classList:{add(){},remove(){}},addEventListener(type,fn){this.handlers[type]=fn}}}
 let frame=element('arcadeFrame');const location={origin:'https://example.test',href:'https://example.test/?view=mine',hash:'',pathname:'/',search:'?view=mine'};
 function prepareFrame(value){value.contentWindow={location:{href:'about:blank'},postMessage:(data,origin)=>messages.push({data,origin})};value.cloneNode=()=>prepareFrame({id:'arcadeFrame',handlers:{},focus(){this.focused=true},addEventListener(type,fn){this.handlers[type]=fn}});value.replaceWith=next=>{assert.ok(next.src,'destination configured before attachment');navigations.push(next.src);next.contentWindow.location.href=next.src;nodes.arcadeFrame=next;frame=next};return value}prepareFrame(frame);
 const background=element('background'),focus=element('focus');
 const document={baseURI:location.href,documentElement:{},body:{children:[background,element('arcadeOverlay')],style:{overflow:'scroll'},classList:{add(){},remove(){}}},activeElement:focus,getElementById:element,addEventListener:(type,fn)=>events['document:'+type]=fn};
 background.tagName='MAIN';element('arcadeOverlay').tagName='DIV';
 const history={pushState(state,title,url){location.hash='#arcade'},replaceState(state,title,url){location.href=url;location.hash=''}};
 const window={SLRArcadeHost:{context:()=>({owner:'slr-'+'a'.repeat(64),name:'Fixture'}),enter(){},acknowledge(){}},addEventListener:(type,fn)=>events[type]=fn};
 vm.runInNewContext(source,{URL,document,window,history,location,localStorage:{removeItem(){}},MutationObserver:class {observe(){}},setTimeout(fn,ms){timers.set(++tick,{fn,ms});return tick},clearTimeout:id=>timers.delete(id)});
 return {nodes,events,timers,messages,navigations,location,document,get frame(){return frame},
  enter(){events['document:click']({target:{closest:()=>({})},button:0,preventDefault(){}})},
  message(type,options={}){events.message({origin:location.origin,source:frame.contentWindow,data:{type},...options})},
  runTimer(ms){const entry=[...timers].find(([,t])=>t.ms===ms);assert.ok(entry);timers.delete(entry[0]);entry[1].fn()}};
}
test('lost initial readiness is recovered by bounded parent probes; foreign frames cannot open the overlay',()=>{
 const h=fixture();h.enter();assert.match(h.navigations[0],/v=0\.6\.1/);assert.equal(h.nodes.arcadeLoading.hidden,false);
 h.message('SLR_ARCADE_READY',{origin:'https://other.test'});assert.equal(h.nodes.arcadeLoading.hidden,false);
 h.message('SLR_ARCADE_READY',{source:{}});assert.equal(h.nodes.arcadeLoading.hidden,false);
 h.runTimer(3000);assert(h.messages.some(m=>m.data.type==='SLR_ARCADE_HELLO'));
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeLoading.hidden,true);assert.equal(h.timers.size,0);
});
test('cold boot, explicit module failure and retry are distinct; retry rearms the timeout and refreshes only the entry',()=>{
 const h=fixture();h.enter();h.message('SLR_ARCADE_BOOT');assert.equal(h.nodes.arcadeLoadStatus.textContent,'Loading games…');
 h.message('SLR_ARCADE_ERROR');assert.match(h.nodes.arcadeLoadStatus.textContent,/files could not load/);assert.equal(h.timers.size,0);
 h.nodes.arcadeRetry.handlers.click();assert.match(h.navigations.at(-1),/v=0\.6\.1&retry=2/);assert.equal(h.timers.size,2);
 h.runTimer(20000);assert.match(h.nodes.arcadeLoadStatus.textContent,/still loading/);
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeLoading.hidden,true);
});
test('closing cancels pending startup and late messages; a pending blank load does not close a new launch',()=>{
 const h=fixture();h.enter();h.nodes.arcadeCancel.handlers.click();assert.equal(h.timers.size,0);assert.equal(h.nodes.arcadeOverlay.hidden,true);assert.equal(h.document.body.style.overflow,'scroll');assert.equal(h.nodes.background.inert,false);
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeOverlay.hidden,true);
 h.enter();h.frame.contentWindow.location.href='about:blank';h.frame.handlers.load();assert.equal(h.nodes.arcadeOverlay.hidden,false);
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeLoading.hidden,true);
});

test('each launch and retry replaces the browsing context; stale child readiness cannot win',()=>{
 const h=fixture();const blank=h.frame;h.enter();const first=h.frame;assert.notEqual(first,blank);
 h.nodes.arcadeRetry.handlers.click();const second=h.frame;assert.notEqual(first,second);
 h.message('SLR_ARCADE_READY',{source:first.contentWindow});assert.equal(h.nodes.arcadeLoading.hidden,false);
 first.handlers.load();assert.equal(h.nodes.arcadeLoading.hidden,false);
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeLoading.hidden,true);
 h.nodes.arcadeCancel.handlers.click();h.enter();assert.notEqual(h.frame,second);
});
