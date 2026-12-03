import {drawMeadowTree} from './meadow-tree-art.js';
import {poly,rr,line,rnd,glow} from './town-art.js';
import {drawWoodlandFir} from './woodland-art.js';
import {paintRegionSurface,regionPalette} from './region-paint.js';
import {ARENA_POLYGON, isInArena} from './arena.js';
import {FOREST_VALLEY_GATE} from './bone-valley.js';
import {FOREST_LANDMARKS} from './twilight.js';
import {drawIsland,islandProps,drawIslandProp} from './island-art.js';

let background;
const [spring,ruins]=FOREST_LANDMARKS;

function oval(ctx,x,y,rx,ry,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
}
function rock(ctx,x,y,scale,color){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.fillStyle=color;ctx.beginPath();
  ctx.moveTo(-26,5);ctx.lineTo(-19,-18);ctx.lineTo(4,-30);
  ctx.lineTo(25,-19);ctx.lineTo(33,4);ctx.lineTo(9,13);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#b4b6c16b';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-19,-18);ctx.lineTo(4,-30);ctx.lineTo(25,-19);ctx.stroke();
  ctx.restore();
}
function springArt(ctx){
  const {x,y}=spring;
  oval(ctx,x,y,153,113,'#304f58');
  oval(ctx,x,y,130,92,'#63818a');
  oval(ctx,x,y-6,112,79,'#497c86');
  oval(ctx,x,y-8,94,62,'#67b7bc');
  oval(ctx,x,y-10,70,43,'#78c4c2');
  for(let i=0;i<11;i++){
    const a=i*Math.PI*2/11;
    if(Math.sin(a)>.15&&Math.abs(Math.cos(a))<.55)continue;
    rock(ctx,x+Math.cos(a)*137,y+Math.sin(a)*90,1+i%3*.19,i%2?'#586e80':'#697f8d');
  }
}
function ruinsArt(ctx){
  const {x,y}=ruins;
  oval(ctx,x,y,234,151,'#263b4f');
  oval(ctx,x,y,207,134,'#536376');
  oval(ctx,x,y,178,112,'#344d61');
  ctx.strokeStyle='#a4a1a580';ctx.lineWidth=3;
  for(let t=0;t<18;t++){
    const a=t*Math.PI*2/18;
    ctx.beginPath();ctx.moveTo(x+Math.cos(a)*175,y+Math.sin(a)*110);
    ctx.lineTo(x+Math.cos(a)*201,y+Math.sin(a)*130);ctx.stroke();
  }
  ctx.strokeStyle='#ad9fd9';ctx.lineWidth=5;
  ctx.beginPath();ctx.ellipse(x,y-4,78,48,0,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x,y-43);ctx.lineTo(x+42,y-4);ctx.lineTo(x,y+32);ctx.lineTo(x-42,y-4);ctx.closePath();ctx.stroke();
}

