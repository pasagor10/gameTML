import {explorationZoom} from './arena.js';
// Shared refuge layout. No combat or rewards run while a hero is in town.
export function townCamera(player,width,height) {
 // Show a good part of the town at once (about 2050×1340 world units at most).
 const z=explorationZoom(width,height,2050,1340,.40);
 const halfWidth=width/(2*z),halfHeight=height/(2*z);
 const span=(value,min,max)=>min>max?(min+max)/2:Math.max(min,Math.min(max,value));
 return {
  z,
  x:span(player.x,-1820+halfWidth,1820-halfWidth),
  y:span(player.y+18,-1300+halfHeight,1180-halfHeight),
  cy:height/2,
 };
}
// Lumina, a crystal city on a floating island: about twice the old village in each direction.
export const TOWN_SPAWN={x:0,y:520};
export const TOWN_HOME={x:-820,y:160,w:280,h:210};
export const HOME_START={x:-680,y:420};
export const GATE_RETURN={x:0,y:700};
export function atTownGate({x,y}) {return Math.abs(x)<70&&y>=800;}
export const TOWN_FOUNTAIN={x:0,y:-180,radius:110};
export const TOWN_SOUTH_WALL={y:640,opening:100};
export const TOWN_BOUNDS={left:-1480,right:1480,top:-900,bottom:900};
// Market stalls and the hero statue block walking like small buildings.
export const TOWN_SOLIDS=[{x:-470,y:30,w:110,h:40,kind:'stall',awning:'#3f7fd9'},{x:360,y:30,w:110,h:40,kind:'stall',awning:'#d9555f'},{x:-45,y:-640,w:90,h:50,kind:'statue'}];
export const TOWN_BUILDINGS=[{x:-860,y:-880,w:420,h:260},{x:440,y:-880,w:420,h:260},{x:-1440,y:-380,w:400,h:270},{x:1040,y:-380,w:400,h:270},TOWN_HOME,{x:520,y:150,w:400,h:240},{x:-1440,y:220,w:320,h:250},{x:1120,y:220,w:320,h:250}];
export const TOWN_NPCS=[
 {id:'arms',name:'บรอนน์ · ร้านชุดเกราะ',short:'ร้านชุดเกราะ',x:-650,y:-575,service:'gear',job:'knight',tier:3,icon:'⚔'},
 {id:'potions',name:'มีรา · ร้านยา',short:'ร้านยา',x:650,y:-575,service:'supply',job:'mage',tier:1,icon:'⚗'},
 {id:'forge',name:'โบลต์ · ช่างตีบวก',short:'ช่างตีบวก',x:-1240,y:-65,service:'forge',job:'knight',tier:0,icon:'⚒'},
 {id:'pets',name:'ลูน่า · สัตว์เลี้ยง',short:'สัตว์เลี้ยง',x:1240,y:-65,service:'pet',job:'gunner',tier:1,icon:'♧'},
 {id:'market',name:'มีน · ตลาดผู้เล่น',short:'ตลาดผู้เล่น',x:415,y:132,service:'market',job:'cleric',tier:0,icon:'⚖'},
 {id:'board',name:'กระดานภารกิจ',short:'ภารกิจ',x:315,y:470,service:'quest-board',icon:'✦'},
 {id:'inn',name:'เอลิน · โรงเตี๊ยม',short:'โรงเตี๊ยม',x:1280,y:510,service:'inn',job:'cleric',tier:0,icon:'♨'},
 {id:'guard',name:'นายเฝ้าประตู',short:'นายเฝ้าประตู',x:200,y:590,service:'quest',job:'knight',tier:0,icon:'✦'},
 {id:'gate',name:'ประตูผจญภัย',short:'ไปยังประตูเมือง',x:0,y:840,service:'exit',icon:'➜'},
];
export function constrainTown(point,radius=18){
 let x=Math.max(TOWN_BOUNDS.left+radius,Math.min(TOWN_BOUNDS.right-radius,point.x)),y=Math.max(TOWN_BOUNDS.top+radius,Math.min(TOWN_BOUNDS.bottom-radius,point.y));
 if(Math.abs(x)>TOWN_SOUTH_WALL.opening)y=Math.min(y,TOWN_SOUTH_WALL.y-radius);
 for(const b of [...TOWN_BUILDINGS,...TOWN_SOLIDS]){const l=b.x-radius,r=b.x+b.w+radius,t=b.y-radius,d=b.y+b.h+radius;if(x>l&&x<r&&y>t&&y<d){const options=[{n:x-l,x:l,y},{n:r-x,x:r,y},{n:y-t,x,y:t},{n:d-y,x,y:d}].sort((a,b)=>a.n-b.n);({x,y}=options[0]);}}
 // Leave the crystal fountain clear.
 const fountain=TOWN_FOUNTAIN;
 const dx=x-fountain.x,dy=y-fountain.y,d=Math.hypot(dx,dy);
 if(d<fountain.radius+radius){const a=d?Math.atan2(dy,dx):Math.PI/2;x=fountain.x+Math.cos(a)*(fountain.radius+radius);y=fountain.y+Math.sin(a)*(fountain.radius+radius);}
 return{x,y};
}
// Click a person, a service sign, or the roof of their shop.
const SERVICE_BUILDINGS={gear:0,supply:1,forge:2,pet:3,inn:7};
const SERVICE_ROOF_RISE={gear:86,supply:54,forge:70,pet:24,inn:59};
export function townNPCAt({x,y}){
 let best=null,bd=Infinity;
 for(const n of TOWN_NPCS){
  if(n.service==='exit')continue;
  if(Math.abs(x-n.x)<(n.service==='quest-board'?94:48)&&y>n.y-110&&y<n.y+24){
   const d=Math.abs(x-n.x)+Math.abs(y-n.y+40);
   if(d<bd){best=n;bd=d;}
  }
 }
 return best??TOWN_NPCS.find(n=>{
  if(n.service==='market'&&Math.abs(x-n.x)<=108&&y>=n.y-189&&y<=n.y-156)return true;
  const b=TOWN_BUILDINGS[SERVICE_BUILDINGS[n.service]];
  if(!b||x<b.x||x>b.x+b.w||y>b.y+b.h)return false;
  if(y>=b.y)return true;
  const across=(x-b.x)/b.w;
  const roof=SERVICE_ROOF_RISE[n.service];
  const rise=n.service==='forge'&&across>.69&&across<.84?roof:roof*(1-Math.abs(across-.5)*1.7);
  return y>=b.y-rise;

 })??null;
}

