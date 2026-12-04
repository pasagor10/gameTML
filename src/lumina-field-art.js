import {isInArena} from './arena.js';
import {createIslandRim,drawIsland} from './island-art.js';
import {drawMeadowTree} from './meadow-tree-art.js';
import {drawTwilightProp} from './twilight-art.js';
import {drawValleyProp} from './bone-valley-art.js';
import {glow,line,oval,poly,rnd,rr,sprite} from './town-art.js';
import {FOREST_POOL,MEADOW_BRIDGE,MEADOW_FALL,MEADOW_STREAM,onLuminaWater} from './lumina-terrain.js';

const TAU=Math.PI*2;
const palettes={
  meadow:{grass:['#547c5270','#d0df8070','#7ca65a70'],road:['#849457','#b8ad74','#e6cb91'],small:['#f8dda3','#fff8d8','#eaa8bf','#a599de'],trees:['green','gold','pine'],stone:['#54685b','#8a9a71','#b1b685']},
  forest:{grass:['#294d5766','#adb98a50','#3e766b77'],road:['#45625f','#708e77','#aab492'],small:['#b89ee8','#d7e7b5','#76d5bd','#eed594'],trees:['pineDark','pine','green'],stone:['#3f525d','#788a88','#a8aea3']},
  valley:{grass:['#98626e5c','#f0c18c80','#a76e4d5e'],road:['#985f59','#b87f66','#eec995'],small:['#eed2a8','#f9e0bc','#ad8490','#ba9f72'],trees:['gold','autumn'],stone:['#79505c','#ae776f','#e3a78a']},
};
const site=(anchor,kind,x=0,y=0,k=1)=>({x:anchor.x+x,y:anchor.y+y,kind,k});
const styles={windmill:[240,290],spring:[245,140],temple:[340,265],ruin:[210,160],tower:[150,202],
  camp:[200,155],bone:[300,210],skull:[164,118],lantern:[70,110],mushrooms:[100,75],crystal:[105,115],
  rock:[200,150],thicket:[110,65],garden:[150,102],fence:[160,75],waterwheel:[165,167],pine:[185,235]};
const cache=new Map(),propSprites=new Map();

function segment(point,a,b){
  const x=b.x-a.x,y=b.y-a.y,length=x*x+y*y;
  const t=length?Math.max(0,Math.min(1,((point.x-a.x)*x+(point.y-a.y)*y)/length)):0;
  return Math.hypot(point.x-a.x-t*x,point.y-a.y-t*y);
}

function plannedScenery(map){
  const p=map.spawn,spine=map.roads[0].points;
  const features=map.landmarks.filter(mark=>mark.silhouette!=='trial').map(mark=>site(mark.position,mark.silhouette,0,mark.silhouette==='windmill'?-110:0,1.14));
  if(map.id==='meadow')return [...features,
    site(p,'windmill',-278,-138,1.06),site(p,'garden',-210,62,1.3),site(p,'fence',99,75),site(p,'camp',208,-100,.72),
    site(p,'thicket',30,-180,.95),site(p,'thicket',123,162,1.32),site(p,'tree',-127,-275,1.19),
    site(p,'garden',252,212,1.22),site(p,'fence',-148,197,.79),site(spine[1],'waterwheel',-215,-148,1.04),site(spine[2],'ruin',-115,-152),
    site(map.boss.position,'ruin',-92,-100,.9)];
  if(map.id==='forest')return [...features,
    site(p,'temple',-267,-138,1.07),site(p,'lantern',-83,38,1.08),site(p,'lantern',112,32,1.03),site(p,'mushrooms',147,-82,1.36),
    site(p,'mushrooms',153,106,1.07),site(p,'ruin',-175,225,.73),site(p,'lantern',155,192,.84),
    site(p,'pine',-325,93,1.2),site(p,'pine',-354,-8,.94),site(p,'pine',230,-132,1.17),
    site(spine[2],'lantern',88,56),site(spine[3],'ruin',-101,-139),site(map.boss.position,'temple',-14,-142,1.13)];
  return [...features,
    site(p,'bone',-245,-129,1.54),site(p,'camp',174,-124,1.2),site(p,'skull',-108,165,.86),
    site(p,'crystal',214,88,1.37),site(p,'rock',-299,109,1.24),
    site(p,'rock',224,186,.96),site(p,'bone',-51,258,.57),site(p,'crystal',132,-246,.91),site(spine[2],'bone',95,-130,.98),
    site(spine[3],'skull',-100,-110,1.0),site(map.boss.position,'crystal',-152,-134,1.55)];
}

