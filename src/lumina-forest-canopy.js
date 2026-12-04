import {isInArena} from './arena.js';
import {fieldSeed} from './lumina-field-scenes.js';

const crowns={
  'fir-tall':{x:70,y:92,lift:118},
  'fir-wide':{x:96,y:69,lift:87},
  'fir-young':{x:56,y:63,lift:68},
  canopy:{x:124,y:91,lift:122},
};

function roadSegments(map){
  return map.roads.flatMap(road=>road.points.slice(1).map((b,i)=>{
    const a=road.points[i],dx=b.x-a.x,dy=b.y-a.y;
    return {a,dx,dy,length:dx*dx+dy*dy,half:road.width/2};
  }));
}

function closeToRoad(point,roads,extra=0){
  return roads.some(({a,dx,dy,length,half})=>{
    const x=point.x-a.x,y=point.y-a.y,t=length?Math.max(0,Math.min(1,(x*dx+y*dy)/length)):0;
    return Math.hypot(x-dx*t,y-dy*t)<half+extra;
  });
}

function inClearing(point,map,margin=0){
  return map.spots.some(spot=>Math.hypot(point.x-spot.position.x,point.y-spot.position.y)<spot.radius+margin)
    ||Math.hypot(point.x-map.spawn.x,point.y-map.spawn.y)<map.safeZone.radius*.72+margin;
}

export function forestTrees(map,scenery=[],wet=()=>false){
  const {left,right,top,bottom}=map.bounds,roads=roadSegments(map),trees=[];
  const size=177;
  // The planting grid is staggered. Nearby trees share a patch of the wood,
  // with openings calibrated around routes, clearings and authored landmarks.
  const plant=(p,random)=>{
    const kind=['fir-tall','fir-wide','canopy','fir-young'][Math.floor(random()*4)];
    const k=.99+random()*.40,{lift,x:rx,y:ry}=crowns[kind];
    const crown={x:p.x,y:p.y-lift*k,rx:rx*k,ry:ry*k};
    if(!isInArena(p,30,map.polygon)||!isInArena(crown,23,map.polygon)||closeToRoad(p,roads,36)
       ||inClearing(p,map,29)||inClearing(crown,map,-18)
       ||wet(p)||map.portals.some(portal=>Math.hypot(p.x-portal.position.x,p.y-portal.position.y)<198))return;
    if(scenery.some(prop=>Math.hypot(p.x-prop.x,p.y-prop.y)<(prop.kind==='pool'?130:74)))return;
    trees.push({...p,kind,k,crown,flip:random()<.5});
  };
  for(let row=0,y=top+60;y<bottom;y+=size,row++)for(let x=left+60+(row%2)*size/2;x<right;x+=size){
    const random=fieldSeed(x,y);
    plant({x:x+(random()-.5)*74,y:y+(random()-.5)*69},random);
  }
  for(const [i,spot] of map.spots.entries())for(let j=0;j<14;j++){
    const angle=j*Math.PI/7+i*.43,radius=spot.radius+134+(j%3)*38;
    const point={x:spot.position.x+Math.cos(angle)*radius,y:spot.position.y+Math.sin(angle)*radius};
    if(trees.every(tree=>Math.hypot(point.x-tree.x,point.y-tree.y)>104))plant(point,fieldSeed(point.x,point.y));
  }
  return trees;
}

export function underForestCrown(crown,point){
  return ((point.x-crown.x)/crown.rx)**2+((point.y-crown.y)/crown.ry)**2<1;
}

export function forestCanopyCoverage(map,trees){
  const roads=roadSegments(map),{left,right,top,bottom}=map.bounds;
  let covered=0,eligible=0;
  for(let y=top+21;y<bottom;y+=42)for(let x=left+21;x<right;x+=42){
    const p={x,y};
    if(!isInArena(p,0,map.polygon)||closeToRoad(p,roads)||inClearing(p,map))continue;
    eligible++;
    if(trees.some(tree=>underForestCrown(tree.crown,p)))covered++;
  }
  return eligible?covered/eligible:0;
}