export function townDistrict({x,y}){
 if(y>=TOWN_SOUTH_WALL.y-70)return 'ประตูใต้';
 if(y<-380)return 'ถนนพระราชวัง';
 if(y>=280&&x< -340)return 'ย่านบ้านพัก';
 if(x>260)return 'ย่านการค้า';
 if(x< -700)return 'ย่านช่างฝีมือ';
 return 'ลานคริสตัล';
}
export function nearestTownNPC(p,range=115){let best=null,distance=range;for(const n of TOWN_NPCS){const d=Math.hypot(p.x-n.x,p.y-n.y);if(d<distance){best=n;distance=d;}}return best;}
function clearTownSegment(a,b){
 const distance=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.max(1,Math.ceil(distance/16));
 for(let i=1;i<=steps;i++){
  const point={x:a.x+(b.x-a.x)*i/steps,y:a.y+(b.y-a.y)*i/steps};
  const safe=constrainTown(point);
  if(Math.hypot(point.x-safe.x,point.y-safe.y)>1)return false;
 }
 return true;
}

function townRoute(from,to){
 if(clearTownSegment(from,to))return [to];
 const corners=[...TOWN_BUILDINGS,...TOWN_SOLIDS,{x:TOWN_FOUNTAIN.x-TOWN_FOUNTAIN.radius,y:TOWN_FOUNTAIN.y-TOWN_FOUNTAIN.radius,w:2*TOWN_FOUNTAIN.radius,h:2*TOWN_FOUNTAIN.radius}].flatMap(b=>
  [b.x-30,b.x+b.w+30].flatMap(x=>[b.y-30,b.y+b.h+30].map(y=>({x,y})))
 );
 const nodes=[from,to,{x:0,y:600},...corners.filter(p=>clearTownSegment(p,p))];
 const cost=nodes.map(()=>Infinity),previous=nodes.map(()=>-1),visited=new Set();
 cost[0]=0;
 while(visited.size<nodes.length){
  let index=-1,best=Infinity;
  for(let i=0;i<nodes.length;i++)if(!visited.has(i)&&cost[i]<best){index=i;best=cost[i];}
  if(index===-1)return [];
  if(index===1){
   const route=[];
   for(let i=1;i!==0;i=previous[i])route.unshift(nodes[i]);
   return route;
  }
  visited.add(index);
  for(let i=1;i<nodes.length;i++){
   if(visited.has(i))continue;
   const distance=best+Math.hypot(nodes[i].x-nodes[index].x,nodes[i].y-nodes[index].y);
   if(distance<cost[i]&&clearTownSegment(nodes[index],nodes[i])){cost[i]=distance;previous[i]=index;}
  }
 }
 return [];
}

export function stepTown(run,dt,input){
 run.townTime=(run.townTime||0)+dt;const p=run.p;let x=Number(input.x)||0,y=Number(input.y)||0;
 if(Math.hypot(x,y)>.1){run.townGoal=null;run.townNavigation=null;}
 else if(run.townGoal){
  const target=constrainTown(run.townGoal);
  if(!run.townNavigation||Math.hypot(target.x-run.townNavigation.target.x,target.y-run.townNavigation.target.y)>18){
   run.townNavigation={target,steps:townRoute(p,target)};
  }
  const steps=run.townNavigation.steps;
  while(steps.length&&Math.hypot(steps[0].x-p.x,steps[0].y-p.y)<10)steps.shift();
  if(steps.length){
   const dx=steps[0].x-p.x,dy=steps[0].y-p.y,d=Math.hypot(dx,dy);
   x=dx/d;y=dy/d;
  }else{run.townGoal=null;run.townNavigation=null;}
 }else run.townNavigation=null;
 const len=Math.hypot(x,y),scale=dt*185/Math.max(1,len),before={x:p.x,y:p.y};
 const next=constrainTown({x:p.x+x*scale,y:p.y+y*scale});p.x=next.x;p.y=next.y;
 run.moving=Math.hypot(p.x-before.x,p.y-before.y)>.1;run.motionDistance+=Math.hypot(p.x-before.x,p.y-before.y);
 if(run.moving){run.direction=Math.abs(y)<.35?(x<0?'w':'e'):Math.abs(x)<.35?(y<0?'n':'s'):(y<0?'n':'s')+(x<0?'w':'e');if(x)run.facing=Math.sign(x);}
 run.swing=0;run.pose=null;
}
