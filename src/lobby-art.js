import {drawToonHero,drawToonMonster} from './toon.js';
export function paintHeroPortrait(canvas,hero={}){
 const c=canvas.getContext('2d'),s=canvas.width/180;c.clearRect(0,0,canvas.width,canvas.height);c.save();c.scale(s,s);
 c.fillStyle='#4b9e9580';c.beginPath();c.ellipse(90,154,52,12,0,0,Math.PI*2);c.fill();
 c.translate(90,139);c.scale(1.45,1.45);drawToonHero(c,0,0,{job:hero.job||'novice',appearance:hero.appearance||'a',look:hero.look,time:0,tier:0,direction:'se'});c.restore();
}
// Head and shoulders for dialogue boxes, drawn at the canvas's own resolution.
export function paintBustPortrait(canvas,hero={}){
 const c=canvas.getContext('2d'),s=canvas.width/180;c.clearRect(0,0,canvas.width,canvas.height);c.save();c.scale(s,s);
 c.translate(92,262);c.scale(2.5,2.5);drawToonHero(c,0,0,{job:hero.job||'novice',appearance:hero.appearance||'a',look:hero.look,time:0,tier:hero.tier||0,armor:hero.armor??-1,helmet:hero.helmet??-1,direction:'se'});c.restore();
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
