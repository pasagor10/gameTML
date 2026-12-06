import {FRONTIER_REGIONS} from './frontier.js';
import {FOREST_VALLEY_GATE, FOREST_VALLEY_RETURN, VALLEY, VALLEY_FOREST_GATE, VALLEY_LEVEL} from './bone-valley.js';
import {MEADOW_ENTRY, MEADOW_GATE, MEADOW_HABITATS, MEADOW_NAME} from './meadow.js';
import {luminaField,luminaLandmark,luminaPortal,outdoorLayout} from './world.js';

export const FOREST_NAME = 'ป่าไม้สนธยา';
export const FOREST_LEVEL = 11;
export const FOREST_HUNT_TARGET = 8;
export const FOREST_SPRING_COOLDOWN = 60;
export const FOREST_LANDMARKS = [
  {id:'forest-spring',name:'บ่อน้ำจันทรา',label:'ดื่มน้ำฟื้นพลัง',...luminaLandmark('forest','forest-spring')},
  {id:'forest-ruins',name:'วิหารรากไม้',label:'ปลุกผู้เฝ้าวิหาร',...luminaLandmark('forest','forest-ruins')},
];
export const FOREST_LANTERNS=luminaField('forest').roads[0].points.map(({x,y},i)=>({
 id:`forest-lantern-${i}`,region:'forest',kind:'trail',x,y,name:'ตะเกียงของเอลิน',label:'จุดตะเกียงของเอลิน',
}));
export const MEADOW_FOREST_GATE = luminaPortal('meadow','forest').position;
export const MEADOW_FOREST_RETURN = luminaPortal('meadow','forest').landing;
export const FOREST_MEADOW_GATE = luminaPortal('forest','meadow').position;

// Spitters and golems have no ordinary drop chance, so their spots drop gear of their own:
// a leather helmet (Lv12) from the spitters, steel armour (Lv20) from the golems at the exit.
const forestHabitats=[
  {id:'forest-bats',name:'ฝูงค้างคาวสนธยา',levels:'11–13',type:'emberbat',x:-490,y:515,count:4,spread:91,aggro:200},
  {id:'forest-thorns',name:'ดงหนามเงา',levels:'12–15',type:'bramble',x:-820,y:65,count:5,spread:105,aggro:218},
  {id:'forest-runners',name:'ฝูงเขี้ยวราตรี',levels:'14–16',type:'runner',x:120,y:290,count:5,spread:102,aggro:240},
  {id:'forest-spitters',name:'ฝูงเห็ดสปอร์ม่วง',levels:'16–18',type:'spitter',x:580,y:-45,count:4,spread:108,aggro:265,drop:{kind:'helmet',tier:1,chance:.12}},
  {id:'forest-guards',name:'โกเลมหินรูน',levels:'18–20',type:'brute',x:540,y:-555,count:4,spread:122,aggro:255,drop:{kind:'armor',tier:2,chance:.1}},
];

