import {isInArena} from './arena.js';
import {createIslandRim,drawIsland} from './island-art.js';
import {drawMeadowTree} from './meadow-tree-art.js';
import {drawWoodlandFir} from './woodland-art.js';
import {fieldScenes,scenePieces} from './lumina-field-scenes.js';
import {drawTwilightProp} from './twilight-art.js';
import {drawValleyProp} from './bone-valley-art.js';
import {glow,line,oval,poly,rnd,rr,sprite} from './town-art.js';
import {MEADOW_BRIDGE,MEADOW_FALL,MEADOW_STREAM,fieldPools,onLuminaWater} from './lumina-terrain.js';

const TAU=Math.PI*2;
const palettes={
  meadow:{grass:['#75974a','#9eb665','#a7bd70'],road:['#8e9760','#c9ad76','#ecce95'],small:['#f8dda3','#fff8d8','#eaa8bf','#a599de'],stone:['#54685b','#8a9a71','#b1b685']},
  forest:{grass:['#183840','#274b50','#335854'],road:['#263f4a','#50736c','#879984'],small:['#b89ee8','#d7e7b5','#76d5bd','#eed594'],stone:['#3f525d','#788a88','#a8aea3']},
  valley:{grass:['#ac7563','#cc986b','#dcab7b'],road:['#a17061','#ce9c72','#f1cd95'],small:['#eed2a8','#f9e0bc','#ad8490','#ba9f72'],stone:['#79505c','#ae776f','#e3a78a']},
};
const site=(anchor,kind,x=0,y=0,k=1)=>({x:anchor.x+x,y:anchor.y+y,kind,k});
const styles={windmill:[240,290],spring:[245,140],temple:[340,265],ruin:[210,160],tower:[150,202],
  camp:[200,155],bone:[300,210],skull:[164,118],lantern:[70,110],mushrooms:[100,75],crystal:[105,115],
  thicket:[110,65],garden:[150,102],fence:[160,75],waterwheel:[165,167],pine:[185,235],
  pool:[225,110],bench:[118,66],wagon:[156,108],barrel:[62,61],flowers:[124,64],reeds:[90,66],
  stump:[102,83],fallen:[192,96],fern:[132,110],'fir-tall':[183,252],'fir-wide':[224,237],'fir-young':[142,190],
  'rock-boulder':[180,142],'rock-slate':[180,90],'rock-pillar':[135,201],'rock-shale':[179,120]};
const cache=new Map(),propSprites=new Map();

function segment(point,a,b){
  const x=b.x-a.x,y=b.y-a.y,length=x*x+y*y;
  const t=length?Math.max(0,Math.min(1,((point.x-a.x)*x+(point.y-a.y)*y)/length)):0;
  return Math.hypot(point.x-a.x-t*x,point.y-a.y-t*y);
}

