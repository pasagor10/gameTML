import {CARAVAN_ROUTE} from './meadow-caravan.js';
import {ARENA_POLYGON,isInArena} from './arena.js';
import {outdoorLayout} from './world.js';
import {onLuminaWater} from './lumina-terrain.js';
import {frontierVendor,FRONTIER_BACK,FRONTIER_FORWARD} from './frontier.js';
import {frontierLayout} from './frontier-layout.js';
import {OUTDOOR_REGIONS,outdoorRegion,outdoorGates,FOREST_LANDMARKS,FOREST_LANTERNS} from './twilight.js';
import {VALLEY_TOWERS,VALLEY_TORCHES,VALLEY_AMBER_EVENT} from './bone-valley.js';
import {MEADOW_DISCOVERIES} from './meadow.js';
import {FIELD_CONTENT,FIELD_TEXT,CAMP_KEEPERS} from './field-content.js';

export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segmentDistance(point,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 const t=Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/(dx*dx+dy*dy||1)));
 return distance(point,{x:a.x+dx*t,y:a.y+dy*t});
}
const existing={meadow:[...MEADOW_DISCOVERIES,...CARAVAN_ROUTE],forest:[...FOREST_LANDMARKS,...FOREST_LANTERNS],valley:[...VALLEY_TOWERS,...VALLEY_TORCHES,VALLEY_AMBER_EVENT]};
export function validFieldPoint(id,point,others=FIELD_POINTS[id]??[]){
 const region=outdoorRegion(id);
 const map=outdoorLayout(id),layout=map?null:frontierLayout(region);
 if(!isInArena(point,90,map?.polygon??ARENA_POLYGON)||onLuminaWater(id,point,24))return false;
 if(layout?.route.some((p,i,route)=>i>0&&segmentDistance(point,route[i-1],p)<130))return false;
 if(layout&&distance(point,{x:layout.site[0],y:layout.site[1]})<300)return false;
 const gates=outdoorGates(id);
 if(!map)gates.push(FRONTIER_BACK,FRONTIER_FORWARD);
 if(gates.some(gate=>distance(point,gate)<220))return false;
 if(region.camp&&distance(point,frontierVendor(id))<200)return false;
 if(region.habitats.some(h=>distance(point,h)<h.spread+80))return false;
 return [...(existing[id]??[]),...others].every(other=>other===point||(point.id&&point.id===other.id)||distance(point,other)>=160);
}

export const FIELD_POINTS={};
for(const region of OUTDOOR_REGIONS){
 const id=region.id,content=FIELD_CONTENT[id],points=[];
 FIELD_POINTS[id]=points;
 const candidates=[];
 const bounds=outdoorLayout(id)?.bounds??{left:-1580,right:1580,top:-1330,bottom:1250};
 for(let y=bounds.top;y<=bounds.bottom;y+=105)for(let x=bounds.left;x<=bounds.right;x+=105){
  if(validFieldPoint(id,{x,y},[]))candidates.push({x,y});
 }
 function place(suffix,kind,name,extra={}){
  const target=extra.target??region.entry;
  const options=candidates.filter(point=>validFieldPoint(id,point,points));
  options.sort((a,b)=>distance(a,target)-distance(b,target));
  if(!options.length)throw new Error(`No location for ${id}:${suffix}`);
  const position=target===map?.secret.position&&validFieldPoint(id,target,points)?target:options[0];
  const mark={...position,id:`${id}-${suffix}`,region:id,kind,name,label:name,...extra};
  points.push(mark);return mark;
 }
 const map=outdoorLayout(id);
 const spine=map?.roads[0].points;
 const discoveryTargets=spine?[spine[1],spine[2],spine[3]??spine[0]]:[{x:-600,y:400},{x:480,y:140},{x:150,y:-470}];
 const secret=map?.regionId==='fern-ridge'?map.secret:null;
 content.discoveries.forEach((name,i)=>{
  const hidden=i===2&&secret;
  place(`discovery-${i}`,'discovery',hidden?secret.name:name,
   {target:hidden?secret.position:discoveryTargets[i],lore:FIELD_TEXT.lore[i],gold:45+region.stage*5,potions:1});
 });
 if(secret&&content.discoveries.length<3)place('secret','discovery',secret.name,
  {target:secret.position,optional:true,lore:FIELD_TEXT.lore[2],gold:45+region.stage*5,potions:1});
 if(region.camp){
  const keeper=CAMP_KEEPERS[id];
  place('keeper','keeper',keeper.name,{npc:keeper.id,target:frontierVendor(id)});
  place('campfire','campfire',FIELD_TEXT.campfire,{target:frontierVendor(id)});
  place('board','board',FIELD_TEXT.board,{target:frontierVendor(id)});
 }
 const event=place('event','event',content.name,{target:spine?.[2]??{x:0,y:130}});
 if(content.kind==='ritual')for(let i=0;i<3;i++)place(`ritual-${i}`,'ritual',FIELD_TEXT.ritual,{index:i,target:{x:event.x+(i+1)*90,y:event.y-200}});
 for(let i=0;i<4;i++)place(`gather-${i}`,'gather',content.material,{node:content.node,target:discoveryTargets[i%3]});
 if(content.elite)for(let i=0;i<3;i++)place(`elite-${i}`,'elite',content.elite,{target:discoveryTargets[i]});
 for(let i=0;i<3;i++)place(`trail-${i}`,'trail',FIELD_TEXT.discovery,{target:discoveryTargets[i]});
}
