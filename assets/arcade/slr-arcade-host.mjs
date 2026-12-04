let frame=document.getElementById('arcadeFrame');
const overlay=document.getElementById('arcadeOverlay'),loading=document.getElementById('arcadeLoading'),status=document.getElementById('arcadeLoadStatus');
const ARCADE_URL='arcade/index.html?embedded=1&v=0.6.0';
let open=false,ready=false,returnFocus,previousURL,previousOverflow='',inertNodes=[],lastContext='',loadTimer,probeTimer,attempt=0;
const host=()=>window.SLRArcadeHost;
function context(){return host()?.context?.()||null}
function navigateFrame(path){
 // Configure the destination before attaching a new browsing context. Reusing the
 // hidden about:blank frame can leave a cold Home Screen launch waiting for Retry.
 const next=frame.cloneNode(false);
 next.src=path==='about:blank'?path:new URL(path,document.baseURI).href;
 next.addEventListener('load',()=>{if(next!==frame||!open||next.src==='about:blank')return;probe()});
 frame.replaceWith(next);frame=next;
}
function send(type,extra={}){frame.contentWindow?.postMessage({type,...extra},location.origin)}
function probe(){if(!open||ready)return;send('SLR_ARCADE_HELLO');send('SLR_ARCADE_CONTEXT',{context:context()})}
function publish(){const value=context();if(!value){if(open)close();try{localStorage.removeItem('slr.arcade.host.v1')}catch{};return}const serialized=JSON.stringify(value);if(serialized===lastContext)return;lastContext=serialized;if(open)send('SLR_ARCADE_CONTEXT',{context:value})}
function launch(){
 clearTimeout(loadTimer);clearTimeout(probeTimer);attempt++;ready=false;lastContext='';loading.hidden=false;status.textContent='Opening Rat Arcade…';
 // A user retry gets a fresh entry document, while the versioned game modules keep their cache.
 navigateFrame(ARCADE_URL+(attempt>1?'&retry='+attempt:''));
 probeTimer=setTimeout(probe,3000);
 loadTimer=setTimeout(()=>{if(open&&!ready){probe();status.textContent='The Arcade is still loading. You can keep waiting, retry, or return to SLR.'}},20000);
}
function begin(){if(open)return;const value=context();if(!value){host()?.unavailable?.();return}host().enter();host().acknowledge();returnFocus=document.activeElement;previousOverflow=document.body.style.overflow;const back=new URL(location.href);if(back.hash==='#arcade')back.hash='';previousURL=back.href;open=true;attempt=0;overlay.hidden=false;document.body.style.overflow='hidden';document.body.classList.add('arcade-open');inertNodes=[...document.body.children].filter(n=>n!==overlay&&!['SCRIPT','STYLE','LINK'].includes(n.tagName)).map(n=>[n,n.inert]);for(const[n]of inertNodes)n.inert=true;
 if(location.hash!=='#arcade')history.pushState({slrArcade:true},'',location.pathname+location.search+'#arcade');
 launch();document.getElementById('arcadeCancel').focus();}
function close(fromHistory=false){if(!open)return;send('SLR_ARCADE_SUSPEND');open=false;ready=false;clearTimeout(loadTimer);clearTimeout(probeTimer);overlay.hidden=true;navigateFrame('about:blank');for(const[n,was]of inertNodes)n.inert=was;inertNodes=[];document.body.classList.remove('arcade-open');document.body.style.overflow=previousOverflow;if(!fromHistory&&location.hash==='#arcade')history.replaceState(null,'',previousURL);if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||event.source!==frame.contentWindow||!open)return;
 if(event.data?.type==='SLR_ARCADE_BOOT'&&!ready){status.textContent='Loading games…';probe()}
 if(event.data?.type==='SLR_ARCADE_READY'){ready=true;loading.hidden=true;clearTimeout(loadTimer);clearTimeout(probeTimer);lastContext='';publish();frame.focus()}
 if(event.data?.type==='SLR_ARCADE_ERROR'&&!ready){clearTimeout(loadTimer);clearTimeout(probeTimer);status.textContent='The game files could not load. Check your connection and tap Retry.'}
 if(event.data?.type==='SLR_ARCADE_EXIT')close();
});
document.addEventListener('click',event=>{const entry=event.target.closest('[data-open-arcade]');if(!entry||event.button>0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();begin()});
document.getElementById('arcadeCancel').addEventListener('click',()=>close());document.getElementById('arcadeRetry').addEventListener('click',()=>{if(open)launch()});
window.addEventListener('popstate',()=>{if(open&&location.hash!=='#arcade')close(true);else if(!open&&location.hash==='#arcade'&&context())begin();else if(!open&&location.hash==='#app'&&context()){host().enter();host().acknowledge();history.replaceState(null,'',location.pathname+location.search)}});
function sync(){publish();if(!open&&location.hash==='#arcade'&&context())begin()}
window.addEventListener('slr:identity',sync);window.addEventListener('hashchange',()=>{if(location.hash==='#arcade'&&context())begin()});if(document.documentElement)new MutationObserver(()=>{if(open)publish()}).observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});window.addEventListener('storage',event=>{if(['slr_invite_code','slr_member_hint'].includes(event.key))sync()});sync();
document.addEventListener('keydown',event=>{if(open&&event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close()}},true);
