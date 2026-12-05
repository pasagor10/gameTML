import {luminaField,luminaLandmark,luminaPortal} from './world.js';

export const MEADOW_NAME = 'ทุ่งหญ้าเขียว';
export const MEADOW_ENTRY = luminaField('meadow').spawn;
export const MEADOW_GATE = luminaPortal('meadow','town').position;
export const MEADOW_HUNT_TARGET = 3;
export const MEADOW_RESPAWN_SECONDS = 14;

export const MEADOW_DISCOVERIES=[
  {id:'meadow-west-garden',name:'สวนสมุนไพรริมผา',label:'สำรวจสวนสมุนไพร',kind:'garden',...luminaLandmark('meadow','meadow-west-garden'),gold:45,potions:3},
  {id:'meadow-north-watch',name:'หอเฝ้าลม',label:'อ่านบันทึกหอเฝ้าลม',kind:'watch',...luminaLandmark('meadow','meadow-north-watch'),gold:90,potions:1},
  {id:'meadow-east-stream',name:'ศิลาริมธารสายฟ้า',label:'สำรวจศิลาริมธาร',kind:'stream',...luminaLandmark('meadow','meadow-east-stream'),gold:65,potions:2},
];

// About 40 residents (was 65): fewer, sparser spots so AUTO waits on respawns instead of mowing the field.
// The three gear spots drop 3x as often (5→3 residents and a 14s respawn cut their kills ~3.3x).
export const MEADOW_HABITATS = [
  {id:'slime',name:'สไลม์เบอร์รี',levels:'1–2',type:'slime',x:-575,y:530,count:5,spread:76,aggro:185},
  {id:'west-slime',name:'ฝูงสไลม์มอส',levels:'1–3',type:'slime',x:-980,y:185,count:4,spread:105,aggro:185},
  {id:'runner',name:'ฝูงกระต่ายทุ่ง',levels:'2–4',type:'runner',x:-170,y:120,count:5,spread:110,aggro:248},
  {id:'bramble',name:'ดงภูตทานตะวัน',levels:'4–6',type:'bramble',x:390,y:395,count:5,spread:115,aggro:245},
  {id:'north-bramble',name:'ดงภูตระฆังม่วง',levels:'4–6',type:'bramble',x:-385,y:-530,count:4,spread:115,aggro:245},
  {id:'boar',name:'ฝูงหมูป่าขนหนาม',levels:'6–8',type:'runner',x:550,y:125,count:4,spread:92,aggro:215},
  {id:'brute',name:'ลานโกเลมหินมอส',levels:'7–10',type:'brute',x:630,y:-520,count:4,spread:120,aggro:260},
  {id:'orchid-mantis',name:'ตั๊กแตนกล้วยไม้',levels:'3–5',type:'runner',x:-1355,y:77,count:3,spread:57,aggro:145,drop:{kind:'armor',tier:0,chance:.15}},
  {id:'kite-moth',name:'ผีเสื้อโคมลม',levels:'5–7',type:'emberbat',x:-345,y:-1195,count:3,spread:62,aggro:151,drop:{kind:'helmet',tier:0,chance:.18}},
  {id:'storm-crab',name:'ปูเปลือกสายฟ้า',levels:'8–10',type:'spitter',x:1345,y:637,count:3,spread:68,aggro:165,drop:{kind:'ring',tier:0,chance:.135}},
];

export function atMeadowGate(point) {
  return Math.hypot(point.x-MEADOW_GATE.x,point.y-MEADOW_GATE.y)<62;
}
