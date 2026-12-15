// Display-only boundary. No game state, account, storage or network ownership.
export function mountFullscreen({root,onTransition=()=>{},onChange=()=>{},selector='[data-fullscreen]'}){
 const win=root.defaultView,body=root.body;let expanded=false;
 const native=()=>root.fullscreenElement||root.webkitFullscreenElement;
 const active=()=>!!native()||expanded;
 function update(){body.classList.toggle('game-expanded',active());for(const button of root.querySelectorAll(selector)){button.setAttribute('aria-pressed',String(active()));button.setAttribute('aria-label',active()?'Exit full screen':'Full screen');button.textContent=active()?'Exit Full Screen':'Full Screen'}onChange(active())}
 async function toggle(){onTransition();if(expanded){expanded=false;update();return}const current=native();try{if(current){const exit=root.exitFullscreen||root.webkitExitFullscreen;await exit.call(root)}else{const target=root.documentElement,request=target.requestFullscreen||target.webkitRequestFullscreen;if(!request){expanded=true;update();return}await request.call(target,{navigationUI:'hide'})}update()}catch{if(!current)expanded=true;update()}}
 function changed(){onTransition();update()}
 function click(event){if(event.target?.closest?.(selector)){event.preventDefault();void toggle()}}
 function key(event){const editable=event.target?.closest?.('input,textarea,select,[contenteditable=true]');if(editable||event.metaKey||event.ctrlKey||event.altKey||event.repeat)return;if(event.key==='Escape'&&active()){event.stopImmediatePropagation();onTransition();if(expanded){expanded=false;update();event.preventDefault()}return}if(event.key.toLowerCase()==='f'){event.preventDefault();event.stopImmediatePropagation();void toggle()}}
 root.addEventListener('click',click);root.addEventListener('keydown',key,true);root.addEventListener('fullscreenchange',changed);root.addEventListener('webkitfullscreenchange',changed);update();
 return {update,toggle,get active(){return active()},dispose(){root.removeEventListener('click',click);root.removeEventListener('keydown',key,true);root.removeEventListener('fullscreenchange',changed);root.removeEventListener('webkitfullscreenchange',changed)}};
}
