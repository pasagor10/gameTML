import {ARENA_POLYGON} from './arena.js';
import {FRONTIER_BACK,FRONTIER_FORWARD,FRONTIER_VENDOR} from './frontier.js';
import {rnd,oval,poly,rr,line,glow,text} from './town-art.js';

const terrainCache=new Map();
function feature(c,x,y,region,size){
 const {accent,terrain}=region;
 oval(c,x,y,size*.53,size*.16,'#141c294c');
 if(terrain==='marsh'){
  oval(c,x,y,size*.56,size*.3,'#355965');
  for(const side of[-1,1])poly(c,[[x,y],[x+side*size*.21,y-size*.32],[x+side*size*.28,y-4]],accent,'#394b67',2);
 }else if(terrain==='grove'){
  rr(c,x-size*.09,y-size*.55,size*.18,size*.57,3,'#77574d','#3a3947',2);
  poly(c,[[x-size*.48,y-size*.29],[x-size*.32,y-size*.53],[x-size*.38,y-size*.56],
   [x,y-size*1.36],[x+size*.38,y-size*.56],[x+size*.32,y-size*.53],[x+size*.48,y-size*.29]],
   '#435f68','#293547',2);
  line(c,x,y-size*1.3,x-size*.31,y-size*.55,accent,2);
 }else{
  const peak=terrain==='rock'?.78:1.36;
  poly(c,[[x-size*.42,y],[x-size*.3,y-size*.53],[x,y-size*peak],[x+size*.38,y-size*.4],[x+size*.45,y]],
   accent,'#3e4058',2);
  poly(c,[[x,y-size*peak],[x+size*.38,y-size*.4],[x+size*.45,y],[x+size*.13,y]],'#30395284');
 }
}
function terrain(c,region){
 c.fillStyle='#203248';c.fillRect(-1800,-1800,3600,3600);
 poly(c,ARENA_POLYGON.map(({x,y})=>[x,y]),region.ground,region.accent,5);
 c.save();c.clip();
 const seed=region.stage*173;
 for(let i=0;i<420;i++){
  const x=-1300+rnd(seed+i)*2600,y=-1150+rnd(seed+i+4000)*2450;
  oval(c,x,y,13+rnd(seed+i+21)*25,7,i%3?'#ffffff12':'#0b19232b');
 }
 const route=[FRONTIER_BACK,{x:-500,y:560},{x:25,y:180},{x:380,y:-140},FRONTIER_FORWARD];
 for(const [color,width] of [['#26334e',94],[region.accent,78],['#524e6375',70]]){
  c.beginPath();c.moveTo(route[0].x,route[0].y);
  for(const {x,y} of route.slice(1))c.lineTo(x,y);
  c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();
 }
 for(let i=0;i<86;i++){
  const x=-1210+rnd(seed+i+921)*2450,y=-1040+rnd(seed+i+526)*2250;
  if(route.slice(1).some((p,j)=>{
   const q=route[j],dx=p.x-q.x,dy=p.y-q.y;
   const t=Math.min(1,Math.max(0,((x-q.x)*dx+(y-q.y)*dy)/(dx*dx+dy*dy)));
   return Math.hypot(x-q.x-t*dx,y-q.y-t*dy)<125;
  })||region.habitats.some(h=>Math.hypot(x-h.x,y-h.y)<h.spread+25))continue;
  feature(c,x,y,region,28+rnd(seed+i+736)*80);
 }
 c.restore();
}
export function drawFrontier(c,region){
 let image=terrainCache.get(region.id);
 if(!image){
  image=c.canvas.ownerDocument.createElement('canvas');image.width=image.height=1200;
  const paint=image.getContext('2d');paint.scale(1/3,1/3);paint.translate(1800,1800);
  terrain(paint,region);terrainCache.set(region.id,image);
  if(terrainCache.size>4)terrainCache.delete(terrainCache.keys().next().value);
 }
 c.drawImage(image,-1800,-1800,3600,3600);
}
export function drawCamp(c,time){
 const {x,y}=FRONTIER_VENDOR;
 c.save();c.translate(x,y);
 oval(c,0,15,147,48,'#23314085');
 for(const side of[-1,1]){
  const tx=side*91;
  poly(c,[[tx-56,15],[tx-17,-61],[tx+22,-68],[tx+68,15]],'#bd8e68','#473a50',4);
  poly(c,[[tx-25,15],[tx+4,-52],[tx+34,15]],'#52465d','#51435d',2);
  line(c,tx+4,-52,tx+4,15,'#e5be87',2);
 }
 glow(c,0,27,65,'rgba(255,166,99,.5)');
 poly(c,[[-17,34],[-12,12],[0,-6+Math.sin(time*6)*4],[13,16],[16,34]],'#ef9b5b','#f9c87d',2);
 rr(c,-74,-118,148,30,5,'#272138','#d8af78',2);
 text(c,'เสบียง · กด E',0,-102,16);
 c.restore();
}
