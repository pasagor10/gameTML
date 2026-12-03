import {drawMeadowTree} from './meadow-tree-art.js';
import {paintRegionSurface,regionPalette} from './region-paint.js';
import {ARENA_HALF,ARENA_POLYGON,ARENA_SIZE,isInArena} from './arena.js';
import {oval,poly,rr,line,rnd,glow} from './town-art.js';
import {drawIsland,islandProps,drawIslandProp} from './island-art.js';
import {VALLEY_FOREST_GATE,VALLEY_TOWERS,VALLEY_TORCHES,VALLEY_AMBER_EVENT,VALLEY} from './bone-valley.js';

let ground;
const reducedMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const ribs={x:-235,y:55,w:220,h:150,kind:'bone'};
const landmarks=[
 {x:-893,y:-284,w:215,h:220,kind:'tree'},
 {x:420,y:534,w:132,h:165,kind:'tree'},
 {x:449,y:-330,w:148,h:150,kind:'tree'},
 {x:-687,y:-94,w:158,h:112,kind:'skull'},
 {x:-603,y:-221,w:196,h:142,kind:'camp'},
 {x:374,y:44,w:154,h:106,kind:'skull'},
 {x:-595,y:-18,w:90,h:96,kind:'violet'},
 {x:685,y:255,w:98,h:96,kind:'violet'},
 {x:-549,y:302,w:90,h:96,kind:'violet'},
].filter(prop=>isInArena(prop,prop.w*.5)&&
 [...VALLEY_TOWERS,...VALLEY_TORCHES,VALLEY_AMBER_EVENT,VALLEY.entry,VALLEY_FOREST_GATE].every(
  point=>Math.hypot(prop.x-point.x,prop.y-point.y)>prop.w*.52+66));
const props=[
  ...landmarks,
  ribs,{x:-704,y:662,w:145,h:96,kind:'bone'},
  ...[[-1030,570],[-1052,-90],[-674,-290],[-337,-435],[20,-635],[336,-265],[845,475],[820,-335],[700,-650],[100,705]].map(([x,y],index)=>({
    x,y,w:82+(index%3)*16,h:90+(index%4)*27,kind:index%3?'rock':'crystal',
  })),
].sort((a,b)=>a.y-b.y);

function contour(ctx,scale,offset,fill){
  ctx.beginPath();
  ARENA_POLYGON.forEach(({x,y},index)=>index?ctx.lineTo(x*scale,y*scale+offset):ctx.moveTo(x*scale,y*scale+offset));
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}

