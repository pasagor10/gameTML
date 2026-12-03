import {FRONTIER_REGIONS, FRONTIER_FORWARD, FRONTIER_BACK, FRONTIER_RETURN} from './frontier.js';
import {FOREST_VALLEY_GATE, FOREST_VALLEY_RETURN, VALLEY, VALLEY_FOREST_GATE, VALLEY_LEVEL} from './bone-valley.js';
import {MEADOW_ENTRY, MEADOW_GATE, MEADOW_HABITATS, MEADOW_NAME} from './meadow.js';

export const FOREST_NAME = 'ป่าไม้สนธยา';
export const FOREST_LEVEL = 11;
export const FOREST_HUNT_TARGET = 8;
export const FOREST_SPRING_COOLDOWN = 60;
export const FOREST_LANDMARKS = [
  {id:'forest-spring',name:'บ่อน้ำจันทรา',label:'ดื่มน้ำฟื้นพลัง',x:-1055,y:650},
  {id:'forest-ruins',name:'วิหารรากไม้',label:'ปลุกผู้เฝ้าวิหาร',x:410,y:-495},
];
export const FOREST_LANTERNS=[[-688,649],[-332,449],[15,116],[265,-104],[610,-565]].map(([x,y],i)=>({
 id:`forest-lantern-${i}`,region:'forest',kind:'trail',x,y,name:'ตะเกียงของเอลิน',label:'จุดตะเกียงของเอลิน',
}));
export const MEADOW_FOREST_GATE = {x:850,y:-730};
export const MEADOW_FOREST_RETURN = {x:760,y:-550};
export const FOREST_MEADOW_GATE = {x:-910,y:975};

const forestHabitats=[
  {id:'forest-bats',name:'ฝูงค้างคาวสนธยา',levels:'11–13',type:'emberbat',x:-490,y:515,count:7,spread:91,aggro:200},
  {id:'forest-thorns',name:'ดงหนามเงา',levels:'12–15',type:'bramble',x:-820,y:65,count:8,spread:105,aggro:218},
  {id:'forest-runners',name:'ฝูงเขี้ยวราตรี',levels:'14–16',type:'runner',x:120,y:290,count:8,spread:102,aggro:240},
  {id:'forest-spitters',name:'ฝูงเห็ดสปอร์ม่วง',levels:'16–18',type:'spitter',x:580,y:-45,count:7,spread:108,aggro:265},
  {id:'forest-guards',name:'โกเลมหินรูน',levels:'18–20',type:'brute',x:540,y:-555,count:6,spread:122,aggro:255},
];

const meadow={id:'meadow',name:MEADOW_NAME,levels:'1–10',stage:1,entry:MEADOW_ENTRY,habitats:MEADOW_HABITATS};
const forest={id:'forest',name:FOREST_NAME,levels:'11–20',stage:11,xpMultiplier:3,entry:{x:-805,y:805},habitats:forestHabitats};
export const OUTDOOR_REGIONS=[meadow,forest,VALLEY,...FRONTIER_REGIONS];
const regions=new Map(OUTDOOR_REGIONS.map(region=>[region.id,region]));
export function outdoorRegion(id) {return regions.get(id)??meadow;}
export function outdoorRegionForStage(stage) {
  return OUTDOOR_REGIONS.find(region=>region.stage===stage)??meadow;
}

export function outdoorGates(id) {
  const nextGate=region=>({...FRONTIER_FORWARD,label:region.name,to:region.id,level:region.level});
  const index=FRONTIER_REGIONS.findIndex(region=>region.id===id);
  if(index>=0){
    const previous=FRONTIER_REGIONS[index-1]??VALLEY,next=FRONTIER_REGIONS[index+1];
    return [{...FRONTIER_BACK,label:previous.name,to:previous.id,arrival:FRONTIER_RETURN},...(next?[nextGate(next)]:[])];
  }
  if(id==='valley')return [
    nextGate(FRONTIER_REGIONS[0]),
    {...VALLEY_FOREST_GATE,label:FOREST_NAME,to:'forest',arrival:FOREST_VALLEY_RETURN},
  ];
  if(id==='forest')return [
    {...FOREST_MEADOW_GATE,label:MEADOW_NAME,to:'meadow',arrival:MEADOW_FOREST_RETURN},
    {...FOREST_VALLEY_GATE,label:VALLEY.name,to:'valley',level:VALLEY_LEVEL},
  ];
  return [
    {...MEADOW_GATE,label:'ประตูเมืองลูมินา',to:'town'},
    {...MEADOW_FOREST_GATE,label:FOREST_NAME,to:'forest',level:FOREST_LEVEL},
  ];
}

export function nearbyOutdoorGate(id,point) {
  return outdoorGates(id).find(gate=>Math.hypot(point.x-gate.x,point.y-gate.y)<62);
}
