import {explorationZoom} from './arena.js';

export const TOWN_RIM=[
 [-940,-430],[-780,-601],[-460,-677],[-100,-665],[395,-672],[700,-634],[934,-485],
 [1052,-210],[1066,103],[949,376],[684,534],[333,612],[-55,621],[-445,594],[-750,519],[-980,331],[-1060,62],[-1045,-244],
].map(([x,y])=>({x,y}));
export const TOWN_BOUNDS={left:-1060,right:1066,top:-677,bottom:621};
export const TOWN_GATE={x:465,y:-605,opening:74};
export const GATE_RETURN={x:465,y:-477};
export const atTownGate=({x,y})=>Math.abs(x-TOWN_GATE.x)<TOWN_GATE.opening-12&&y<=TOWN_GATE.y;
export const TOWN_SPAWN={x:318,y:170};
export const HOME_START={x:-660,y:-133};
export const TOWN_FOUNTAIN={x:359,y:35,rx:91,ry:50};
export const TOWN_RIVER={top:-505,bottom:660,half:63};
export const riverX=y=>-249-.47*y+37*Math.sin((y+146)/123)+21*Math.sin((y-81)/68);
export const TOWN_FALL={x:riverX(581),y:581};
export const TOWN_BRIDGES=[
 {id:'stone',y:-195,half:43,left:riverX(-195)-127,right:riverX(-195)+127},
 {id:'wood',y:245,half:37,left:riverX(245)-119,right:riverX(245)+119}
];
const building=(id,x,y,w,h,rise)=>({id,x,y,w,h,rise});
// Ground footprints are separate from the taller painted façades.
export const TOWN_HOME=building('home',-778,-296,223,142,98);
export const TOWN_BUILDINGS=[
 building('arms',112,-344,250,136,96),
 building('potions',638,-331,222,147,105),
 building('forge',671,3,264,147,99),
 building('pets',449,317,245,146,111),
 TOWN_HOME,
 building('cottage',-841,91,168,99,88),
 building('shed',-860,-476,148,98,62),
 building('inn',-713,275,201,109,112),
];
export const TOWN_TREES=[
 [-926,-422,'pineDark',1],[-842,-495,'green',0],[-945,-326,'blossom',2],
 [-761,-558,'green',2],[-639,-525,'blossom',1],[-601,-566,'pineDark',0],
 [-972,-84,'green',2],[-915,-98,'blossom',0],[-966,15,'pineDark',1],
 [-917,280,'blossom',1],[-878,318,'green',0],[-926,331,'pineDark',2],
 [-710,503,'green',2],[-768,503,'pineDark',1],[-675,536,'blossom',0],
 [-293,493,'pineDark',1],[-257,521,'blossom',1],[-170,568,'green',2],
 [-110,-606,'green',2],[-178,-535,'blossom',0],[-250,-592,'pineDark',2],
 [65,-591,'blossom',2],[119,-552,'green',1],[209,-608,'pineDark',1],
 [685,-530,'green',2],[746,-515,'blossom',1],[822,-485,'pineDark',2],
 [907,-329,'green',2],[951,-266,'blossom',1],[882,-253,'pineDark',0],
 [988,-65,'pineDark',1],[990,50,'green',0],[1008,37,'blossom',0],
 [943,287,'green',1],[892,298,'pineDark',0],[977,229,'blossom',1],
 [904,408,'blossom',1],[932,373,'pineDark',0],[740,529,'green',1],
 [118,505,'green',1],[190,545,'blossom',2],[267,565,'pineDark',1],
];
export const TOWN_STALLS=[
 {x:151,y:-117,awning:'#cc6e49'},{x:575,y:-104,awning:'#be8b46'},
 {x:588,y:140,awning:'#58968b'},{x:232,y:230,awning:'#9a6283'},
 {x:119,y:171,awning:'#5a8a70'},
];
export const TOWN_SOLIDS=[
 ...TOWN_STALLS.map(({x,y})=>({x:x-40,y:y-29,w:80,h:29})),
 {x:714,y:346,w:183,h:123},
 {x:-907,y:-159,w:154,h:94},
 {x:363,y:-629,w:38,h:51},{x:529,y:-629,w:38,h:51},
 {x:420,y:220,w:84,h:14},
];
export const TOWN_NPCS=[
 {id:'arms',name:'บรอนน์ · ร้านอาวุธ',short:'ร้านอาวุธ',x:247,y:-156,service:'gear',job:'knight',tier:3,icon:'⚔'},
 {id:'potions',name:'มีรา · ร้านยา',short:'ร้านยา',x:738,y:-130,service:'supply',job:'mage',tier:1,icon:'⚗'},
 {id:'forge',name:'โบลต์ · ช่างตีบวก',short:'ช่างตีบวก',x:789,y:190,service:'forge',job:'knight',tier:0,icon:'⚒'},
 {id:'pets',name:'ลูน่า · สัตว์เลี้ยง',short:'สัตว์เลี้ยง',x:565,y:496,service:'pet',job:'gunner',tier:1,icon:'♧'},
 {id:'market',name:'มีน · ตลาดผู้เล่น',short:'ตลาดผู้เล่น',x:584,y:189,service:'market',job:'cleric',tier:0,icon:'⚖'},
 {id:'board',name:'กระดานภารกิจ',short:'ภารกิจ',x:462,y:234,service:'quest-board',icon:'✦'},
 {id:'inn',name:'เอลิน · โรงเตี๊ยม',short:'โรงเตี๊ยม',x:-615,y:413,service:'inn',job:'cleric',tier:0,icon:'♨'},
 {id:'guard',name:'นายเฝ้าประตู',short:'นายเฝ้าประตู',x:542,y:-492,service:'quest',job:'knight',tier:0,icon:'✦'},
 {id:'gate',name:'ประตูผจญภัย',short:'ไปยังประตูเมือง',x:TOWN_GATE.x,y:TOWN_GATE.y-18,service:'exit',icon:'➜'},
];

