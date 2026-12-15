import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('./slr-arcade-host.mjs',import.meta.url),'utf8');
function fixture(){
 const events={},timers=new Map(),nodes={},messages=[],navigations=[];let tick=0;
 function element(id){return nodes[id]??= {id,hidden:true,inert:false,isConnected:true,style:{},handlers:{},dataset:{},setAttribute(k,v){this[k]=v},querySelector(){return null},focus(){this.focused=true},classList:{add(){},remove(){}},addEventListener(type,fn){this.handlers[type]=fn}}}
 let frame=element('arcadeFrame');const location={origin:'https://example.test',href:'https://example.test/?view=mine',hash:'',pathname:'/',search:'?view=mine'};
 function prepareFrame(value){value.contentWindow={location:{href:'about:blank'},postMessage:(data,origin)=>messages.push({data,origin})};value.cloneNode=()=>prepareFrame({id:'arcadeFrame',handlers:{},focus(){this.focused=true},addEventListener(type,fn){this.handlers[type]=fn}});value.replaceWith=next=>{assert.ok(next.src,'destination configured before attachment');navigations.push(next.src);next.contentWindow.location.href=next.src;nodes.arcadeFrame=next;frame=next};return value}prepareFrame(frame);
 const background=element('background'),focus=element('focus');
 const entries=[element('arcadeDockBtn'),element('headerArcade')];let identity={owner:'slr-'+'a'.repeat(64),name:'Fixture'};
 const document={querySelectorAll:()=>entries,baseURI:location.href,documentElement:{},body:{children:[background,element('arcadeOverlay')],style:{overflow:'scroll'},classList:{add(){},remove(){}}},activeElement:focus,getElementById:element,addEventListener:(type,fn)=>events['document:'+type]=fn};
 background.tagName='MAIN';element('arcadeOverlay').tagName='DIV';
 const history={pushState(state,title,url){location.hash='#arcade'},replaceState(state,title,url){location.href=url;location.hash=''}};
 const window={SLRArcadeHost:{context:()=>identity,enter(){},acknowledge(){}},addEventListener:(type,fn)=>events[type]=fn};
 vm.runInNewContext(source,{URL,document,window,history,location,localStorage:{removeItem(){}},MutationObserver:class {observe(){}},setTimeout(fn,ms){timers.set(++tick,{fn,ms});return tick},clearTimeout:id=>timers.delete(id)});
 return {setIdentity(value){identity=value;events['slr:identity']()},nodes,events,timers,messages,navigations,location,document,get frame(){return frame},
  enter(){events['document:click']({target:{closest:()=>({})},button:0,preventDefault(){}})},
  message(type,options={}){events.message({origin:location.origin,source:frame.contentWindow,data:{type},...options})},
  runTimer(ms){const entry=[...timers].find(([,t])=>t.ms===ms);assert.ok(entry);timers.delete(entry[0]);entry[1].fn()}};
}
test('lost initial readiness is recovered by bounded parent probes; foreign frames cannot open the overlay',()=>{
 const h=fixture();h.enter();assert.match(h.navigations[0],/v=0\.8\.2/);assert.equal(h.nodes.arcadeLoading.hidden,false);
 h.message('SLR_ARCADE_READY',{origin:'https://other.test'});assert.equal(h.nodes.arcadeLoading.hidden,false);
 h.message('SLR_ARCADE_READY',{source:{}});assert.equal(h.nodes.arcadeLoading.hidden,false);
 h.runTimer(3000);assert(h.messages.some(m=>m.data.type==='SLR_ARCADE_HELLO'));
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeLoading.hidden,true);assert.equal(h.timers.size,0);
});
test('cold boot, explicit module failure and retry are distinct; retry rearms the timeout and refreshes only the entry',()=>{
 const h=fixture();h.enter();h.message('SLR_ARCADE_BOOT');assert.equal(h.nodes.arcadeLoadStatus.textContent,'Loading games…');
 h.message('SLR_ARCADE_ERROR');assert.match(h.nodes.arcadeLoadStatus.textContent,/files could not load/);assert.equal(h.timers.size,0);
 h.nodes.arcadeRetry.handlers.click();assert.match(h.navigations.at(-1),/v=0\.8\.2&retry=2/);assert.equal(h.timers.size,2);
 h.runTimer(20000);assert.match(h.nodes.arcadeLoadStatus.textContent,/still loading/);
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeLoading.hidden,true);
});
test('closing cancels pending startup and late messages; a pending blank load does not close a new launch',()=>{
 const h=fixture();h.enter();h.nodes.arcadeCancel.handlers.click();assert.equal(h.timers.size,0);assert.equal(h.nodes.arcadeOverlay.hidden,true);assert.equal(h.document.body.style.overflow,'scroll');assert.equal(h.nodes.background.inert,false);
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeOverlay.hidden,true);
 h.enter();h.frame.contentWindow.location.href='about:blank';h.frame.handlers.load();assert.equal(h.nodes.arcadeOverlay.hidden,false);
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeLoading.hidden,true);
});