function layout(map){
  const scenery=plannedScenery(map),palette=palettes[map.id],roads=map.roads.flatMap(road=>road.points.slice(1).map((b,i)=>[road.points[i],b,road.width]));
  const {left,right,top,bottom}=map.bounds;
  const seed=map.id==='forest'?4500:map.id==='valley'?8800:1200;
  const nearRoad=(x,y,margin)=>roads.some(([a,b,w])=>segment({x,y},a,b)<w/2+margin);
  const inBounds=(p,r)=>isInArena(p,r,map.polygon);
  const canPlant=(x,y,r)=>inBounds({x,y},r)&&!nearRoad(x,y,52)&&!onLuminaWater(map.id,{x,y},35)
    &&Math.hypot(x-map.spawn.x,y-map.spawn.y)>205
    &&map.spots.every(s=>Math.hypot(x-s.position.x,y-s.position.y)>s.radius+62)
    &&scenery.every(s=>Math.hypot(x-s.x,(y-s.y)*1.35)>104);
  const add=(x,y,kind,k,n)=>{
    const [w,h]=styles[kind]??[190,225];scenery.push({x,y,kind,k,seed:n,w:w*k,h:h*k});
  };
  for(let gi=0;gi<180;gi++){
    const v=seed+gi*97,gx=left+rnd(v)*(right-left),gy=top+rnd(v+5)*(bottom-top);
    if(!canPlant(gx,gy,115))continue;
    for(let j=0;j<3+Math.floor(rnd(v+3)*4);j++){
      const n=v+j*13,a=n*2.399,r=j?83+rnd(n+8)*117:0;
      const x=gx+Math.cos(a)*r,y=gy+Math.sin(a)*r*.77;
      if(!canPlant(x,y,82))continue;
      const type=map.id==='valley'?(j===0?'rock':j%3===0?'crystal':j%2?'thicket':'tree'):j%4===3?'thicket':'tree';
      add(x,y,type,.63+rnd(n+1)*.65,n);
    }
  }
  for(let i=0;i<map.polygon.length;i++){
    const a=map.polygon[i],b=map.polygon[(i+1)%map.polygon.length];
    const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);
    for(let d=60;d<l-50;d+=144){
      const n=seed+i*180+d,z=48+rnd(n)*38;
      const x=a.x+(d*dx+z*dy)/l,y=a.y+(d*dy-z*dx)/l;
      if(map.portals.some(portal=>Math.hypot(portal.rim.x-x,portal.rim.y-y)<200))continue;
      const type=map.id==='valley'?(d%5===0?'rock':'crystal'):dy>=0&&dx<0&&d%3===0?'thicket':'tree';
      add(x,y,type,.76+rnd(n+3)*.62,n);
    }
  }
  const props=scenery.map((item,i)=>{
    if(item.w)return item;
    const [w,h]=styles[item.kind]??[190,225];
    return {...item,w:w*item.k,h:h*item.k,seed:seed+i*7};
  }).sort((a,b)=>a.y-b.y);
  const meadowFall=map.id==='meadow'?[MEADOW_FALL.x,MEADOW_FALL.y]:undefined;
  return {map,palette,props,roads,nearRoad,seed,fall:meadowFall,
    geometry:createIslandRim(map.polygon,{grow:64,depth:285,fall:meadowFall,fallLength:590,bounds:map.bounds,portals:map.portals})};
}

function worldArt(map){
  if(!cache.has(map.id))cache.set(map.id,layout(map));
  return cache.get(map.id);
}

function pad(c,x,y,rx,ry,palette){
  oval(c,x+9,y+11,rx*1.02,ry*1.03,palette.road[0]);oval(c,x,y,rx,ry,palette.road[1]);
  oval(c,x-5,y-4,rx*.91,ry*.86,palette.road[2]);
}

function streamPath(c){
  c.beginPath();c.moveTo(MEADOW_STREAM[0].x,MEADOW_STREAM[0].y);
  for(let i=1;i<MEADOW_STREAM.length;i+=3){
    const [a,b,end]=MEADOW_STREAM.slice(i,i+3);
    c.bezierCurveTo(a.x,a.y,b.x,b.y,end.x,end.y);
  }
}