function layout(map){
  const palette=palettes[map.id];
  const roads=map.roads.flatMap(road=>road.points.slice(1).map((b,i)=>[road.points[i],b,road.width]));
  const nearRoad=(x,y,margin)=>roads.some(([a,b,w])=>segment({x,y},a,b)<w/2+margin);
  const seed=map.id==='forest'?4500:map.id==='valley'?8800:1200;
  const scenes=fieldScenes(map);
  const laidOut=scenes.flatMap(scene=>scenePieces(scene).filter(prop=>
    isInArena(prop,30,map.polygon)&&
    (!nearRoad(prop.x,prop.y,14)||prop.kind==='flowers'||prop.kind==='reeds')&&
    prop.kind!=='pool'&&!onLuminaWater(map.id,prop,12)));
  const props=[];
  for(const prop of laidOut){
    if(props.some(other=>other.kind===prop.kind&&Math.hypot(other.x-prop.x,other.y-prop.y)<94))continue;
    props.push(prop);
  }
  for(const mark of map.landmarks){
    if(mark.silhouette==='trial'||map.id==='meadow'&&mark.silhouette==='windmill')continue;
    const kind={spring:'spring',pine:'fir-tall'}[mark.silhouette]??mark.silhouette;
    props.push(site(mark.position,kind,0,-57,1.14));
  }
  // Keep the rim in small plantings, with breaks at overlooks and portal approaches.
  const rimKinds=map.id==='forest'?['fir-wide','fir-tall','fern']:map.id==='valley'?['rock-boulder','crystal','rock-slate']:['green','blossom','pine'];
  for(let i=0;i<map.polygon.length;i++){
    const a=map.polygon[i],b=map.polygon[(i+1)%map.polygon.length];
    const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
    for(let d=216;d<length-170;d+=510){
      for(const [j,offset,depth,k] of [[0,-102,36,.85],[1,8,54,1.19],[2,94,30,.63]]){
        const u=d+offset,x=a.x+(u*dx+depth*dy)/length,y=a.y+(u*dy-depth*dx)/length;
        if(map.portals.some(portal=>Math.hypot(portal.rim.x-x,portal.rim.y-y)<220))continue;
        props.push({x,y,kind:rimKinds[(j+i)%3],k});
      }
    }
  }
  const meadowFall=map.id==='meadow'?[MEADOW_FALL.x,MEADOW_FALL.y]:undefined;
  return {map,palette,scenes,roads,nearRoad,seed,fall:meadowFall,props:props.map((prop,i)=>{
    const [w,h]=styles[prop.kind]??[190,225];
    return {...prop,w:w*prop.k,h:h*prop.k,seed:seed+i*7};
  }).sort((a,b)=>a.y-b.y),
    geometry:createIslandRim(map.polygon,{grow:64,depth:285,fall:meadowFall,fallLength:590,bounds:map.bounds,portals:map.portals,detail:false})};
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
  for(const {x,y,rx,ry} of fieldPools(art.map.id)){
    if(x<box.l-rx-35||x>box.r+rx+35||y<box.t-ry-35||y>box.b+ry+35)continue;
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
  for(const [i,spot] of map.spots.entries()){
    const {x,y}=spot.position,rx=spot.radius*1.24,ry=spot.radius*.73;
    if(!inView(x,y,rx+70))continue;
    const tones=map.id==='meadow'?['#6a9a53','#b2c874','#d0dc83']:
      map.id==='forest'?['#163543','#3c6159','#629078']:['#9a6260','#d9a776','#efc38c'];
    c.save();c.translate(x,y);
    for(const [idx,scale] of [[0,1.05],[1,.91],[2,.73]]){
      c.save();c.scale(1,ry/rx);
      const shade=c.createRadialGradient(-rx*.21,-rx*.14,rx*.26,0,0,rx*scale);
      shade.addColorStop(0,tones[idx]+(idx===2?'66':'94'));
      shade.addColorStop(.67,tones[idx]+'5e');shade.addColorStop(1,tones[idx]+'00');
      c.fillStyle=shade;c.fillRect(-rx*1.14,-rx*1.13,rx*2.28,rx*2.26);c.restore();
    }
    // Flora and small deposits collect along the lumpy outer edge of the clearing.
    for(let patch=0;patch<10;patch++){
      const a=patch*TAU/10+i*.47;
      const cx=Math.cos(a)*rx*(.87+.1*Math.sin(patch*4)),cy=Math.sin(a)*ry*(.87+.13*Math.cos(patch*2.5));
      const n=seed+i*507+patch*41;
      if(nearRoad(x+cx,y+cy,20))continue;
      for(let j=0;j<6;j++){
        const q=n+j*12,px=cx+(rnd(q)-.5)*66,py=cy+(rnd(q+2)-.5)*25;
        const radius=3+rnd(q+3)*5,col=palette.small[(i+patch+j)%4];
        if(map.id==='valley'){
          poly(c,[[px-radius,py],[px-2,py-radius*.71],[px+radius*.67,py-radius*.43],[px+radius,py+3]],col,palette.stone[0]+'80',1.1);
        }else{
          line(c,px,py+9,px+1,py-4,palette.stone[0],1.7);
          oval(c,px-3,py-6,radius*.7,2.65,col);oval(c,px+2,py-7,radius*.72,2.65,col);
          oval(c,px-1,py-10,2.4,2.7,col);oval(c,px-.5,py-6,1.7,1.3,'#ecd283');
        }
      }
    }
    c.restore();
  }
  for(const [index,scene] of art.scenes.entries()){
    const {x,y}=scene;
    if(!inView(x,y,310))continue;
    const n=seed+index*191,rx=scene.compact?193:266,ry=scene.compact?92:126;
    for(const [j,dx,dy,w,h] of [[0,12,22,1,.98],[1,-34,-12,.82,.91],[2,99,21,.57,.77],[1,-142,32,.41,.54]]){
      c.save();c.translate(x+dx,y+dy);c.scale(1,h*ry/(w*rx));
      const r=w*rx,shade=c.createRadialGradient(0,0,r*.36,0,0,r);
      shade.addColorStop(0,palette.grass[j]+'d0');shade.addColorStop(.70,palette.grass[j]+'97');
      shade.addColorStop(1,palette.grass[j]+'00');
      c.fillStyle=shade;c.fillRect(-r,-r,r*2,r*2);c.restore();
    }
    // Shallow relief gathers under the larger props. The exposed bands follow the
    // same warm light and cooler lower-right shadow as the island face.
    const terrace=(dx,dy,rx,ry)=>{
      c.save();c.translate(x+dx,y+dy);
      for(const [y2,color,width] of [[9,palette.grass[0]+'71',5],[3,palette.grass[2]+'a8',2.4]]){
        c.beginPath();c.moveTo(-rx,y2);
        c.bezierCurveTo(-rx*.45,y2+ry,rx*.16,y2-ry,rx,y2+ry*.28);
        c.strokeStyle=color;c.lineWidth=width;c.stroke();
      }
      c.restore();
    };
    if(map.id==='valley'){
      for(const [dx,dy,w,h] of [[-91,77,100,16],[-123,92,91,13],[83,48,104,17],[96,79,94,11],[-35,-34,93,16]]){
        if(!nearRoad(x+dx,y+dy,w*.44))terrace(dx,dy,w,h);
      }
    }else{
      for(const [dx,dy,w,h] of [[58,58,88,12],[-104,44,67,18],[-48,-62,90,12]]){
        if(!nearRoad(x+dx,y+dy,w*.5)&&!onLuminaWater(map.id,{x:x+dx,y:y+dy},30))terrace(dx,dy,w,h);
      }
    }
    // Short groupings of small detail stay around the vignette and leave the open ground quiet.
    for(let clump=0;clump<9;clump++){
      const g=n+clump*31,dir=clump*2.399,px=x+Math.cos(dir)*rx*(.53+rnd(g)*.35),py=y+Math.sin(dir)*ry*(.55+rnd(g+1)*.45);
      if(nearRoad(px,py,19)||onLuminaWater(map.id,{x:px,y:py},12))continue;
      for(let j=0;j<7;j++){
        const q=g+j*3,X=px+(rnd(q)-.5)*46,Y=py+(rnd(q+5)-.5)*26;
        oval(c,X+2,Y+2,3+rnd(q+7)*7,2,palette.stone[0]+'72');
        if(map.id==='valley')oval(c,X,Y,2+rnd(q+9)*5,1+rnd(q+2)*2,palette.small[j%4]);
        else{
          line(c,X,Y+5,X-1,Y-5,palette.stone[0],1.65);
          for(let petal=0;petal<5;petal++){
            const a=petal*TAU/5;
            oval(c,X+Math.cos(a)*2.7,Y-5+Math.sin(a)*2.3,2.15,1.65,palette.small[j%4]);
          }
          oval(c,X,Y-5,1.35,1.25,'#e8bd69');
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
    for(let group=23;group<length;group+=128){
      const side=(i+Math.floor(group/128))%2?1:-1;
      const n=seed+i*1093+group;
      for(let j=0;j<5;j++){
        const d=Math.min(length,group+j*14),u=d/length,k=n+j*11;
        const reach=width*.47+rnd(k+2)*23;
        const x=a.x+dx*u-dy/length*reach*side,y=a.y+dy*u+dx/length*reach*side;
        if(!inView(x,y,28)||nearRoad(x,y,-12)||onLuminaWater(map.id,{x,y},3))continue;
        const rx=5+rnd(k+1)*8,ry=2+rnd(k+9)*4;
        oval(c,x+2,y+2,rx,ry,palette.stone[0]);oval(c,x,y,rx*.92,ry*.82,palette.stone[1]);
        oval(c,x-rx*.34,y-ry*.35,rx*.44,ry*.32,palette.stone[2]);
        if(j===2&&map.id!=='valley'){
          for(const [ox,oy] of [[-7,0],[0,-5],[8,1]]){
            line(c,x+ox,y+oy,x+ox-1,y+oy-10,palette.stone[0],1.8);
            oval(c,x+ox,y+oy-10,3.8,2.8,palette.small[j%4]);
          }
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

const ROCK_FACES={
  'rock-boulder':{body:[[-73,6],[-67,-38],[-43,-78],[14,-91],[62,-60],[80,-15],[55,15],[-27,20]],
    crown:[[-67,-38],[-43,-78],[14,-91],[42,-56],[-2,-38],[-44,-29]],
    side:[[-2,-38],[42,-56],[62,-60],[80,-15],[55,15],[20,6]]},
  'rock-slate':{body:[[-83,3],[-69,-16],[-29,-34],[49,-46],[81,-29],[68,-4],[16,14],[-39,14]],
    crown:[[-69,-16],[-29,-34],[49,-46],[57,-25],[7,-7],[-48,-5]],
    side:[[7,-7],[57,-25],[81,-29],[68,-4],[16,14]]},
  'rock-pillar':{body:[[-45,14],[-49,-26],[-28,-74],[-31,-120],[3,-151],[36,-121],[32,-52],[48,4],[8,22]],
    crown:[[-31,-120],[3,-151],[36,-121],[12,-106],[-11,-108]],
    side:[[12,-106],[36,-121],[32,-52],[48,4],[8,22],[12,-7],[3,-61]]},
  'rock-shale':{body:[[-77,8],[-57,-20],[-61,-43],[-16,-38],[31,-88],[65,-69],[74,-28],[58,4],[2,22]],
    crown:[[-61,-43],[-16,-38],[31,-88],[65,-69],[16,-29],[-22,-10],[-64,-16]],
    side:[[16,-29],[65,-69],[74,-28],[58,4],[2,22],[-15,4]]},
};
function rock(c,kind,biome){
  const {body,crown,side}=ROCK_FACES[kind],ink=biome==='valley'?'#68485b':'#43545c';
  const colors=biome==='valley'?['#b68b7c','#e4b496','#906674','#f5cea2']:['#82988b','#bac3a1','#617b78','#d3cda3'];
  oval(c,11,11,75,19,ink+'70');
  poly(c,body,colors[0],ink,3);
  poly(c,side,colors[2]);
  poly(c,crown,colors[1]);
  const [[x,y],[u,v],[m,n]]=crown;
  line(c,x,y,u,v,colors[3],3);line(c,u,v,m,n,colors[3],2);
  for(const [dx,dy,length] of [[-36,-9,29],[-14,-4,21],[31,3,15]]){
    line(c,dx,dy,dx+length,dy-8,ink+'6b',1.8);
    line(c,dx+1,dy+2,dx+length-6,dy-6,colors[3]+'9c',1.3);
  }
  for(const [x2,y2,r] of [[-66,12,13],[37,18,15],[69,13,9]]){
    poly(c,[[x2-r,y2],[x2-r*.55,y2-r*.57],[x2+1,y2-r*.76],[x2+r,y2],[x2+3,y2+5]],colors[0],ink,1.6);
    line(c,x2-r*.46,y2-r*.53,x2+1,y2-r*.76,colors[3],1.5);
  }
}

function detailProp(c,{kind,seed},biome){
  const shade='#574457',wood='#a67259',rim='#dcb483',grass=biome==='forest'?'#598f76':'#9eb954';
  if(kind==='bench'){
    oval(c,7,6,55,13,'#3c4b565e');
    for(const x of [-34,33])rr(c,x-3,-23,7,29,2,shade);
    rr(c,-47,-38,94,14,4,wood,shade,2);line(c,-44,-34,45,-34,rim,2.3);
    rr(c,-47,-18,94,15,4,rim,shade,2);line(c,-43,-12,43,-12,wood,1.8);
    return;
  }
  if(kind==='wagon'){
    oval(c,7,6,66,15,'#4b42536a');
    poly(c,[[-53,-42],[41,-49],[52,-18],[-41,-11]],rim,shade,3);
    rr(c,-52,-44,100,29,4,wood,shade,2);
    for(let i=0;i<3;i++)line(c,-47,-36+i*7,46,-38+i*7,rim,2);
    line(c,42,-21,73,-12,rim,6);
    for(const x of [-31,31]){
      oval(c,x,1,16,16,shade);oval(c,x,1,12,12,rim);oval(c,x,1,8,8,wood);
      for(let i=0;i<5;i++){const a=i*TAU/5;line(c,x,1,x+Math.cos(a)*12,1+Math.sin(a)*12,rim,1.7);}
    }
    for(const x of [-29,-7,13,32])oval(c,x,-49,12,8,'#d9b65d');
    return;
  }
  if(kind==='barrel'){
    oval(c,4,7,25,10,'#4b435877');rr(c,-17,-40,35,47,10,wood,shade,2.4);
    for(let i=0;i<3;i++)line(c,-11+i*9,-32,-10+i*9,3,rim,2);
    oval(c,0,-40,18,8,rim,shade,2);line(c,-16,-26,17,-26,shade,3);line(c,-16,-9,17,-9,shade,3);
    return;
  }
  if(kind==='stump'||kind==='fallen'){
    oval(c,8,8,kind==='fallen'?76:36,13,'#263f4b7d');
    if(kind==='fallen'){c.scale(seed%2?1:-1,1);c.rotate(-.13-(seed%5)*.043);}
    const w=kind==='fallen'?130:46,x=-w/2,y=kind==='fallen'?-33:-42;
    rr(c,x,y,w,35,10,wood,shade,2.5);
    for(let j=0;j<4;j++)line(c,x+6,y+5+j*5,x+w-8,y+8+j*5,j%2?rim:shade,1.6);
    oval(c,kind==='fallen'?x+w:0,y+4,kind==='fallen'?17:24,kind==='fallen'?17:10,rim,shade,2.3);
    c.strokeStyle='#94765e';c.lineWidth=1.5;
    for(let r=5;r<15;r+=4){c.beginPath();c.ellipse(kind==='fallen'?x+w:0,y+4,r,r*(kind==='fallen'?.81:.36),0,0,TAU);c.stroke();}
    return;
  }
  if(kind==='reeds'||kind==='fern'){
    oval(c,5,4,40,8,'#43525860');
    for(let j=0;j<7;j++){
      const dx=(j-3)*(kind==='fern'?15:7),h=18+rnd(seed+j)*33;
      c.beginPath();c.moveTo((j-3)*3,3);c.quadraticCurveTo(dx*.39,-h*.75,dx,-h);
      c.strokeStyle=grass;c.lineWidth=kind==='fern'?3.2:2.2;c.stroke();
      if(kind==='reeds')oval(c,dx,-h,2.9,6.7,'#c9a377');
      else for(let k=1;k<5;k++){
        const gx=dx*k/5,gy=-h*k/5;
        poly(c,[[gx-13,gy-8],[gx+3,gy-2],[gx+12,gy-9],[gx+7,gy+4],[gx-5,gy+5]],k%2?'#98b787':'#6e9c7a',null);
      }
    }
    return;
  }
  const colors=palettes[biome].small;
  for(let i=0;i<19;i++){
    const x=(rnd(seed+i*7)-.5)*105,y=(rnd(seed+i*7+2)-.5)*36,r=2.8+rnd(seed+i*7+4)*2.5;
    line(c,x,y+7,x+1,y,grass,1.7);
    for(let j=0;j<5;j++){
      const a=j*TAU/5;oval(c,x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.68,r*.67,r*.62,colors[i%4]);
    }
    oval(c,x,y,r*.36,r*.33,'#e5bc60');
  }
}

function propBase(c,p,biome){
  const {kind,seed}=p;
  if(['green','blossom','pine'].includes(kind)){
    drawMeadowTree(c,1,kind,seed);return;
  }
  if(kind.startsWith('fir-')){
    const forms={
      'fir-tall':[99,227,2],'fir-wide':[159,168,1],'fir-young':[82,131,0],
    };
    const [w,h,variant]=forms[kind];
    oval(c,8,8,w*.46,15,'#162b405f');
    drawWoodlandFir(c,0,0,w,h,variant,kind==='fir-young'?.04:0);
    return;
  }
  if(kind.startsWith('rock-')){rock(c,kind,biome);return;}
  if(['bench','wagon','barrel','flowers','reeds','fern','stump','fallen'].includes(kind)){detailProp(c,p,biome);return;}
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
  if(['bone','skull','crystal'].includes(kind)){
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
    if(['bone','skull','crystal'].includes(p.kind)) {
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
  const matrix=c.getTransform();
  const visible=(x,y)=>{
    const sx=x*matrix.a+matrix.e,sy=y*matrix.d+matrix.f;
    return sx>-140&&sx<c.canvas.width+140&&sy>-110&&sy<c.canvas.height+110;
  };
  for(const [i,{x,y,rx,ry}] of fieldPools(map.id).entries()){
    if(!visible(x,y))continue;
    const a=(time*.54+i*.33)%1;
    c.strokeStyle='#b7eee1a0';c.lineWidth=1.75;
    c.beginPath();c.ellipse(x+7,y+2,9+a*rx*.53,3+a*ry*.40,0,0,TAU);c.stroke();
    if(map.id==='forest'){
      const wind=Math.sin(time*.37+i);
      for(const [j,dx,dy] of [[0,-69,31],[1,29,41],[2,89,32]]){
        const mx=x+dx+wind*15,my=y+dy+Math.sin(j+time*.5)*3;
        c.save();c.translate(mx,my);c.scale(1,.16);
        const mist=c.createRadialGradient(0,0,8,0,0,73);
        mist.addColorStop(0,'#adc9c95e');mist.addColorStop(1,'#adc9c900');
        c.fillStyle=mist;c.fillRect(-73,-73,146,146);c.restore();
      }
    }
  }
  if(map.id==='forest')for(const [i,scene] of art.scenes.entries()){
    if(!visible(scene.x,scene.y))continue;
    for(let j=0;j<7;j++){
      const phase=time*.88+j*2.39+i,fx=scene.x+Math.sin(phase*.65)*132,fy=scene.y-29+Math.cos(phase*.67)*43;
      const lit=Math.max(.04,Math.sin(phase));
      glow(c,fx,fy,8+lit*9,`rgba(221,241,152,${.36*lit})`);
      oval(c,fx,fy,1.4+lit,1.2+lit,`rgba(250,244,190,${.74*lit})`);
    }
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
  if(p.kind.startsWith('rock-')){c.scale(p.seed%2?-1:1,1);c.rotate((p.seed%7-3)*.047);}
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
