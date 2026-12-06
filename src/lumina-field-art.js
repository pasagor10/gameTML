import {isInArena} from './arena.js';
import {FERN_RIDGE_ART,ridgeSizes,drawRidgeProp,drawRidgeMotion} from './fern-ridge-art.js';
import {ASH_ART} from './ash-marches-art.js';

import {STAR_ART} from './star-reaches-art.js';
import {FROST_ART} from './frost-range-art.js';
import {regionalDecorations} from './regional-field-art.js';
import {createIslandRim,drawIsland} from './island-art.js';
import {drawMeadowTree} from './meadow-tree-art.js';
import {drawWoodlandFir} from './woodland-art.js';
import {fieldRoadDestinations,fieldScenes,fieldSeed,scenePieces} from './lumina-field-scenes.js';
import {forestTrees,underForestCrown} from './lumina-forest-canopy.js';
import {isolateValleyFossils,plantFieldVerges} from './lumina-field-verges.js';
import {drawTwilightProp} from './twilight-art.js';
import {drawValleyProp} from './bone-valley-art.js';
import {glow,line,oval,poly,rnd,rr,sprite} from './town-art.js';
import {MEADOW_BRIDGE,MEADOW_FALL,MEADOW_STREAM,fieldPools,onLuminaWater} from './lumina-terrain.js';

const TAU=Math.PI*2;
const regionalArt={...FERN_RIDGE_ART,...FROST_ART,...ASH_ART,...STAR_ART};
const palettes={
  ...regionalArt,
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
  'rock-boulder':[180,142],'rock-slate':[180,90],'rock-pillar':[135,201],'rock-shale':[179,120],
  canopy:[258,237],wreck:[205,110],'mine-props':[220,151],ore:[99,77],shovel:[64,105],waypost:[76,104],lookout:[218,130],altar:[163,116],
  'wild-bank':[165,97],'moss-rock':[130,106],'tall-grass':[136,117],'broken-fence':[168,92],
  'scree-ledge':[175,108],'slate-fan':[148,86],'dry-grass':[93,75],cactus:[114,133],'bone-scraps':[96,70],'skull-chip':[85,76]};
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
  const theme=regionalArt[map.id];
  const seed=theme?.seed??({forest:4500,valley:8800}[map.id]??1200);
  const scenes=theme?[]:fieldScenes(map);
  const laidOut=scenes.flatMap(scene=>scenePieces(scene).filter(prop=>
    isInArena(prop,30,map.polygon)&&
    (!nearRoad(prop.x,prop.y,map.id!=='forest'&&prop.kind.startsWith('rock-')?56*prop.k:14)||prop.kind==='flowers'||prop.kind==='reeds')&&
    prop.kind!=='pool'&&!onLuminaWater(map.id,prop,12)));
  const props=[];
  for(const prop of laidOut){
    if(props.some(other=>other.kind===prop.kind&&Math.hypot(other.x-prop.x,other.y-prop.y)<94))continue;
    props.push(prop);
  }
  const destinations=fieldRoadDestinations(map),landmarks=new Set();
  for(const {kind,position,silhouette,approach} of destinations){
    if(kind==='landmark'&&silhouette!=='trial'){
      const prop=theme?.landmarks[silhouette]??({spring:'spring',pine:'fir-tall'}[silhouette]??silhouette);
      const feature=site(position,prop,0,-28,1.12);
      props.push(feature);landmarks.add(feature);
    }
    if(kind==='farm'||kind==='fork')props.push(site(position,'waypost',0,0,kind==='fork'?.95:.78));
    if(kind==='fork')props.push(site(approach,'waypost',-49,-32,.72));
    if(kind==='lookout')props.push(site(position,'lookout',0,-14,1.10));
    if(kind==='boss')props.push(site(position,'altar',0,-19,1.03));
  }
  if(map.id==='forest')props.push(...forestTrees(map,props,p=>onLuminaWater(map.id,p,42)));
  // Keep the rim in small plantings, with breaks at overlooks and portal approaches.
  const rimKinds=theme?.rim??({forest:['fir-wide','fir-tall','fern'],valley:['rock-boulder','crystal','rock-slate']}[map.id]??['green','blossom','pine']);
  for(let i=0;i<map.polygon.length;i++){
    const a=map.polygon[i],b=map.polygon[(i+1)%map.polygon.length];
    const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
    for(let d=216;d<length-170;d+=510){
      for(const [j,offset,depth,k] of [[0,-102,36,.85],[1,8,54,1.19],[2,94,30,.63]]){
        const u=d+offset,x=a.x+(u*dx+depth*dy)/length,y=a.y+(u*dy-depth*dx)/length;
        if(map.portals.some(portal=>Math.hypot(portal.rim.x-x,portal.rim.y-y)<220))continue;
        const kind=rimKinds[(j+i)%3];
        if(kind.startsWith('rock-')&&nearRoad(x,y,56*k))continue;
        props.push({x,y,kind,k});
      }
    }
  }
  const wet=(point,margin)=>onLuminaWater(map.id,point,margin);
  if(theme)props.push(...regionalDecorations(map,theme,nearRoad,wet));
  else plantFieldVerges(map,props,{nearRoad,wet});
  if(map.id==='valley')isolateValleyFossils(props,landmarks);
  const meadowFall=map.id==='meadow'?[MEADOW_FALL.x,MEADOW_FALL.y]:undefined;
  return {map,palette,theme,scenes,roads,destinations,nearRoad,seed,fall:meadowFall,props:props.map((prop,i)=>{
    const [w,h]=theme?.props?.[prop.kind]?.size??styles[prop.kind]??ridgeSizes[prop.kind]??[190,225];
    return {...prop,w:w*prop.k,h:h*prop.k,seed:seed+i*7};
  }).sort((a,b)=>a.y-b.y),
    geometry:createIslandRim(map.polygon,{grow:64,depth:theme?350:285,fall:meadowFall,fallLength:590,bounds:map.bounds,portals:map.portals,detail:false})};
}

