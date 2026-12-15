import {APP_ORIGIN,COLORS,hash,randomToken,validToken,validOperation,normalizeCode,publicProfile,cleanName} from './model.mjs';
const headers={'Access-Control-Allow-Origin':APP_ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'private, no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
const reply=(data,status=200)=>Response.json(data,{status,headers});
const stmt=(db,sql,...args)=>db.prepare(sql).bind(...args);
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})};
export async function mergedMembers(db,legacy,players=false){if(!db)return legacy;const members=new Map(legacy);members.reservedNames=legacy.reservedNames;for(const row of (await stmt(db,"SELECT subject,name,code_hash,access FROM slr_members WHERE active=1"+(players?'':" AND access='member'")).all()).results)members.set('hash:'+row.code_hash,{name:row.name,subject:row.subject,access:row.access});return members}
export async function profileFor(db,member){return publicProfile(member,db?await stmt(db,'SELECT color FROM slr_member_profiles WHERE subject=?',member.subject).first():null)}
async function input(request){if(!request.headers.get('Content-Type')?.startsWith('application/json'))fail('Use the SLR sign-in form.',415);const reader=request.body?.getReader(),chunks=[];let size=0;if(reader)while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();fail('Request too large.',413)}chunks.push(value)}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}try{const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=='object'||Array.isArray(data))fail('Invalid request.');return data}catch{fail('Invalid request.')}}
async function inviteFor(db,token){if(!validToken(token))fail('This invitation link is invalid.');const row=await stmt(db,'SELECT * FROM slr_fight_invites WHERE token_hash=?',await hash(token)).first();if(!row||row.expires<=Date.now())fail('This invitation has expired. Ask your friend for a fresh link.',410);return row}
async function liveCreator(invite,all){const member=[...all.values()].find(m=>m.subject===invite.creator);if(!member)fail('This invitation is no longer available.',410);return member}
export async function membersRoute(request,env,{authorize,activeMembers}){
 const path=new URL(request.url).pathname;if(!path.startsWith('/members/'))return null;
 // A game pass exposes only a verified display profile. It never authorizes SLR data.
 const resolve=path==='/members/game-pass/resolve';
 if(resolve?request.headers.has('Origin'):request.headers.get('Origin')!==APP_ORIGIN)return reply({error:'Open this invitation in SLR.'},403);
 if(!resolve&&request.method==='OPTIONS')return new Response(null,{headers});
 if(request.method!=='POST')return reply({error:'Method not allowed.'},405);
 const db=env.SLR_PUSH_DB;if(!db)return reply({error:'Member services are unavailable. Try again shortly.'},503);
 try{
  const data=await input(request),now=Date.now();
  if(resolve){
   if(!validToken(data.pass))fail('Your game session expired. Reopen Play with Friends.',401);
   const pass=await stmt(db,'SELECT subject,room FROM slr_game_passes WHERE token_hash=? AND expires>?',await hash(data.pass),now).first();
   if(!pass)fail('Your game session expired. Reopen Play with Friends.',401);
   const member=[...(await activeMembers()).values()].find(m=>m.subject===pass.subject);if(!member)fail('Your SLR account is no longer active.',401);
   return reply({profile:await profileFor(db,member),room:pass.room||null});
  }
  if(path==='/members/invite/peek'){
   const invite=await inviteFor(db,data.invite),creator=await liveCreator(invite,await activeMembers());
   return reply({inviter:creator.name,room:invite.room,expires:invite.expires,claimed:!!invite.accepted_subject});
  }
  if(path==='/members/invite/accept'&&!data.code){
   const invite=await inviteFor(db,data.invite),all=await activeMembers();await liveCreator(invite,all);
   const name=cleanName(data.name),operation=data.operation,code=normalizeCode(data.newCode);
   if(!name)fail('Use a name with 2–40 letters, numbers or spaces.');
   if(!COLORS[data.color]||!validOperation(operation)||!/^SLR-[A-F0-9]{40}$/.test(code))fail('Please restart the account form.');
   const codeHash=await hash(code),subject='slr-'+await hash('slr-member:'+invite.token_hash+':'+operation),nameKey=name.toLowerCase();
   // A retry after a lost response must return the same account, never another one.
   if(invite.accepted_subject){const existing=await stmt(db,'SELECT * FROM slr_members WHERE subject=? AND operation=? AND code_hash=? AND active=1',subject,operation,codeHash).first();if(existing&&invite.accepted_subject===subject&&existing.name===name)return reply({profile:await profileFor(db,existing),room:invite.room});fail('This invitation has already been used.',409)}
   if(all.reservedNames?.has(nameKey)||[...all.values()].some(m=>m.name.normalize('NFKC').toLowerCase()===nameKey))fail('That name is already in SLR. Sign in if it is yours, or choose another name.',409);
   // All three changes commit together. Conditional inserts also serialize competing claims.
   await db.batch([
    stmt(db,`INSERT INTO slr_members(subject,name,name_key,code_hash,operation,created) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM slr_fight_invites WHERE token_hash=? AND accepted_subject IS NULL AND expires>?)`,subject,name,nameKey,codeHash,operation,now,invite.token_hash,now),
    stmt(db,`UPDATE slr_fight_invites SET accepted_subject=?,accepted_operation=? WHERE token_hash=? AND accepted_subject IS NULL AND expires>? AND EXISTS(SELECT 1 FROM slr_members WHERE subject=? AND operation=?)`,subject,operation,invite.token_hash,now,subject,operation),
    stmt(db,`INSERT OR IGNORE INTO slr_member_profiles(subject,color,updated) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM slr_fight_invites WHERE token_hash=? AND accepted_subject=?)`,subject,data.color,now,invite.token_hash,subject)
   ]);
   const claimed=await stmt(db,'SELECT accepted_subject FROM slr_fight_invites WHERE token_hash=?',invite.token_hash).first();if(claimed?.accepted_subject!==subject)fail('This invitation has already been used.',409);
   return reply({profile:await profileFor(db,{subject,name,access:'player'}),room:invite.room});
  }
  const member=await authorize(data.code);if(!member) return reply({error:'Your private sign-in code was not accepted.',needsCode:true},401);
  if(path==='/members/access-code'){
   if(member.access==='player')fail('Only an SLR member can issue app access.',403);
   const accessCode=normalizeCode(data.accessCode);if(!/^SLR-JOIN-[A-F0-9]{24}$/.test(accessCode)||!validOperation(data.operation))fail('Please restart the access-code form.');
   const tokenHash=await hash(accessCode),existing=await stmt(db,'SELECT token_hash,expires FROM slr_app_access_codes WHERE creator=? AND operation=?',member.subject,data.operation).first();
   if(existing){if(existing.token_hash!==tokenHash)fail('This access-code request changed.',409);return reply({expires:existing.expires})}
   const r=await stmt(db,`INSERT INTO slr_app_access_codes(token_hash,creator,operation,created,expires) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM slr_app_access_codes WHERE creator=? AND created>?)<8 AND (SELECT COUNT(*) FROM slr_app_access_codes WHERE created>?)<100`,tokenHash,member.subject,data.operation,now,now+604800000,member.subject,now-86400000,now-86400000).run();
   if(!r.meta.changes)fail('App access-code limit reached. Try again tomorrow.',429);return reply({expires:now+604800000});
  }
  if(path==='/members/upgrade'){
   if(member.access!=='player')return reply({profile:await profileFor(db,member)});
   const accessCode=normalizeCode(data.accessCode);if(!/^SLR-JOIN-[A-F0-9]{24}$/.test(accessCode))fail('Enter the separate SLR access code your friend gave you.');
   const tokenHash=await hash(accessCode),grant=await stmt(db,'SELECT * FROM slr_app_access_codes WHERE token_hash=? AND expires>?',tokenHash,now).first();
   const creator=grant&&[...(await activeMembers()).values()].find(m=>m.subject===grant.creator&&m.access!=='player');if(!creator)fail('This SLR access code is invalid or expired.',410);
   await db.batch([
    stmt(db,'UPDATE slr_app_access_codes SET accepted_subject=? WHERE token_hash=? AND expires>? AND accepted_subject IS NULL',member.subject,tokenHash,now),
    stmt(db,`UPDATE slr_members SET access='member' WHERE subject=? AND active=1 AND EXISTS(SELECT 1 FROM slr_app_access_codes WHERE token_hash=? AND accepted_subject=? AND expires>?)`,member.subject,tokenHash,member.subject,now)
   ]);
   const updated=await stmt(db,'SELECT subject,name,access FROM slr_members WHERE subject=? AND active=1',member.subject).first();if(updated?.access!=='member')fail('This access code has already been used.',409);
   return reply({profile:await profileFor(db,updated)});
  }
  if(path==='/members/invite/accept'){
   const invite=await inviteFor(db,data.invite);await liveCreator(invite,await activeMembers());if(invite.creator===member.subject)fail('This is your invitation. Share it with your friend.',409);
   await stmt(db,'UPDATE slr_fight_invites SET accepted_subject=? WHERE token_hash=? AND accepted_subject IS NULL AND expires>?',member.subject,invite.token_hash,now).run();
   const claimed=await stmt(db,'SELECT accepted_subject FROM slr_fight_invites WHERE token_hash=?',invite.token_hash).first();if(claimed.accepted_subject!==member.subject)fail('This invitation has already been used.',409);
   return reply({profile:await profileFor(db,member),room:invite.room});
  }
  if(path==='/members/color'){
   if(!COLORS[data.color])fail('Choose an SLR color.');
   const sql=data.initialize?'INSERT OR IGNORE INTO slr_member_profiles(subject,color,updated) VALUES(?,?,?)':'INSERT INTO slr_member_profiles(subject,color,updated) VALUES(?,?,?) ON CONFLICT(subject) DO UPDATE SET color=excluded.color,updated=excluded.updated';
   await stmt(db,sql,member.subject,data.color,now).run();return reply({profile:await profileFor(db,member)});
  }
  if(path==='/members/invite'){
   const room=String(data.room||'').replace(/-/g,'').toUpperCase();if(!/^[A-HJ-NP-Z2-9]{10}$/.test(room)||!validToken(data.token)||!validOperation(data.operation))fail('Create a fight room first.');
   const tokenHash=await hash(data.token),existing=await stmt(db,'SELECT * FROM slr_fight_invites WHERE creator=? AND operation=?',member.subject,data.operation).first();
   if(existing){if(existing.token_hash!==tokenHash||existing.room!==room)fail('This invitation changed. Create a fresh room.',409);return reply({expires:existing.expires})}
   // Limits are checked inside the write, so concurrent requests cannot exceed them.
   const r=await stmt(db,`INSERT INTO slr_fight_invites(token_hash,creator,room,operation,created,expires) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM slr_fight_invites WHERE creator=? AND created>?)<12 AND (SELECT COUNT(*) FROM slr_fight_invites WHERE created>?)<200`,tokenHash,member.subject,room,data.operation,now,now+86400000,member.subject,now-86400000,now-86400000).run();
   if(!r.meta.changes)fail('Daily invitation limit reached. Try again tomorrow.',429);return reply({expires:now+86400000});
  }
  if(path==='/members/me'){
   const profile=await profileFor(db,member);if(!data.game)return reply({profile});let room=null;
   if(data.invite){const invite=await inviteFor(db,data.invite);if(invite.accepted_subject!==member.subject)fail('Accept the invitation before joining.',403);await liveCreator(invite,await activeMembers());room=invite.room}
   const pass=randomToken(),r=await stmt(db,`INSERT INTO slr_game_passes(token_hash,subject,room,created,expires) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM slr_game_passes WHERE subject=? AND created>?)<40`,await hash(pass),member.subject,room,now,now+1200000,member.subject,now-86400000).run();
   if(!r.meta.changes)fail('Too many game sessions today. Try again tomorrow.',429);
   // Bounded expiry cleanup; this never touches accounts, saves or invites being accepted.
   await stmt(db,'DELETE FROM slr_game_passes WHERE token_hash IN (SELECT token_hash FROM slr_game_passes WHERE expires<? LIMIT 100)',now).run();
   return reply({profile,gamePass:pass,room,expires:now+1200000});
  }
  return reply({error:'Not found.'},404);
 }catch(error){if(error.status)return reply({error:error.message},error.status);if(/UNIQUE constraint/.test(error.message||''))return reply({error:'That name or invitation is already in use. Sign in or choose another name.'},409);return reply({error:'SLR could not finish this request. Your invitation is saved; retry when connected.'},503)}
}
