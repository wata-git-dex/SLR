export const racks=[
 {name:'The Tray',rows:['11111111','11111111','11111111','11111111']},
 {name:'Split Stash',rows:['11100111','10100101','11100111','10100101']},
 {name:'Glass Halo',rows:['00111100','01000010','01000010','00111100']},
 {name:'Step Up',rows:['11110000','01111000','00111100','00011110']},
 {name:'The Flask',rows:['00011000','00111100','01111110','11111111']},
 {name:'Double Chamber',rows:['11111111','10011001','10011001','11111111']},
 {name:'Cross Current',rows:['11000011','01100110','00111100','01100110']},
 {name:'Lockdown',rows:['11111111','11111111','11111111','11111111']}
];
export function rackBricks(level){const n=Math.max(1,Math.min(racks.length,level)),rack=racks[n-1],bricks=[];rack.rows.forEach((row,y)=>[...row].forEach((value,x)=>{if(value==='1')bricks.push({x:28+x*59,y:55+y*34,w:51,h:25,row:y,hp:n>=6&&(x+y)%3===0?2:1})}));return {name:rack.name,bricks}}