function paintWater(c,art,box){
  if(art.map.id==='forest'){
    const {x,y,rx,ry}=FOREST_POOL;
    if(x<box.l-rx-35||x>box.r+rx+35||y<box.t-ry-35||y>box.b+ry+35)return;
    c.save();c.translate(x,y);pool(c,rx,ry);c.restore();
  }
  if(!art.fall)return;
  const [x,y]=art.fall;
  if(x<box.l-400||x>box.r+400||y<box.t-50||y>box.b+540)return;
  c.save();c.lineCap='round';
  streamPath(c);
  for(const [width,color] of [[115,'#718757'],[97,'#bccc91'],[79,'#347b80'],[63,'#53aaa8'],[38,'#6cbab0']]){
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  for(let j=0;j<24;j++){
    const n=art.seed+j*3,a=rnd(n)*TAU,k=3+rnd(n+1)*8;
    oval(c,x-150+Math.cos(a)*k*4,y-491+Math.sin(a)*k*1.4,k*1.5,k*.34,'#d4ead66c');
  }
  c.restore();
}

function paintBridge(c){
  const {x,y,heading,length,width}=MEADOW_BRIDGE;
  c.save();c.translate(x,y);c.rotate(heading);
  rr(c,-length/2-4,-width/2+9,length+14,width+7,8,'#344b558c');
  rr(c,-length/2,-width/2,length,width,7,'#b9906e','#70525a',4);
  for(let dx=-length/2+10;dx<length/2-4;dx+=15){
    rr(c,dx,-width/2+3,12,width-6,3,'#ceab7e','#98745f',1.4);
    line(c,dx+2,-width/2+10,dx+2,width/2-10,'#e4c49982',1.3);
    for(const side of [-1,1])oval(c,dx+6,side*(width/2-6),1.8,1.5,'#6f5963');
  }
  for(const side of [-1,1]){
    const by=side*(width/2+3);
    line(c,-length/2,by,length/2,by,'#724f5a',7);
    line(c,-length/2,by-2,length/2,by-2,'#ddb586',3);
    for(let j=-1;j<=1;j++)rr(c,j*(length/2-6)-4,by-7,9,14,2,'#987262','#6d505a',2);
  }
  c.restore();
}

function paintLand(c,box,art){
  const {map,palette,seed,nearRoad,roads}=art;
  const inView=(x,y,m)=>x>box.l-m&&x<box.r+m&&y>box.t-m&&y<box.b+m;
  for(let row=Math.floor((box.t-235)/240);row<=Math.ceil((box.b+235)/240);row++){
    for(let col=Math.floor((box.l-235)/255);col<=Math.ceil((box.r+235)/255);col++){
      const n=seed+row*1381+col*78,x=col*255+(rnd(n)-.5)*200,y=row*240+(rnd(n+1)-.5)*190;
      if(!inView(x,y,240))continue;
      const radius=105+rnd(n+6)*137;
      c.save();c.translate(x,y);c.scale(1,.44+rnd(n+7)*.43);
      const shade=c.createRadialGradient(0,0,radius*.07,0,0,radius);
      shade.addColorStop(0,palette.grass[Math.floor(rnd(n+4)*3)]);shade.addColorStop(1,'#00000000');
      c.fillStyle=shade;c.fillRect(-radius,-radius,radius*2,radius*2);c.restore();
      if(map.id==='valley'){
        for(let j=0;j<4;j++){
          const q=n+j*29,u=x+(rnd(q)-.5)*145,v=y+(rnd(q+2)-.5)*70;
          line(c,u,v,u+15+rnd(q+7)*36,v-4,palette.stone[j%3]+'77',2.2);
        }
      }
    }
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  for(const road of map.roads){
    if(!road.points.some((p,i,all)=>i>0&&Math.min(p.x,all[i-1].x)<box.r+100&&Math.max(p.x,all[i-1].x)>box.l-100
      &&Math.min(p.y,all[i-1].y)<box.b+100&&Math.max(p.y,all[i-1].y)>box.t-100))continue;
    c.beginPath();
    c.moveTo(road.points[0].x,road.points[0].y);
    for(let i=1;i<road.points.length-1;i++){
      const p=road.points[i],after=road.points[i+1];
      c.arcTo(p.x,p.y,after.x,after.y,Math.min(70,road.width*.55));
    }
    const end=road.points.at(-1);
    c.lineTo(end.x,end.y);
    for(const [extra,color] of [[10,palette.road[0]],[-2,palette.road[1]],[-24,palette.road[2]]]){
      c.strokeStyle=color;c.lineWidth=road.width+extra;c.stroke();
    }
  }
  c.restore();
  if(inView(map.spawn.x,map.spawn.y,180))pad(c,map.spawn.x,map.spawn.y,161,102,palette);
  for(let i=0;i<roads.length;i++){
    const [a,b,width]=roads[i],dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
    if(!length)continue;
    for(let d=16;d<length;d+=21){
      const n=seed+i*471+d,s=d/length;
      const x=a.x+dx*s,y=a.y+dy*s;
      if(!inView(x,y,85))continue;
      const side=rnd(n)<.5?-1:1,reach=width*.5+4+rnd(n+2)*16;
      const px=x-dy/length*reach*side,py=y+dx/length*reach*side;
      if(!nearRoad(px,py,-7)){
        oval(c,px+2,py+2,5+rnd(n+4)*7,3,palette.stone[0]+'88');
        oval(c,px,py,5+rnd(n+4)*7,2.7,palette.stone[2]);
      }
      const ox=x+(rnd(n+3)-.5)*width*.55,oy=y+(rnd(n+5)-.5)*width*.35;
      oval(c,ox,oy,3+rnd(n+7)*7,1+rnd(n+10)*2,palette.road[1]+'8c');
    }
  }
  for(let row=Math.floor((box.t-52)/78);row<=Math.ceil((box.b+52)/78);row++){
    for(let col=Math.floor((box.l-52)/89);col<=Math.ceil((box.r+52)/89);col++){
      const n=seed+row*1973+col*34;
      const x=col*89+rnd(n)*78,y=row*78+rnd(n+1)*70;
      if(nearRoad(x,y,27)||rnd(n+6)<.41)continue;
      for(let i=0;i<4;i++){
        const q=n+i*11,px=x+(rnd(q+2)-.5)*45,py=y+(rnd(q+3)-.5)*26;
        if(map.id==='valley'){
          oval(c,px+2,py+2,5,2.4,palette.stone[0]+'88');oval(c,px,py,4+rnd(q)*5,2,palette.small[i]);
        }else{
          line(c,px,py+4,px-1,py-7,palette.stone[0],1.6);
          oval(c,px,py-7,4.5,2.8,palette.small[i]);oval(c,px-1,py-8,1.9,1.4,'#fff4cb');
        }
      }
    }
  }
  paintWater(c,art,box);
  if(map.id==='meadow'&&inView(MEADOW_BRIDGE.x,MEADOW_BRIDGE.y,160))paintBridge(c);
}

function woodBase(c,y=-6){
  oval(c,13,8,92,29,'#3e435765');
  poly(c,[[-65,y],[-62,y-70],[-14,y-91],[59,y-72],[62,y],[-12,y+14]],'#e5c99d','#604b55',3);
  poly(c,[[-12,y+14],[-10,y-65],[59,y-72],[62,y]],'#b79585');
  for(let i=0;i<4;i++)line(c,-61,y-14-i*13,57,y-17-i*13,'#8e74663d',2);
}
function cabin(c,forest=false){
  woodBase(c);
  const roof=forest?'#55527d':'#aa5e60',lit=forest?'#8582ac':'#d98766',shadow=forest?'#3c415e':'#814861';
  poly(c,[[-85,-67],[-40,-135],[18,-142],[84,-73],[63,-58],[-4,-75],[-67,-55]],roof,'#4f455b',4);
  poly(c,[[-85,-67],[-40,-135],[18,-142],[-10,-125],[-68,-57]],lit);
  poly(c,[[18,-142],[84,-73],[63,-58],[-4,-75]],shadow);
  for(let j=0;j<4;j++)line(c,-70+j*9,-76-j*13,67-j*13,-76-j*12,shadow,3);
  line(c,-40,-135,18,-142,'#f8d9af',3);
  rr(c,-22,-58,33,60,7,'#715761','#493b52',3);
  for(const x of [-49,35]){
    rr(c,x-10,-56,23,23,5,forest?'#9ed9cd':'#f7d785','#6f5a66',2);
    line(c,x+1,-55,x+1,-34,'#886f70',2);
  }
}

function sails(c,t){
  c.save();c.translate(-3,-128);c.rotate(.34+t*.72);
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);line(c,0,0,0,-84,'#624950',6);
    poly(c,[[3,-28],[20,-40],[19,-79],[3,-86]],'#f1dcb1','#765b64',2.4);
    for(let y=-43;y>-80;y-=11)line(c,4,y,18,y+3,'#ad9076',1.4);
  }
  oval(c,0,0,10,9,'#d4a57c');c.restore();
}

