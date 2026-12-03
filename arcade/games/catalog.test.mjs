import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogEntries} from './catalog.mjs';
const definitions={run:{name:'Rat Run',kind:'Lab Runner',action:'Swipe to jump'},pairs:{name:'Lab Pairs',kind:'Memory Match',action:'Tap two cards'},tail:{name:'Joint Tail',kind:'Roll & Grow',action:'Swipe to turn'}};
test('game discovery searches names, type and controls without modifying catalog order',()=>{
 assert.deepEqual(catalogEntries(definitions,'  rAt RUN ').map(([id])=>id),['run']);
 assert.deepEqual(catalogEntries(definitions,'memory').map(([id])=>id),['pairs']);
 assert.deepEqual(catalogEntries(definitions,'swipe').map(([id])=>id),['run','tail']);
 assert.deepEqual(catalogEntries(definitions,'missing'),[]);
 assert.deepEqual(catalogEntries(definitions,'','name').map(([id])=>id),['tail','pairs','run']);
 assert.deepEqual(catalogEntries(definitions).map(([id])=>id),['run','pairs','tail']);
 assert.deepEqual(Object.keys(definitions),['run','pairs','tail']);
});
