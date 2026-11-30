import {ARENA_POLYGON, isInArena} from './arena.js';
import {FOREST_VALLEY_GATE} from './bone-valley.js';
import {FOREST_LANDMARKS} from './twilight.js';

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
  for(const [dx,dy,height] of [[-135,-48,78],[-78,-92,113],[77,-82,87],[136,-44,101]]){
    ctx.fillStyle='#7d8590';ctx.fillRect(x+dx-12,y+dy-height,24,height);
    ctx.fillStyle='#4e6171';ctx.fillRect(x+dx+4,y+dy-height,8,height);
    rock(ctx,x+dx,y+dy-height,.52,'#849499');
  }
  ctx.strokeStyle='#ad9fd9';ctx.lineWidth=5;
  ctx.beginPath();ctx.ellipse(x,y-4,78,48,0,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x,y-43);ctx.lineTo(x+42,y-4);ctx.lineTo(x,y+32);ctx.lineTo(x-42,y-4);ctx.closePath();ctx.stroke();
}

function paintForest(ctx) {
  ctx.fillStyle='#172940';ctx.fillRect(-1800,-1800,3600,3600);
  const floor=ctx.createLinearGradient(-1100,-850,1000,1150);
  floor.addColorStop(0,'#234147');
  floor.addColorStop(.58,'#3d6261');
  floor.addColorStop(1,'#456b61');
  ctx.fillStyle=floor;ctx.beginPath();
  ARENA_POLYGON.forEach(({x,y},index)=>index?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fill();ctx.strokeStyle='#698189';ctx.lineWidth=20;ctx.stroke();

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
  ctx.quadraticCurveTo(-590,470,-420,510);
  ctx.bezierCurveTo(-190,570,75,150,470,150);
  ctx.quadraticCurveTo(685,-150,410,-495);
  ctx.moveTo(410,-495);ctx.quadraticCurveTo(640,-565,FOREST_VALLEY_GATE.x,FOREST_VALLEY_GATE.y);
  ctx.moveTo(-765,742);ctx.quadraticCurveTo(-900,670,spring.x,spring.y);
  ctx.moveTo(-420,510);ctx.quadraticCurveTo(-685,430,-820,65);
  ctx.strokeStyle='#334948';ctx.lineWidth=93;ctx.stroke();
  ctx.strokeStyle='#798477';ctx.lineWidth=78;ctx.stroke();
  ctx.strokeStyle='#909583';ctx.lineWidth=61;ctx.stroke();

  for(let i=0;i<135;i++){
    const x=random()*3300-1650,y=random()*3050-1525;
    if(isInArena({x,y}))continue;
    const height=68+random()*104,width=30+random()*31;
    ctx.fillStyle='#253850';ctx.fillRect(x-6,y-38,12,42);
    for(let tier=0;tier<3;tier++){
      ctx.fillStyle=['#244252','#315666','#3d6470'][tier];
      const foot=y-tier*height*.26;
      ctx.beginPath();ctx.moveTo(x,foot-height*.6);
      ctx.lineTo(x-width+tier*8,foot);ctx.lineTo(x+width-tier*8,foot);
      ctx.closePath();ctx.fill();
    }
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
  for(const [x,y] of [[-690,643],[-235,468],[130,245],[420,190],[605,-375]]){
    ctx.fillStyle='#54667a';ctx.fillRect(x-10,y-62,20,62);
    ctx.fillStyle='#8793a0';ctx.fillRect(x-15,y-68,30,12);
    ctx.fillStyle='#a8dde4';ctx.beginPath();ctx.moveTo(x,y-96);
    ctx.lineTo(x+12,y-75);ctx.lineTo(x,y-61);ctx.lineTo(x-12,y-75);
    ctx.closePath();ctx.fill();
  }
}

export function drawTwilightForest(ctx,time) {
  if(!background){
    background=document.createElement('canvas');
    background.width=background.height=1800;
    const buffer=background.getContext('2d');
    buffer.translate(900,900);buffer.scale(.5,.5);paintForest(buffer);
  }
  ctx.drawImage(background,-1800,-1800,3600,3600);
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
  [-1030,890],[-1085,390],[-550,740],[-335,365],[-115,620],
  [-760,-180],[-385,-240],[190,-220],[750,420],[925,135],[-20,-680],[858,-490],
];
const twilightTrees=groves.flatMap(([x,y],group)=>
  [[0,0],[56,-34],[-47,30],[82,35],[-83,-54]].map(([dx,dy],index)=>({
    x:x+dx,y:y+dy,w:73+(index+group)%3*12,h:113+(index+group)%4*13,
  })).filter(point=>isInArena(point,35))
).sort((a,b)=>a.y-b.y);

export function twilightProps(left,right,top,bottom){
  return twilightTrees.filter(p=>p.x+p.w>left&&p.x-p.w<right&&p.y>top&&p.y-p.h<bottom);
}

export function drawTwilightProp(ctx,p,time,fade){
  const {x,y,w,h}=p;
  ctx.save();
  if(fade)ctx.globalAlpha=.36;
  oval(ctx,x+7,y+2,w*.47,13,'#142c3a82');
  ctx.fillStyle='#3d4552';ctx.fillRect(x-6,y-49,12,48);
  for(let tier=0;tier<3;tier++){
    const foot=y-20-tier*h*.21;
    const width=w*(.5-tier*.065),height=h*(.48-tier*.045);
    ctx.fillStyle=['#1a434c','#265861','#346a6c'][tier];
    ctx.strokeStyle='#142f40';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x,foot-height);
    ctx.quadraticCurveTo(x-width*.43,foot-13,x-width,foot);
    ctx.quadraticCurveTo(x,foot+13,x+width,foot);
    ctx.quadraticCurveTo(x+width*.49,foot-10,x,foot-height);
    ctx.closePath();ctx.fill();ctx.stroke();
    oval(ctx,x-10,foot-8,width*.26,4,'#8caea748');
  }
  ctx.restore();
}