function ruin(c,theme){
  oval(c,9,9,100,26,'#35485562');
  for(const side of [-1,1]){
    const x=side*64;
    rr(c,x-19,-109,38,114,5,'#8d9e93','#455760',3);
    rr(c,x-24,-114,48,15,5,'#b4bb9e','#57696a',2);
    line(c,x-14,-98,x-13,-9,'#c0c5a4',3);
    for(let j=0;j<3;j++)line(c,x-17,-24-j*25,x+17,-27-j*25,'#627574',2);
  }
  c.beginPath();c.moveTo(-64,-105);c.quadraticCurveTo(-21,-162,0,-162);c.quadraticCurveTo(45,-156,64,-106);
  c.strokeStyle='#465666';c.lineWidth=23;c.stroke();c.strokeStyle='#a6ada2';c.lineWidth=15;c.stroke();
  poly(c,[[-8,-148],[0,-162],[8,-148],[0,-134]],theme==='forest'?'#c7a6e8':'#b5ebbd','#e5e1c1',2);
}

function plant(c,biome,n){
  const p=palettes[biome];
  for(let i=0;i<5;i++){
    const x=(i-2)*17,y=Math.sin(i*3+n)*9,r=13+rnd(n+i)*8;
    oval(c,x+5,y+4,r*1.2,9,p.stone[0]+'66');
    oval(c,x,y,r,r*.66,p.stone[1]);
    oval(c,x-4,y-4,r*.67,r*.43,p.stone[2]);
    for(let j=0;j<2;j++)oval(c,x+(j-1)*7,y-5-j*5,3.1,2.7,p.small[(i+j)%4]);
  }
}