const LAND_EDGES=TOWN_RIM.map((p,i)=>{
 const q=TOWN_RIM[(i+1)%TOWN_RIM.length],length=Math.hypot(q.x-p.x,q.y-p.y);
 return {x:p.x,y:p.y,nx:(p.y-q.y)/length,ny:(q.x-p.x)/length};
});
const TRUNKS=TOWN_TREES.map(([x,y,,size])=>{
 const r=8+size*3;
 return {x:x-r,y:y-r/2,w:r*2,h:r};
});
const BLOCKS=[...TOWN_BUILDINGS,...TOWN_SOLIDS,...TRUNKS];
const riverAt=(y,r)=>y>TOWN_RIVER.top-r&&y<TOWN_RIVER.bottom+r;
const onBridge=({x,y},r)=>TOWN_BRIDGES.some(b=>x>=b.left+r&&x<=b.right-r&&Math.abs(y-b.y)<=b.half-r);
const withinBlock=({x,y},b,r)=>x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r;
const fountainFactor=({x,y},r)=>Math.hypot((x-TOWN_FOUNTAIN.x)/(TOWN_FOUNTAIN.rx+r),(y-TOWN_FOUNTAIN.y)/(TOWN_FOUNTAIN.ry+r));
export function townWalkable(p,r=18){
 if(LAND_EDGES.some(e=>(p.x-e.x)*e.nx+(p.y-e.y)*e.ny<r))return false;
 if(riverAt(p.y,r)&&Math.abs(p.x-riverX(p.y))<TOWN_RIVER.half+r*1.18&&!onBridge(p,r))return false;
 return !BLOCKS.some(b=>withinBlock(p,b,r))&&fountainFactor(p,r)>=1;
}
export function constrainTown(point,r=18){
 if(townWalkable(point,r))return {x:point.x,y:point.y};
 let {x,y}=point;
 for(let pass=0;pass<3;pass++)for(const e of LAND_EDGES){
  const d=r+1-((x-e.x)*e.nx+(y-e.y)*e.ny);
  if(d>0){x+=d*e.nx;y+=d*e.ny;}
 }
 const candidates=[];
 if(riverAt(y,r)){
  const center=riverX(y),w=TOWN_RIVER.half+r*1.18+1;
  candidates.push({x:center-w,y},{x:center+w,y});
 }
 for(const b of BLOCKS)if(withinBlock({x,y},b,r)){
  candidates.push({x:b.x-r-1,y},{x:b.x+b.w+r+1,y},{x,y:b.y-r-1},{x,y:b.y+b.h+r+1});
 }
 const f=fountainFactor({x,y},r);
 if(f<1){
  const {x:fx,y:fy,rx,ry}=TOWN_FOUNTAIN;
  const a=f?Math.atan2((y-fy)/(ry+r),(x-fx)/(rx+r)):Math.PI/2;
  candidates.push({x:fx+Math.cos(a)*(rx+r+1),y:fy+Math.sin(a)*(ry+r+1)});
 }
 candidates.push({x,y});
 const best=candidates.filter(p=>townWalkable(p,r)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
 if(best)return best;
 for(let radius=12;radius<=180;radius+=12)for(let i=0;i<24;i++){
  const angle=i*Math.PI/12,p={x:x+Math.cos(angle)*radius,y:y+Math.sin(angle)*radius};
  if(townWalkable(p,r))return p;
 }
 return {...TOWN_SPAWN};
}

// Screen pixels of cliff shown under the southern rim; the bottom bar covers most of it.
export const PORTRAIT_UNDERSIDE=90;
export function townCamera(player,width,height){
 const mobile=width<700;
 if(mobile){
  // Portrait phones zoom in so the island fills the screen top to bottom;
  // the camera follows the hero but never shows more than a sliver of sky
  // above the gate or of the island's underside below the southern rim.
  const z=Math.max(.5,height/1250,width/640);
  const halfW=width/(2*z),halfH=height/(2*z);
  const clamp=(value,lo,hi)=>lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,value));
  return {
   z,
   // A little east of the hero, where the shops and the market stand.
   x:clamp(player.x+60,TOWN_BOUNDS.left+halfW-40,TOWN_BOUNDS.right-halfW+40),
   y:clamp(player.y-40,TOWN_BOUNDS.top-60+halfH,TOWN_BOUNDS.bottom+PORTRAIT_UNDERSIDE/z-halfH),
   cy:height/2,
  };
 }
 const z=explorationZoom(width,height,2610,1660,.40);
 const center=(value,edge,focus)=>Math.max(focus-edge,Math.min(focus+edge,value));
 return {
  z,
  x:center(player.x*.22,128,0),
  y:Math.max(-135,Math.min(44,player.y*.15-55)),
  cy:height/2,
 };
}

