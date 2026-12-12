import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
function harness(){
  const storage=new Map(),classes=new Set();
  const context=vm.createContext({CURRENT_MEMBER:'Cyrus',memberPalette:()=>'',requestAnimationFrame:f=>f(),localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},document:{documentElement:{classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)}},querySelectorAll:()=>[],querySelector:()=>null}});
  context.document.querySelectorAll=()=>[];context.document.querySelector=()=>null;
  vm.runInContext(html.slice(html.indexOf('function appearancePreference('),html.indexOf('\nfunction displayName(',html.indexOf('function appearancePreference('))),context);
  return {context,storage,classes,run:s=>vm.runInContext(s,context)};
}
test('appearance choices persist independently and remain scoped to each member',()=>{
 const h=harness();h.run("setAppearancePreference('mode','light');setAppearancePreference('material','solid');setAppearancePreference('selection','black')");
 assert(h.classes.has('slr-light'));assert(h.classes.has('slr-no-glass'));assert(!h.classes.has('slr-glass'));assert(!h.classes.has('slr-filled-selection'));
 h.run("CURRENT_MEMBER='Piero';applyAppearance()");assert(!h.classes.has('slr-light'));assert(h.classes.has('slr-glass'));assert(h.classes.has('slr-filled-selection'));
 h.run("CURRENT_MEMBER='Cyrus';applyAppearance()");assert(h.classes.has('slr-light'));assert(h.classes.has('slr-no-glass'));assert(!h.classes.has('slr-filled-selection'));
 h.run("setAppearancePreference('mode','dark')");assert(h.classes.has('slr-no-glass'));assert(!h.classes.has('slr-filled-selection'));
 const before=[...h.storage];h.run("setAppearancePreference('mode','invalid');setAppearancePreference('unknown','light')");assert.deepEqual([...h.storage],before);
});
test('legacy Pink & White remains light until explicitly changed',()=>{
 const h=harness();h.context.CURRENT_MEMBER='Amber';h.context.memberPalette=()=> 'pink-light';h.run('applyAppearance()');assert(h.classes.has('slr-light'));
 h.run("setAppearancePreference('mode','dark');applyAppearance()");assert(!h.classes.has('slr-light'));
});
test('Floating is the default; Classic persists without changing another Rat or other preferences',()=>{
 const h=harness();h.run('applyAppearance()');assert(h.classes.has('slr-floating'));
 h.run("setAppearancePreference('layout','classic');setAppearancePreference('material','solid')");assert(!h.classes.has('slr-floating'));assert(h.classes.has('slr-no-glass'));
 assert.equal(h.storage.get('slr_appearance_layout:cyrus'),'classic');
 h.run("CURRENT_MEMBER='Amber';applyAppearance()");assert(h.classes.has('slr-floating'));assert(h.classes.has('slr-glass'));
 h.run("CURRENT_MEMBER='Cyrus';applyAppearance()");assert(!h.classes.has('slr-floating'));assert(h.classes.has('slr-no-glass'));
 const before=[...h.storage];h.run("setAppearancePreference('layout','unsupported')");assert.deepEqual([...h.storage],before);
 h.run("setAppearancePreference('layout','floating')");assert(h.classes.has('slr-floating'));
});
test('blocked preference storage still leaves the default navigation available',()=>{
 const h=harness();h.context.localStorage.getItem=()=>{throw new Error('blocked')};h.context.localStorage.setItem=()=>{throw new Error('blocked')};
 h.run("applyAppearance();setAppearancePreference('layout','classic')");assert(h.classes.has('slr-floating'));
});
test('Auto follows the system while explicit choices and other members stay independent',()=>{
 const h=harness();let light=true;
 h.context.matchMedia=()=>({matches:light});
 h.run("setAppearancePreference('mode','auto')");assert(h.classes.has('slr-light'));
 assert.equal(h.storage.get('slr_appearance_mode:cyrus'),'auto');
 light=false;h.run('applyAppearance()');assert(!h.classes.has('slr-light'));
 h.run("setAppearancePreference('mode','light')");assert(h.classes.has('slr-light'));
 h.run("CURRENT_MEMBER='Piero';applyAppearance()");assert(!h.classes.has('slr-light'));
 h.run("CURRENT_MEMBER='Cyrus';applyAppearance()");assert(h.classes.has('slr-light'));
});
