// Shared refuge layout. No combat or rewards run while a hero is in town.
export const TOWN_SPAWN={x:0,y:245};
export const TOWN_BOUNDS={left:-740,right:740,top:-510,bottom:465};
export const TOWN_BUILDINGS=[{x:-620,y:-415,w:430,h:165},{x:190,y:-415,w:430,h:165},{x:-700,y:55,w:210,h:195},{x:490,y:55,w:210,h:195}];
export const TOWN_NPCS=[
 {id:'arms',name:'บรอนน์ · ร้านอาวุธ',short:'ร้านอาวุธ',x:-360,y:-185,service:'gear',job:'knight',tier:3,icon:'⚔'},
 {id:'potions',name:'มีรา · ร้านยา',short:'ร้านยา',x:360,y:-185,service:'supply',job:'mage',tier:1,icon:'⚗'},
 {id:'forge',name:'โบลต์ · ช่างตีบวก',short:'ช่างตีบวก',x:-430,y:185,service:'forge',job:'knight',tier:0,icon:'⚒'},
 {id:'pets',name:'ลูน่า · สัตว์เลี้ยง',short:'สัตว์เลี้ยง',x:430,y:185,service:'pet',job:'gunner',tier:1,icon:'♧'},
 {id:'guild',name:'เอลด้า · กิลด์นักล่า',short:'กิลด์เควส',x:-150,y:-235,service:'quest',job:'archer',tier:2,icon:'📜'},
 {id:'gate',name:'ประตูผจญภัย',short:'กลับไปผจญภัย',x:0,y:425,service:'exit',icon:'➜'},
];
export function constrainTown(point,radius=18){
 let x=Math.max(TOWN_BOUNDS.left+radius,Math.min(TOWN_BOUNDS.right-radius,point.x)),y=Math.max(TOWN_BOUNDS.top+radius,Math.min(TOWN_BOUNDS.bottom-radius,point.y));
 for(const b of TOWN_BUILDINGS){const l=b.x-radius,r=b.x+b.w+radius,t=b.y-radius,d=b.y+b.h+radius;if(x>l&&x<r&&y>t&&y<d){const options=[{n:x-l,x:l,y},{n:r-x,x:r,y},{n:y-t,x,y:t},{n:d-y,x,y:d}].sort((a,b)=>a.n-b.n);({x,y}=options[0]);}}
 // Leave the campfire and its stone hearth clear.
 const dx=x,dy=y+65,d=Math.hypot(dx,dy);if(d<44+radius){const a=d?Math.atan2(dy,dx):Math.PI/2;x=Math.cos(a)*(44+radius);y=-65+Math.sin(a)*(44+radius);}
 return{x,y};
}
export function nearestTownNPC(p,range=115){let best=null,distance=range;for(const n of TOWN_NPCS){const d=Math.hypot(p.x-n.x,p.y-n.y);if(d<distance){best=n;distance=d;}}return best;}
export function stepTown(run,dt,input){
 run.townTime=(run.townTime||0)+dt;const p=run.p;let x=Number(input.x)||0,y=Number(input.y)||0;
 if(Math.hypot(x,y)>.1)run.townGoal=null;
 else if(run.townGoal){const d=Math.hypot(run.townGoal.x-p.x,run.townGoal.y-p.y);if(d<12){run.townGoal=null;x=y=0;}else{x=(run.townGoal.x-p.x)/d;y=(run.townGoal.y-p.y)/d;}}
 const len=Math.hypot(x,y),scale=dt*185/Math.max(1,len),before={x:p.x,y:p.y};
 const next=constrainTown({x:p.x+x*scale,y:p.y+y*scale});p.x=next.x;p.y=next.y;
 run.moving=Math.hypot(p.x-before.x,p.y-before.y)>.1;run.motionDistance+=Math.hypot(p.x-before.x,p.y-before.y);
 if(run.moving){run.direction=Math.abs(y)<.35?(x<0?'w':'e'):Math.abs(x)<.35?(y<0?'n':'s'):(y<0?'n':'s')+(x<0?'w':'e');if(x)run.facing=Math.sign(x);}
 run.swing=0;run.pose=null;
}
