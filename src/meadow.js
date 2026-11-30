export const MEADOW_NAME = 'ทุ่งหญ้าเขียว';
export const MEADOW_ENTRY = {x:-805,y:810};
export const MEADOW_GATE = {x:-910,y:975};
export const MEADOW_HUNT_TARGET = 3;

export const MEADOW_HABITATS = [
  {id:'slime', name:'สไลม์น้อย', levels:'1–2', type:'slime', x:-575, y:530},
  {id:'runner', name:'เขตมอนสเตอร์ว่องไว', levels:'2–4', type:'runner', x:-170, y:120},
  {id:'bramble', name:'ดงภูตใบไม้', levels:'4–6', type:'bramble', x:410, y:300},
  {id:'brute', name:'ลานผู้พิทักษ์หิน', levels:'7–10', type:'brute', x:630, y:-520},
];

export function atMeadowGate(point) {
  return Math.hypot(point.x-MEADOW_GATE.x,point.y-MEADOW_GATE.y)<62;
}
