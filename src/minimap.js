import {trackedQuest,readyQuest} from './quest-engine.js';
import {FIELD_POINTS} from './field-points.js';
import {fieldMarks} from './field-events.js';
import {MEADOW_DISCOVERIES} from './meadow.js';
import {caravanPoint} from './meadow-caravan.js';
import {VALLEY_TOWERS,VALLEY_TORCHES,VALLEY_AMBER_EVENT} from './bone-valley.js';
import {frontierVendor} from './frontier.js';
import {ARENA_POLYGON} from './arena.js';
import {outdoorLayout} from './world.js';
import {FOREST_LANDMARKS, FOREST_LANTERNS, outdoorGates, outdoorRegion} from './twilight.js';
import {TOWN_BOUNDS, TOWN_BUILDINGS, TOWN_FOUNTAIN, TOWN_NPCS, TOWN_RIM, TOWN_BRIDGES, TOWN_RIVER, riverX} from './safe-town.js';

function polygonBounds(polygon){
 return {
  left:Math.min(...polygon.map(p=>p.x)),right:Math.max(...polygon.map(p=>p.x)),
  top:Math.min(...polygon.map(p=>p.y)),bottom:Math.max(...polygon.map(p=>p.y)),
 };
}
const arenaBounds=polygonBounds(ARENA_POLYGON);