function worldArt(map){
  if(!cache.has(map.id))cache.set(map.id,layout(map));
  return cache.get(map.id);
}

function restPaving(c,point,palette){
  const outline=[[-132,-51],[-89,-82],[42,-84],[112,-54],[124,8],[86,55],[-23,72],[-108,39]];
  const vertices=outline.map(([x,y])=>[point.x+x,point.y+y]);
  c.save();
  poly(c,vertices,palette.road[1],palette.road[0],5);
  c.clip();
  for(let r=-3;r<3;r++)for(let column=-5;column<5;column++){
    const x=point.x+column*31+(r%2)*11,y=point.y+r*25,n=fieldSeed(x,y);
    poly(c,[[x+1,y-2],[x+25,y],[x+28,y+15],[x+3,y+19],[x-4,y+11]],
      (n()<.5?palette.road[2]:palette.road[1])+'b0',palette.road[0]+'70',1.2);
  }
  c.restore();
}

function paintCliffShade(c,box,map){
  for(const [i,a] of map.polygon.entries()){
    const b=map.polygon[(i+1)%map.polygon.length];
    if(Math.max(a.x,b.x)+340<box.l||Math.min(a.x,b.x)-340>box.r
      ||Math.max(a.y,b.y)+340<box.t||Math.min(a.y,b.y)-340>box.b)continue;
    const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
    // Strata on the north and western wall cast cool shade across the sand.
    const nx=-dy/length,ny=dx/length;
    if(nx*.59+ny*.81<.07)continue;
    const depth=181+i%3*52,x=(a.x+b.x)/2,y=(a.y+b.y)/2;
    const g=c.createLinearGradient(x,y,x+nx*depth,y+ny*depth);
    g.addColorStop(0,'#6d4d68a0');g.addColorStop(.43,'#79536b53');g.addColorStop(1,'#79536b00');
    poly(c,[[a.x,a.y],[b.x,b.y],[b.x+nx*depth,b.y+ny*depth],[x+nx*depth*.78,y+ny*depth*.78],[a.x+nx*depth,a.y+ny*depth]],g);
  }
}

