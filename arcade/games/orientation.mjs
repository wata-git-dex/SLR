/* Visual orientation adapter: no assumption that iOS exposes OS-level locking. */
export const family=(width,height)=>width>height?'landscape':'portrait';
export function turnAngle(angle){let n=((angle%360)+360)%360;if(n>180)n-=360;return n}
export function frameGeometry({width,height,lock=null,angle=0,desktop=false}){
 // Resizing a computer window must never rotate a live game into a phone view.
 if(desktop){const roomy=width>=820&&width>height;return {rotation:0,family:family(width,height),wide:roomy,desktop:roomy,width,height}}
 const current=family(width,height),wanted=lock?.family||current;
 let rotation=lock?turnAngle(lock.angle-angle):0;
 // Desktop emulation and older browsers may not report a matching screen angle.
 if(wanted!==current&&Math.abs(rotation)%180!==90)rotation=wanted==='portrait'?-90:90;
 if(wanted===current&&Math.abs(rotation)%180===90)rotation=0;
 const swapped=Math.abs(rotation)%180===90,virtualWidth=swapped?height:width,virtualHeight=swapped?width:height;
 const wide=wanted==='landscape'&&virtualHeight<=600;
 return {rotation,family:wanted,wide,width:wide?virtualWidth:Math.min(680,virtualWidth),height:Math.min(1000,virtualHeight)};
}
export function localPoint(clientX,clientY,rect,width,height,rotation=0){
 const u=(clientX-rect.left)/rect.width,v=(clientY-rect.top)/rect.height,angle=turnAngle(rotation);
 if(angle===90)return {x:v*width,y:(1-u)*height};
 if(angle===-90)return {x:(1-v)*width,y:u*height};
 if(Math.abs(angle)===180)return {x:(1-u)*width,y:(1-v)*height};
 return {x:u*width,y:v*height};
}