// Spot names are places ("โพรงค้างคาวสนธยา"); the target frame wants the monster ("ค้างคาวสนธยา").
// The legacy pack names already name the monster, sometimes behind a place or herd word.
const PLACE_WORDS=['ชะง่อน','ปลายผา','คอหุบ','ฝูง','ดง','ลาน','สระ','ทุ่ง','ลาด','โพรง','เนิน','หุบ','แอ่ง','ช่อง'];
export function monsterName(name=''){
  for(const word of PLACE_WORDS)if(name.startsWith(word)&&name.length>word.length+2)return name.slice(word.length);
  return name;
}
function placedHabitats(id,existing=[],frontier){
  return luminaField(id).spots.flatMap(spot=>spot.encounters.map((group,index)=>{
    const legacy=existing.find(habitat=>habitat.id===group.id);
    const {x,y}=spot.position;
    const offset=index?Math.min(spot.radius*.5,114):0;
    const element=frontier?.spotElements?.[['runner','emberbat','brute'].indexOf(group.type)]??frontier?.element??group.element;
    const drop=frontier?.spotGear?.[group.type]??legacy?.drop;
    // Preserve the names and aggro of the three original packs. The world supplies all positions and counts.
    const originalPack=frontier?['-0','-1','-2'].findIndex(suffix=>group.id===id+suffix):-1;
    const name=legacy?.name??frontier?.monsterNames?.[originalPack]??group.name;
    const aggro=legacy?.aggro??[220,240,260][originalPack]??205;
    return {...legacy,...(drop?{drop}:{}),id:group.id,name:group.name,monster:monsterName(name),type:group.type,count:group.count,element,
      levels:(!frontier&&legacy?.levels)||`${spot.levels.min}–${spot.levels.max}`,
      x:x+offset,y:y-offset*.45,spread:frontier?Math.round(spot.radius*.48):legacy?.spread??95,aggro};
  }));
}
// dropScale 2: Green Meadow has 40 residents on a 14s respawn, about half the kills it had, so ordinary drops are doubled.
const meadow={element:'earth',id:'meadow',name:MEADOW_NAME,levels:'1–10',stage:1,dropScale:2,entry:MEADOW_ENTRY,habitats:placedHabitats('meadow',MEADOW_HABITATS)};
// dropScale 3: Twilight Forest went from 36 to 22 residents, and its ordinary drops are raised past that loss so hunting there pays in gear.
const forest={element:'dark',id:'forest',name:FOREST_NAME,levels:'11–20',stage:11,xpMultiplier:3,dropScale:3,entry:luminaField('forest').spawn,habitats:placedHabitats('forest',forestHabitats)};
const frontierRegions=FRONTIER_REGIONS.map(region=>{
  const map=outdoorLayout(region.id);
  return {...region,entry:map.spawn,habitats:placedHabitats(region.id,undefined,region)};
});
export const OUTDOOR_REGIONS=[meadow,forest,{...VALLEY,element:'earth',habitats:placedHabitats('valley',VALLEY.habitats)},...frontierRegions];
const regions=new Map(OUTDOOR_REGIONS.map(region=>[region.id,region]));
export function outdoorRegion(id) {return regions.get(id)??meadow;}
export function outdoorRegionForStage(stage) {
  return OUTDOOR_REGIONS.find(region=>region.stage===stage)??meadow;
}

export function outdoorGates(id) {
  const fromLayout=outdoorLayout(id);
  const gateFor=(destination,forward)=>{
    const to=destination.id;
    const link=luminaPortal(id,to);
    return {...link.position,label:destination.name,to,
      ...(forward?{level:destination.level}:{}),arrival:link.to.position};
  };
  const index=frontierRegions.findIndex(region=>region.id===id);
  if(index>=0){
    const previous=frontierRegions[index-1]??VALLEY,next=frontierRegions[index+1];
    const shortcuts=fromLayout.portals.filter(portal=>portal.unlock==='discovered-both');
    return [gateFor(previous,false),...(next?[gateFor(next,true)]:[]),...shortcuts.map(portal=>({
      ...portal.position,to:portal.to.mapId,label:outdoorRegion(portal.to.mapId).name,arrival:portal.to.position,shortcut:true,
    }))];
  }
  if(id==='valley')return [
    gateFor(frontierRegions[0],true),
    {...VALLEY_FOREST_GATE,label:FOREST_NAME,to:'forest',arrival:FOREST_VALLEY_RETURN},
  ];
  if(id==='forest')return [
    {...FOREST_MEADOW_GATE,label:MEADOW_NAME,to:'meadow',arrival:MEADOW_FOREST_RETURN},
    {...FOREST_VALLEY_GATE,label:VALLEY.name,to:'valley',level:VALLEY_LEVEL,arrival:luminaPortal('valley','forest').landing},
  ];
  return [
    {...MEADOW_GATE,label:'ประตูเมืองลูมินา',to:'town'},
    {...MEADOW_FOREST_GATE,label:FOREST_NAME,to:'forest',level:FOREST_LEVEL,arrival:luminaPortal('forest','meadow').landing},
  ];
}

export function nearbyOutdoorGate(id,point) {
  return outdoorGates(id).find(gate=>Math.hypot(point.x-gate.x,point.y-gate.y)<62);
}