function pool(c,rx,ry){
  oval(c,8,9,rx+12,ry+9,'#405c6a74');
  oval(c,0,0,rx+7,ry+6,'#a3ae9b');
  oval(c,0,0,rx,ry,'#3c7584');
  oval(c,-4,-2,rx*.89,ry*.86,'#5caaa6');
  oval(c,-rx*.25,-ry*.27,rx*.45,ry*.19,'#7fc9b7');
  for(let i=0;i<16;i++){
    const a=i*TAU/16,x=Math.cos(a)*rx,y=Math.sin(a)*ry;
    oval(c,x+2,y+2,12,7,'#4b6670');oval(c,x,y,12,7,'#95a196');oval(c,x-3,y-2,7,3.5,'#bcc5ae');
  }
  for(const [x,y] of [[-.49,.08],[.37,-.31],[.59,.13]]){
    oval(c,x*rx,y*ry,10,4,'#4f8f71');oval(c,x*rx+3,y*ry-3,3.8,2.2,'#efb1d4');
  }
}

function propBase(c,p,biome){
  const {kind,seed}=p;
  if(kind==='tree'||kind==='pine'){
    const types=palettes[biome].trees;
    drawMeadowTree(c,kind==='pine'?1.06:.98,kind==='pine'?'pineDark':types[seed%types.length],seed);
    return;
  }
  if(kind==='thicket'||kind==='garden'||kind==='fence'){
    if(kind==='garden'){
      for(let j=0;j<3;j++){
        rr(c,-67,-65+j*23,126,22,7,'#99725c','#795b5f',2);
        for(let i=0;i<7;i++){const x=-56+i*17,y=-55+j*23;
          oval(c,x+1,y+1,8,5,'#618a48');oval(c,x-2,y-1,6,3.6,'#9fbb5d');
          oval(c,x-2,y+2,3.6,3.0,i%2?'#eec274':'#d28b78');}
      }
    }
    if(kind==='fence'){
      for(const x of [-68,0,68])rr(c,x-4,-37,8,38,2,'#c4a17e','#715a62',2);
      line(c,-69,-22,70,-25,'#755967',8);line(c,-69,-25,70,-28,'#d5b48a',5);
    }
    if(kind!=='fence')plant(c,biome,seed);
    return;
  }
  if(kind==='windmill'||kind==='temple'||kind==='camp'||kind==='tower'||kind==='waterwheel'){
    if(kind==='camp'&&biome==='valley'){drawValleyProp(c,{...p,x:0,y:0,w:160,h:154},0,false);return;}
    if(kind==='temple'){
      oval(c,14,8,132,36,'#303f5966');
      for(const x of [-84,80]){drawMeadowTreeAt(c,x,14,.66,x+seed);}
      ruin(c,biome);
      c.save();c.translate(0,-43);c.scale(.82,.82);cabin(c,true);c.restore();
      return;
    }
    if(kind==='tower'){
      c.save();c.scale(.75,1.12);cabin(c,false);c.restore();
      line(c,25,-170,25,-219,'#594c62',3);poly(c,[[25,-218],[59,-211],[51,-197],[25,-200]],'#b47981','#664a60',2);
      return;
    }
    cabin(c,false);
    if(kind==='waterwheel'){oval(c,-56,-10,31,31,'#997055');oval(c,-56,-10,25,25,'#bb8b64');}
    return;
  }
  if(kind==='spring'){pool(c,91,36);return;}
  if(kind==='ruin'){ruin(c,biome);return;}
  if(kind==='lantern'||kind==='mushrooms'){
    drawTwilightProp(c,{...p,x:0,y:0,w:75,h:92},0,false);return;
  }
  if(['bone','rock','skull','crystal'].includes(kind)){
    const [w,h]=styles[kind];
    drawValleyProp(c,{...p,kind,x:seed,y:-seed,w,h},0,false);
  }
}
function drawMeadowTreeAt(c,x,y,k,seed){
  c.save();c.translate(x,y);drawMeadowTree(c,k,'pineDark',seed);c.restore();
}