// Click the actor or their shop façade, including the part above its footprint.
const SERVICE_BUILDINGS={gear:0,supply:1,forge:2,pet:3,inn:7};
export function townNPCAt({x,y}){
 const npc=TOWN_NPCS.filter(n=>n.service!=='exit').find(n=>
  Math.abs(x-n.x)<(n.service==='quest-board'?70:38)&&y>n.y-88&&y<n.y+19);
 return npc??TOWN_NPCS.find(n=>{
  if(n.service==='market'&&Math.abs(x-n.x)<52&&y>=n.y-92&&y<n.y-44)return true;
  const b=TOWN_BUILDINGS[SERVICE_BUILDINGS[n.service]];
  if(!b||x<b.x-12||x>b.x+b.w+12||y>b.y+b.h)return false;
  return y>=b.y-b.rise*(1-Math.abs((x-b.x)/b.w-.5)*1.35);
 })??null;
}
export function townDistrict({x,y}){
 if(y < -443&&x>205)return 'ประตูเหนือ';
 if(x<riverX(y)-TOWN_RIVER.half)return 'ย่านบ้านพัก';
 if(x>riverX(y)+TOWN_RIVER.half)return 'ย่านการค้า';
 return 'ริมแม่น้ำ';
}
export function nearestTownNPC(p,range=115){let best=null,distance=range;for(const n of TOWN_NPCS){const d=Math.hypot(p.x-n.x,p.y-n.y);if(d<distance){best=n;distance=d;}}return best;}
function clearTownSegment(a,b){
 const distance=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.max(1,Math.ceil(distance/16));
 for(let i=1;i<=steps;i++){
  const point={x:a.x+(b.x-a.x)*i/steps,y:a.y+(b.y-a.y)*i/steps};
  if(!townWalkable(point))return false;
 }
 return true;
}

function townRoute(from,to){
 if(clearTownSegment(from,to))return [to];
 const {x,y,rx,ry}=TOWN_FOUNTAIN;
 const corners=[...TOWN_BUILDINGS,...TOWN_SOLIDS,{x:x-rx,y:y-ry,w:2*rx,h:2*ry}].flatMap(b=>
  [b.x-27,b.x+b.w+27].flatMap(x=>[b.y-27,b.y+b.h+27].map(y=>({x,y})))
 );
 const crossings=TOWN_BRIDGES.flatMap(b=>[b.left-24,b.right+24].map(x=>({x,y:b.y})));
 const banks=[{x:-580,y:-206},{x:-570,y:236},{x:-580,y:358},{x:-622,y:416},{x:61,y:-193},{x:37,y:241},{x:463,y:-407},{x:462,y:109}];
 const nodes=[from,to,...[...crossings,...banks,...corners].filter(p=>townWalkable(p))];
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
 const dx=x*scale,dy=y*scale;
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/9));
 for(let i=0;i<steps;i++){
  const both={x:p.x+dx/steps,y:p.y+dy/steps};
  if(townWalkable(both)){Object.assign(p,both);continue;}
  const alongX={x:both.x,y:p.y},alongY={x:p.x,y:both.y};
  if(townWalkable(alongX))p.x=alongX.x;
  if(townWalkable(alongY))p.y=alongY.y;
 }
 run.moving=Math.hypot(p.x-before.x,p.y-before.y)>.1;run.motionDistance+=Math.hypot(p.x-before.x,p.y-before.y);
 if(run.moving){run.direction=Math.abs(y)<.35?(x<0?'w':'e'):Math.abs(x)<.35?(y<0?'n':'s'):(y<0?'n':'s')+(x<0?'w':'e');if(x)run.facing=Math.sign(x);}
 run.swing=0;run.pose=null;
}