// On the floating island the island art supplies the sky, cliff and ground colour;
// only the valley's own surface, paths and slabs are painted here.
function paintGround(ctx,island=false){
  if(!island){
  const sky=ctx.createLinearGradient(0,-1800,0,1800);
  sky.addColorStop(0,'#62404a');sky.addColorStop(.56,'#b8796a');sky.addColorStop(1,'#e8ae7d');
  ctx.fillStyle=sky;ctx.fillRect(-1800,-1800,3600,3600);
  contour(ctx,1.18,184,'#604450');
  contour(ctx,1.12,117,'#78504d');
  contour(ctx,1.08,56,'#ab6d59');
  }
  const terrain=ctx.createLinearGradient(0,-980,0,1400);
  terrain.addColorStop(0,'#b47a65');terrain.addColorStop(.58,'#d4a06a');terrain.addColorStop(1,'#c58f62');
  if(island){ctx.save();ctx.globalAlpha=.35;contour(ctx,1,0,terrain);ctx.restore();}else contour(ctx,1,0,terrain);
  ctx.save();ctx.clip();if(island)ctx.globalAlpha=.5;paintRegionSurface(ctx,'valley');ctx.restore();
  if(!island)for(const [index,a] of ARENA_POLYGON.entries()){
    const b=ARENA_POLYGON[(index+1)%ARENA_POLYGON.length];
    for(let i=1;i<=7;i++){
      const x=(a.x+(b.x-a.x)*i/8)*1.08,y=(a.y+(b.y-a.y)*i/8)*1.08;
      line(ctx,x,y+20,x*.997,y+69+(i%3)*22,'#714e53',6);
    }
  }
  let seed=1463;
  const random=()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
  for(let i=0;i<980;i++){
    const x=random()*2850-1425,y=random()*2700-1350;
    if(!isInArena({x,y},8))continue;
    oval(ctx,x,y,4+random()*20,2+random()*5,i%3?'#a563503c':'#f8d89a4d');
  }
  ctx.beginPath();ctx.moveTo(VALLEY_FOREST_GATE.x,VALLEY_FOREST_GATE.y);
  ctx.quadraticCurveTo(-710,633,-530,555);
  ctx.bezierCurveTo(-290,310,-155,348,110,260);
  ctx.bezierCurveTo(460,200,720,-3,547,-500);
  ctx.moveTo(-530,555);ctx.quadraticCurveTo(-675,345,-870,65);
  ctx.moveTo(105,260);ctx.quadraticCurveTo(-29,62,ribs.x,ribs.y);
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.strokeStyle='#a56950';ctx.lineWidth=104;ctx.stroke();
  ctx.strokeStyle=regionPalette('valley')[2];ctx.lineWidth=84;ctx.stroke();
  ctx.strokeStyle='#e9c690';ctx.lineWidth=59;ctx.stroke();
  for(const [x,y] of [[-735,714],[-453,460],[-193,362],[182,276],[509,138],[615,-187],[559,-389]]){
    rr(ctx,x-22,y-12,44,19,5,'#bd885f','#986352',2);
    line(ctx,x-13,y-6,x+15,y-6,'#ead09c',2);
  }
}

export function drawBoneValley(ctx,time=0){
  if(typeof document!=='undefined'&&ctx.getTransform){drawIsland(ctx,'valley',time,g=>paintGround(g,true));return;}
  if(!ground){
    ground=document.createElement('canvas');ground.width=ground.height=1800;
    const buffer=ground.getContext('2d');buffer.translate(900,900);buffer.scale(.5,.5);
    paintGround(buffer);
  }
  ctx.drawImage(ground,-ARENA_HALF,-ARENA_HALF,ARENA_SIZE,ARENA_SIZE);
}

let allProps;
export function valleyProps(left,right,top,bottom){
  allProps??=[...props,...islandProps('valley',(x,y)=>!isInArena({x,y},-40))].sort((a,b)=>a.y-b.y);
  return allProps.filter(p=>p.x+p.w>left&&p.x-p.w<right&&p.y>top&&p.y-p.h<bottom);
}

function valleySkull(c,w){
 c.save();c.scale(w/150,w/150);
 poly(c,[[-67,-18],[-64,-43],[-38,-57],[-9,-62],[14,-49],[27,-30],[64,-21],[68,-3],[47,4],[19,-4],[-5,-14],[-31,-9]],'#d3ae80','#60483f',3);
 poly(c,[[-64,-43],[-38,-57],[-9,-62],[14,-49],[-10,-39],[-39,-33]],'#f8dbad');
 poly(c,[[13,-23],[45,-14],[58,-15],[57,-7],[39,-4],[15,-11]],'#69483e');
 oval(c,-28,-32,14,10,'#594137');oval(c,27,-25,6,4,'#745141');
 for(let i=0;i<6;i++){
  const x=18+i*6,y=-13+i*.6;
  poly(c,[[x-2,y],[x+4,y],[x+2,y+8]],'#ffdfab','#a38161',.8);
 }
 for(const side of [-1,1]){
  const x=side===-1?-45:-8;
  c.beginPath();c.moveTo(x,-46);c.quadraticCurveTo(x-20,-65,x-13,-81);
  c.quadraticCurveTo(x-7,-63,x+9,-54);
  c.lineWidth=8;c.strokeStyle='#785847';c.stroke();
  c.lineWidth=4;c.strokeStyle='#efcf9f';c.stroke();
 }
 c.restore();
}