function spriteFor(p,biome){
  const key=biome+':'+p.kind+':'+Math.abs(p.seed%9);
  if(propSprites.has(key))return propSprites.get(key);
  const [w,h]=styles[p.kind]??[190,225];
  const art=sprite(w+76,h+85,(w+76)/2,h+26,c=>{
    if(['bone','rock','skull','crystal'].includes(p.kind)) {
      c.translate(-p.seed,p.seed);
    }
    propBase(c,p,biome);
  });
  propSprites.set(key,art);
  return art;
}

export function drawLuminaField(c,map,time){
  const art=worldArt(map);
  drawIsland(c,'lumina-'+map.id,time,(g,box)=>paintLand(g,box,art),art.geometry);
  if(map.id==='forest'){
    c.strokeStyle='#b1e6d36a';c.lineWidth=1.7;
    const a=(time*.7)%1;
    c.beginPath();c.ellipse(FOREST_POOL.x+7,FOREST_POOL.y+2,10+a*44,3+a*13,0,0,TAU);c.stroke();
  }
  if(art.fall){
    const [x,y]=art.fall;
    for(let i=0;i<6;i++){
      const a=time*1.65+i*1.11;
      oval(c,x+Math.sin(a)*38,y-10-i*18,9+i*1.2,2.6,'#e2faf069');
    }
  }
}

export function luminaFieldProps(map,left,right,top,bottom){
  return worldArt(map).props.filter(p=>p.x+p.w/2>left&&p.x-p.w/2<right&&p.y+35>top&&p.y-p.h<bottom);
}

export function drawLuminaFieldProp(c,map,p,time,fade){
  c.save();c.translate(p.x,p.y);c.scale(p.k,p.k);
  if(fade)c.globalAlpha*=.46;
  spriteFor(p,map.id).draw(c,0,0);
  if(p.kind==='windmill')sails(c,time);
  if(p.kind==='lantern')glow(c,0,-81,28+3*Math.sin(time*2+p.x),'#e4db8a60');
  if(p.kind==='temple'){
    glow(c,0,-82,41+5*Math.sin(time*1.8),'#cdaaf944');
    glow(c,-50,-91,19,'#f5ce9d58');glow(c,38,-94,19,'#f5ce9d58');
  }
  if(p.kind==='spring'){
    c.strokeStyle='#b1e6d370';c.lineWidth=1.5;
    const a=(time*.7)%1;
    c.beginPath();c.ellipse(-10,-6,10+a*54,4+a*14,0,0,TAU);c.stroke();
  }
  if(p.kind==='camp'&&map.id==='valley'){
    glow(c,-37,-12,29+4*Math.sin(time*6),'#ffd09465');
    for(let i=0;i<4;i++){
      const a=(time*.4+i*.25)%1;oval(c,-33+Math.sin(a*5+i)*11,-30-a*55,3+a*7,2+a*8,'#f1d0b342');
    }
  }
  c.restore();
}
