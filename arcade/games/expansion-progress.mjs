import {validProfile} from './storage.mjs';
const limits={pipes:10,survivors:3,defense:3};
const empty=p=>({version:1,profile:p,pipes:[],survivors:[],defense:[]});
export function expansionProgressStore(storage){
 const memory=new Map(),originals=new Map();let error='';const key=p=>'slr.arcade.expansion.v1.'+p;
 function read(p){if(!validProfile(p))throw Error('Unknown Rat');if(memory.has(p))return memory.get(p);let d=empty(p),raw;try{raw=storage.getItem(key(p));if(raw){const v=JSON.parse(raw);if(v.version!==1||v.profile!==p||!Object.entries(limits).every(([id,max])=>Array.isArray(v[id])&&v[id].length<=max&&v[id].every(n=>Number.isInteger(n)&&n>=1&&n<=max)))throw Error('Unknown progress');d=v}}catch{if(raw)originals.set(p,raw);error='Board progress could not restore. Its original stays in your export.'}memory.set(p,d);return d}
 return {read,get error(){return error},next(p){const done=read(p).pipes;return Array.from({length:10},(_,i)=>i+1).find(n=>!done.includes(n))||10},complete(p,id,level){const d=read(p);if(!limits[id]||!Number.isInteger(level)||level<1||level>limits[id]||d[id].includes(level))return false;d[id].push(level);d[id].sort((a,b)=>a-b);try{if(originals.has(p))throw Error('Preserve original');storage.setItem(key(p),JSON.stringify(d));return true}catch{error='Board progress stays in memory. Export before closing this page.';return false}},export(p){return {expansionProgress:read(p),unreadableExpansionProgress:originals.get(p)||null}}};
}
