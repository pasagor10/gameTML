import {drawToonHero,drawToonMonster} from './toon.js';
export function paintHeroPortrait(canvas,hero={}){
 const c=canvas.getContext('2d');
 const art=canvas.ownerDocument.createElement('canvas');
 art.width=art.height=320;
 const frame=art.getContext('2d',{willReadFrequently:true});
 frame.translate(160,224);
 drawToonHero(frame,0,0,{job:hero.job||'novice',appearance:hero.appearance||'a',
   look:hero.look,time:0,tier:0,direction:'se'});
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
