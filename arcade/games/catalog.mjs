// Presentation-only discovery. No storage, network or game-state changes.
export function catalogEntries(definitions,query='',order='featured'){
 const words=String(query).trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 const entries=Object.entries(definitions).filter(([,game])=>words.every(word=>(game.name+' '+game.kind+' '+game.action).toLocaleLowerCase().includes(word)));
 return order==='name'?entries.sort((a,b)=>a[1].name.localeCompare(b[1].name)):entries;
}