function valleyShelter(c,t){
 for(const x of [-77,58]){
  line(c,x,2,x,-106,'#654437',7);
  poly(c,[[x-5,-103],[x,-118],[x+5,-103]],'#c69a67');
 }
 poly(c,[[-77,-98],[-12,-113],[58,-98],[70,-15],[-88,-15]],'#b56848','#5e4038',2);
 poly(c,[[-12,-113],[58,-98],[70,-15],[15,-39]],'#db9865','#79503e',2);
 poly(c,[[-10,-91],[13,-47],[28,-15],[-36,-15]],'#4e383a');
 for(const x of [-57,-38,43,55])line(c,x,-81,x*1.18,-20,'#edaa6e75',1.6);
 line(c,-88,-15,-103,5,'#79543d',1.7);line(c,70,-15,83,5,'#79543d',1.7);
 const fireX=72,fireY=14;
 glow(c,fireX,fireY-13,40,'rgba(255,159,66,.38)');
 for(let i=0;i<7;i++){
  const a=i*2*Math.PI/7;
  oval(c,fireX+Math.cos(a)*14,fireY+Math.sin(a)*5,5,3,'#8c6251');
 }
 for(const [offset,height,color] of [[0,28,'#e96d32'],[-6,17,'#ff9c3b'],[4,20,'#ffdc7a']]){
  const x=fireX+offset;
  poly(c,[[x-5,fireY],[x-7,fireY-height*.48],[x+Math.sin(t*8+offset)*4,fireY-height],[x+6,fireY-7],[x+4,fireY]],color);
 }
}

function violetCrystals(c,w,t){
 glow(c,0,-23,w*.72,'rgba(177,90,250,.38)');
 for(const [x,height] of [[-.29,.5],[0,.8],[.29,.44]]){
  const px=x*w,h=height*w,r=w*.13;
  poly(c,[[px-r,2],[px-r,-h*.61],[px,-h],[px+r,-h*.69],[px+r,2]],'#ad69d8','#594066',1.4);
  poly(c,[[px,-h],[px+r,-h*.69],[px+r,2],[px,2]],'#7044a1');
  line(c,px,-h+4,px-r*.7,-h*.59,'#f9dfff',1.7);
  oval(c,px+Math.sin(t*1.8+x)*9,-h-6,1.5,1.5,'#f9d9ff');
 }
}

