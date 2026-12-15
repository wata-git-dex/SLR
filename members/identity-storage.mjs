export const MEMBER_KEY='slr_invite_code',PLAYER_KEY='slr_player_code';
export function restoreIdentity(storage){return storage.getItem(MEMBER_KEY)||storage.getItem(PLAYER_KEY)||''}
export function rememberIdentity(storage,profile,code){
 const member=profile.access==='member',key=member?MEMBER_KEY:PLAYER_KEY;
 storage.setItem(key,code);
 if(storage.getItem(key)!==code)throw Error('Storage did not keep your sign-in. Save your private code and allow browser storage.');
 if(member){storage.setItem('slr_member_hint',profile.name.trim().toLowerCase());storage.removeItem(PLAYER_KEY)}
}
export function clearIdentity(storage){for(const key of [MEMBER_KEY,PLAYER_KEY,'slr_member_hint'])storage.removeItem(key)}
