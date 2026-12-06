import {isInArena} from './arena.js';
import {fieldScenes,scenePieces} from './lumina-field-scenes.js';
import {LUMINA_FIELDS,luminaField} from './world.js';

const meadow=luminaField('meadow');
const fallX=meadow.spawn.x-900;
const fallY=Math.max(...meadow.polygon.flatMap((a,i)=>{
  const b=meadow.polygon[(i+1)%meadow.polygon.length];
  if(fallX<Math.min(a.x,b.x)||fallX>Math.max(a.x,b.x)||a.x===b.x)return [];
  return [a.y+(b.y-a.y)*(fallX-a.x)/(b.x-a.x)];
}));
export const MEADOW_FALL={x:fallX,y:fallY+49};
const entryRoad=meadow.roads.find(road=>road.id==='meadow-entry');
const [bridgeStart,bridgeEnd]=entryRoad.points.slice(-2);
const heading=Math.atan2(bridgeEnd.y-bridgeStart.y,bridgeEnd.x-bridgeStart.x);
export const MEADOW_BRIDGE={
  x:(bridgeStart.x+3*bridgeEnd.x)/4,y:(bridgeStart.y+3*bridgeEnd.y)/4,
  heading,length:244,width:104,
};
function onBridge(point,radius){
  const {x,y,heading,length,width}=MEADOW_BRIDGE;
  const dx=point.x-x,dy=point.y-y,cos=Math.cos(heading),sin=Math.sin(heading);
  return Math.abs(dx*cos+dy*sin)<=length/2&&Math.abs(-dx*sin+dy*cos)<=width/2-radius;
}
export const MEADOW_STREAM=[
  {x:fallX-151,y:fallY-441},
  {x:fallX-322,y:fallY-333},{x:fallX+141,y:fallY-247},{x:fallX+110,y:fallY-135},
  {x:fallX+87,y:fallY-64},{x:fallX-64,y:fallY-61},{x:fallX,y:fallY+55},
];

const streamSamples=[MEADOW_STREAM[0]];
for(let i=0;i<6;i+=3){
  const [a,b,c,d]=MEADOW_STREAM.slice(i,i+4);
  for(let step=1;step<=16;step++){
    const t=step/16,o=1-t;
    streamSamples.push({x:o**3*a.x+3*o**2*t*b.x+3*o*t*t*c.x+t**3*d.x,
      y:o**3*a.y+3*o**2*t*b.y+3*o*t*t*c.y+t**3*d.y});
  }
}
const regionalPools={
  mist:[[-735,370,415,248],[1920,-230,297,161],[-850,-1470,415,219],[260,-745,400,245]],
  'camp-lotus':[[-600,250,175,85],[50,400,175,85],[-550,-950,175,85]],
  lotus:[[-2000,1300,305,141],[-800,1300,305,141],[750,-350,305,141],[1550,-150,275,134]],
};
const pools=new Map([...LUMINA_FIELDS,...Object.keys(regionalPools).map(luminaField)].map(map=>{
  const sites=regionalPools[map.id]?.map(([x,y,rx,ry])=>({x,y,rx,ry}))??fieldScenes(map).flatMap(scene=>scenePieces(scene))
    .filter(prop=>prop.kind==='pool')
    .map(({x,y,k})=>({x,y,rx:91*k,ry:43*k}));
  const clear=sites.filter(pond=>isInArena(pond,pond.rx+18,map.polygon)&&map.roads.every(road=>
    road.points.slice(1).every((b,i)=>{
      const a=road.points[i],w=road.width/2+18;
      const dx=(b.x-a.x)/(pond.rx+w),dy=(b.y-a.y)/(pond.ry+w);
      const x=(a.x-pond.x)/(pond.rx+w),y=(a.y-pond.y)/(pond.ry+w);
      const t=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));
      return Math.hypot(x+dx*t,y+dy*t)>1;
    })));
  return [map.id,clear];
}));
export const fieldPools=id=>pools.get(id)??[];
export const FOREST_POOL=fieldPools('forest')[0];

function closestStreamPoint(point){
  let nearest=null, distance=Infinity;
  for(let i=1;i<streamSamples.length;i++){
    const a=streamSamples[i-1],b=streamSamples[i],dx=b.x-a.x,dy=b.y-a.y;
    const t=Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/(dx*dx+dy*dy)));
    const x=a.x+dx*t,y=a.y+dy*t,d=Math.hypot(point.x-x,point.y-y);
    if(d<distance){distance=d;nearest={x,y,d,nx:-dy,ny:dx};}
  }
  return nearest;
}

export function constrainLuminaWater(id,point,radius=0){
  for(const {x,y,rx,ry} of fieldPools(id)){
    const dx=point.x-x,dy=point.y-y;
    if(Math.abs(dx)>rx+radius||Math.abs(dy)>ry+radius)continue;
    const ratio=Math.hypot(dx/(rx+radius),dy/(ry+radius));
    if(ratio>=1)continue;
    if(ratio<1e-6)return {x,y:y+ry+radius};
    return {x:x+dx/ratio,y:y+dy/ratio};
  }
  if(id!=='meadow'||Math.abs(point.x-MEADOW_FALL.x)>420||point.y<MEADOW_FALL.y-580||onBridge(point,radius))return point;
  const near=closestStreamPoint(point),width=39+radius;
  if(near.d>=width)return point;
  const dx=near.d>1e-6?point.x-near.x:near.nx,dy=near.d>1e-6?point.y-near.y:near.ny;
  const scale=width/Math.hypot(dx,dy);
  return {x:near.x+dx*scale,y:near.y+dy*scale};
}

export function onLuminaWater(id,point,radius=0){
  return constrainLuminaWater(id,point,radius)!==point;
}