function paintGroundCover(c,box,art){
  const {map,palette,nearRoad,theme}=art;
  if(theme?.ground){theme.ground(c,box,nearRoad,theme);return;}
  if(map.id==='valley')paintCliffShade(c,box,map);
  const stepX=238,stepY=166;
  for(let row=Math.floor((box.t-193)/stepY);row<=Math.ceil((box.b+193)/stepY);row++){
    for(let col=Math.floor((box.l-253)/stepX);col<=Math.ceil((box.r+253)/stepX);col++){
      const random=fieldSeed(col*111+47,row*157+101);
      const x=col*stepX+(random()-.5)*123,y=row*stepY+(random()-.5)*92;
      const sx=.59+random()*.61,sy=.56+random()*.66,side=random()>.5?1:-1;
      const shape=[[-155,-14],[-104,-64],[-30,-53],[38,-81],[151,-40],[167,-1],[119,41],[51,32],[-12,62],[-111,37]];
      const points=shape.map(([dx,dy])=>[x+dx*sx*side+(random()-.5)*29,y+dy*sy+(random()-.5)*22]);
      const fill=palette.grass[Math.floor(random()*palette.grass.length)];
      c.beginPath();
      const midpoint=i=>{const a=points[i],b=points[(i+1)%points.length];return [(a[0]+b[0])/2,(a[1]+b[1])/2];};
      c.moveTo(...midpoint(points.length-1));
      for(let i=0;i<points.length;i++)c.quadraticCurveTo(...points[i],...midpoint(i));
      c.closePath();
      c.fillStyle=fill+(map.id==='forest'?'42':map.id==='valley'?'55':'61');c.fill();
      if(map.id==='valley'&&random()<.75){
        const windY=y+17*(random()-.5);
        c.beginPath();c.moveTo(x-55,windY+18);
        c.lineTo(x-23,windY+10);c.lineTo(x-8,windY-2);c.lineTo(x+14,windY+2);
        c.lineTo(x+42,windY-12);c.lineTo(x+69,windY-10);
        c.moveTo(x-8,windY-2);c.lineTo(x-6,windY-16);c.lineTo(x+6,windY-22);
        c.moveTo(x+42,windY-12);c.lineTo(x+36,windY-25);
        c.strokeStyle='#79536265';c.lineWidth=2.8;c.stroke();
        for(const j of [-7,4,12]){
          c.beginPath();c.moveTo(x-65*sx,y+j);c.bezierCurveTo(x-19,y+j+12,x+27,y+j-15,x+68*sx,y+j-7);
          c.strokeStyle=palette.stone[j<0?0:2]+'50';c.lineWidth=j<0?3:1.8;c.stroke();
        }
      }
    }
  }
  for(let row=Math.floor((box.t-20)/69);row<=Math.ceil((box.b+20)/69);row++){
    for(let col=Math.floor((box.l-24)/89);col<=Math.ceil((box.r+24)/89);col++){
      const random=fieldSeed(col*197+402,row*173+651);
      const x=col*89+8+random()*72,y=row*69+8+random()*52;
      if(random()<.18||nearRoad(x,y,11)||onLuminaWater(map.id,{x,y},8))continue;
      if(map.id==='valley'){
        for(let j=0;j<3;j++){
          const dx=(random()-.5)*29,dy=(random()-.5)*14,r=2.5+random()*5;
          poly(c,[[x+dx-r,y+dy+1],[x+dx-r*.2,y+dy-r*.58],[x+dx+r*.74,y+dy-r*.32],[x+dx+r,y+dy+2]],
            palette.stone[j]+'a0',palette.stone[0]+'72',1);
        }
      }else{
        const stem=map.id==='forest'?'#4b7967':'#708a48',lit=map.id==='forest'?'#8ba378':'#c0cc73';
        for(let i=-1;i<=1;i++){
          const px=x+i*5,dy=5+random()*9;
          line(c,px,y+3,px+i*3,y-dy,i===-1?lit:stem,1.6);
        }
        if(random()<.35){
          const dx=random()*13,dy=random()*5,petal=map.id==='forest'?'#c1baa5':'#eedca0';
          oval(c,x+dx-1,y-dy-3,2.9,2.3,petal);oval(c,x+dx+2,y-dy-4,2.5,1.8,petal);
          oval(c,x+dx+.6,y-dy-3,1.25,1,'#d2a867');
        }
      }
    }
  }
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
    c.save();c.translate(x,y);(art.theme?.pool??pool)(c,rx,ry);c.restore();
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
  const {map,palette,seed,nearRoad,roads,theme}=art;
  const inView=(x,y,m)=>x>box.l-m&&x<box.r+m&&y>box.t-m&&y<box.b+m;
  paintGroundCover(c,box,art);
  for(const [i,spot] of map.spots.entries()){
    const {x,y}=spot.position,rx=spot.radius*1.24,ry=spot.radius*.73;
    if(!inView(x,y,rx+70))continue;
    c.save();c.translate(x,y);
    // Flora and small deposits collect along the lumpy outer edge of the clearing.
    for(let patch=0;patch<10;patch++){
      const a=patch*TAU/10+i*.47;
      const cx=Math.cos(a)*rx*(.87+.1*Math.sin(patch*4)),cy=Math.sin(a)*ry*(.87+.13*Math.cos(patch*2.5));
      const n=seed+i*507+patch*41;
      if(nearRoad(x+cx,y+cy,20))continue;
      for(let j=0;j<6;j++){
        const q=n+j*12,px=cx+(rnd(q)-.5)*66,py=cy+(rnd(q+2)-.5)*25;
        const radius=3+rnd(q+3)*5,col=palette.small[(i+patch+j)%4];
        if(map.id==='valley'||theme?.ground){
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
      c.strokeStyle=map.id==='meadow'&&road.kind!=='main'&&extra===-24?'#d1b985':color;
      c.lineWidth=road.width+extra;c.stroke();
    }
  }
  c.restore();
  if(theme?.roadwork)for(const [i,[a,b,width]] of roads.entries()){
    if(theme.roadwork==='rail'&&width<85)continue;
    const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
    if(length<62)continue;
    const ux=dx/length,uy=dy/length;
    for(let d=25;d<length-25;d+=theme.roadwork==='boards'?13:28){
      const x=a.x+ux*d,y=a.y+uy*d;
      if(!inView(x,y,width))continue;
      const edge=theme.roadwork==='boards'?width*.39:width*.17;
      line(c,x-uy*edge,y+ux*edge,x+uy*edge,y-ux*edge,(i+d)%3?'#5c534565':'#e2c59a60',theme.roadwork==='boards'?2:4);
      if(theme.roadwork==='rail')for(const side of [-1,1]){
        const ox=uy*11*side,oy=-ux*11*side;
        line(c,x+ox,y+oy,x+ox+ux*27,y+oy+uy*27,'#73615b',2);
      }
    }
  }
  if(inView(map.spawn.x,map.spawn.y,180))restPaving(c,map.spawn,palette);
  // The dirt edge flares into a flat apron under a physical destination instead of
  // leaving a brush cap at the end of a branch.
  for(const {kind,position} of art.destinations){
    if(kind==='gate'||kind==='rest'||!inView(position.x,position.y,85))continue;
    const {x,y}=position,r=kind==='lookout'?65:45;
    poly(c,[[x-r,y-18],[x-r*.24,y-37],[x+r*.76,y-25],[x+r,y+14],[x+14,y+30],[x-r*.80,y+23]],
      palette.road[1],palette.road[0]+'a4',2);
    for(const [dx,dy] of [[-25,8],[4,-15],[23,7]]){
      poly(c,[[x+dx-9,y+dy],[x+dx-3,y+dy-6],[x+dx+9,y+dy-5],[x+dx+13,y+dy+4],[x+dx,y+dy+7]],
        palette.road[2]+'b8',palette.road[0]+'96',1);
    }
  }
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

function vergeProp(c,{kind,seed}){
  const random=fieldSeed(seed,seed+93);
  if(kind==='wild-bank'||kind==='tall-grass'||kind==='dry-grass'){
    const dry=kind==='dry-grass',tall=kind==='tall-grass';
    const tones=dry?['#9a7254','#cbb067','#e3c68a']:['#56794e','#8ba857','#bdc475'];
    const width=tall?67:kind==='wild-bank'?76:42;
    c.beginPath();c.moveTo(-width,9);
    c.quadraticCurveTo(-width*.62,-16,-width*.30,-6);
    c.quadraticCurveTo(10,-24,width*.58,-12);c.quadraticCurveTo(width*.80,-9,width,7);
    c.quadraticCurveTo(width*.38,16,-8,12);c.quadraticCurveTo(-width*.59,17,-width,9);
    c.fillStyle=dry?'#9167515d':'#597a4d7b';c.fill();
    for(let i=0;i<(dry?10:22);i++){
      const x=(random()-.5)*width*1.75,y=(random()-.5)*15,h=5+random()*(tall?42:dry?23:16);
      c.beginPath();c.moveTo(x,y+7);c.quadraticCurveTo(x-3,y-h*.55,x+(random()-.5)*17,y-h);
      c.strokeStyle=tones[i%3];c.lineWidth=1.7+random()*2;c.stroke();
      if(kind==='wild-bank'&&i%2===0){
        const col=['#f2c970','#f7e7b1','#b7a2d6','#e9a8bc'][i%4],r=2.9+random()*2;
        for(let petal=0;petal<5;petal++){
          const a=petal*TAU/5;oval(c,x+Math.cos(a)*r,y-h+Math.sin(a)*r*.66,r*.63,r*.51,col);
        }
        oval(c,x,y-h,1.8,1.5,'#e7b34d');
      }
    }
    return;
  }
  if(kind==='moss-rock'||kind==='scree-ledge'||kind==='slate-fan'){
    const meadow=kind==='moss-rock',ledge=kind==='scree-ledge';
    const main=meadow?'#788576':'#ac796d',lit=meadow?'#acb487':'#dfab86',dark=meadow?'#4e6b58':'#805860';
    const chunks=ledge?[[-53,9,29,15],[-28,-4,40,19],[26,-14,42,21],[52,17,22,10]]
      :meadow?[[-29,6,24,21],[9,-9,39,27],[47,8,16,10]]:[[-45,9,19,10],[-9,-6,36,17],[36,9,26,11]];
    for(const [x,y,w,h] of chunks){
      poly(c,[[x-w,y],[x-w*.63,y-h*.68],[x+w*.14,y-h],[x+w*.83,y-h*.55],[x+w,y+4],[x+w*.22,y+9]],main,dark,2);
      poly(c,[[x-w*.63,y-h*.68],[x+w*.14,y-h],[x+w*.83,y-h*.55],[x+w*.22,y-h*.30],[x-w*.31,y-h*.28]],lit);
      line(c,x-w*.65,y+h*.09,x+w*.65,y+h*.20,dark,2);
      line(c,x-w*.42,y-h*.20,x+w*.57,y-h*.12,lit+'9c',1.2);
      if(meadow)for(let j=0;j<8;j++){
        const u=x+(random()-.5)*w*1.10,v=y-h*.61+random()*6;
        oval(c,u,v,4.5+random()*4,2.4+random()*2,j%2?'#6e934e':'#a7b466');
      }
    }
    return;
  }
  if(kind==='broken-fence'){
    const shade='#646052',wood='#9e8362',rim='#c7aa7d';
    poly(c,[[-70,9],[-65,-46],[-57,-52],[-49,-43],[-52,9]],wood,shade,2);
    poly(c,[[34,11],[29,-39],[37,-45],[45,-42],[54,10]],wood,shade,2);
    poly(c,[[-63,-32],[10,-28],[-4,-17],[-64,-21]],rim,shade,1.8);
    poly(c,[[-62,-13],[47,-16],[50,-8],[-62,-6]],wood,shade,1.8);
    line(c,4,7,71,4,rim,4);line(c,-66,-39,-64,5,rim,1.5);
    return;
  }
  if(kind==='cactus'){
    // Three shapes picked by the seed: a lone column, a branched saguaro and a low clump of
    // paddles round a small barrel cactus. Arm heights and lean come from the seed too.
    const dark='#58705b',light='#8da06e',body='#718968',arm='#7c906b',spine='#e5c790';
    const column=(x,y,k,arms)=>{
      rr(c,x-9*k,y-63*k,18*k,67*k,8*k,body,dark,2.2);
      line(c,x-3*k,y-56*k,x-4*k,y-5*k,light,2.7*k);
      for(const [side,at,len] of arms){
        const top=y-(at+len)*k;
        line(c,x+side*5*k,y-at*k,x+side*15*k,y-at*k,body,7*k);
        rr(c,x+side*15*k-4*k,top,8*k,len*k,3.5*k,arm,dark,1.6);
        line(c,x+side*15*k,top+3*k,x+side*15*k,y-at*k-2*k,light,2*k);
      }
      for(let j=0;j<4;j++)line(c,x+5*k,y-(13+j*11)*k,x+10*k,y-(16+j*11)*k,spine,1.05);
    };
    const form=Math.abs(seed)%3;
    if(form===0){
      oval(c,2,6,24,8,'#88606766');
      column(0,2,.62+random()*.22,random()<.5?[]:[[random()<.5?-1:1,26+random()*10,16+random()*8]]);
    }else if(form===1){
      oval(c,3,8,34,11,'#88606766');
      const lift=random()*12;
      column(0,4,1.05+random()*.2,[[-1,30+lift,20+random()*8],[1,40-lift,16+random()*10]]);
      if(random()<.6)column(27,10,.42,[]);
    }else{
      oval(c,4,8,46,12,'#88606766');
      for(const [x,y,w,h,r] of [[-26,-12,15,20,-.5],[-9,-24,13,18,.2],[-14,-4,17,22,.1],[9,-7,14,19,.45]]){
        c.save();c.translate(x,y);c.rotate(r+(random()-.5)*.2);
        oval(c,0,0,w,h,'#7d9566');c.strokeStyle=dark;c.lineWidth=1.8;c.beginPath();c.ellipse(0,0,w,h,0,0,TAU);c.stroke();
        line(c,-w*.3,-h*.4,-w*.2,h*.3,light,2);
        for(let j=0;j<3;j++)line(c,w*(j-1)*.4,-h*.2+j*5,w*(j-1)*.4+3,-h*.2+j*5-3,spine,1);
        c.restore();
      }
      oval(c,28,-6,12,14,'#6f8a62');c.strokeStyle=dark;c.lineWidth=1.8;c.beginPath();c.ellipse(28,-6,12,14,0,0,TAU);c.stroke();
      for(let j=-1;j<=1;j++)line(c,28+j*6,-18,28+j*7,4,light,1.4);
      if(random()<.7){oval(c,28,-21,5,4,'#f08aa6');oval(c,28,-22,2.4,2,'#ffe08a');}
    }
    return;
  }
  if(kind==='bone-scraps'||kind==='skull-chip'){
    const shade='#9c776a',bone='#e8cca6';
    oval(c,1,7,38,12,'#8154655a');
    if(kind==='skull-chip'){
      poly(c,[[-24,3],[-27,-17],[-17,-31],[6,-29],[18,-19],[11,-8],[31,-3],[21,9],[7,6],[1,13]],
        bone,shade,2);
      oval(c,-8,-14,6.8,7,shade);line(c,-22,-19,-12,-26,'#f8e3c3',2);
      for(let j=0;j<4;j++)line(c,6+j*4,4,7+j*4,9,shade,1.4);
    }else for(const [x,y,dx,dy] of [[-32,5,25,-16],[-13,9,28,2],[2,-12,21,8],[21,16,12,-10]]){
      line(c,x,y,x+dx,y+dy,shade,5);
      line(c,x,y-1,x+dx,y+dy-1,bone,3.1);
      oval(c,x,y-1,3.8,2.8,bone);
      oval(c,x+dx,y+dy-1,3.5,2.3,bone);
    }
  }
}

function detailProp(c,{kind,seed},biome){
  const shade='#574457',wood='#a67259',rim='#dcb483',grass=biome==='forest'?'#598f76':'#9eb954';
  if(kind==='waypost'){
    oval(c,4,6,24,9,'#3c4b565e');
    rr(c,-5,-65,10,72,3,wood,shade,2);
    poly(c,[[-26,-66],[14,-70],[30,-60],[14,-49],[-24,-47]],rim,shade,2);
    line(c,-20,-63,12,-66,'#f0d0a4',2);oval(c,0,-42,4,3,'#768b71');
    return;
  }
  if(kind==='altar'){
    oval(c,8,10,71,25,'#42385274');
    for(const [y,w] of [[-3,128],[-19,100],[-35,70]])rr(c,-w/2,y,w,19,6,'#a3a495','#665c68',2.5);
    poly(c,[[0,-76],[17,-55],[0,-36],[-17,-55]],'#b6d5af','#e8d4b6',2);
    return;
  }
  if(kind==='lookout'){
    oval(c,4,14,101,42,'#443d5e6d');
    for(const x of [-85,-48,-11,26,63])rr(c,x,-24,31,55,4,rim,shade,1.6);
    for(const x of [-88,-42,6,53,92]){
      rr(c,x-4,-57,9,46,2,wood,shade,2);
      oval(c,x,-57,6,4,rim);
    }
    line(c,-88,-45,92,-45,shade,5);
    line(c,-88,-42,92,-42,rim,2.4);
    return;
  }
  if(kind==='ore'){
    for(const [x,y,k] of [[-29,5,1],[11,2,1.2],[33,9,.69],[0,17,.52]]){
      poly(c,[[x-17*k,y],[x-13*k,y-19*k],[x+4*k,y-29*k],[x+18*k,y-12*k],[x+20*k,y+5*k]],
        '#a37363','#674958',2);
      poly(c,[[x-13*k,y-19*k],[x+4*k,y-29*k],[x+11*k,y-19*k],[x-4*k,y-9*k]],'#f1b57b');
      line(c,x-9*k,y-13*k,x-1*k,y-6*k,'#dfb86b',2.1);
    }
    return;
  }
  if(kind==='shovel'){
    c.save();c.rotate(.32);
    line(c,1,-67,1,-14,wood,6);
    rr(c,-7,-72,16,10,3,rim,shade,2);
    poly(c,[[-11,-16],[12,-16],[13,-2],[2,10],[-10,1]],'#98a5aa','#5b5267',2);
    line(c,-9,-12,10,-12,'#d8d4bd',2);c.restore();
    return;
  }
  if(kind==='mine-props'||kind==='wreck'){
    oval(c,6,11,78,29,'#45384f6c');
    if(kind==='mine-props'){
      const poles=[[-63,0,-63,-76],[35,-3,35,-89],[61,-8,61,-61]];
      for(const [x,y,tx,ty] of poles)line(c,x,y,tx,ty,wood,7);
      poly(c,[[-75,-74],[39,-89],[61,-60],[-44,-48]],'#c29b62',shade,3);
      poly(c,[[-75,-74],[39,-89],[24,-73],[-45,-61]],'#e7c187');
      rr(c,-30,-22,42,22,4,'#816057',shade,2);line(c,-32,-22,15,-22,rim,3);
      c.save();c.translate(44,3);detailProp(c,{kind:'shovel',seed},biome);c.restore();
      c.save();c.translate(-44,12);c.scale(.8,.8);detailProp(c,{kind:'ore',seed},biome);c.restore();
    }else{
      poly(c,[[-62,5],[-43,-54],[-21,-31],[3,-47],[52,1],[29,-5],[9,14],[-19,-2]],'#aa745c',shade,2.5);
      line(c,-55,-8,-35,-62,wood,5);line(c,-11,9,53,-4,rim,5);line(c,24,5,44,-32,wood,4);
      poly(c,[[8,-5],[34,0],[25,12]],'#d5a477',shade,1.7);
      c.save();c.translate(57,7);c.scale(.62,.62);detailProp(c,{kind:'barrel',seed},biome);c.restore();
    }
    return;
  }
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
  if(kind==='canopy'){
    c.save();c.scale(1.34,1.14);drawMeadowTree(c,1,'pineDark',seed);c.restore();return;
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
  if(['wild-bank','moss-rock','tall-grass','broken-fence','scree-ledge','slate-fan','dry-grass','cactus','bone-scraps','skull-chip'].includes(kind)){
    vergeProp(c,p);return;
  }
  if(['bench','wagon','barrel','flowers','reeds','fern','stump','fallen','waypost','lookout','altar','mine-props','wreck','ore','shovel'].includes(kind)){detailProp(c,p,biome);return;}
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
  const theme=regionalArt[biome];
  const key=biome+':'+p.kind+':'+Math.abs(p.seed%(theme?3:9));
  if(propSprites.has(key))return propSprites.get(key);
  const [w,h]=theme?.props?.[p.kind]?.size??styles[p.kind]??ridgeSizes[p.kind]??[190,225];
  const art=sprite(w+76,h+85,(w+76)/2,h+26,c=>{
    if(['bone','skull','crystal'].includes(p.kind)) {
      c.translate(-p.seed,p.seed);
    }
    const custom=theme?.props?.[p.kind];
    if(custom)custom.draw(c,theme,p.seed);
    else if(ridgeSizes[p.kind])drawRidgeProp(c,p,theme);
    else propBase(c,p,biome);
  });
  propSprites.set(key,art);
  return art;
}

export function drawLuminaField(c,map,time){
  const art=worldArt(map);
  drawIsland(c,(art.theme?'':'lumina-')+map.id,time,(g,box)=>paintLand(g,box,art),art.geometry);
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
    if(map.id==='forest'||map.id==='mist'){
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

export function fieldDecorations(map){
  const {props,nearRoad}=worldArt(map);
  return props.filter(prop=>isInArena(prop,0,map.polygon)&&!nearRoad(prop.x,prop.y,0));
}

export function luminaFieldProps(map,left,right,top,bottom){
  return worldArt(map).props.filter(p=>p.x+p.w/2>left&&p.x-p.w/2<right&&p.y+35>top&&p.y-p.h<bottom);
}

export function drawLuminaFieldProp(c,map,p,time,player){
  const overlap=p.crown?underForestCrown(p.crown,player):
    p.y>player.y&&player.y>p.y-p.h*.9&&Math.abs(p.x-player.x)<p.w*.4;
  c.save();c.translate(p.x,p.y);c.scale(p.flip?-p.k:p.k,p.k);
  if(overlap)c.globalAlpha*=p.crown?.30:.46;
  if(p.kind.startsWith('rock-'))c.rotate((p.seed%7-3)*.047);
  if(p.kind==='giant-fern')drawRidgeMotion(c,p,regionalArt[map.id],time);
  else{
    spriteFor(p,map.id).draw(c,0,0);
    if(ridgeSizes[p.kind])drawRidgeMotion(c,p,regionalArt[map.id],time);
  }
  const theme=regionalArt[map.id];
  theme?.props?.[p.kind]?.motion?.(c,theme,time,p.seed);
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
