import {luminaField,luminaPortal} from './world.js';

// The saved checkpoint is independent of the main quest and survives leaving the meadow.
const claim = 'meadow-caravan';
const meadow=luminaField('meadow');
const spine=meadow.roads[0].points;
export const CARAVAN_ROUTE = [
  {x:meadow.spawn.x-105,y:meadow.spawn.y+35,label:'คุยกับคนขับเกวียน'},
  {x:spine[1].x-25,y:spine[1].y-156,label:'ซ่อมสะพานไม้'},
  {x:spine[2].x+100,y:spine[2].y+16,label:'เปิดทางให้เกวียน'},
  {...luminaPortal('meadow','forest').landing,label:'ส่งเกวียนถึงซุ้มประตู'},
];
const escortRoute = [CARAVAN_ROUTE[2],spine[3],spine[4],CARAVAN_ROUTE[3]];
const objectives = [
  'เปิดทางกองเกวียน · พบคนขับใกล้ทางเข้าเมือง',
  'เปิดทางกองเกวียน · ซ่อมสะพานไม้เหนือบ่อ',
  'เปิดทางกองเกวียน · เคลียร์ฝูงมอนที่ทางแยก',
  'เปิดทางกองเกวียน · คุ้มกันเกวียนถึงซุ้มประตู',
];
const step = run => run.fieldClaims[claim] || 0;
export const caravanObjective = run => objectives[step(run)];
export const caravanPoint = run => CARAVAN_ROUTE[step(run)];
export const caravanAmbush = run => run.enemies.some(enemy=>enemy.caravanGuard&&enemy.hp>0);

export function caravanMark(run, range) {
  const mark = caravanPoint(run);
  if (!mark || (step(run)===3 && run.caravanEscort?.next!==escortRoute.length) || Math.hypot(run.p.x-mark.x,run.p.y-mark.y)>range) return null;
  return {...mark,id:claim};
}

export function advanceCaravan(run) {
  const phase = step(run);
  if (phase===2 && !run.fieldClaims['meadow-caravan-ambush']) {
    if (caravanAmbush(run)) return {id:'caravan-fighting'};
    const mark = CARAVAN_ROUTE[phase];
    for (const [index,type] of ['runner','slime','runner'].entries()) {
      run.addEnemy(type);
      const x=mark.x+35+index*34,y=mark.y+(index%2?48:-42);
      Object.assign(run.enemies.at(-1),{x,y,home:{x,y},aggro:240,caravanGuard:true});
    }
    return {id:'caravan-ambush'};
  }
  run.fieldClaims[claim]=phase+1;
  if (phase===2) resetCaravanEscort(run);
  if (phase===3) {
    run.gold+=180;
    run.supplies.potion+=4;
  }
  return {id:['caravan-start','caravan-bridge','caravan-road','caravan-done'][phase]};
}

export function resetCaravanEscort(run) {
  run.caravanEscort = step(run)===3 ? {...escortRoute[0],next:1} : null;
}

export function moveCaravanEscort(run, dt) {
  const wagon=run.caravanEscort;
  const target=wagon&&escortRoute[wagon.next];
  if (!target || Math.hypot(run.p.x-wagon.x,run.p.y-wagon.y)>190) return;
  const dx=target.x-wagon.x,dy=target.y-wagon.y;
  const distance=Math.hypot(dx,dy),travel=170*dt;
  if (distance<=travel) {
    Object.assign(wagon,target,{next:wagon.next+1});
    return;
  }
  wagon.x+=dx*travel/distance;
  wagon.y+=dy*travel/distance;
}

export function drawCaravanMark(c, mark, time) {
  const {x,y}=mark;
  c.save();
  c.translate(x,y);
  c.fillStyle='#23322670';
  c.beginPath();c.ellipse(0,-2,43,13,0,0,Math.PI*2);c.fill();
  if (mark===CARAVAN_ROUTE[1]) {
    c.fillStyle='#604742';c.fillRect(-46,-40,92,42);
    for (let i=0;i<8;i++) {
      c.fillStyle=i%2?'#b37851':'#d29764';
      c.fillRect(-44+i*11,-38,9,36);
    }
    c.fillStyle='#ead194';c.fillRect(-46,-42,92,4);
  } else {
    c.fillStyle='#392a30';c.fillRect(-36,-30,72,20);
    c.fillStyle='#ad7551';c.fillRect(-33,-27,66,13);
    c.fillStyle='#e0a968';
    c.beginPath();c.ellipse(-6,-32,30,24,0,Math.PI,2*Math.PI);c.fill();
    c.fillStyle='#8e573b';c.fillRect(-36,-33,61,5);
    for (const wheel of [-25,25]) {
      c.strokeStyle='#3f3039';c.lineWidth=5;
      c.beginPath();c.arc(wheel,-9,9,0,Math.PI*2);c.stroke();
      c.fillStyle='#edc17d';c.fillRect(wheel-2,-15,4,12);
    }
  }
  c.translate(0,-69+Math.sin(time*4)*4);
  c.fillStyle='#ffdf88';
  c.beginPath();c.moveTo(0,-8);c.lineTo(7,0);c.lineTo(0,8);c.lineTo(-7,0);c.closePath();c.fill();
  c.restore();
}
