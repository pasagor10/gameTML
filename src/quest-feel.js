import {regionPalette} from './region-paint.js';
import {sprite} from './town-art.js';
import {FIELD_CONTENT} from './field-content.js';
import {sfx} from './sound.js';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let bannerTimer, shakeUntil=0, stopUntil=0;
const sparks=[];
let chest=null,lastCount;
const icons={gather:['#71e9ac','♢'],discovery:['#ffe189','✦'],event:['#ffaa74','⚑'],ritual:['#b1deff','◇'],escort:['#ffce8f','➜'],trail:['#f7d77d','◆'],keeper:['#ffe189','!'],board:['#ffdb90','▣'],campfire:['#ff9e70','♨'],chest:['#ffe189','▣']};
const props=new Map();
const coins=()=>sprite(18,18,9,9,c=>{
 c.translate(-9,-9);c.fillStyle='#a65411';c.beginPath();c.ellipse(9,10,6,7,0,0,Math.PI*2);c.fill();
 c.fillStyle='#ffdb67';c.beginPath();c.ellipse(9,8,6,6,0,0,Math.PI*2);c.fill();
 c.strokeStyle='#fff6b4';c.stroke();
});
let coinSprite;
export function showQuestBanner(title,detail,gold,player){
 const banner=document.getElementById('questCelebration');
 banner.querySelector('strong').textContent=title;
 banner.querySelector('small').textContent=detail;
 banner.hidden=true;void banner.offsetWidth;banner.hidden=false;
 clearTimeout(bannerTimer);
 bannerTimer=setTimeout(()=>{banner.hidden=true;},2600);
 if(!gold||reduced())return;
 const at=performance.now();
 for(let i=0;i<Math.min(18,8+Math.floor(gold/50));i++){
  const angle=i*2.399,reach=50+(i%6)*16;
  sparks.push({at:at+i*18,x:player.x,y:player.y-36,dx:Math.cos(angle)*reach,dy:Math.sin(angle)*reach});
 }
 if(sparks.length>36)sparks.splice(0,sparks.length-36);
}
export function rareImpact(){
 if(reduced())return;
 const now=performance.now();
 stopUntil=now+75;shakeUntil=now+290;
}
export function hitStopped(now){return now<stopUntil;}
export function shakeCamera(ctx,now){
 const left=Math.max(0,(shakeUntil-now)/290);
 if(left)ctx.translate(Math.sin(now*.095)*8*left,Math.cos(now*.139)*6*left);
}
export function openFieldChest(player){
 chest={x:player.x+34,y:player.y-8,at:performance.now()};
}
function drawChest(ctx,now){
 if(!chest)return;
 const t=(now-chest.at)/1000;
 if(t>2.5){chest=null;return;}
 const rise=Math.min(1,t/.4);
 ctx.save();ctx.translate(chest.x,chest.y-Math.sin(rise*Math.PI)*36);
 ctx.globalAlpha=Math.min(1,(2.5-t)*2);
 ctx.fillStyle='#4b291b';ctx.fillRect(-23,-28,46,29);
 ctx.strokeStyle='#ffcb63';ctx.lineWidth=4;ctx.strokeRect(-23,-28,46,29);
 ctx.fillStyle='#ffd87d';ctx.fillRect(-4,-17,8,9);
 ctx.save();ctx.translate(0,-29);ctx.scale(1,1+Math.min(1,t*2));ctx.fillStyle='#673b24';ctx.fillRect(-23,-9,46,9);ctx.strokeRect(-23,-9,46,9);ctx.restore();
 if(t>.4){ctx.fillStyle='#ffe785';ctx.globalAlpha*=.45;ctx.beginPath();ctx.moveTo(-20,-28);ctx.lineTo(-50,-110);ctx.lineTo(50,-110);ctx.lineTo(20,-28);ctx.fill();}
 ctx.restore();
}
export function drawQuestCelebration(ctx,player){
 const now=performance.now();
 drawChest(ctx,now);
 if(!sparks.length)return;
 coinSprite??=coins();
 for(let i=sparks.length-1;i>=0;i--){
  const coin=sparks[i],t=(now-coin.at)/1000;
  if(t>=1.15){sparks.splice(i,1);continue;}
  if(t<0)continue;
  const outward=1-Math.pow(1-Math.min(1,t/.36),2);
  const inward=Math.max(0,(t-.36)/.79)**2;
  const x=coin.x+coin.dx*outward,y=coin.y+coin.dy*outward-42*Math.sin(Math.min(1,t/.62)*Math.PI);
  coinSprite.draw(ctx,x+(player.x-x)*inward,y+(player.y-38-y)*inward);
 }
}
export function drawFieldProp(ctx,mark,time){
 const [base,glyph]=icons[mark.kind]??icons.discovery;
 const color=mark.kind==='discovery'?regionPalette(mark.region)?.[3]??base:base;
 const key=`${mark.kind}:${color}`;
 if(!props.has(key)){
  props.set(key,sprite(46,49,23,43,c=>{
   c.translate(-23,-43);c.fillStyle='#13242470';c.beginPath();c.ellipse(23,43,17,5,0,0,Math.PI*2);c.fill();
   c.fillStyle='#203033';c.strokeStyle=color;c.lineWidth=2;c.beginPath();
   c.moveTo(23,3);c.lineTo(40,19);c.lineTo(23,37);c.lineTo(6,19);c.closePath();c.fill();c.stroke();
   c.fillStyle=color;c.font='bold 19px sans-serif';c.textAlign='center';c.fillText(glyph,23,25);
  }));
 }
 const art=props.get(key);
 if(mark.kind!=='discovery')art.draw(ctx,mark.x,mark.y);
 else if(reduced()||Math.sin(time*3+mark.x)>.3){
  ctx.save();ctx.fillStyle=color;ctx.globalAlpha=.8;ctx.fillRect(mark.x-1,mark.y-12,3,13);ctx.fillRect(mark.x-5,mark.y-8,11,3);ctx.restore();
 }
 if(mark.kind==='discovery'||mark.kind==='gather'){
  ctx.save();ctx.globalAlpha=.45+.35*Math.sin(time*5+mark.x);ctx.fillStyle=color;
  ctx.fillRect(mark.x+13,mark.y-48,3,3);ctx.restore();
 }
}
export function updateFieldHud(run){
 const hud=document.getElementById('fieldQuestHud'),bar=hud.querySelector('progress'),label=hud.querySelector('span');
 const event=run.mode==='meadow'&&!run.inTown?run.fieldActivity?.event:null;
 const gather=run.gathering;
 const active=event&&['announce','active'].includes(event.phase);
 const countdown=document.getElementById('fieldQuestCountdown');
 const remaining=event?.phase==='announce'?Math.ceil(event.until-run.t):0;
 const countIn=remaining>0&&remaining<=3?remaining:0;
 countdown.hidden=!countIn||run.state!=='playing';
 if(countIn!==lastCount){
  lastCount=countIn;
  if(countIn){countdown.textContent=countIn;countdown.hidden=true;void countdown.offsetWidth;countdown.hidden=run.state!=='playing';if(!countdown.hidden)sfx('countIn');}
 }

 hud.hidden=!active&&!gather;
 if(hud.hidden)return;
 if(gather){
  label.textContent=`กำลังเก็บ ${gather.mark.name}`;
  bar.max=gather.end-gather.start;bar.value=run.t-gather.start;return;
 }
 const content=FIELD_CONTENT[run.outdoorRegion],left=Math.max(0,event.until-run.t);
 const count=event.phase==='announce'?Math.ceil(left):event.wave||event.progress;
 const combo=event.combo>1?` · ต่อเนื่อง ×${event.combo}`:'';
 label.textContent=event.phase==='announce'?`${content.name} · เริ่มใน ${count}`:
 `${content.name} · ${count}/${content.count} · ${Math.ceil(left)} วิ${combo}`;
 bar.max=event.phase==='announce'?10:content.seconds;bar.value=left;
}
