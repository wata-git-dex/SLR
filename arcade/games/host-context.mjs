// Display/session metadata only. Never accepts an invite code or grants API authority.
export const HOST_KEY='slr.arcade.host.v1';
export const validOwner=value=>typeof value==='string'&&/^slr-[a-f0-9]{64}$/.test(value);
const tints=new Set(['cyrus','amber','piero','felipe']);
export function contextValue(value){if(value?.version!==1||!validOwner(value.owner)||typeof value.name!=='string'||!value.name.trim()||value.name.length>100||!/^#[\da-f]{6}$/i.test(value.accent))return null;const rgb=value.rgb?.split(',').map(Number);if(!rgb||rgb.length!==3||!rgb.every(n=>Number.isInteger(n)&&n>=0&&n<=255))return null;return {version:1,owner:value.owner,name:value.name.trim(),accent:value.accent,rgb:rgb.join(','),tint:tints.has(value.tint)?value.tint:'cyrus',mode:value.mode==='light'?'light':'dark',gameAccent:/^#[\da-f]{6}$/i.test(value.gameAccent||'')?value.gameAccent:value.accent}}
export function hostMessage(event,{parent,origin}){return event.source===parent&&event.origin===origin&&event.data?.type==='SLR_ARCADE_CONTEXT'?contextValue(event.data.context):null}
export const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
