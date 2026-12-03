import test from 'node:test';import assert from 'node:assert/strict';
import {preferenceStore,nextSector} from './preferences.mjs';import {migrateEscape} from './escape-migrate.mjs';
import {cartridgeSVG,tailScene} from '../assets/art.mjs';
test('Two cartridge shells and both looks survive reload without touching any score key',()=>{const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},p=preferenceStore(storage);for(const shell of ['console','handheld'])for(const graphics of ['cartoon','pocket']){assert.ok(p.set({shell,graphics}));assert.deepEqual(preferenceStore(storage).value,{version:1,shell,graphics,view:'auto'})}assert.deepEqual([...data.keys()],['slr.arcade.preferences.v1']);assert.equal(p.set({shell:'other'}),false)});
test('Unavailable preference storage falls back visibly without blocking play',()=>{const p=preferenceStore({getItem(){throw Error()},setItem(){throw Error()}});assert.equal(p.value.shell,'console');assert.ok(p.error);assert.equal(p.set({graphics:'pocket'}),false);assert.equal(p.value.graphics,'pocket')});
test('Only a cleared sector can advance, and the final sector has no next level',()=>{for(const status of ['ready','playing','paused','lost'])assert.equal(nextSector(4,status),null);assert.equal(nextSector(4,'won'),5);assert.equal(nextSector(14,'won'),15);assert.equal(nextSector(15,'won'),null);assert.equal(nextSector(0,'won'),null)});
test('Older route coordinates migrate once without modifying the original saved record',()=>{const d={escapeVersion:2,player:{x:200,vx:180},leaves:[{x:220,y:391,collected:true}],boss:{x:1300,hp:3},enemies:[{x:700,min:620,max:780}],checkpointX:1000};const n=migrateEscape(d);assert.equal(d.player.x,200);assert.equal(n.player.x,250);assert.equal(n.player.vx,180);assert.equal(n.leaves[0].collected,true);assert.equal(n.boss.hp,3);assert.equal(n.enemies[0].max,975);assert.equal(migrateEscape(n).player.x,250)});
test('Original cartridge variants have distinct bodies and game colors',()=>{const art=tailScene(0,true),shells=['console','handheld'].map(s=>cartridgeSVG('tail',art,s));assert.equal(new Set(shells).size,2);assert.ok(shells.every(s=>s.includes('SLR')));assert.ok(cartridgeSVG('tail',art,'pocket').includes('#d5b45c'));assert.ok(cartridgeSVG('vents',art,'pocket').includes('#d77fa5'))});

test('Legacy cartridge choices migrate without changing game data',()=>{for(const [old,expected]of [['n64','console'],['snes','console'],['pocket','handheld']]){const raw=JSON.stringify({version:1,shell:old,graphics:'pocket'}),p=preferenceStore({getItem:()=>raw,setItem(){throw Error('read must not mutate')}});assert.equal(p.value.shell,expected);assert.equal(p.value.graphics,'pocket')}});

test('grid and slider choices persist without changing scores or older shell preferences',()=>{
 const raw=JSON.stringify({version:1,shell:'handheld',graphics:'pocket'}),data=new Map([['slr.arcade.preferences.v1',raw],['score-fixture','untouched']]);
 const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},p=preferenceStore(storage);
 assert.equal(p.value.view,'auto');assert.equal(p.value.shell,'handheld');
 for(const view of ['grid','slider']){assert(p.set({view}));assert.equal(preferenceStore(storage).value.view,view)}
 assert.equal(p.set({view:'other'}),false);assert.equal(data.get('score-fixture'),'untouched');
});
