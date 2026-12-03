const prefix='slr.arcade.playground.v1a.';
export const validProfile=p=>profileIds.includes(p)||(typeof p==='string'&&/^slr-[a-f0-9]{64}$/.test(p));
export const profileIds=['cyrus','amber','piero','felipe'];
const gameIds=['tail','run','pairs','race','escape','break','vents','drop','maze'];
const empty=()=>({version:1,runs:[],scores:{}});
export function scoreStore(storage){
 const memory=new Map(),blocked=new Set(),recovery=new Map();let error='';
 function read(profile){
  if(!validProfile(profile))throw new Error('Unknown Rat');
  if(memory.has(profile))return memory.get(profile);
  let value=empty(),raw=null;
  try{
   raw=storage.getItem(prefix+profile);
   if(raw){
    const parsed=JSON.parse(raw);
    if(parsed.version!==1||!Array.isArray(parsed.runs)||!parsed.scores||typeof parsed.scores!=='object')throw new Error('Unrecognized score file');
    value={version:1,runs:parsed.runs.filter(r=>r&&r.profile===profile&&gameIds.includes(r.game)&&Number.isFinite(r.score)&&r.score>=0).slice(-200),scores:{}};
    for(const id of gameIds)if(Number.isFinite(parsed.scores[id])&&parsed.scores[id]>=0)value.scores[id]=Math.floor(parsed.scores[id]);
    for(const run of value.runs)value.scores[run.game]=Math.max(value.scores[run.game]||0,run.score);
   }
  }catch(e){blocked.add(profile);if(raw!==null)recovery.set(profile,raw);error='Saved scores could not be read. New scores are kept in memory; export them before closing.'}
  memory.set(profile,value);return value;
 }

 return {read,get error(){return error},save(profile,run){const data=read(profile);if(run.profile!==profile||!gameIds.includes(run.game)||!Number.isFinite(run.score)||run.score<0)throw new Error('Invalid score ownership');if(data.runs.some(r=>r.id===run.id))return data;data.runs.push({...run,score:Math.floor(run.score)});data.runs=data.runs.slice(-200);data.scores[run.game]=Math.max(data.scores[run.game]||0,run.score);try{if(blocked.has(profile))throw new Error('Original scores preserved for recovery');storage.setItem(prefix+profile,JSON.stringify(data))}catch(e){error='This device could not save the score. It remains in memory; export scores before closing.'}return data},export(profile){return JSON.stringify({application:'SLR Arcade Playground',profile,exportedAt:new Date().toISOString(),...read(profile),unreadableOriginal:recovery.get(profile)||null},null,2)}}
}
