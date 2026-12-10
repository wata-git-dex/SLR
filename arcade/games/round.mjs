export class Round{
 constructor(options={}){this.rng=options.rng||Math.random;this.level=options.level||1;this.status='ready';this.score=0;this.elapsed=0;this.version=0;this.held=new Set();this.reason='';this.message='';this.messageTime=0;this.popups=[];this.startedLevel=this.level;this.practice=!!options.practice}
 start(){if(this.status==='ready')this.status='playing'}
 pause(){if(this.status==='playing'){this.status='paused';this.held.clear()}}
 resume(){if(this.status==='paused')this.status='playing'}
 end(win,reason){if(this.status!=='playing')return;this.status=win?'won':'lost';this.reason=reason;this.held.clear();this.version++}
 input(action,down=true){if(down)this.held.add(action);else this.held.delete(action)}
 tick(dt){if(this.status!=='playing')return false;this.elapsed+=dt;this.messageTime=Math.max(0,this.messageTime-dt);for(const p of this.popups){p.time-=dt;p.y-=dt*28}this.popups=this.popups.filter(p=>p.time>0);return true}
 popup(value,x=this.width/2,y=80,color='#dce8c9'){this.popups.push({value,x,y,time:1.15,color});if(this.popups.length>10)this.popups.shift()}
 say(msg){this.message=msg;this.messageTime=1.7;this.popup(msg)}
}
