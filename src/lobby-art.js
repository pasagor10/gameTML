import {drawToonHero,drawToonMonster} from './toon.js';
import {drawItemIcon} from './item-art.js';
import {outdoorBossFor} from './outdoor-bosses.js';
export function paintHeroPortrait(canvas,hero={}){
 const c=canvas.getContext('2d');
 const art=canvas.ownerDocument.createElement('canvas');
 art.width=art.height=320;
 const frame=art.getContext('2d',{willReadFrequently:true});
 frame.translate(160,224);
 drawToonHero(frame,0,0,{job:hero.job||'novice',appearance:hero.appearance||'a',
   look:hero.look,time:0,tier:hero.tier??0,armor:hero.armor,helmet:hero.helmet,direction:'se'});
 const pixels=frame.getImageData(0,0,art.width,art.height).data;
 let left=art.width,top=art.height,right=-1,bottom=-1;
 for(let y=0;y<art.height;y++)for(let x=0;x<art.width;x++){
  if(pixels[(y*art.width+x)*4+3]===0)continue;
  left=Math.min(left,x);right=Math.max(right,x);
  top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 const {width,height}=canvas;
 c.clearRect(0,0,width,height);
 if(right<left)return;
 const artWidth=right-left+1,artHeight=bottom-top+1;
 const scale=Math.min(width*.82/artWidth,height*.79/artHeight);
 const feet=height*.88;
 c.fillStyle='#4b9e9580';c.beginPath();
 c.ellipse(width/2,feet,width*.28,height*.055,0,0,Math.PI*2);c.fill();
 c.drawImage(art,left,top,artWidth,artHeight,
  (width-artWidth*scale)/2,feet-artHeight*scale,artWidth*scale,artHeight*scale);
}
export function paintLobby(canvas,hero={}){
 const c=canvas.getContext('2d');
 c.clearRect(0,0,960,720);
 const glow=c.createRadialGradient(480,475,24,480,475,250);
 glow.addColorStop(0,'#6cf3dc85');glow.addColorStop(.55,'#41c9b13d');glow.addColorStop(1,'#41c9b100');
 c.fillStyle=glow;c.fillRect(220,210,520,520);
 // A luminous landing marker and motes frame the actual selected hero.
 c.strokeStyle='#78e6ce90';c.lineWidth=3;
 for(const r of [116,151]){c.beginPath();c.ellipse(480,566,r,r*.24,0,0,Math.PI*2);c.stroke();}
 for(let i=0;i<36;i++){
   const x=175+(i*151)%610,y=235+(i*97)%415,r=i%5===0?4:2;
   c.fillStyle=i%4===0?'#ffefb7b8':'#9bffdf88';c.fillRect(x-r,y-r,r*2,r*2);
 }
 const character=(x,y,opts,scale)=>{
   c.save();c.translate(x,y);c.scale(scale,scale);drawToonHero(c,0,0,{time:0,direction:'se',...opts});c.restore();
 };
 c.save();c.globalAlpha=.77;
 character(291,517,{job:'archer',appearance:'b'},1.47);
 character(668,521,{job:'knight',appearance:'a',direction:'sw'},1.5);
 c.restore();
 character(480,559,{job:hero.job||'novice',appearance:hero.appearance||'a',look:hero.look,
   armor:hero.armorLook,helmet:hero.showEquippedHelmet===false?-1:hero.helmetTier},2.42);
 for(const [id,x,y,type] of [[0,219,613,'slime'],[1,728,607,'bramble'],[2,605,658,'slime']]){
   drawToonMonster(c,{id,x,y,type,r:17,stage:1,hp:30,max:30,flash:0,slow:0},0,{x:480,y:559});
 }
}


// Lobby battle: a party of four fights a real field boss on a small island. A tap anywhere on the
// stage makes the visitor's hero strike; a felled boss bursts into loot and the next one drops in.
const W=1200,H=600,TAU=Math.PI*2;
const PARTY_POOL=['knight','mage','archer','cleric','gunner','assassin','drunkard'];
const BOSSES=['meadow','amber','glacier','magma','prism','crown'].map(id=>outdoorBossFor(id)).filter(Boolean);
const SPOTS=[[390,452,2.05],[205,380,1.65],[200,520,1.65],[540,345,1.55]];
const RANGED=new Set(['archer','gunner','mage','cleric']);
const BOSS_AT={x:870,y:420};
const LOOT=[['weapon',3],['armor',2],['helmet',4],['ring',5]];

function island(c,t){
 c.save();
 const cliff=c.createLinearGradient(0,430,0,600);cliff.addColorStop(0,'#5d4a3a');cliff.addColorStop(1,'#2a2230');
 c.fillStyle=cliff;c.beginPath();c.moveTo(80,440);
 for(let x=80;x<=1120;x+=40){const d=Math.sin(x*.05)*18+Math.sin(x*.013)*30;c.lineTo(x,560+d-Math.abs(x-600)*.12);}
 c.lineTo(1120,440);c.closePath();c.fill();
 const top=c.createRadialGradient(600,420,40,600,440,560);top.addColorStop(0,'#9fcf6a');top.addColorStop(.7,'#6fa850');top.addColorStop(1,'#4d8442');
 c.fillStyle=top;c.beginPath();c.ellipse(600,440,540,128,0,0,TAU);c.fill();
 c.strokeStyle='#3e6e3a';c.lineWidth=5;c.stroke();
 c.fillStyle='#c9b98580';c.beginPath();c.ellipse(560,452,330,58,-.05,0,TAU);c.fill();
 for(let i=0;i<46;i++){
  const a=i*2.39,r=(i*53)%480,x=600+Math.cos(a)*r,y=440+Math.sin(a)*r*.22;
  if(Math.abs(x-560)<300&&Math.abs(y-452)<50)continue;
  const sway=Math.sin(t*2+i)*2;c.strokeStyle=i%3?'#4f8a3c':'#87c25c';c.lineWidth=3;
  c.beginPath();c.moveTo(x,y);c.lineTo(x-4+sway,y-12);c.moveTo(x,y);c.lineTo(x+5+sway,y-10);c.stroke();
  if(i%7===0){c.fillStyle=i%2?'#ffe08a':'#f7b3d0';c.beginPath();c.arc(x+sway,y-13,4,0,TAU);c.fill();}
 }
 c.restore();
}

function newBoss(index){
 const info=BOSSES[index%BOSSES.length];
 return {index,name:info.name,artStage:info.artStage,hp:1,shown:1,flash:0,enter:0,dead:0,windup:-1,next:4.5};
}

export function animateLobby(canvas,hero={}){
 const stage=canvas.closest('.battle-stage');
 // Phones get a taller canvas that crops the island's empty edges, so heroes and boss stay large.
 const narrow=(stage?.clientWidth||globalThis.innerWidth||W)<600;
 canvas.width=narrow?800:W;canvas.height=narrow?640:H;
 const view=narrow?{s:800/920,x:-130*800/920,y:66}:{s:1,x:0,y:0};
 const c=canvas.getContext('2d');
 const doc=canvas.ownerDocument,scroller=canvas.closest('#overlay');
 const onScroll=()=>doc.body.classList.toggle('lobby-scrolled',(scroller?.scrollTop||0)>60);
 scroller?.addEventListener('scroll',onScroll,{passive:true});onScroll();
 const hint=stage?.querySelector('.battle-hint'),win=stage?.querySelector('.battle-win');
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 paintClassCards(canvas.ownerDocument);
 const own=hero.job&&hero.job!=='novice'?hero.job:'knight';
 const others=PARTY_POOL.filter(j=>j!==own);
 const party=SPOTS.map(([x,y,k],i)=>({x,y,k,job:i?others[(i*2)%others.length]:own,me:!i,
  look:i?{appearance:i%2?'b':'a'}:{appearance:hero.appearance||'a',look:hero.look,armor:hero.armorLook??-1,helmet:hero.showEquippedHelmet===false?-1:hero.helmetTier??-1,tier:hero.weaponTier??0},
  cd:.6+i*.45,swing:0,hop:0}));
 const fx=[],numbers=[],loot=[];
 let boss={...newBoss(0),enter:1},t=0,shake=0,combo=0,comboAt=-9,tapped=false,myHits=0,kills=0,swap=0;
 const hitBoss=(amount,crit,from,mine)=>{
  if(boss.dead||boss.enter<1)return;
  boss.hp=Math.max(0,boss.hp-amount);boss.flash=.12;
  const n=Math.round(amount*(18000+boss.index*9000)*(.9+Math.random()*.2));
  numbers.push({x:BOSS_AT.x+(Math.random()-.5)*90,y:BOSS_AT.y-150-Math.random()*40,n,crit,mine,life:0});
  if(mine)myHits++;
  if(boss.hp<=0)killBoss();
 };
 const attack=(member,mine=false)=>{
  member.swing=.3;
  const crit=mine||Math.random()<.18,amount=(mine?.06:.022)*(crit?1.8:1);
  const job=member.job,sx=member.x+30,sy=member.y-50;
  if(job==='cleric'&&!mine){fx.push({kind:'heal',life:0,max:.9});party.forEach(m=>numbers.push({x:m.x,y:m.y-90,heal:true,n:120+Math.floor(Math.random()*90),life:0}));}
  if(RANGED.has(job))fx.push({kind:job==='mage'?'fireball':job==='cleric'?'holy':job==='gunner'?'bullet':'arrow',x:sx,y:sy,life:0,max:job==='gunner'?.22:.42,crit,amount,mine});
  else{member.dash=.32;fx.push({kind:'slash',life:-.12,max:.32,crit,amount,mine,job});}
 };
 function killBoss(){
  boss.dead=.001;shake=.5;kills++;
  for(let i=0;i<34;i++){const a=Math.random()*TAU,s=150+Math.random()*320;fx.push({kind:'spark',x:BOSS_AT.x,y:BOSS_AT.y-90,vx:Math.cos(a)*s,vy:Math.sin(a)*s-160,life:0,max:.9+Math.random()*.5});}
  LOOT.forEach(([kind,tier],i)=>loot.push({kind,tier,x:BOSS_AT.x,y:BOSS_AT.y-80,tx:BOSS_AT.x-200+i*95+(Math.random()-.5)*30,ty:BOSS_AT.y+30+(i%2)*28,life:0}));
  for(let i=0;i<10;i++)loot.push({coin:true,x:BOSS_AT.x,y:BOSS_AT.y-80,tx:BOSS_AT.x-230+Math.random()*420,ty:BOSS_AT.y+10+Math.random()*70,life:0});
  numbers.push({x:narrow?590:BOSS_AT.x,y:BOSS_AT.y-240,text:`ล้ม${boss.name}!`,big:true,life:0});
  if(myHits>0&&win){win.querySelector('b').textContent=boss.name;win.hidden=false;}
 }
 const onTap=event=>{
  event.preventDefault?.();
  if(!tapped){tapped=true;hint?.classList.add('done');}
  combo=t-comboAt<1.4?combo+1:1;comboAt=t;
  attack(party[0],true);shake=Math.max(shake,.12);
 };
 canvas.addEventListener('pointerdown',onTap);
 for(const b of canvas.ownerDocument.querySelectorAll('.survivor-lobby [data-play]'))b.onclick=()=>canvas.ownerDocument.getElementById('start')?.click();

 const drawBoss=()=>{
  if(boss.dead>1.1)return;
  const k=boss.dead?Math.max(0,1-boss.dead/1.1):1,drop=boss.enter<1?(1-boss.enter)**2*-420:0;
  c.save();c.globalAlpha=k;c.translate(BOSS_AT.x,BOSS_AT.y+drop);
  if(boss.flash>0){const s=1+boss.flash*.6;c.scale(s,2-s);}
  c.translate(-BOSS_AT.x,-BOSS_AT.y);
  drawToonMonster(c,{id:7,x:BOSS_AT.x,y:BOSS_AT.y,type:'boss',r:34,stage:boss.artStage,artStage:boss.artStage,
   hp:1,max:1,flash:0,slow:0,artScale:2.3,rage:boss.windup>=0},t,{x:300,y:440});
  c.restore();
 };
 const drawHero=m=>{
  const lunge=m.dash>0?Math.sin((1-m.dash/.32)*Math.PI)*(BOSS_AT.x-m.x-170):0;
  c.save();c.translate(m.x+lunge,m.y-m.hop);c.scale(m.k,m.k);
  drawToonHero(c,0,0,{job:m.job,time:t+m.x,attacking:m.swing>0,direction:'se',...m.look});
  c.restore();
  if(m.me){c.save();c.font='800 22px "Chakra Petch",sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#1d2a33';
   const label=tapped?'คุณ':'คุณ ▼';c.strokeText(label,m.x+lunge,m.y-m.hop-150);c.fillStyle='#ffe28a';c.fillText(label,m.x+lunge,m.y-m.hop-150);c.restore();}
 };
 const drawFx=f=>{
  const k=Math.max(0,f.life/f.max);
  if(f.kind==='slash'){if(f.life<0)return;c.save();c.globalAlpha=1-k;c.strokeStyle=f.crit?'#ffd34d':'#ffffff';c.lineWidth=14*(1-k)+3;
   c.beginPath();c.arc(BOSS_AT.x-40,BOSS_AT.y-110,90+k*40,-2.2+k*.6,.2+k*.6);c.stroke();c.restore();return;}
  if(['arrow','bullet','fireball','holy'].includes(f.kind)){
   const x=f.x+(BOSS_AT.x-40-f.x)*k,y=f.y+(BOSS_AT.y-110-f.y)*k-Math.sin(k*Math.PI)*(f.kind==='arrow'?70:20);
   c.save();
   if(f.kind==='fireball'){const g=c.createRadialGradient(x,y,2,x,y,30);g.addColorStop(0,'#fff6c0');g.addColorStop(.4,'#ff9a3c');g.addColorStop(1,'#ff4a2a00');c.fillStyle=g;c.beginPath();c.arc(x,y,30,0,TAU);c.fill();}
   else if(f.kind==='holy'){const g=c.createRadialGradient(x,y,2,x,y,24);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#fff0a0');g.addColorStop(1,'#fff0a000');c.fillStyle=g;c.beginPath();c.arc(x,y,24,0,TAU);c.fill();}
   else{c.strokeStyle=f.kind==='bullet'?'#ffe36b':'#f4ead2';c.lineWidth=f.kind==='bullet'?5:4;c.beginPath();c.moveTo(x-26,y+4);c.lineTo(x,y);c.stroke();}
   c.restore();return;}
  if(f.kind==='boom'){c.save();c.globalAlpha=1-k;c.strokeStyle=f.color;c.lineWidth=10*(1-k)+2;c.beginPath();c.arc(f.x,f.y,20+k*70,0,TAU);c.stroke();c.restore();return;}
  if(f.kind==='heal'){c.save();c.globalAlpha=(1-k)*.8;c.strokeStyle='#8dffb0';c.lineWidth=6;
   for(const m of party){c.beginPath();c.ellipse(m.x,m.y,40+k*30,12+k*8,0,0,TAU);c.stroke();}c.restore();return;}
  if(f.kind==='spark'){c.save();c.globalAlpha=1-k;c.fillStyle=f.max>1.2?'#ffe48a':'#ffffff';c.beginPath();c.arc(f.x,f.y,5*(1-k)+2,0,TAU);c.fill();c.restore();return;}
  if(f.kind==='quake'){c.save();c.globalAlpha=(1-k)*.9;c.strokeStyle='#ff6b5a';c.lineWidth=8;c.beginPath();c.ellipse(330,440,120+k*260,40+k*80,0,0,TAU);c.stroke();c.restore();}
 };
 const icons=new Map();
 const icon=(kind,tier)=>{const key=kind+tier;if(!icons.has(key)){const cv=canvas.ownerDocument.createElement('canvas');cv.width=cv.height=64;drawItemIcon(cv.getContext('2d'),{kind,tier,job:own},64);icons.set(key,cv);}return icons.get(key);};
 const drawLoot=l=>{
  const k=Math.min(1,l.life/.7),x=l.x+(l.tx-l.x)*k,y=l.y+(l.ty-l.y)*k-Math.sin(k*Math.PI)*160,fade=l.life>3?Math.max(0,1-(l.life-3)/.6):1;
  c.save();c.globalAlpha=fade;
  if(l.coin){c.fillStyle='#ffd34d';c.strokeStyle='#9c6a1c';c.lineWidth=3;c.beginPath();c.ellipse(x,y,11,9,0,0,TAU);c.fill();c.stroke();c.restore();return;}
  const color=['#f8fbfc','#79f5a0','#7dd9ff','#c995ff','#ffda66','#ff9bd8'][Math.min(5,l.tier)];
  if(k>=1){const beam=c.createLinearGradient(0,y-150,0,y);beam.addColorStop(0,color+'00');beam.addColorStop(1,color+'cc');c.fillStyle=beam;c.fillRect(x-12,y-150,24,150);}
  const bob=k>=1?Math.sin(l.life*4)*4:0;
  c.fillStyle='#10202acc';c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.roundRect(x-24,y-48+bob,48,48,9);c.fill();c.stroke();
  c.drawImage(icon(l.kind,l.tier),x-21,y-45+bob,42,42);c.restore();
 };
 const drawNumber=n=>{
  const k=n.life/(n.big?2.2:1),y=n.y-k*60;
  c.save();c.globalAlpha=Math.max(0,1-k*k);c.textAlign='center';c.lineWidth=7;c.strokeStyle='#22122c';
  const size=n.big?52:n.crit?(n.mine?50:42):n.heal?26:32;
  c.font=`900 ${size}px "Chakra Petch",sans-serif`;
  const text=n.text??(n.heal?'+'+n.n:n.n.toLocaleString()+(n.crit?'!':''));
  c.strokeText(text,n.x,y);c.fillStyle=n.big?'#ffe28a':n.heal?'#8dffb0':n.mine?'#ffcf4a':n.crit?'#ffe9a8':'#ffffff';c.fillText(text,n.x,y);c.restore();
 };
 const drawUi=()=>{
  const w=narrow?720:520,x=narrow?40:(W-w)/2,y=narrow?22:34;
  c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#0d1a22d9';c.beginPath();c.roundRect(x-14,y-10,w+28,66,16);c.fill();
  c.font='800 22px "Chakra Petch",sans-serif';c.fillStyle='#ffe6a0';c.textAlign='left';c.fillText('👑 '+boss.name,x,y+18);
  c.textAlign='right';c.fillStyle='#cfe9e3';c.font='700 18px "Chakra Petch",sans-serif';c.fillText(`บอสประจำแผนที่ · ล้มแล้ว ${kills}`,x+w,y+18);
  c.fillStyle='#2a1a22';c.beginPath();c.roundRect(x,y+28,w,16,8);c.fill();
  c.fillStyle='#ffb08a';c.beginPath();c.roundRect(x,y+28,w*boss.shown,16,8);c.fill();
  c.fillStyle='#ff5a4a';c.beginPath();c.roundRect(x,y+28,w*boss.hp,16,8);c.fill();
  if(combo>1&&t-comboAt<1.4){c.textAlign='left';c.font='900 40px "Chakra Petch",sans-serif';c.lineWidth=7;c.strokeStyle='#22122c';
   const a=Math.max(0,1-(t-comboAt)/1.4);c.globalAlpha=a;c.strokeText(`คอมโบ x${combo}`,160,140);c.fillStyle='#ffcf4a';c.fillText(`คอมโบ x${combo}`,160,140);}
  c.restore();
 };
 const step=dt=>{
  t+=dt;shake=Math.max(0,shake-dt);boss.flash=Math.max(0,boss.flash-dt);
  boss.shown+=(boss.hp-boss.shown)*Math.min(1,dt*2.5);
  if(boss.enter<1)boss.enter=Math.min(1,boss.enter+dt*1.6);
  if(boss.dead){boss.dead+=dt;if(boss.dead>3.4){boss=newBoss(boss.index+1);myHits=0;swap++;if(win)win.hidden=true;
   const pool=others.slice(swap%others.length).concat(others.slice(0,swap%others.length));party.slice(1).forEach((m,i)=>m.job=pool[i*2%pool.length]);}}
  else if(boss.enter>=1){
   boss.next-=dt;
   if(boss.next<=0&&boss.windup<0){boss.windup=0;}
   if(boss.windup>=0){boss.windup+=dt;if(boss.windup>.8){boss.windup=-1;boss.next=4+Math.random()*2;shake=.35;fx.push({kind:'quake',life:0,max:.7});party.forEach(m=>m.hop=1);}}
  }
  for(const m of party){
   m.swing=Math.max(0,m.swing-dt);m.dash=Math.max(0,(m.dash||0)-dt);m.hop=Math.max(0,m.hop-dt*3);
   if(!m.me||!tapped||t-comboAt>2.5){m.cd-=dt;if(m.cd<=0){m.cd=1.1+Math.random()*.7;if(!boss.dead&&boss.enter>=1)attack(m);}}
  }
  for(const f of fx){
   f.life+=dt;
   if(f.kind==='spark'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=600*dt;}
   if(f.amount&&!f.done&&f.life>=f.max*(f.kind==='slash'?.15:1)){f.done=true;hitBoss(f.amount,f.crit,f,f.mine);
    if(f.kind!=='slash')fx.push({kind:'boom',x:BOSS_AT.x-40,y:BOSS_AT.y-110,life:0,max:.35,color:f.kind==='fireball'?'#ff8a3c':f.kind==='holy'?'#fff0a0':'#ffffff'});}
  }
  for(let i=fx.length-1;i>=0;i--)if(fx[i].life>fx[i].max)fx.splice(i,1);
  for(const n of numbers)n.life+=dt;for(let i=numbers.length-1;i>=0;i--)if(numbers[i].life>(numbers[i].big?2.2:1))numbers.splice(i,1);
  for(const l of loot)l.life+=dt;for(let i=loot.length-1;i>=0;i--)if(loot[i].life>3.6)loot.splice(i,1);
 };
 const draw=()=>{
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.setTransform(view.s,0,0,view.s,view.x,view.y);
  if(shake>0)c.translate((Math.random()-.5)*shake*26,(Math.random()-.5)*shake*20);
  island(c,t);
  if(boss.windup>=0){c.save();c.globalAlpha=.25+.35*Math.abs(Math.sin(t*12));c.fillStyle='#ff4a3a';c.beginPath();c.ellipse(330,440,260,90,0,0,TAU);c.fill();c.restore();}
  const actors=[...party.map(m=>({y:m.y,draw:()=>drawHero(m)})),{y:BOSS_AT.y,draw:drawBoss}].sort((a,b)=>a.y-b.y);
  for(const f of fx)if(f.kind==='heal'||f.kind==='quake')drawFx(f);
  for(const a of actors)a.draw();
  for(const l of loot)drawLoot(l);
  for(const f of fx)if(f.kind!=='heal'&&f.kind!=='quake')drawFx(f);
  for(const n of numbers)drawNumber(n);
  drawUi();
 };
 if(still){draw();return ()=>canvas.removeEventListener('pointerdown',onTap);}
 let id=0,last=performance.now(),stopped=false;
 const loop=now=>{
  if(stopped||!canvas.isConnected||canvas.ownerDocument.body.dataset.screen!=='intro')return;
  id=requestAnimationFrame(loop);
  const dt=Math.min(.05,(now-last)/1000);if(dt<1/40)return;last=now;
  const r=canvas.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  step(dt);draw();
 };
 draw();id=requestAnimationFrame(loop);
 return ()=>{stopped=true;cancelAnimationFrame(id);canvas.removeEventListener('pointerdown',onTap);scroller?.removeEventListener('scroll',onScroll);doc.body.classList.remove('lobby-scrolled');};
}

// Class cards under the battle: each card paints its class in the real in-game art.
function paintClassCards(doc){
 for(const cv of doc.querySelectorAll('.class-card canvas[data-job]'))paintHeroPortrait(cv,{job:cv.dataset.job,appearance:cv.dataset.look||'a'});
}
