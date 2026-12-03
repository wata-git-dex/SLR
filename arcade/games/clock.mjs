/* Rendering cadence never changes the physics step or fast-forwards a resumed game. */
export class FixedClock{
 constructor(){this.step=1/120;this.reset()}
 reset(){this.last=null;this.acc=0}
 advance(time,update){if(this.last===null){this.last=time;return 0}this.acc+=Math.max(0,Math.min(.08,(time-this.last)/1000));this.last=time;let count=0;while(this.acc+1e-10>=this.step&&count<10){update(this.step);this.acc-=this.step;count++}if(count===10)this.acc=0;return count}
}