test('cold launch and retry replace the browsing context; a ready frame is reused safely',()=>{
 const h=fixture();const blank=h.frame;h.enter();const first=h.frame;assert.notEqual(first,blank);
 h.nodes.arcadeRetry.handlers.click();const second=h.frame;assert.notEqual(first,second);
 h.message('SLR_ARCADE_READY',{source:first.contentWindow});assert.equal(h.nodes.arcadeLoading.hidden,false);
 first.handlers.load();assert.equal(h.nodes.arcadeLoading.hidden,false);
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeLoading.hidden,true);
 h.nodes.arcadeCancel.handlers.click();h.enter();assert.equal(h.frame,second,'a ready frame is retained');
});

const owner='slr-'+'a'.repeat(64);
for(const id of ['tail','run','pairs','race','escape','break','vents','drop','maze','pipes','survivors','defense'])test(id+': minimize preserves the ready frame, focus and SLR; reopen never auto-resumes',()=>{
 const h=fixture();h.enter();h.message('SLR_ARCADE_READY');const frame=h.frame;
 h.message('SLR_ARCADE_STATE',{data:{type:'SLR_ARCADE_STATE',owner,game:{id,status:'playing'}}});
 h.message('SLR_ARCADE_MINIMIZE');assert.equal(h.frame,frame);assert.equal(h.nodes.arcadeOverlay.hidden,true);
 assert.equal(h.document.body.style.overflow,'scroll');assert.equal(h.nodes.background.inert,false);assert.equal(h.nodes.focus.focused,true);
 h.message('SLR_ARCADE_STATE',{data:{type:'SLR_ARCADE_STATE',owner,game:{id,status:'paused'}}});
 assert.equal(h.nodes.arcadeDockBtn.dataset.arcadeActive,'true');assert.match(h.nodes.arcadeDockBtn['aria-label'],/^Resume /);
 const count=h.navigations.length;h.enter();assert.equal(h.navigations.length,count);assert.equal(h.frame,frame);assert.equal(h.nodes.arcadeLoading.hidden,true);
 assert.equal(h.messages.at(-1).data.type,'SLR_ARCADE_REOPEN');assert(!h.messages.some(m=>m.data.type==='SLR_ARCADE_RESUME'));
 h.message('SLR_ARCADE_MINIMIZE');h.enter();assert.equal(h.frame,frame);
 h.message('SLR_ARCADE_STATE',{data:{type:'SLR_ARCADE_STATE',owner,game:null}});assert.equal(h.nodes.arcadeDockBtn.dataset.arcadeActive,'false');
});
test('minimized owner change or logout discards the frame without exposing another Rat’s round',()=>{
 for(const identity of [null,{owner:'slr-'+'b'.repeat(64),name:'Other'}]){
  const h=fixture();h.enter();h.message('SLR_ARCADE_READY');const old=h.frame;h.message('SLR_ARCADE_MINIMIZE');h.setIdentity(identity);
  assert.notEqual(h.frame,old);assert.equal(h.frame.src,'about:blank');assert.equal(h.nodes.arcadeDockBtn.dataset.arcadeActive,'false');
  h.message('SLR_ARCADE_STATE',{source:old.contentWindow,data:{type:'SLR_ARCADE_STATE',owner,game:{id:'tail',status:'paused'}}});assert.equal(h.nodes.arcadeDockBtn.dataset.arcadeActive,'false');
  if(identity){h.enter();assert.notEqual(h.frame,old);assert.equal(h.nodes.arcadeLoading.hidden,false)}
 }
});
test('theme-only changes do not discard a minimized game; foreign or wrong-owner game state is ignored',()=>{
 const h=fixture();h.enter();h.message('SLR_ARCADE_READY');const frame=h.frame;h.message('SLR_ARCADE_MINIMIZE');h.setIdentity({owner,name:'Fixture',accent:'#ffffff'});assert.equal(h.frame,frame);
 for(const options of [{origin:'https://other.test'},{source:{}},{data:{type:'SLR_ARCADE_STATE',owner:'wrong',game:{id:'tail',status:'paused'}}}]){h.message('SLR_ARCADE_STATE',{data:{type:'SLR_ARCADE_STATE',owner,game:{id:'tail',status:'paused'}},...options});assert.equal(h.nodes.arcadeDockBtn.dataset.arcadeActive,'false')}
});

test('a retained child that reboots while minimized gets context and remains suspended',()=>{
 const h=fixture();h.enter();h.message('SLR_ARCADE_READY');h.message('SLR_ARCADE_MINIMIZE');const frame=h.frame;
 h.message('SLR_ARCADE_READY');assert.equal(h.nodes.arcadeOverlay.hidden,true);assert.equal(h.frame,frame);
 assert.equal(h.messages.at(-1).data.type,'SLR_ARCADE_SUSPEND');assert(h.messages.slice(-2).some(m=>m.data.type==='SLR_ARCADE_CONTEXT'));
 h.enter();assert.equal(h.frame,frame);assert.equal(h.messages.at(-1).data.type,'SLR_ARCADE_REOPEN');
});

test('native fullscreen Escape does not close the Arcade overlay',()=>{
 for(const field of ['fullscreenElement','webkitFullscreenElement']){const h=fixture();h.enter();h.document[field]={};h.events['document:keydown']({key:'Escape',preventDefault(){throw Error('must leave native exit to browser')},stopImmediatePropagation(){throw Error('must not capture native exit')}});assert.equal(h.nodes.arcadeOverlay.hidden,false)}
 const h=fixture();h.enter();h.events['document:keydown']({key:'Escape',preventDefault(){},stopImmediatePropagation(){}});assert.equal(h.nodes.arcadeOverlay.hidden,true);
});