// On the floating island the island art supplies the sky, cliff and ground colour;
// only the forest's own surface, paths and landmarks are painted here.
function paintForest(ctx,island=false) {
  if(!island){ctx.fillStyle='#172940';ctx.fillRect(-1800,-1800,3600,3600);}
  const floor=ctx.createLinearGradient(-1100,-850,1000,1150);
  floor.addColorStop(0,'#234147');
  floor.addColorStop(.58,'#3d6261');
  floor.addColorStop(1,'#456b61');
  ctx.fillStyle=floor;ctx.beginPath();
  ARENA_POLYGON.forEach(({x,y},index)=>index?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  if(!island){ctx.fill();ctx.strokeStyle='#698189';ctx.lineWidth=20;ctx.stroke();}
  ctx.save();ctx.clip();if(island)ctx.globalAlpha=.45;paintRegionSurface(ctx,'forest');ctx.restore();

  let seed=31;
  const random=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
  for(let i=0;i<640;i++){
    const x=random()*2900-1450,y=random()*2700-1350;
    if(!isInArena({x,y}))continue;
    ctx.fillStyle=i%4?'#193d3828':'#97afa83b';
    ctx.beginPath();ctx.ellipse(x,y,5+random()*17,3+random()*7,0,0,Math.PI*2);ctx.fill();
  }
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(-910,975);
  ctx.quadraticCurveTo(-768,758,-676,573);
  ctx.bezierCurveTo(-702,395,-306,491,-165,305);
  ctx.bezierCurveTo(-33,152,42,62,212,-32);
  ctx.quadraticCurveTo(346,-186,410,-495);
  ctx.quadraticCurveTo(611,-526,FOREST_VALLEY_GATE.x,FOREST_VALLEY_GATE.y);
  ctx.moveTo(-676,573);ctx.quadraticCurveTo(-866,528,spring.x,spring.y);
  ctx.moveTo(-165,305);ctx.quadraticCurveTo(-525,209,-759,152);
  ctx.moveTo(212,-32);ctx.quadraticCurveTo(455,67,635,188);
  for(const [color,width] of [['#183c3f',124],['#617c70',97],[regionPalette('forest')[2],70],['#c2ac8880',43]]){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }

  for(const [gx,gy] of [[-805,815],[-730,335],[-365,83],[192,-130],[870,450],[-650,-456],[830,-565]]){
    for(let i=0;i<17;i++){
      const x=gx+(random()-.5)*220,y=gy+(random()-.5)*145;
      if(!isInArena({x,y},25))continue;
      oval(ctx,x,y,15+random()*21,5+random()*9,'#102f3f46');
      oval(ctx,x-5,y-4,6+random()*7,2+random()*4,i%3?'#5f8e7b':'#81a691');
    }
  }
  springArt(ctx);ruinsArt(ctx);

}

export function drawTwilightForest(ctx,time) {
  if(typeof document!=='undefined'&&ctx.getTransform)drawIsland(ctx,'forest',time,g=>paintForest(g,true));
  else if(!background){
    background=document.createElement('canvas');
    background.width=background.height=1800;
    const buffer=background.getContext('2d');
    buffer.translate(900,900);buffer.scale(.5,.5);paintForest(buffer);
  }
  if(background)ctx.drawImage(background,-1800,-1800,3600,3600);
  ctx.save();
  ctx.strokeStyle='#c6ffe7';
  for(let i=0;i<3;i++){
    const phase=(time*.48+i/3)%1;
    ctx.globalAlpha=.55*(1-phase);ctx.lineWidth=2.4;ctx.beginPath();
    ctx.ellipse(spring.x,spring.y-7,16+phase*74,9+phase*42,0,0,Math.PI*2);ctx.stroke();
  }
  for(let i=0;i<20;i++){
    const x=-1230+(i*389%2350)+Math.sin(time*.6+i)*12;
    const y=-720+(i*271%1740)+Math.cos(time*.65+i)*10;
    ctx.globalAlpha=.25+.3*((Math.sin(time*1.7+i)+1)*.5);
    oval(ctx,x,y,2.8,2.8,'#ffe397');
  }
  ctx.restore();
}

const groves=[
  [-1030,890],[-1085,390],[-465,754],[-316,583],[-20,431],
  [-750,-180],[-405,-300],[135,-354],[785,448],[948,58],[-82,-696],[830,-450],
];
const fixtures=[
 ...[[-688,649],[-332,449],[15,116],[265,-104],[610,-565]].map(([x,y])=>({x,y,w:46,h:104,kind:'lantern'})),
 ...[[-139,-67,100],[-81,-106,151],[76,-104,130],[147,-59,107]].map(([dx,dy,h])=>({
  x:ruins.x+dx,y:ruins.y+dy,w:55,h,kind:'pillar',
 })),
 ...[[-870,749],[-920,521],[-510,366],[-253,154],[352,151],[776,-252],[-55,-445],[-640,-370]].map(([x,y])=>({x,y,w:92,h:53,kind:'mushrooms'})),
 {x:ruins.x,y:ruins.y-111,w:265,h:204,kind:'arch'},
];
const twilightObjects=[
 ...groves.flatMap(([x,y],group)=>
  [[0,0],[51,-42],[-62,25],[80,46],[-83,-59]].map(([dx,dy],index)=>{
   const broad=index===0&&group%3!==1;
   return {x:x+dx,y:y+dy,w:broad?141:86+(index+group)%3*12,h:broad?187:125+(index+group)%4*13,kind:broad?'broadleaf':'fir'};
  })),
 ...fixtures,
].filter(point=>isInArena(point,32)).sort((a,b)=>a.y-b.y);

let rimObjects;
export function twilightProps(left,right,top,bottom){
 // Only the rim tree line: the forest already has its own groves inside.
 rimObjects??=[...twilightObjects,...islandProps('forest',(x,y)=>!isInArena({x,y},-40))].sort((a,b)=>a.y-b.y);
 return rimObjects.filter(p=>p.x+p.w/2>left&&p.x-p.w/2<right&&p.y+19>top&&p.y-p.h<bottom);
}

function twilightFixture(c,p,t){
 const {kind,h,x}=p;
 if(kind==='mushrooms'){
  for(let i=0;i<5;i++){
   const px=(rnd(x+i*9)-.5)*76,py=rnd(x+i*9+2)*15,k=8+rnd(x+i*9+4)*17;
   oval(c,px,py,10,4,'#193d40a0');
   rr(c,px-2.5,py-k,5,k,2,'#b6c0bf');
   glow(c,px,py-k-4,k*.95,'rgba(152,115,230,.25)');
   oval(c,px,py-k,k*.64,k*.29,i%2?'#ad84d2':'#796eb0');
   oval(c,px-3,py-k-2,k*.21,2,'#e4cef0');
  }
 }else if(kind==='arch'){
  for(const side of [-1,1]){
   for(const [width,color] of [[29,'#283039'],[20,'#62565a'],[6,'#9a8171']]){
    c.beginPath();c.moveTo(side*112,20);c.bezierCurveTo(side*66,-17,side*89,-106,side*24,-149);
    c.quadraticCurveTo(side*7,-163,0,-162);
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
   }
  }
  glow(c,0,-146,44,'rgba(153,116,233,.3)');
  poly(c,[[0,-173],[11,-153],[0,-134],[-11,-153]],'#a791e0','#e3ccff',1.4);
 }else{
  const lamp=kind==='lantern';
  oval(c,0,5,lamp?23:34,8,'#152c3d70');
  rr(c,-16,-16,32,19,4,'#526271','#304553',2);
  poly(c,[[-12,-11],[-10,-h+26],[-4,-h+20],[11,-h+28],[13,-10]],'#607981','#344753',2);
  poly(c,[[-10,-h+26],[-4,-h+20],[11,-h+28],[1,-h+33]],'#a8bab3');
  for(let i=0;i<3;i++)line(c,-8,-22-i*15,5,-24-i*15,'#405c64',1.5);
  if(lamp){
   const y=-h+12+Math.sin(t*1.9+x)*3;
   glow(c,0,y,32,'rgba(130,220,214,.36)');
   poly(c,[[0,y-14],[9,y],[0,y+12],[-9,y]],'#9cdbd1','#d4f7e6',1.4);
  }else{
   line(c,-5,0,-10,-19,'#759874',3);line(c,9,0,12,-21,'#819e71',2.5);
  }
 }
}

export function drawTwilightProp(ctx,p,time,fade){
 if(p.kind==='island'){ctx.save();if(fade)ctx.globalAlpha*=.36;drawIslandProp(ctx,p,time);ctx.restore();return;}
 const {x,y,w,h,kind}=p;
 ctx.save();
 if(fade)ctx.globalAlpha*=.36;
 if(kind==='fir')drawWoodlandFir(ctx,x,y,w,h,(w+h)%3===0?2:1,Math.sin(time*1.7+x*.017)*.035);
 else{
  ctx.translate(x,y);
  if(kind==='broadleaf')drawMeadowTree(ctx,.82,'green',x+y);
  else twilightFixture(ctx,p,time);
 }
 ctx.restore();
}