export function drawMinimap(canvas,run) {
  canvas.hidden=!run.inTown&&run.mode!=='meadow';
  if(canvas.hidden)return;
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const field=outdoorLayout(run.outdoorRegion);
  const inMeadow=run.outdoorRegion==='meadow';
  const bounds=run.inTown?TOWN_BOUNDS:field?.bounds??arenaBounds;
  const scale=Math.min((w-22)/(bounds.right-bounds.left),(h-22)/(bounds.bottom-bounds.top));
  const x=p=>w/2+(p-(bounds.left+bounds.right)/2)*scale;
  const y=p=>h/2+(p-(bounds.top+bounds.bottom)/2)*scale;
  const dot=(point,radius,color)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x(point.x),y(point.y),radius,0,Math.PI*2);ctx.fill();
  };
  ctx.fillStyle='#142e32';ctx.fillRect(0,0,w,h);
  if(run.inTown){
    ctx.fillStyle='#465f50';
    ctx.beginPath();
    for(const [i,p] of TOWN_RIM.entries())if(i)ctx.lineTo(x(p.x),y(p.y));else ctx.moveTo(x(p.x),y(p.y));
    ctx.closePath();ctx.fill();
    ctx.save();ctx.clip();ctx.beginPath();
    for(let py=TOWN_RIVER.top;py<TOWN_RIVER.bottom;py+=16){
      if(py===TOWN_RIVER.top)ctx.moveTo(x(riverX(py)),y(py));
      else ctx.lineTo(x(riverX(py)),y(py));
    }
    ctx.strokeStyle='#57b3ac';ctx.lineWidth=TOWN_RIVER.half*2*scale;ctx.stroke();ctx.restore();
    ctx.strokeStyle='#e3c095';ctx.lineWidth=2;
    for(const bridge of TOWN_BRIDGES){
      ctx.beginPath();ctx.moveTo(x(bridge.left),y(bridge.y));ctx.lineTo(x(bridge.right),y(bridge.y));ctx.stroke();
    }
    ctx.fillStyle='#c9b58a';
    for(const b of TOWN_BUILDINGS)ctx.fillRect(x(b.x),y(b.y),b.w*scale,b.h*scale);
    dot(TOWN_FOUNTAIN,4,'#68cbe3');
    for(const npc of TOWN_NPCS){
      const color={exit:'#ffd26f',market:'#e6bcf2','quest-board':'#f8dc94',inn:'#87e4c1'}[npc.service];
      dot(npc,color?4:2.4,color??'#d6e8b7');
    }
  }else{
    ctx.fillStyle='#465f50';ctx.beginPath();
    for(const [index,point] of (field?.polygon??ARENA_POLYGON).entries()){
      if(index===0)ctx.moveTo(x(point.x),y(point.y));
      else ctx.lineTo(x(point.x),y(point.y));
    }
    ctx.closePath();ctx.fill();
    if(field){
      for(const road of field.roads){
        ctx.beginPath();road.points.forEach((p,i)=>i?ctx.lineTo(x(p.x),y(p.y)):ctx.moveTo(x(p.x),y(p.y)));
        ctx.strokeStyle=road.kind==='main'?'#d9bf88':'#a19678';ctx.lineWidth=road.kind==='main'?2:1;ctx.stroke();
      }
      dot(field.safeZone.position,3.7,'#a4edc6');
    }
    if(outdoorRegion(run.outdoorRegion).camp)dot(frontierVendor(run.outdoorRegion),4,'#87e4c1');
    for(const habitat of outdoorRegion(run.outdoorRegion).habitats)dot(habitat,5,'#a96953');
    for(const enemy of run.enemies)if(enemy.hp>0&&enemy.habitat)dot(enemy,1.8,'#f5a98c');
    if(inMeadow)for(const mark of MEADOW_DISCOVERIES)dot(mark,3,run.fieldClaims[mark.id]?'#8ab9a0':'#8fe9ed');
    if(inMeadow&&caravanPoint(run))dot(run.caravanEscort??caravanPoint(run),4,'#ffdf88');
    const boss=run.outdoorBossMarker();
    if(boss&&boss.status!=='fighting')dot(boss,5,boss.status==='defeated'?'#91bc9d':'#ff7779');
    for(const enemy of run.enemies)if(enemy.outdoorBoss&&enemy.hp>0)dot(enemy,4,'#ff8d8d');
    if(run.outdoorRegion==='forest')for(const mark of FOREST_LANDMARKS)dot(mark,4,mark.id==='forest-spring'?'#83e5ed':'#d3affe');
    if(run.outdoorRegion==='valley'){
      for(const mark of VALLEY_TOWERS)dot(mark,4.5,run.fieldClaims[mark.id]?'#9ff5da':'#e8b161');
      for(const mark of VALLEY_TORCHES)dot(mark,3,run.fieldClaims[mark.id]?'#fff1a5':'#dd8a6c');
      if(VALLEY_TORCHES.every(mark=>run.fieldClaims[mark.id])&&!run.fieldClaims[VALLEY_AMBER_EVENT.id])dot(VALLEY_AMBER_EVENT,5,'#ea725f');
    }
    for(const gate of outdoorGates(run.outdoorRegion)){
      dot(gate,5.9,'#16353c');
      if(gate.level){
        const gx=x(gate.x),gy=y(gate.y);
        ctx.fillStyle=gate.to==='valley'?'#ffb47a':'#c4acff';ctx.beginPath();
        ctx.moveTo(gx,gy-5);ctx.lineTo(gx+4.5,gy);ctx.lineTo(gx,gy+5);ctx.lineTo(gx-4.5,gy);
        ctx.closePath();ctx.fill();
      }else dot(gate,4.2,'#ffd26f');
    }
  }
  const quest=trackedQuest(run.quests);
  const goal=quest?.goals.find((g,i)=>run.quests.active[quest.id].goals[i]<(g.count??1));
  let targets=[];
  if(run.inTown){
   const id=goal?.npc??(quest&&readyQuest(run.quests,quest)?quest.turnIn:null);
   targets=TOWN_NPCS.filter(n=>n.id===id);
  }else if(run.mode==='meadow'){
   const marks=fieldMarks(run),region=run.outdoorRegion;
   for(const mark of marks)if(mark.kind!=='discovery')dot(mark,2.2,mark.kind==='gather'?'#81e8b7':'#ffe086');
   for(const enemy of run.enemies)if(enemy.hp>0&&(enemy.namedElite||enemy.goldGoblin||enemy.fieldEvent))dot(enemy,enemy.namedElite?4:3,enemy.namedElite?'#da92ff':enemy.goldGoblin?'#ffe062':'#ffc785');
   if(['announce','active'].includes(run.fieldActivity?.event.phase))dot(FIELD_POINTS[region].find(m=>m.kind==='event'),5,'#ffbd60');
   if(!goal&&quest&&readyQuest(run.quests,quest))targets=marks.filter(p=>p.npc===quest.turnIn);
   else if(goal?.npc)targets=marks.filter(p=>p.npc===goal.npc);
   else if(goal?.mark)targets=[...FIELD_POINTS[region],...MEADOW_DISCOVERIES,...FOREST_LANDMARKS,...FOREST_LANTERNS,...VALLEY_TOWERS,...VALLEY_TORCHES].filter(m=>m.id===goal.mark);
   else if(goal?.node&&goal.region===region)targets=marks.filter(p=>p.node===goal.node);
   else if(goal?.routeId)targets=marks.filter(p=>p.id===goal.routeId);
   else if(goal?.event)targets=FIELD_POINTS[region].filter(p=>p.id===goal.event);
   else if(goal?.type==='boss'&&goal.region===region)targets=[run.enemies.find(e=>e.outdoorBoss&&e.hp>0)??run.outdoorBossMarker()].filter(Boolean);
   else if(goal?.region===region||goal?.from)targets=outdoorRegion(region).habitats.filter(h=>!goal.from&&!goal.habitat||h.id===(goal.from??goal.habitat)).slice(0,3);
  }
  for(const point of targets){
   const px=x(point.x),py=y(point.y);
   ctx.fillStyle='#ffe491';ctx.strokeStyle='#3e2923';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(px,py-6);ctx.lineTo(px+5,py);ctx.lineTo(px,py+6);ctx.lineTo(px-5,py);ctx.closePath();ctx.fill();ctx.stroke();
  }
  dot(run.p,5,'#113338');dot(run.p,3.2,'#fff7bb');
}
