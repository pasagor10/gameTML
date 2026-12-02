import {caravanPoint} from './meadow-caravan.js';
import {VALLEY_TOWERS,VALLEY_TORCHES,VALLEY_AMBER_EVENT} from './bone-valley.js';
import {FRONTIER_VENDOR} from './frontier.js';
import {ARENA_POLYGON} from './arena.js';
import {FOREST_LANDMARKS, outdoorGates, outdoorRegion} from './twilight.js';
import {TOWN_BOUNDS, TOWN_BUILDINGS, TOWN_FOUNTAIN, TOWN_NPCS} from './safe-town.js';

const meadowBounds={
  left:Math.min(...ARENA_POLYGON.map(p=>p.x)),right:Math.max(...ARENA_POLYGON.map(p=>p.x)),
  top:Math.min(...ARENA_POLYGON.map(p=>p.y)),bottom:Math.max(...ARENA_POLYGON.map(p=>p.y)),
};

export function drawMinimap(canvas,run) {
  canvas.hidden=!run.inTown&&run.mode!=='meadow';
  if(canvas.hidden)return;
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const bounds=run.inTown?TOWN_BOUNDS:meadowBounds;
  const scale=Math.min((w-22)/(bounds.right-bounds.left),(h-22)/(bounds.bottom-bounds.top));
  const x=p=>w/2+(p-(bounds.left+bounds.right)/2)*scale;
  const y=p=>h/2+(p-(bounds.top+bounds.bottom)/2)*scale;
  const dot=(point,radius,color)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x(point.x),y(point.y),radius,0,Math.PI*2);ctx.fill();
  };
  ctx.fillStyle='#142e32';ctx.fillRect(0,0,w,h);
  if(run.inTown){
    ctx.fillStyle='#465f50';
    ctx.fillRect(x(bounds.left),y(bounds.top),(bounds.right-bounds.left)*scale,(bounds.bottom-bounds.top)*scale);
    ctx.fillStyle='#c9b58a';
    for(const b of TOWN_BUILDINGS)ctx.fillRect(x(b.x),y(b.y),b.w*scale,b.h*scale);
    dot(TOWN_FOUNTAIN,4,'#68cbe3');
    for(const npc of TOWN_NPCS){
      const color={exit:'#ffd26f',market:'#e6bcf2','quest-board':'#f8dc94',inn:'#87e4c1'}[npc.service];
      dot(npc,color?4:2.4,color??'#d6e8b7');
    }
  }else{
    ctx.fillStyle='#465f50';ctx.beginPath();
    for(const [index,point] of ARENA_POLYGON.entries()){
      if(index===0)ctx.moveTo(x(point.x),y(point.y));
      else ctx.lineTo(x(point.x),y(point.y));
    }
    ctx.closePath();ctx.fill();
    if(outdoorRegion(run.outdoorRegion).camp)dot(FRONTIER_VENDOR,4,'#87e4c1');
    for(const habitat of outdoorRegion(run.outdoorRegion).habitats)dot(habitat,5,'#a96953');
    for(const enemy of run.enemies)if(enemy.hp>0&&enemy.habitat)dot(enemy,1.8,'#f5a98c');
    if(run.outdoorRegion==='meadow'&&caravanPoint(run))dot(run.caravanEscort??caravanPoint(run),4,'#ffdf88');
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
  dot(run.p,5,'#113338');dot(run.p,3.2,'#fff7bb');
}
