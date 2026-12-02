export const MEADOW_NAME = 'ทุ่งหญ้าเขียว';
export const MEADOW_ENTRY = {x:-805,y:810};
export const MEADOW_GATE = {x:-910,y:975};
export const MEADOW_HUNT_TARGET = 3;
export const MEADOW_RESPAWN_SECONDS = 7;

export const MEADOW_HABITATS = [
  {id:'slime',name:'สไลม์เบอร์รี',levels:'1–2',type:'slime',x:-575,y:530,count:8,spread:76,aggro:185},
  {id:'west-slime',name:'ฝูงสไลม์มอส',levels:'1–3',type:'slime',x:-980,y:185,count:7,spread:105,aggro:185},
  {id:'runner',name:'ฝูงกระต่ายทุ่ง',levels:'2–4',type:'runner',x:-170,y:120,count:8,spread:110,aggro:248},
  {id:'bramble',name:'ดงภูตทานตะวัน',levels:'4–6',type:'bramble',x:390,y:395,count:8,spread:115,aggro:245},
  {id:'north-bramble',name:'ดงภูตระฆังม่วง',levels:'4–6',type:'bramble',x:-385,y:-530,count:7,spread:115,aggro:245},
  {id:'boar',name:'ฝูงหมูป่าขนหนาม',levels:'6–8',type:'runner',x:550,y:125,count:6,spread:92,aggro:215},
  {id:'brute',name:'ลานโกเลมหินมอส',levels:'7–10',type:'brute',x:630,y:-520,count:6,spread:120,aggro:260},
];

export function atMeadowGate(point) {
  return Math.hypot(point.x-MEADOW_GATE.x,point.y-MEADOW_GATE.y)<62;
}
