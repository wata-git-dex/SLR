import test from 'node:test';
import assert from 'node:assert/strict';
import {mountFullscreen} from './fullscreen.mjs';
function fixture(mode='native'){
 const root=new EventTarget(),classes=new Set(),attributes=new Map(),button={setAttribute:(k,v)=>attributes.set(k,v)},win={},body={classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)}};let pauses=0,changes=0;
 root.defaultView=win;root.body=body;root.querySelectorAll=()=>[button];root.documentElement={};
 if(mode!=='missing')root.documentElement.requestFullscreen=async()=>{if(mode==='denied')throw Error('denied');root.fullscreenElement=root.documentElement;root.dispatchEvent(new Event('fullscreenchange'))};
 root.exitFullscreen=async()=>{root.fullscreenElement=null;root.dispatchEvent(new Event('fullscreenchange'))};
 const controller=mountFullscreen({root,onTransition:()=>pauses++,onChange:()=>changes++});
 function key(name,editable=false){const e=new Event('keydown',{cancelable:true});Object.defineProperties(e,{key:{value:name},target:{value:{closest:()=>editable?{}:null}}});root.dispatchEvent(e);return e}
 return {root,classes,attributes,button,controller,key,get pauses(){return pauses},get changes(){return changes}};
}
test('native fullscreen pauses on entry and exit, updates all controls, and never resumes play',async()=>{const f=fixture();assert.equal(f.button.textContent,'Full Screen');await f.controller.toggle();assert(f.root.fullscreenElement);assert(f.classes.has('game-expanded'));assert.equal(f.button.textContent,'Exit Full Screen');assert(f.pauses>0);await f.controller.toggle();assert(!f.root.fullscreenElement);assert.equal(f.attributes.get('aria-pressed'),'false');f.controller.dispose()});
test('unsupported and refused fullscreen retain a reversible full-window fallback',async()=>{for(const mode of ['missing','denied']){const f=fixture(mode);await f.controller.toggle();assert(f.controller.active);const escape=f.key('Escape');assert(escape.defaultPrevented);assert(!f.controller.active);assert.equal(f.button.textContent,'Full Screen');f.controller.dispose()}});
test('F ignores text entry, and native Escape remains available to the browser',async()=>{const f=fixture();f.key('f',true);assert(!f.controller.active);f.key('F');await Promise.resolve();assert(f.controller.active);const e=f.key('Escape');assert(!e.defaultPrevented);await f.root.exitFullscreen();assert(!f.controller.active);f.controller.dispose()});