export function drawValleyProp(ctx,p,time,fade){
  if(p.kind==='island'){ctx.save();if(fade)ctx.globalAlpha=.42;drawIslandProp(ctx,p,time);ctx.restore();return;}
  ctx.save();ctx.translate(p.x,p.y);
  if(fade)ctx.globalAlpha=.42;
  const {w,h}=p;
  const t=reducedMotion?.matches?0:time;
  if(p.kind==='tree'||p.kind==='skull'||p.kind==='camp'||p.kind==='violet'){
    if(p.kind==='tree')drawMeadowTree(ctx,w/175,'autumn',p.x+p.y);
    if(p.kind==='skull')valleySkull(ctx,w);
    if(p.kind==='camp')valleyShelter(ctx,t);
    if(p.kind==='violet')violetCrystals(ctx,w,t);
    ctx.restore();
    return;
  }
  oval(ctx,0,6,w*.54,14,'#5c3b394f');
  if(p.kind==='bone'){
    for(let i=0;i<5;i++){
      const x=(i-2)*w*.19,y=-i*5,reach=h*(.43+(i%3)*.14);
      ctx.beginPath();ctx.moveTo(x-13,y);ctx.bezierCurveTo(x-21,y-reach,x+23,y-reach-20,x+33,y-22);
      ctx.strokeStyle='#786452';ctx.lineCap='round';ctx.lineWidth=12;ctx.stroke();
      ctx.strokeStyle='#e4d1a7';ctx.lineWidth=8;ctx.stroke();
      oval(ctx,x-12,y,8,4,'#c6ae87');
    }
    if(p===ribs){
      poly(ctx,[[w*.33,-44],[w*.45,-57],[w*.59,-48],[w*.66,-31],[w*.62,-18],[w*.45,-17],[w*.35,-28]],'#ead6aa','#8e785e',3);
      oval(ctx,w*.49,-39,8,6,'#796052');
      oval(ctx,w*.6,-30,4,3,'#8d7256');
      line(ctx,w*.45,-19,w*.59,-21,'#a38c6e',2);
    }
  }else{
    poly(ctx,[[-w*.52,5],[-w*.41,-h*.37],[-w*.12,-h*.61],[w*.26,-h*.42],[w*.54,-h*.14],[w*.39,7]],'#8d6059','#664650',3);
    poly(ctx,[[-w*.41,-h*.37],[-w*.12,-h*.61],[w*.26,-h*.42],[w*.05,-h*.29]],'#c79575',null);
    poly(ctx,[[-w*.12,-h*.61],[w*.26,-h*.42],[w*.14,-h*.38],[w*.04,-h*.45],[-w*.13,-h*.49],[-w*.25,-h*.46]],'#8e9349');
    for(let i=0;i<6;i++){
      const x=(rnd(p.x+i*11)-.5)*w*.61,y=-h*(.08+rnd(p.y+i*13)*.22);
      line(ctx,x,y,x+w*.07,y-h*.04,'#e4be9b70',1.5);
    }
    for(const [x,y,s] of [[-.42,3,.16],[.31,6,.11],[.49,2,.08]]){
      poly(ctx,[[w*(x-s),y],[w*(x-s*.48),y-w*s*.68],[w*(x+s*.4),y-w*s*.81],[w*(x+s),y],[w*x,y+4]],'#af806a','#6d4c4d',1);
      line(ctx,w*x,y-3,w*(x+s*.4),y-w*s*.71,'#ddb194',1.15);
    }
    if(p.kind==='crystal'){
      for(const [x,y,scale] of [[-13,-11,.8],[3,-21,1.15],[22,-8,.64]]){
        poly(ctx,[[x-9*scale,y],[x-13*scale,y-34*scale],[x,y-58*scale],[x+13*scale,y-31*scale],[x+8*scale,y]],'#ffc574','#97584b',2);
        line(ctx,x,y-55*scale,x+2,y-9,'#ffe6a0',2);
      }
    }
  }
  ctx.restore();
}

export function drawValleyTrial(c,mark,status,time,torch=false){
 const lit=status==='lit',fighting=status==='fighting',ready=status==='ready';
 const accent=lit?'#ffe092':fighting?'#ed786b':ready?'#a5f1cf':'#b38ea4';
 const y=torch?-61:-151;
 c.save();c.translate(mark.x,mark.y);
 oval(c,0,7,torch?32:74,torch?9:20,'#31223678');
 if(torch){
  rr(c,-7,-49,14,52,4,'#6f5044','#473745',2);
  poly(c,[[-19,-58],[19,-58],[12,-43],[-12,-43]],'#9a796c','#4b3748',3);
 }else{
  poly(c,[[-59,5],[-43,-18],[42,-18],[60,5],[32,18],[-32,18]],'#876674','#432e48',3);
  rr(c,-36,-14,72,15,4,'#ad8183','#47334e',2);
  poly(c,[[-26,-13],[-17,-102],[0,-127],[17,-102],[26,-13]],'#62526f','#432e48',3);
  poly(c,[[0,-127],[17,-102],[26,-13],[0,-13]],'#4a3c60');
  for(let i=0;i<3;i++)line(c,-12,-39-i*17,12,-39-i*17,accent,2);
 }
 const motion=reducedMotion?.matches?0:time;
 const pulse=lit||fighting?Math.sin(motion*4)*4:0;
 if(lit||fighting||ready)oval(c,0,y+8,torch?23:34,13,lit?'#ffac493b':'#b7d7f033');
 poly(c,[[0,y-16+pulse],[11,y],[0,y+13],[-11,y]],accent,'#6c4357',2);
 if(lit)for(let i=0;i<4;i++){
  const t=(motion*.5+i*.25)%1;
  oval(c,Math.sin(t*7+i)*17,y-9-t*33,2.5*(1-t),2.5*(1-t),'#fce8a7');
 }
 c.restore();
}
