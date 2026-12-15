export const APP_ORIGIN='https://labrats.saltyviewfinder.com';
export const COLORS=Object.freeze({green:{name:'Seafoam',hex:'#57f2ae'},pink:{name:'Rose',hex:'#ff69ad'},blue:{name:'Ocean',hex:'#49baff'},purple:{name:'Violet',hex:'#c078ff'},amber:{name:'Amber',hex:'#ffbd45'},yellow:{name:'Sunflower',hex:'#ffe45c'},red:{name:'Ember',hex:'#ff646f'}});
export const validSubject=value=>/^slr-[a-f0-9]{64}$/.test(value||'');
export const validToken=value=>typeof value==='string'&&/^[a-f0-9]{48}$/.test(value);
export const validOperation=value=>typeof value==='string'&&/^[a-f0-9-]{32,40}$/.test(value);
export const normalizeCode=value=>typeof value==='string'?value.trim().toUpperCase():'';
export async function hash(value){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))].map(n=>n.toString(16).padStart(2,'0')).join('')}
export function randomToken(){return [...crypto.getRandomValues(new Uint8Array(24))].map(n=>n.toString(16).padStart(2,'0')).join('')}
export async function memberFromMap(code,members){const normalized=normalizeCode(code);if(!normalized||normalized.length>64)return null;return members.get(normalized)||members.get('hash:'+await hash(normalized))||null}
export function defaultColor(name){return ({amber:'pink',piero:'red'})[String(name).trim().toLowerCase()]||'green'}
export function publicProfile(member,row){const color=COLORS[row?.color]?row.color:defaultColor(member.name);return {subject:member.subject,name:member.name,color,accent:COLORS[color].hex,persisted:!!row,access:member.access==='player'?'player':'member'}}
export function cleanName(value){if(typeof value!=='string')return '';const name=value.normalize('NFKC').trim().replace(/\s+/g,' ');return /^[\p{L}\p{N}][\p{L}\p{N} ._'’\-]{1,39}$/u.test(name)?name:''}
export function inviteIntent(hashValue){const data=new URLSearchParams(String(hashValue||'').replace(/^#/,'')),token=data.get('invite');return validToken(token)?token:null}
