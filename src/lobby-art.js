import {drawToonHero,drawToonMonster} from './toon.js';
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

// Living lobby: the selected hero swings at slimes, damage pops up, and the two companions
// cycle through every class so a first-time visitor sees what the game is in a few seconds.
const COMPANIONS=['archer','knight','cleric','gunner','assassin','mage','drunkard'];
const LOBBY_FOES=[[0,219,613,'slime'],[1,728,607,'bramble'],[2,605,658,'slime']];
export function lobbyFrame(c,hero={},t=0){
 t=Math.max(0,t);
 c.clearRect(0,0,960,720);
 const pulse=.85+Math.sin(t*2)*.15;
 const glow=c.createRadialGradient(480,475,24,480,475,260);
 glow.addColorStop(0,`rgba(108,243,220,${.5*pulse})`);glow.addColorStop(.55,'#41c9b13d');glow.addColorStop(1,'#41c9b100');
 c.fillStyle=glow;c.fillRect(200,200,560,540);
 c.strokeStyle='#78e6ce90';c.lineWidth=3;
 for(const [i,r] of [116,151].entries()){c.save();c.translate(480,566);c.rotate(0);c.setLineDash([22,14]);c.lineDashOffset=(i?-1:1)*t*30;c.beginPath();c.ellipse(0,0,r,r*.24,0,0,Math.PI*2);c.stroke();c.restore();}
 // Motes drift upward and wrap.
 for(let i=0;i<40;i++){
  const x=150+(i*151)%660+Math.sin(t*.8+i)*8,y=660-((i*97+t*(18+i%5*6))%460),r=i%5===0?4:2;
  c.globalAlpha=Math.min(1,(660-y)/80,(y-200)/80);c.fillStyle=i%4===0?'#ffefb7':'#9bffdf';c.fillRect(x-r,y-r,r*2,r*2);
 }
 c.globalAlpha=1;
 const character=(x,y,opts,scale,alpha=1)=>{
  c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(scale,scale);drawToonHero(c,0,0,{direction:'se',...opts});c.restore();
 };
 // Companions swap class every 3.2 s with a short fade.
 const slot=Math.floor(t/3.2),fadeIn=Math.min(1,(t%3.2)/.4,(3.2-t%3.2)/.4);
 const own=hero.job||'novice',pool=COMPANIONS.filter(j=>j!==own);
 const left=pool[(slot*2)%pool.length],right=pool[(slot*2+1)%pool.length];
 const beat=t%1.6,attack=beat<.35;
 character(291,517,{job:left,appearance:'b',time:t,attacking:(t+.5)%1.6<.3},1.47,.8*fadeIn);
 character(668,521,{job:right,appearance:'a',direction:'sw',time:t+1,attacking:(t+1.1)%1.6<.3},1.5,.8*fadeIn);
 character(480,559,{job:own,appearance:hero.appearance||'a',look:hero.look,time:t,attacking:attack,
  armor:hero.armorLook,helmet:hero.showEquippedHelmet===false?-1:hero.helmetTier,tier:hero.weaponTier??0},2.42);
 const target=Math.floor(t/1.6)%LOBBY_FOES.length;
 for(const [id,x,y,type] of LOBBY_FOES){
  const hop=Math.abs(Math.sin(t*3+id*2))*9,hit=id===target&&beat<.25?1-beat/.25:0;
  c.save();c.translate(x,y-hop);c.scale(1+hit*.12,1-hit*.12);c.translate(-x,-y);
  drawToonMonster(c,{id,x,y,type,r:17,stage:1,hp:30,max:30,flash:0,slow:0},t,{x:480,y:559});c.restore();
 }
 // A spark and a damage number over the monster being hit this beat.
 const [,fx,fy]=LOBBY_FOES[target];
 if(beat<.3){const k=beat/.3;c.save();c.globalAlpha=1-k;c.strokeStyle='#fff4b8';c.lineWidth=4;
  for(let i=0;i<8;i++){const a=i*Math.PI/4,r1=14+k*20,r2=26+k*34;c.beginPath();c.moveTo(fx+Math.cos(a)*r1,fy-30+Math.sin(a)*r1);c.lineTo(fx+Math.cos(a)*r2,fy-30+Math.sin(a)*r2);c.stroke();}c.restore();}
 if(beat<1.1){const k=beat/1.1,crit=Math.floor(t/1.6)%3===2,n=crit?2480+Math.floor(t/1.6)%7*37:1180+Math.floor(t/1.6)%9*53;
  c.save();c.globalAlpha=1-k*k;c.font=`900 ${crit?44:34}px "Chakra Petch",sans-serif`;c.textAlign='center';c.lineWidth=6;c.strokeStyle='#2a1630';
  c.strokeText(n.toLocaleString(),fx,fy-70-k*50);c.fillStyle=crit?'#ffcf4a':'#ffffff';c.fillText(n.toLocaleString(),fx,fy-70-k*50);c.restore();}
}
// Runs lobbyFrame at ~30 fps while the canvas is on screen; returns a stop function.
export function animateLobby(canvas,hero={}){
 const c=canvas.getContext('2d'),still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(still){lobbyFrame(c,hero,0);return ()=>{};}
 let id=0,last=0,stopped=false;const start=performance.now();
 const step=now=>{if(stopped||!canvas.isConnected||document.body.dataset.screen!=='intro')return;id=requestAnimationFrame(step);if(now-last<33)return;last=now;lobbyFrame(c,hero,Math.max(0,now-start)/1000);};
 id=requestAnimationFrame(step);
 return ()=>{stopped=true;cancelAnimationFrame(id);};
}
