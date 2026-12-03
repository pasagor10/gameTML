import {paintRegionSurface} from './region-paint.js';
import{TOWN_BUILDINGS,TOWN_NPCS,TOWN_FOUNTAIN,TOWN_SOUTH_WALL,TOWN_SOLIDS,TOWN_BOUNDS}from'./safe-town.js';
// Lumina: a crystal city on a floating island. The ground (sky, island, roads)
// is cached in chunks built on demand; buildings, walls, trees and props are
// cached sprites drawn in foot order with the people, so walking behind a
// house hides the hero (a faint copy of the player's own hero stays on top).
const TAU=Math.PI*2;
const C={
 stone:'#f1f4fa',stoneShade:'#c9d3e3',stoneDark:'#8796b2',ink:'#2d3a5a',
 roof:'#3e6fd6',roofDark:'#223f92',roofLight:'#86b6ff',
 gold:'#ffd56e',goldDark:'#b9852a',crystal:'#8cf0ff',crystalDeep:'#2aa3d8',
 glass:'#c6f6ff',wood:'#8b5f3c',woodDark:'#5a3b24',
 grass:'#73c062',grassDeep:'#4e9b4f',grassLight:'#a5dc78',
 path:'#ece7dc',pathEdge:'#b8b0a0',water:'#63d6f2',waterDeep:'#2c93c4',
};
const ISLAND={x:0,y:-40,rx:2050,ry:1350};
const edgeY=x=>ISLAND.y+ISLAND.ry*Math.sqrt(Math.max(0,1-(x/ISLAND.rx)**2));
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
function oval(c,x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function poly(c,pts,fill,stroke,width=3){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke();}}
function rr(c,x,y,w,h,r,fill,stroke,width=3){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function line(c,x1,y1,x2,y2,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(140,240,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}
function sprite(w,h,ox,oy,draw){if(typeof document==='undefined')return{draw(c,x,y){c.save();c.translate(x,y);draw(c);c.restore();}};
 const cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h);const g=cv.getContext('2d');g.translate(ox,oy);draw(g);
 return{draw(c,x,y){c.drawImage(cv,x-ox,y-oy);}};}
function text(c,s,x,y,size,color='#fff7dc'){c.font=`bold ${size}px "Chakra Petch","Noto Sans Thai",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);}

// ---- Building parts ----
function shingles(c,pts,base,dark,light){
 poly(c,pts,base);c.save();poly(c,pts);c.clip();const ys=pts.map(p=>p[1]),xs=pts.map(p=>p[0]);
 const top=Math.min(...ys),bot=Math.max(...ys),l=Math.min(...xs),r=Math.max(...xs);
 c.strokeStyle=dark+'aa';c.lineWidth=2;
 for(let y=top+10,row=0;y<bot+10;y+=13,row++)for(let x=l+(row%2)*8-8;x<r+8;x+=16){c.beginPath();c.arc(x,y,8,0,Math.PI);c.stroke();}
 const sh=c.createLinearGradient(l,top,r,bot);sh.addColorStop(0,light+'88');sh.addColorStop(.5,'#ffffff00');sh.addColorStop(1,'#00000033');c.fillStyle=sh;c.fillRect(l,top,r-l,bot-top);c.restore();
 poly(c,pts,null,dark,3);}
function crystalTip(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);glow(c,0,-14,34,'rgba(140,240,255,.55)');
 poly(c,[[0,-34],[9,-14],[0,0],[-9,-14]],C.crystal,C.crystalDeep,2);poly(c,[[0,-34],[2,-12],[-9,-14]],'#e6fdff');c.restore();}
function facetedCrystal(c,x,y,width,height,lean=0){
 const tip=[x+lean,y-height],left=[x-width*.52,y-height*.63],right=[x+width*.63,y-height*.56];
 const bottom=[x,y+height*.16],spine=[x-width*.08,y-height*.52];
 const glass=c.createLinearGradient(x-width,y-height,x+width*.4,y);
 glass.addColorStop(0,'#e9ffe8');glass.addColorStop(.44,'#82e3df');glass.addColorStop(1,'#527fc3');
 poly(c,[tip,left,[x-width*.43,y-height*.18],bottom,[x+width*.49,y-height*.14],right],glass,'#385a8c',2.5);
 poly(c,[tip,spine,bottom,[x+width*.49,y-height*.14],right],'#718acb',null);
 poly(c,[tip,left,spine,bottom,[x-width*.43,y-height*.18]],'#84d5db8f',null);
 poly(c,[tip,left,spine],'#ecfff5c7',null);
 line(c,tip[0],tip[1],spine[0],spine[1],'#ebfff2',1.4);
 line(c,spine[0],spine[1],bottom[0],bottom[1],'#b5f1e9',1.7);
}

function stoneWall(c,x,y,w,h){rr(c,x,y,w,h,3,C.stone,C.stoneDark,3);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let yy=y+16,row=0;yy<y+h;yy+=16,row++){line(c,x,yy,x+w,yy,C.stoneShade,1.5);for(let xx=x+(row%2)*20+10;xx<x+w;xx+=40)line(c,xx,yy-16,xx,yy,C.stoneShade,1.5);}
 const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#ffffff40');g.addColorStop(1,'#5a6a9030');c.fillStyle=g;c.fillRect(x,y,w,h);c.restore();}
function archWindow(c,x,y,w,h){rr(c,x-4,y-4,w+8,h+6,[w/2+4,w/2+4,3,3],C.stoneDark);rr(c,x,y,w,h,[w/2,w/2,2,2],C.glass);
 const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#7fd8f0');c.fillStyle=g;c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,[w/2-3,w/2-3,1,1]);c.fill();
 line(c,x+w/2,y+4,x+w/2,y+h-2,C.stoneDark,2);line(c,x+3,y+h*.55,x+w-3,y+h*.55,C.stoneDark,2);rr(c,x-6,y+h+2,w+12,8,3,C.wood,C.woodDark,1.5);
 for(let i=0;i<4;i++)oval(c,x-2+i*(w+4)/3,y+h,4,4,['#ff7fb0','#ffffff','#ffd24f','#ff9a5c'][i]);}
function banner(c,x,y,color){line(c,x-14,y,x+14,y,C.goldDark,4);poly(c,[[x-12,y],[x+12,y],[x+12,y+70],[x,y+58],[x-12,y+70]],color,C.goldDark,2);
 poly(c,[[x,y+14],[x+7,y+28],[x,y+42],[x-7,y+28]],C.gold);}
function turret(c,x,base,top,r,roof,dark,light){stoneWall(c,x-r,top,2*r,base-top);oval(c,x,base,r,8,C.stoneShade);
 archWindow(c,x-9,top+30,18,30);const peak=top-r*2.6;shingles(c,[[x-r-10,top+6],[x,peak],[x+r+10,top+6]],roof,dark,light);line(c,x-r-10,top+6,x+r+10,top+6,C.gold,4);crystalTip(c,x,peak+4,.9);}
const STYLES=[
 {paint:armoryShop},{paint:pharmacyShop},{paint:forgeShop},{paint:petShop},
 {title:'บ้านของคุณ',icon:'⌂',roof:'#d6584a',dark:'#8f2f27',light:'#ffa597',home:1,flag:'#c2463a'},
 {title:'กิลด์นักผจญภัย',icon:'✦',roof:'#7a52d1',dark:'#43288a',light:'#c3a6ff',turret:2,flag:'#6a3fc4'},
 {title:'หอสมุดเวทมนตร์',icon:'✧',roof:'#5148b8',dark:'#2b2577',light:'#a9a3ff',turret:1,flag:'#4a3fb0'},
 {title:'โรงเตี๊ยม',icon:'♨',roof:'#e08a3c',dark:'#93511a',light:'#ffc68a',chimney:1,flag:'#c96f22'},
];
function flask(c,x,y,color,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);
 rr(c,-4,-27,8,10,2,'#dbede5','#4a6174',1.5);
 rr(c,-5,-29,10,5,2,'#b58b66','#665348',1.3);
 oval(c,0,-10,9,10,color);c.strokeStyle='#41566c';c.lineWidth=1.6;c.stroke();
 oval(c,-3,-12,2,4,'#ffffff80');c.restore();
}
function canopyCloth(c,x,y,width,color,trim){
 const strip=width/7;
 poly(c,[[x-15,y+26],[x,y],[x+width,y],[x+width+15,y+26]],color,trim,2);
 for(let i=0;i<7;i++){
  const px=x+i*strip;
  poly(c,[[px,y],[px+strip,y],[px+strip+5,y+26],[px-5,y+26]],i%2?'#f3e2ca':color,null);
 }
 rr(c,x-15,y+22,width+30,13,4,trim,'#564858',1.6);
}
function serviceSign(c,title,x,y,w,tint='#263548'){
 rr(c,x-w/2,y-16,w,33,5,'#1d293d','#655774',3);
 rr(c,x-w/2+4,y-12,w-8,25,3,tint,'#e8bd73',1.4);
 text(c,title,x,y+1,17,'#fff0ca');
}
function stepStone(c,x,y,w){
 poly(c,[[x-9,y],[x+w+9,y],[x+w+16,y+11],[x-16,y+11]],'#77758b','#4d566e',2);
 poly(c,[[x-16,y+11],[x+w+16,y+11],[x+w+16,y+19],[x-16,y+19]],'#67647b','#4f4e67',1.5);
}
function armorDisplay(c,x,y){
 rr(c,x-28,y-61,56,66,6,'#293154','#576986',3);
 poly(c,[[x-16,y-48],[x,y-54],[x+16,y-48],[x+13,y-26],[x,y-17],[x-13,y-26]],'#a8c0d8','#546d91',2);
 line(c,x,y-47,x,y-24,'#e2c692',3);
}
function armoryShop(c,w,h){
 const x=w/2,base=h-24;
 oval(c,x+8,base+14,w*.52,31,'#29324738');
 stoneWall(c,62,25,w-124,base-25);
 for(const side of [-1,1]){
  const sx=side<0?7:w-107;
  stoneWall(c,sx,7,100,base-7);
  poly(c,[[sx-8,17],[sx+108,17],[sx+108,-2],[sx+93,-2],[sx+93,-24],[sx+68,-24],[sx+68,-4],[sx+40,-4],[sx+40,-24],[sx+14,-24],[sx+14,-2],[sx-8,-2]],'#7e8eaa','#425573',3);
  for(let yy=37;yy<base;yy+=49)rr(c,sx,yy,100,8,2,'#a2a8b7','#697b97',1.3);
  armorDisplay(c,sx+50,base-34);
 }
 shingles(c,[[69,49],[x, -86],[w-69,49]],'#5275a2','#304866','#90adc1');
 poly(c,[[x-18,5],[x, -15],[x+18,5],[x+12,29],[x,39],[x-12,29]],'#d7bb7d','#4c5571',2);
 line(c,x,-4,x,26,'#466184',3);line(c,x-8,16,x+8,16,'#466184',3);
 for(const sx of [44,w-44])facetedCrystal(c,sx,-21,20,50,0);
 rr(c,x-63,base-117,126,117,[37,37,0,0],'#61758d','#3c4e6a',3);
 rr(c,x-47,base-105,94,104,[26,26,0,0],'#3e404e','#3a3544',3);
 for(let i=0;i<5;i++)line(c,x-35+i*17,base-73,x-35+i*17,base-5,'#6e625e',1.4);
 line(c,x,base-98,x,base-5,'#302c40',2);
 stepStone(c,x-62,base-1,124);serviceSign(c,'ร้านชุดเกราะ',x,base-130,166,'#334666');
}
function pharmacyShop(c,w,h){
 const x=w/2,base=h-24;
 oval(c,x,base+15,w*.60,25,'#2547502e');
 rr(c,18,51,w-36,base-49,7,'#b3afa0','#567078',3);
 rr(c,25,base-77,w-50,77,3,'#7a9890','#496d72',2.5);
 const glass=c.createLinearGradient(0,-49,w,143);
 glass.addColorStop(0,'#b1d9ca');glass.addColorStop(.42,'#86b8ab');glass.addColorStop(1,'#456d82');
 c.beginPath();c.moveTo(5,83);c.bezierCurveTo(23,19,77,-54,x,-54);
 c.bezierCurveTo(w-76,-54,w-22,18,w-5,83);c.closePath();c.fillStyle=glass;c.fill();c.strokeStyle='#5d827d';c.lineWidth=4;c.stroke();
 for(let i=1;i<8;i++){
  const off=(i-4)*w/8;
  c.beginPath();c.moveTo(x+off*.62,-49+Math.abs(off)*.13);c.quadraticCurveTo(x+off,0,x+off,83);
  c.strokeStyle=i%2?'#c6d6b6':'#69978d';c.lineWidth=2.5;c.stroke();
 }
 c.beginPath();c.moveTo(19,60);c.quadraticCurveTo(x,-1,w-19,60);c.strokeStyle='#dcce9c';c.lineWidth=3;c.stroke();
 rr(c,8,78,w-16,13,4,'#a38965','#6c6862',2);
 for(const side of [-1,1]){
  const px=x+side*106;
  rr(c,px-44,base-113,88,91,12,'#3d6971','#bfa980',4);
  rr(c,px-38,base-103,76,78,9,'#34545e');
  for(let i=0;i<3;i++)flask(c,px-21+i*21,base-33,['#eed7a3','#a9dec4','#d3a4d2'][i],.84+i*.16);
  rr(c,px-43,base-35,86,11,3,'#9b866e','#626460',2);
  for(let i=0;i<3;i++)oval(c,px-23+i*23,base+1,11,6,['#6d9679','#9eae73','#709384'][i]);
 }
 rr(c,x-46,base-102,92,104,[39,39,4,4],'#627f76','#ad9d80',3);
 rr(c,x-33,base-90,66,49,[27,27,2,2],'#b8decd','#476d72',2);
 line(c,x,base-79,x,base-44,'#77978e',2);stepStone(c,x-39,base,78);
 serviceSign(c,'ร้านยา',x,base-124,146,'#366062');
}
function forgeShop(c,w,h){
 const base=h-20,x=w*.44;
 oval(c,w*.54,base+14,w*.59,29,'#44364355');
 stoneWall(c,19,32,w*.66,base-32);
 rr(c,w*.67,60,w*.30,base-60,5,'#967d74','#554e61',3);
 rr(c,w*.71,-59,49,149,3,'#80737a','#4a4859',3);rr(c,w*.7,-70,57,15,4,'#605f70','#484456',2);
 for(let i=0;i<5;i++)line(c,w*.715,-46+i*23,w*.82,-46+i*23,'#9d8b90',1.6);
 shingles(c,[[-11,71],[w*.13,-34],[w*.64,-36],[w*.75,71]],'#786d7d','#48465e','#a88a89');
 shingles(c,[[w*.64,92],[w*.79,22],[w+4,92]],'#9c7568','#5c4f60','#c1866e');
 line(c,-11,71,w*.75,71,'#c78e67',4);line(c,w*.64,92,w+4,92,'#cc976f',3);
 rr(c,x-88,base-131,176,133,[50,50,3,3],'#666177','#423b4d',4);
 rr(c,x-73,base-116,146,114,[39,39,1,1],'#292b3c');
 rr(c,x-46,base-67,92,56,[19,19,3,3],'#48404f','#483343',3);
 glow(c,x+1,base-39,91,'#f4a16f97');
 poly(c,[[x-35,base-15],[x-28,base-47],[x-10,base-34],[x+2,base-55],[x+15,base-32],[x+33,base-17]],'#db855e','#903f47',2);
 poly(c,[[x-22,base-17],[x-1,base-43],[x+6,base-27],[x+20,base-16]],'#fcd78b',null);
 const ax=w*.832;
 rr(c,ax-20,base-36,40,36,4,'#796678','#584655',2);
 poly(c,[[ax-36,base-50],[ax+35,base-50],[ax+18,base-37],[ax-17,base-34],[ax-21,base-44]],'#8b94aa','#41465b',2.5);
 wardGem(c,x,base-96,10,20);
 stepStone(c,x-68,base,136);serviceSign(c,'โรงตีเหล็ก',x,base-144,171,'#5d4355');
}
function petShop(c,w,h){
 const x=w/2,base=h-20;
 oval(c,x,base+17,w*.57,24,'#46384736');
 rr(c,11,56,w-22,base-49,6,'#c7ad85','#76665e',3);
 rr(c,20,base-64,w-40,67,5,'#997863','#645852',2);
 for(const fx of [32,w*.27,w*.73,w-34])rr(c,fx-7,63,14,base-60,3,'#7f625c','#5c4c52',1.6);
 const roof=c.createLinearGradient(24,-23,w,85);
 roof.addColorStop(0,'#d0a984');roof.addColorStop(.5,'#a27870');roof.addColorStop(1,'#715f75');
 c.beginPath();c.moveTo(-12,83);c.quadraticCurveTo(w*.10,29,w*.23,15);c.quadraticCurveTo(x,-38,w*.77,15);
 c.quadraticCurveTo(w*.90,29,w+12,83);c.closePath();c.fillStyle=roof;c.fill();c.strokeStyle='#644e63';c.lineWidth=4;c.stroke();
 for(let i=0;i<5;i++){
  c.beginPath();c.moveTo(w*.05+i*5,77-i*10);c.quadraticCurveTo(x,47-i*16,w*.95-i*5,77-i*10);
  c.strokeStyle=i%2?'#e1b397':'#926e73';c.lineWidth=2;c.stroke();
 }
 for(const side of [-1,1]){
  const bx=x+side*104;
  rr(c,bx-43,base-86,86,89,[22,22,4,4],'#b58e6f','#6e5d59',2.5);
  rr(c,bx-29,base-55,58,49,[20,20,3,3],'#4e4655');
  for(let i=-1;i<=1;i++)oval(c,bx+i*8,base-68+Math.abs(i)*3,3,3,'#f4d89b');
  oval(c,bx,base-61,7,4.5,'#f4d89b');
 }
 rr(c,x-39,base-82,78,84,[23,23,4,4],'#88605d','#624c53',2.5);
 canopyCloth(c,x-92,base-115,184,'#b28e83','#7a6f7d');
 stepStone(c,x-35,base,70);serviceSign(c,'ร้านสัตว์เลี้ยง',x,base-123,190,'#73565e');
}

function house(c,w,h,st){
 const base=h-22,wallTop=h*.30,eave=h*.34;
 oval(c,w/2,h+8,w*.62,28,'#1c2c4a33');
 rr(c,-8,base,w+16,26,5,C.stoneShade,C.stoneDark,2);
 stoneWall(c,8,wallTop,w-16,base-wallTop);
 const n=Math.max(1,Math.floor((w-150)/120));for(let i=0;i<n;i++){const off=60+i*110;for(const x of[w/2-off-34,w/2+off]){if(x>18&&x<w-50)archWindow(c,x,wallTop+34,34,48);}}
 rr(c,w/2-40,base-108,80,108,[40,40,0,0],C.stoneDark);rr(c,w/2-32,base-100,64,100,[32,32,0,0],C.wood,C.woodDark,3);
 line(c,w/2,base-98,w/2,base,C.woodDark,2);oval(c,w/2+14,base-46,4,4,C.gold);oval(c,w/2-14,base-46,4,4,C.gold);
 banner(c,22,wallTop+10,st.flag);banner(c,w-22,wallTop+10,st.flag);
 if(st.chimney){stoneWall(c,w*.7,-h*.32,40,h*.5);rr(c,w*.7-5,-h*.34,50,12,3,C.stoneDark);}
 const ridge=-h*.30;
 shingles(c,[[-22,eave],[w*.16,ridge],[w*.84,ridge],[w+22,eave]],st.roof,st.dark,st.light);
 line(c,-22,eave,w+22,eave,C.gold,4);
 const peak=ridge-h*.2;
 shingles(c,[[w*.27,eave+2],[w*.5,peak],[w*.73,eave+2]],st.roof,st.dark,st.light);
 oval(c,w*.5,eave-h*.16,19,19,C.stoneDark);oval(c,w*.5,eave-h*.16,14,14,C.glass);
 facetedCrystal(c,w*.5,peak+3,25,45,-2);
 wardGem(c,w*.5,eave-h*.16,10,15);
 if(st.turret){const sides=st.turret===2?[-1,1]:[st.turret];for(const s of sides){const x=s<0?20:w-20;turret(c,x,base,wallTop-h*.12,36,st.roof,st.dark,st.light);}}
 const sw=Math.min(w*.7,230);rr(c,w/2-sw/2,eave+8,sw,34,8,'#22305acc',C.gold,3);text(c,`${st.icon} ${st.title}`,w/2,eave+26,18);
}
function palace(c){
 oval(c,0,5,550,47,'#29234257');
 wardStone(c,-462,-140,924,149);
 for(let x=-365;x<=365;x+=105){
  poly(c,[[x-29,-143],[x,-223],[x+29,-143],[x+25,-39],[x-25,-39]],'#544b75',WARD_GOLD,2);
  wardGem(c,x,-126,13,33);
 }
 for(const [x,w,h]of[[-420,76,465],[420,76,465],[-227,91,650],[227,91,650],[0,126,872]]){
  const top=-h;
  poly(c,[[x-w,7],[x-w*.64,top*.6],[x-w*.95,top*.66],[x,top],
   [x+w*.95,top*.66],[x+w*.64,top*.6],[x+w,7],[x,25]],'#5d537a',WARD_INK,4);
  poly(c,[[x,top],[x+w*.95,top*.66],[x+w*.64,top*.6],[x+w,7],[x,25]],'#383457');
  line(c,x-w*.95,top*.66,x,top,WARD_GOLD,3);
  line(c,x,top,x+w*.95,top*.66,WARD_GOLD,3);
  for(const y of[ top*.63,top*.39,top*.18]){
   glow(c,x,y,w*.88,'rgba(137,251,224,.44)');
   wardGem(c,x,y,w*.29,w*.52);
  }
  if(x!==0)facetedCrystal(c,x,top+5,24,65,Math.sign(x)*8);
 }
 glow(c,0,-889,115,'rgba(133,247,243,.56)');
 wardGem(c,0,-899,42,93);
 poly(c,[[-74,14],[-74,-73],[0,-161],[74,-73],[74,14]],'#2a2545',WARD_GOLD,4);
 poly(c,[[-52,14],[-52,-63],[0,-131],[52,-63],[52,14]],'#456984','#94e7d2',2);
 line(c,0,-124,0,14,'#b7ede1',2);
}
const WARD_INK='#302748',WARD_GOLD='#eac48a';
function wardGem(c,x,y,w,h){
 const glass=c.createLinearGradient(x-w,y-h,x+w,y+h);
 glass.addColorStop(0,'#e4ffe4');glass.addColorStop(.44,'#75ecdc');glass.addColorStop(1,'#8261c8');
 poly(c,[[x,y-h],[x+w,y],[x,y+h],[x-w,y]],glass,WARD_GOLD,2);
 poly(c,[[x,y-h],[x+w*.38,y],[x,y+h],[x+w,y]],'#6d68c2a0');
 line(c,x-w*.43,y,x,y-h*.64,'#f0fff7',1.5);
}
function wardStone(c,x,y,w,h){
 const face=c.createLinearGradient(0,y,0,y+h);
 face.addColorStop(0,'#aaa2c6');face.addColorStop(.43,'#72688f');face.addColorStop(1,'#484363');
 rr(c,x,y,w,h,3,face,WARD_INK,2);
 line(c,x+4,y+3,x+w-4,y+3,'#d7c9de',1.5);
}
function cityWall(c,len){
 rr(c,-6,17,len+14,35,8,'#28304344');
 wardStone(c,0,-12,len,53);
 rr(c,0,29,len,13,2,'#45425f',WARD_INK,2);
 for(let x=12;x<len-20;x+=43){
  line(c,x,12,x-7,28,'#9489b0',1.2);
  poly(c,[[x-7,-11],[x+5,-34],[x+21,-34],[x+29,-11]],'#777298',WARD_INK,2);
  line(c,x+5,-32,x+21,-32,WARD_GOLD,1.5);
 }
 line(c,1,5,len-2,5,'#594b7f',10);
 line(c,1,5,len-2,5,'#62cabe',3);
 for(let x=91;x<len-35;x+=150){
  poly(c,[[x-26,37],[x-18,-34],[x,-50],[x+18,-34],[x+26,37],[x,51]],
   '#50486d',WARD_INK,2);
  poly(c,[[x-20,33],[x-13,-25],[x,-36],[x+13,-25],[x+20,33],[x,43]],
   '#786c98',WARD_GOLD,1.5);
  glow(c,x,-3,32,'rgba(143,252,229,.48)');
  wardGem(c,x,-3,11,22);
 }
}
function sideRampart(c,x,top,bottom){
 const width=33;
 poly(c,[[x,top],[x+width,top-13],[x+width,bottom-13],[x,bottom]],
  '#645d86',WARD_INK,2);
 line(c,x+width*.48,bottom-9,x+width*.48,top+2,'#62cabe',3);
 for(let y=top;y<bottom-20;y+=43){
  poly(c,[[x-2,y+10],[x+width+4,y-4],[x+width+4,y-19],[x-2,y-4]],
   '#aaa2c6',WARD_INK,2);
  line(c,x+1,y-3,x+width,y-16,WARD_GOLD,1.5);
 }
}
function gate(c){
 const o=TOWN_SOUTH_WALL.opening;
 // Lift the arch above the road so the walkable opening stays clear.
 const arch=(radius,height)=>Array.from({length:17},(_,i)=>{
  const angle=Math.PI*i/16;
  return [Math.cos(angle)*radius,-26-Math.sin(angle)*height];
 });
 const outer=arch(o+43,153),middle=arch(o+26,136),inner=arch(o+13,118);
 for(let i=0;i<outer.length-1;i++){
  poly(c,[outer[i],outer[i+1],inner[i+1],inner[i]],i%2?'#8175a5':'#6e648f',WARD_INK,2);
  line(c,...middle[i],...middle[i+1],WARD_GOLD,2);
  if(i%2===0){
   const [x,y]=middle[i+1];
   wardGem(c,x,y,3,5);
  }
 }
 for(const side of[-1,1]){
  const x=side*(o+46);
  oval(c,x,40,57,16,'#28264254');
  poly(c,[[x-47,37],[x-36,-110],[x-52,-162],[x-27,-148],[x,-203],
   [x+27,-148],[x+52,-162],[x+36,-110],[x+47,37],[x,52]],WARD_INK,WARD_INK,2);
  poly(c,[[x-40,34],[x-28,-114],[x-37,-148],[x-22,-135],[x,-185],
   [x+22,-135],[x+37,-148],[x+28,-114],[x+40,34],[x,44]],
   '#766a95',WARD_GOLD,2);
  poly(c,[[x,-185],[x+28,-114],[x+40,34],[x,44]],'#4e456e');
  line(c,x,-166,x,-26,'#bdaed9',2);
  glow(c,x,-102,64,'rgba(137,251,224,.6)');
  wardGem(c,x,-104,18,39);
  wardStone(c,x-45,24,90,13);
  wardStone(c,x-50,37,100,11);
  facetedCrystal(c,x,-208,29,56,side*6);
 }
 rr(c,-112,-218,224,35,8,'#342747',WARD_GOLD,2);
 text(c,'ประตูใต้ · ทุ่งหญ้าเขียว',0,-200,18);
}
function gateWard(c,y,time){
 if(reduceTownMotion?.matches)time=0;
 c.save();c.translate(0,y);
 glow(c,0,-267,79,'rgba(127,231,249,.44)');
 c.beginPath();c.ellipse(0,-264,52,17,-.24,0,TAU);
 c.strokeStyle='#b4fff5b0';c.lineWidth=2;c.stroke();
 wardGem(c,0,-270+Math.sin(time*2)*5,20,34);
 for(let i=0;i<8;i++){
  const angle=i*TAU/8+time*.52;
  const x=Math.cos(angle)*54,dy=Math.sin(angle)*17;
  wardGem(c,x,-264+dy-x*.23,2.6,4.6);
 }
 c.restore();
}
function spireBase(c){
 const r=TOWN_FOUNTAIN.radius,angular=Array.from({length:8},(_,i)=>{
  const a=i/8*TAU+Math.PI/8;return [Math.cos(a)*r,Math.sin(a)*r*.61];
 });
 oval(c,0,16,r+23,r*.66,'#20314b48');
 poly(c,angular.map(([x,y])=>[x,y+20]),'#697c9f','#425378',2.5);
 poly(c,angular,'#d3d4cc','#657b9b',3);
 poly(c,angular.map(([x,y])=>[x*.92,y*.91-1]),'#c5ad7e','#8e896f',1.6);
 poly(c,angular.map(([x,y])=>[x*.82,y*.80-3]),'#356888','#466982',2);
 poly(c,angular.map(([x,y])=>[x*.72,y*.70-4]),'#73bfc2',null);
 for(const [x,y]of angular){
  poly(c,[[x*.9-7,y*.87],[x*.87,y*.83-7],[x*.9+7,y*.87],[x*.87,y*.83+6]],'#e4c995','#837465',1.2);
 }
 rr(c,-30,-34,60,43,7,'#8095ac','#4f6584',2);
 poly(c,[[-42,-31],[-28,-50],[27,-50],[42,-32],[29,-21],[-30,-21]],'#d4c9af','#65758c',2);
}
function statue(c){
 oval(c,0,6,62,16,'#27233e59');
 wardStone(c,-50,-35,100,41);
 wardStone(c,-43,-53,86,18);
 poly(c,[[-33,-51],[-40,-119],[-26,-155],[0,-179],[26,-155],[40,-119],[33,-51]],
  '#71668e',WARD_GOLD,2);
 poly(c,[[0,-179],[26,-155],[40,-119],[33,-51],[0,-51]],'#4d466b');
 poly(c,[[-15,-151],[0,-169],[15,-151],[9,-136],[-9,-136]],'#333151');
 line(c,-7,-148,7,-148,'#a2efdd',2);
 wardGem(c,0,-106,10,18);
 line(c,32,-104,38,-177,WARD_GOLD,4);
 glow(c,42,-205,46,'rgba(148,249,228,.50)');
 wardGem(c,42,-205,13,34);
 text(c,'ผู้พิทักษ์คริสตัล',0,-16,13,'#f9e4b3');
}
function treeBase(c){
 oval(c,0,4,60,18,'#1c2c4a33');
 rr(c,-9,-58,18,62,6,'#7a5638','#4d3422',2);
 line(c,-3,-41,-4,-7,'#9d7550',2);
}
function treeCanopy(c,kind){
 const cols=kind==='blossom'?['#f39ac0','#ffc2dc','#ffe3ef']:kind==='crystal'?['#5fc7e8','#93e6ff','#d0f8ff']:['#3f9a58','#5ab869','#86d47e'];
 for(const [dx,dy,r,i]of[[-30,-72,38,0],[30,-78,40,1],[0,-110,46,2],[-12,-90,30,1]])oval(c,dx,dy,r,r*.82,cols[i]);
 oval(c,-14,-128,22,10,'#ffffff40');
 if(kind==='crystal')for(let i=0;i<6;i++)poly(c,[[-40+i*16,-150+rnd(i)*40],[-36+i*16,-138+rnd(i)*40],[-44+i*16,-138+rnd(i)*40]],'#ffffffcc');
}
function tree(c,k,kind){
 c.save();c.scale(k,k);treeBase(c);treeCanopy(c,kind);c.restore();
}

function carvedTrunk(c,kind){
 oval(c,4,5,62,16,'#172f4430');
 const wood=c.createLinearGradient(-20,-80,24,0);
 wood.addColorStop(0,'#c4976f');wood.addColorStop(.47,'#986743');wood.addColorStop(1,'#5c403c');
 c.beginPath();c.moveTo(-19,4);c.quadraticCurveTo(-12,-3,-12,-13);
 c.bezierCurveTo(-6,-39,-19,-66,-26,-77);c.lineTo(-21,-82);
 c.quadraticCurveTo(-4,-70,2,-49);c.quadraticCurveTo(8,-65,25,-74);c.lineTo(30,-70);
 c.quadraticCurveTo(12,-57,10,-39);c.quadraticCurveTo(10,-5,22,5);
 c.quadraticCurveTo(8,10,-2,5);c.quadraticCurveTo(-12,8,-19,4);c.closePath();
 c.fillStyle=wood;c.fill();c.strokeStyle='#523a39';c.lineWidth=2;c.stroke();
 c.beginPath();c.moveTo(-6,2);c.quadraticCurveTo(-2,-21,-6,-43);
 c.strokeStyle='#dfae7d';c.lineWidth=1.6;c.stroke();
 if(kind==='crystal'){
  line(c,3,-7,3,-31,'#70b8b5',2);
  poly(c,[[2,-33],[6,-29],[4,-21]],'#9ce4e3',null);
 }
}

function leafShape(c,x,y,angle,size,color){
 c.save();c.translate(x,y);c.rotate(angle);
 c.beginPath();c.moveTo(-size*.6,0);
 c.quadraticCurveTo(-size*.03,-size*.59,size*.7,-size*.15);
 c.quadraticCurveTo(size*.22,size*.45,-size*.6,0);c.closePath();
 c.fillStyle=color;c.fill();c.restore();
}

function roundedCrown(c,x,y,rx,ry,palette,seed){
 const points=Array.from({length:15},(_,i)=>{
  const theta=i/15*TAU,amount=.88+rnd(seed+i*7)*.22;
  return [x+Math.cos(theta)*rx*amount,y+Math.sin(theta)*ry*amount];
 });
 const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 c.beginPath();c.moveTo(...middle(points.at(-1),points[0]));
 points.forEach((point,i)=>c.quadraticCurveTo(...point,...middle(point,points[(i+1)%points.length])));
 c.closePath();
 const shade=c.createLinearGradient(x-rx*.5,y-ry,x+rx*.44,y+ry);
 shade.addColorStop(0,palette[0]);shade.addColorStop(.5,palette[1]);shade.addColorStop(1,palette[2]);
 c.fillStyle=shade;c.fill();c.strokeStyle=palette[3];c.lineWidth=2;c.stroke();
 c.save();c.clip();
 for(let i=0;i<34;i++){
  const px=x+(rnd(seed+i*11+82)-.5)*rx*2;
  const py=y+(rnd(seed+i*11+91)-.5)*ry*2;
  leafShape(c,px,py,-.7+rnd(seed+i*13)*1.6,3+rnd(seed+i*17)*5,i%3?palette[4]:palette[5]);
 }
 c.restore();
}
const pinkCanopy=['#ffd9dd','#df91af','#a96091','#774464','#fff6dd61','#ad538045'];

function blossom(c,x,y,seed){
 const radius=2.4+rnd(seed)*1.7;
 for(let i=0;i<5;i++){
  const a=i*TAU/5;
  oval(c,x+Math.cos(a)*radius,y+Math.sin(a)*radius,radius*.87,radius*.72,i===4?'#f2a9b6':'#ffe8e5');
 }
 oval(c,x,y,1.3,1.3,'#dd9d71');
}

const wardCanopy=['#9bd9bc','#568d91','#34556c','#304d67','#a8e4ca62','#283e6257'];
function luminCanopy(c,kind){
 if(kind==='crystal'){
  for(const [x,y,w,h,lean]of[[-36,-66,17,46,-14],[30,-65,18,55,17],[-9,-79,24,69,-8],[10,-67,21,85,5],[-24,-66,10,36,-12],[27,-59,12,39,12]]){
   const tip=x+lean,peak=y-h;
   poly(c,[[x-w,y-12],[tip-w*.4,peak+13],[tip,peak],[tip+w*.5,peak+17],[x+w,y-11],[x,y]],'#6ca7c3','#375d76',2.4);
   poly(c,[[x-w,y-12],[tip-w*.4,peak+13],[tip,peak],[x+3,y-12],[x,y]],'#9edddc',null);
   poly(c,[[tip,peak],[tip+w*.5,peak+17],[x+w,y-11],[x+3,y-12]],'#719fc7',null);
   line(c,tip,peak+5,x+3,y-14,'#e0fff1',1.4);
  }
  for(const [x,y]of[[-47,-94],[23,-126],[48,-86],[-15,-137]]){
   line(c,x-3,y,x+3,y,'#def6eb',1.5);line(c,x,y-3,x,y+3,'#def6eb',1.5);
  }
  return;
 }
 const pink=kind==='blossom',palette=pink?pinkCanopy:wardCanopy;
 const crowns=pink?[
  [-40,-84,33,23,11],[36,-88,42,27,29],[-25,-103,48,30,41],
  [20,-113,39,29,59],[-11,-123,31,26,71],
 ]:[
  [-32,-82,38,30,17],[36,-85,36,28,32],[-30,-109,32,33,47],
  [23,-111,39,38,53],[-8,-129,36,30,70],[-9,-92,30,27,89],
 ];
 for(const crown of crowns){
  const [x,y,rx,ry,seed]=crown;roundedCrown(c,x,y,rx,ry,palette,seed);
 }
 if(pink)for(let i=0;i<22;i++){
  const a=i*2.399,spread=Math.sqrt(rnd(503+i));
  blossom(c,-12+Math.cos(a)*spread*61,-106+Math.sin(a)*spread*30,73+i);
 }
}

const reduceTownMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
function cachedTownTree(kind,scale){
 const capture=paint=>sprite(194*scale,205*scale,97*scale,184*scale,c=>{
  c.save();c.scale(scale,scale);paint(c);c.restore();
 });
 return {kind,scale,base:capture(c=>carvedTrunk(c,kind)),canopy:capture(c=>luminCanopy(c,kind))};
}

function drawTownTree(c,x,y,tree,time){
 tree.base.draw(c,x,y);
 if(reduceTownMotion?.matches){
  tree.canopy.draw(c,x,y);return;
 }
 const phase=rnd(x*2+y)*TAU,start=48*tree.scale;
 const gust=.6+.4*Math.sin(time*.78+.7);
 const sway=Math.sin(time*2+phase)*.047+Math.sin(time*1.15+y*.007)*.025*gust;
 c.save();c.translate(x,y-start);
 c.rotate(sway*(tree.kind==='crystal'?.37:1));
 tree.canopy.draw(c,0,start);
 c.restore();

 if(tree.kind==='crystal'||rnd(x+y)<.75)return;
 const drift=(time*.21+phase/TAU)%1;
 if(drift>.64)return;
 const progress=drift/.64;
 const leafX=x+tree.scale*(14+progress*65+Math.sin(time*2.8+phase)*12);
 const leafY=y+tree.scale*(-108+progress*98);
 c.save();c.translate(leafX,leafY);c.rotate(time*2.7+phase);
 c.globalAlpha=Math.sin(progress*Math.PI)*.74;
 leafShape(c,0,0,0,7,tree.kind==='blossom'?'#ffd0df':'#b7db86');
 c.restore();
}

function lampPost(c){oval(c,0,4,14,5,'#1c2c4a33');rr(c,-4,-100,8,104,3,'#3a4560');rr(c,-12,-104,24,8,3,C.gold,C.goldDark,1.5);glow(c,0,-120,34,'rgba(140,240,255,.6)');poly(c,[[0,-136],[10,-118],[0,-106],[-10,-118]],C.crystal,C.crystalDeep,2);}
function luminaLamp(c){
 oval(c,0,5,29,10,'#28304354');
 wardStone(c,-23,-6,46,14);
 poly(c,[[-13,-6],[-6,-91],[0,-108],[6,-91],[13,-6]],'#655882',WARD_GOLD,2);
 for(const side of[-1,1]){
  poly(c,[[side*5,-74],[side*22,-100],[side*18,-127],[side*10,-105]],'#81739e',WARD_GOLD,1.5);
 }
 glow(c,0,-125,44,'rgba(139,246,223,.57)');
 wardGem(c,0,-126,13,23);
 wardGem(c,0,-50,5,10);
}
function stall(c,awning){oval(c,0,8,70,14,'#1c2c4a33');rr(c,-54,-30,108,36,4,C.wood,C.woodDark,2);
 for(let i=0;i<6;i++)oval(c,-40+i*16,-34,7,6,['#8cf0ff','#ff7fb0','#ffd24f','#9fe39c','#c3a6ff','#ff9a5c'][i]);
 rr(c,-50,-82,6,54,2,C.woodDark);rr(c,44,-82,6,54,2,C.woodDark);
 for(let i=0;i<6;i++)poly(c,[[-60+i*20,-94],[-40+i*20,-94],[-40+i*20,-76],[-50+i*20,-70],[-60+i*20,-76]],i%2?'#ffffff':awning,C.woodDark,1.5);}

function marketBooth(c){
 oval(c,0,6,72,15,'#20314b52');
 rr(c,-55,-42,110,44,5,'#966e50','#5b4a47',2.5);
 for(let x=-46;x<50;x+=18)line(c,x,-35,x,-2,'#b58b62',1.3);
 rr(c,-62,-48,124,13,4,'#d2ac77','#6d5549',2);
 for(const x of [-51,49]){
  rr(c,x-3,-99,7,62,2,'#706168','#51424a',2);
  rr(c,x-7,-82,14,8,3,'#b98c5e');
 }
 canopyCloth(c,-56,-105,112,'#bc7c8b','#80627f');
 rr(c,-15,-63,44,15,2,'#64505c','#423945',1.5);
 facetedCrystal(c,-20,-50,12,21,-2);facetedCrystal(c,5,-50,13,17,2);
 rr(c,23,-65,15,17,3,'#dbbd8a','#795c55',1.5);
}

function pavement(c,x,y,w,h,trim){
 rr(c,x-w/2-10,y-h/2-9,w+20,h+18,24,'#afaa9d');
 rr(c,x-w/2,y-h/2,w,h,19,'#ded8ca',trim,3);
 c.save();
 c.beginPath();c.roundRect(x-w/2+9,y-h/2+9,w-18,h-18,12);c.clip();
 for(let row=0;row<Math.ceil(h/24);row++){
  const yy=y-h/2+row*24;
  for(let xx=x-w/2+(row%2)*21-42;xx<x+w/2;xx+=42){
   rr(c,xx,yy,40,22,3,(row+Math.round((xx-x)/42))%3?'#e8e0d1':'#d6cebf');
  }
 }
 c.restore();
}
function storefrontSign(c,title,accent){
 rr(c,-106,-124,212,31,6,'#20304d',accent,2);
 text(c,title,0,-108,16,'#fff1c4');
}
function questBoard(c){
 oval(c,0,7,95,17,'#1b2d4b43');
 for(const x of [-70,70]){rr(c,x-6,-105,12,113,3,C.wood,C.woodDark,2);rr(c,x-10,-7,20,11,3,C.stone,C.stoneDark,2);}
 rr(c,-81,-105,162,84,8,'#635781',WARD_INK,3);
 rr(c,-71,-93,142,63,4,'#423954');
 for(const [x,y,w,h]of[[-59,-85,33,39],[-14,-89,30,48],[26,-80,34,38]]){
  rr(c,x,y,w,h,2,'#f0d9a5','#baa06a',1.5);oval(c,x+w/2,y+4,2.3,2.3,'#b75e57');
  for(let row=0;row<3;row++)line(c,x+5,y+13+row*6,x+w-5,y+13+row*6,'#ad956a',1.3);
 }
 poly(c,[[-94,-108],[-62,-144],[61,-144],[94,-108]],'#756696',WARD_INK,3);
 line(c,-94,-108,94,-108,C.gold,3);
 storefrontSign(c,'กระดานภารกิจ','#e6bb6a');
}
function directionPost(c,lines){
 oval(c,0,4,30,8,'#1c2c4a44');rr(c,-5,-103,10,110,3,C.wood,C.woodDark,2);
 lines.forEach(([label,direction],index)=>{
  const y=-92+index*33;
  c.save();c.translate(0,y);c.scale(direction,1);
  poly(c,[[-62,-13],[68,-13],[84,0],[68,13],[-62,13]],'#52456e',WARD_GOLD,2);
  c.restore();text(c,label,direction*8,y,14,'#f7e9c7');
 });
 wardGem(c,0,-112,6,10);
}
function crateStack(c){
 oval(c,0,4,40,11,'#23374632');
 for(const [x,y,w]of[[-34,-19,34],[5,-24,31],[-24,-40,29]]){
  rr(c,x,y,w,22,3,'#ad895c','#6c533b',2);
  line(c,x+4,y+5,x+w-4,y+5,'#d5ad72',1.5);
  line(c,x+5,y+18,x+w-5,y+5,'#876541',2);
 }
}

// ---- Ground ----
function islandPath(c,dy=0,grow=0){c.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,n=1+.025*Math.sin(a*7)+.018*Math.sin(a*13+1);
 const x=ISLAND.x+Math.cos(a)*(ISLAND.rx+grow)*n,y=ISLAND.y+Math.sin(a)*(ISLAND.ry+grow)*n+dy;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();}
function roadPath(){const p=new Path2D();const seg=(...pts)=>{p.moveTo(...pts[0]);for(const q of pts.slice(1))p.lineTo(...q);};
 seg([0,1300],[0,-180]);seg([0,-180],[0,-600]);seg([-1300,-40],[1300,-40]);seg([-1320,470],[1320,470]);
 seg([0,-180],[-420,-470],[-650,-540]);seg([0,470],[315,470],[425,130],[425,-40]);seg([0,-180],[420,-470],[650,-540]);return p;}
function ground(c){
 const sky=c.createLinearGradient(0,-1400,0,1400);sky.addColorStop(0,'#372957');sky.addColorStop(.6,'#8572a8');sky.addColorStop(1,'#e9bbce');c.fillStyle=sky;c.fillRect(-2700,-2000,5400,4000);
 for(let i=0;i<220;i++){const x=-2700+rnd(i)*5400,y=-2000+rnd(i+40)*4000;for(let k=0;k<5;k++)oval(c,x+k*34-60,y+Math.sin(k)*10,46+rnd(i+k)*30,22+rnd(i*2+k)*10,'#e0c5e65c');}
 for(const[x,y,s]of[[-2350,-900,1],[2380,650,.8],[-2320,1000,.7],[2350,-1300,.9]]){c.save();c.translate(x,y);c.scale(s,s);poly(c,[[-90,0],[90,0],[40,90],[-30,110]],'#625177','#3a2e51',3);oval(c,0,0,95,30,'#4d8b83');c.restore();}
 islandPath(c,90);c.fillStyle='#544268';c.fill();islandPath(c,50);c.fillStyle='#736083';c.fill();
 c.save();islandPath(c,90);c.clip();for(let i=0;i<9;i++){line(c,-2200,ISLAND.y+ISLAND.ry*.2+i*22,2200,ISLAND.y+ISLAND.ry*.2+i*22,'#33294155',6);}c.restore();
 for(let i=0;i<26;i++){const a=.15+i/26*(Math.PI-.3),x=Math.cos(a)*ISLAND.rx*.98,y=ISLAND.y+Math.sin(a)*ISLAND.ry+70+rnd(i)*40;poly(c,[[x-12,y],[x+12,y],[x,y+40+rnd(i+3)*50]],C.crystal,C.crystalDeep,2);}
 for(const x of[-520,520]){const top=edgeY(x)-10;const g=c.createLinearGradient(0,top,0,top+260);g.addColorStop(0,'#bff3ffee');g.addColorStop(1,'#bff3ff00');c.fillStyle=g;c.fillRect(x-40,top,80,260);
  for(let k=0;k<6;k++)line(c,x-30+k*12,top,x-30+k*12,top+150+rnd(k)*80,'#ffffff99',3);}
 islandPath(c);const g=c.createLinearGradient(0,-1100,0,1000);g.addColorStop(0,'#436c79');g.addColorStop(1,'#61978b');c.fillStyle=g;c.fill();
 c.save();islandPath(c);c.clip();c.globalAlpha=.42;paintRegionSurface(c,'town');c.restore();
 c.save();islandPath(c);c.clip();for(let i=0;i<2600;i++){const x=-2100+rnd(i)*4200,y=-1400+rnd(i+77)*2700;oval(c,x,y,8+rnd(i+3)*20,3+rnd(i+5)*6,i%3?'#b6e2c52c':'#28495d40');}c.restore();
 for(const x of[-520,520]){c.strokeStyle='#4c59a2';c.lineWidth=46;c.lineCap='round';c.beginPath();c.moveTo(x*.4,700);c.quadraticCurveTo(x*.8,780,x,edgeY(x));c.stroke();c.strokeStyle='#88dcd6';c.lineWidth=32;c.stroke();}
 for(let i=0;i<215;i++){
  const x=-1540+rnd(i+273)*3080,y=-900+rnd(i+611)*1820;
  if((x/1710)**2+(y/1080)**2>1)continue;
  const size=2+rnd(i+891)*4;
  oval(c,x,y+3,size*2.3,size*.9,'#354f6755');
  poly(c,[[x-size,y],[x,y-size*2],[x+size,y],[x,y+size]],i%3?'#88bfaa':'#c29bc2');
 }
 const {left,right,top}=TOWN_BOUNDS;
 for(const x of[left-33,right])sideRampart(c,x,top,TOWN_SOUTH_WALL.y+35);
 const roads=roadPath();c.lineCap='round';c.lineJoin='round';c.strokeStyle='#565577';c.lineWidth=150;c.stroke(roads);c.strokeStyle='#a7a8bc';c.lineWidth=132;c.stroke(roads);
 // Hit testing takes canvas coordinates even while the path uses world coordinates.
 const m=c.getTransform();
 for(let i=0;i<5900;i++){
  const x=-1400+rnd(i+3000)*2800,y=-920+rnd(i+9000)*2220;
  if(c.isPointInStroke(roads,m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f))
   rr(c,x,y,18+rnd(i)*10,9,3,i%2?'#9495ad':'#bab8c9');
 }
 pavement(c,420,120,405,255,'#9e6e9a');
 pavement(c,-1160,-46,300,175,'#668f99');
 pavement(c,1245,510,340,144,'#aa8674');
 pavement(c,0,436,330,255,'#808ab9');
 for(const [x,y,color]of[[420,118,'#a78391'],[-1155,-48,'#847e82'],[1245,510,'#b89368']]){
  poly(c,[[x-32,y],[x,y-19],[x+32,y],[x,y+19]],color,'#ede2c9',2);
  poly(c,[[x-10,y],[x,y-7],[x+10,y],[x,y+7]],'#efdfbd',null);
 }
 rr(c,-80,TOWN_SOUTH_WALL.y+40,160,700,10,'#a8abc9','#555779',4);for(let y=TOWN_SOUTH_WALL.y+60;y<TOWN_SOUTH_WALL.y+740;y+=28)line(c,-70,y,70,y,'#737a9d',2);
 for(let y=TOWN_SOUTH_WALL.y+96;y<TOWN_SOUTH_WALL.y+246;y+=48){
  poly(c,[[-22,y-4],[0,y+9],[22,y-4],[22,y+4],[0,y+18],[-22,y+4]],'#737da5','#ebd3a0',1.6);
 }
 for(const x of[-92,80])for(let y=TOWN_SOUTH_WALL.y+60;y<TOWN_SOUTH_WALL.y+740;y+=60){rr(c,x,y,12,30,3,'#c6bdd8','#636183',1.5);}
 const {x:fx,y:fy}=TOWN_FOUNTAIN;oval(c,fx,fy+10,300,210,'#565577');oval(c,fx,fy+10,288,200,'#66638a');
 for(let ring=0;ring<4;ring++){c.strokeStyle=ring%2?'#d9b98c':'#8adfce';c.lineWidth=ring%2?3:5;c.beginPath();c.ellipse(fx,fy+10,170+ring*30,(170+ring*30)*.7,0,0,TAU);c.stroke();}
 c.setLineDash([18,14]);c.strokeStyle='#6fd6f6';c.lineWidth=4;c.beginPath();c.ellipse(fx,fy+10,215,150,0,0,TAU);c.stroke();c.setLineDash([]);
 for(let i=0;i<8;i++){const a=i/8*TAU;line(c,fx+Math.cos(a)*120,fy+10+Math.sin(a)*84,fx+Math.cos(a)*280,fy+10+Math.sin(a)*196,'#8d86ae',3);}
 for(let i=0;i<12;i++){
  const a=i*TAU/12,x=fx+Math.cos(a)*260,y=fy+10+Math.sin(a)*181;
  poly(c,[[x-11,y],[x,y-8],[x+11,y],[x,y+8]],'#555273','#e5c99b',2);
  oval(c,x,y,3,2,'#b2f8e4');
 }
 for(const b of TOWN_BUILDINGS)for(let x=b.x+30;x<b.x+b.w-20;x+=40){const y=b.y+b.h+18;oval(c,x,y,16,7,'#38696f');for(let k=0;k<3;k++)oval(c,x-8+k*8,y-3,4,4,['#ff7fb0','#ffffff','#9fd8ff','#ffd24f'][(x/40+k)%4|0]);}
}
const CHUNK=1024;const chunks=new Map();
function chunkAt(cx,cy){const key=cx+','+cy;let cv=chunks.get(key);if(!cv){cv=document.createElement('canvas');cv.width=cv.height=CHUNK+4;const g=cv.getContext('2d');g.translate(-cx*CHUNK+2,-cy*CHUNK+2);ground(g);chunks.set(key,cv);}return cv;}

// ---- Scene objects ----
let objects;
function buildingWard(c,w,h){
 for(const x of [10,w-10]){
  const base=h-9;
  oval(c,x,base+5,22,7,'#27284054');
  poly(c,[[x-15,base],[x-10,base-46],[x,base-61],[x+10,base-46],[x+15,base]],
   '#61567f',WARD_GOLD,2);
  wardGem(c,x,base-32,7,14);
 }
}
function gardenCrystals(c,seed){
 oval(c,0,6,47,13,'#2f43596b');
 glow(c,0,-24,74,'rgba(146,235,219,.33)');
 for(const [x,w,h,lean] of [[-27,13,43,-11],[23,14,53,12],[0,23,78,-3]]){
  facetedCrystal(c,x,1,w,h+seed*5,lean);
 }
}
function buildObjects(){
 const market=TOWN_NPCS.find(n=>n.service==='market');
 const list=[];const add=(x,y,spr)=>list.push({x,y,spr});
 TOWN_BUILDINGS.forEach((b,i)=>{const st=STYLES[i]||STYLES[4];const ox=120,oy=b.h*.9+80;const s=sprite(b.w+240,b.h*1.9+130,ox,oy,c=>{if(st.paint)st.paint(c,b.w,b.h);else house(c,b.w,b.h,st);buildingWard(c,b.w,b.h);});list.push({x:b.x,y:b.y+b.h,spr:{draw:c=>s.draw(c,b.x,b.y)}});});
 const wall=TOWN_SOUTH_WALL.y,o=TOWN_SOUTH_WALL.opening,{left,right}=TOWN_BOUNDS,len=right-o-94+40;
 const ws=sprite(len+36,150,10,58,c=>cityWall(c,len));list.push({x:left-40,y:wall+54,spr:{draw:c=>ws.draw(c,left-40,wall)}});list.push({x:o+94,y:wall+54,spr:{draw:c=>ws.draw(c,o+94,wall)}});
 const gs=sprite(480,420,240,330,gate);list.push({x:0,y:wall+56,spr:{draw:c=>gs.draw(c,0,wall)},gate:true});
 const pb=sprite(300,200,150,100,spireBase);list.push({x:TOWN_FOUNTAIN.x,y:TOWN_FOUNTAIN.y+TOWN_FOUNTAIN.radius*.6,spr:{draw:c=>pb.draw(c,TOWN_FOUNTAIN.x,TOWN_FOUNTAIN.y)},spire:true});
 add(0,-850,sprite(1240,485,620,457,c=>{c.scale(1,.44);palace(c);}));
 const lp=sprite(100,178,50,161,luminaLamp);for(const[x,y]of[[-200,-20],[200,-20],[-110,250],[110,250],[-110,560],[110,560],[-700,-140],[700,-140],[-460,330],[460,330],[-1000,560],[1000,560]])add(x,y,lp);
 for(const s of TOWN_SOLIDS){
  const isMarket=s.kind==='stall'&&s.x<=market.x&&market.x<=s.x+s.w;
  const sp=s.kind==='statue'?sprite(160,300,80,280,statue):sprite(160,146,80,126,isMarket?marketBooth:c=>stall(c,s.awning));
  add(s.x+s.w/2,s.y+s.h,sp);
 }
 const board=TOWN_NPCS.find(n=>n.service==='quest-board');
 add(board.x,board.y,sprite(220,176,110,159,questBoard));
 add(market.x,market.y-64,sprite(240,155,120,137,c=>storefrontSign(c,'ตลาดผู้เล่น','#dfad82')));
 const signage=[
  // Kept clear of the south gate's spires and its banner (gate posts reach x=±198).
  [-300,430,[['ลานคริสตัล',-1],['ตลาดผู้เล่น',1]]],
  [100,88,[['ย่านช่างฝีมือ',-1],['ย่านการค้า',1]]],
  [938,485,[['กิลด์และภารกิจ',-1],['โรงเตี๊ยม',1]]],
 ];
 for(const [x,y,lines]of signage)add(x,y,sprite(190,135,95,119,c=>directionPost(c,lines)));
 const crate=sprite(100,65,50,48,crateStack);
 for(const [x,y]of [[246,87],[522,148],[570,48],[-1110,-78],[1330,536]])add(x,y,crate);
 const gardens=[[-375,595],[324,566],[-680,352],[660,280],[-1250,340],[1155,322],
  [-755,-370],[690,-365],[-980,-640],[968,-636],[-1340,661],[1320,662]];
 const crystals=[0,1,2].map(seed=>sprite(160,178,80,145,c=>gardenCrystals(c,seed)));
 gardens.forEach(([x,y],i)=>add(x,y,crystals[i%3]));
 const kinds=[['green',1],['blossom',1.05],['crystal',.95],['green',1.2]].map(([kind,scale])=>cachedTownTree(kind,scale));
 const addTree=(x,y,tree)=>list.push({x,y,tree});
 const inside=[[-1380,-560],[1380,-560],[-1000,-760],[1000,-760],[-360,-760],[360,-760],[-1380,90],[1380,90],[-800,-260],[800,-260],[-300,90],[225,160],[-1050,40],[1050,40],[-260,560],[458,567],[-900,560],[900,580],[-1350,580],[1435,577]];
 inside.forEach(([x,y],i)=>addTree(x,y,kinds[i%4]));
 for(let i=0;i<40;i++){const a=i/40*TAU,x=Math.cos(a)*1880,y=ISLAND.y+Math.sin(a)*1220;if(y>600&&Math.abs(x)<700)continue;if(y<-900&&Math.abs(x)<700)continue;addTree(x,y,kinds[(i+1)%4]);}
 return list;}
const FLAGS=[[-90,80],[90,80],[-90,380],[90,380],[-330,-130],[330,-130],[-160,-560],[160,-560]];
function flag(c,x,y,time,i){oval(c,x,y+3,10,4,'#1c2c4a33');rr(c,x-3,y-180,6,182,2,'#e8ecf4','#6c7a98',1.5);crystalTip(c,x,y-182,.5);
 const col=['#2f5fc2','#6a3fc4','#1d8a7e'][i%3],sway=t=>Math.sin(time*2.6+i+t*1.6)*8*t;c.beginPath();c.moveTo(x+3,y-172);
 for(let k=0;k<=8;k++){const t=k/8;c.lineTo(x+3+t*70,y-172+sway(t));}for(let k=8;k>=0;k--){const t=k/8;c.lineTo(x+3+t*70-(k===8?14:0),y-136+sway(t)-(k===8?18:0));}
 c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#1c2c4a';c.lineWidth=1.5;c.stroke();line(c,x+6,y-156+sway(.1),x+60,y-156+sway(.8),C.gold,3);}
function airship(c,time){const x=1980,y=-420+Math.sin(time*.8)*14;c.save();c.translate(x,y);
 oval(c,0,0,170,62,'#e9eef8');c.strokeStyle='#6c7a98';c.lineWidth=3;c.beginPath();c.ellipse(0,0,170,62,0,0,TAU);c.stroke();for(let k=-2;k<=2;k++)line(c,k*55,-58,k*55,58,'#c9d3e3',3);
 rr(c,-70,70,140,40,10,C.wood,C.woodDark,3);for(const s of[-1,1])line(c,s*60,40,s*50,72,'#6c7a98',3);poly(c,[[150,-10],[210,-50],[210,40]],'#3e6fd6','#223f92',3);
 glow(c,-60,90,40,'rgba(255,220,140,.6)');c.restore();}

export function drawSafeTown(c,time){
 if(typeof document!=='undefined'){
  const m=c.getTransform().inverse(),W=c.canvas.width,H=c.canvas.height,pts=[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m));
  const x0=Math.floor(Math.min(...pts.map(p=>p.x))/CHUNK),x1=Math.floor(Math.max(...pts.map(p=>p.x))/CHUNK),y0=Math.floor(Math.min(...pts.map(p=>p.y))/CHUNK),y1=Math.floor(Math.max(...pts.map(p=>p.y))/CHUNK);
  for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++)c.drawImage(chunkAt(cx,cy),cx*CHUNK-2,cy*CHUNK-2);
 }else ground(c);
 airship(c,time);
 for(const x of[-520,520]){const top=edgeY(x);for(let k=0;k<4;k++){const yy=top+((time*120+k*60)%240);line(c,x-26+k*16,yy,x-26+k*16,yy+30,'#ffffffaa',3);}}}

export function drawTownResidents(c,time,drawHero,peers,self){
 objects??=buildObjects();
 const items=[];for(const o of objects){if(o.tree)items.push({y:o.y,draw:()=>drawTownTree(c,o.x,o.y,o.tree,time)});else if(o.spire)items.push({y:o.y,draw:()=>{o.spr.draw(c);spire(c,time);}});else items.push({y:o.y,draw:()=>{o.spr.draw(c,o.x,o.y);if(o.gate)gateWard(c,TOWN_SOUTH_WALL.y,time);}});}
 FLAGS.forEach(([x,y],i)=>items.push({y,draw:()=>flag(c,x,y,time,i)}));
 const labels=[];
 const person=(x,y,fn,name,color)=>items.push({y,draw:()=>{c.save();c.translate(x,y);c.scale(.68,.68);c.translate(-x,-y);fn();c.restore();labels.push([name,x,y,color]);}});
 for(const n of TOWN_NPCS)if(n.service!=='exit'&&n.service!=='quest-board')person(n.x,n.y,()=>drawHero(c,n.x,n.y,{job:n.job,appearance:n.id==='potions'||n.id==='pets'?'b':'a',tier:n.tier,armor:1,helmet:-1,time}),n.name,'#fff0bb');
 for(const p of peers){const s=p.s;person(p.x,p.y,()=>drawHero(c,p.x,p.y,{job:s.job,appearance:s.app,look:s.look,tier:s.tier,plus:s.plus,armor:s.armor,helmet:s.helmet,time,moving:s.mv,direction:s.dir,facing:s.face}),`${s.name} · Lv.${s.lv}`,'#c6f6e1');}
 const drawSelf=()=>drawHero(c,self.p.x,self.p.y,{job:self.job,appearance:self.appearance,look:self.look,tier:self.weaponTier,plus:self.weaponPlus,armor:self.armorLook,helmet:self.helmetLook,time,moving:self.moving,direction:self.direction,facing:self.facing});
 person(self.p.x,self.p.y,drawSelf,self.name,'#fff6cd');
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
 // A faint copy on top keeps the player's own hero visible behind roofs and the gate.
 c.save();c.globalAlpha=.38;c.translate(self.p.x,self.p.y);c.scale(.68,.68);c.translate(-self.p.x,-self.p.y);drawSelf();c.restore();
 const guide=TOWN_NPCS.find(n=>n.service==='quest');
 if(self.questStep===0||self.questStep===2){
  const py=guide.y-115+Math.sin(time*3)*6;
  glow(c,guide.x,py,23,'#eec77985');
  poly(c,[[guide.x,py-13],[guide.x+10,py],[guide.x,py+13],[guide.x-10,py]],'#ffdf85','#69513d',2);
  text(c,'!',guide.x,py,16,'#4b3633');
 }
 c.save();c.textAlign='center';c.font='bold 16px "Chakra Petch","Noto Sans Thai",sans-serif';c.lineWidth=4;c.strokeStyle='#1c2c4ae8';
 for(const[name,x,y,color]of labels){c.strokeText(name,x,y-82);c.fillStyle=color;c.fillText(name,x,y-82);}c.restore();}
// The plaza crystal hovers above an octagonal pool.
function spire(c,time){
 const motion=reduceTownMotion?.matches?0:time;
 const {x,y}=TOWN_FOUNTAIN,hover=y-109+Math.sin(motion*1.35)*7;
 glow(c,x,hover-51,150,'#8ddee44b');
 c.save();c.translate(x,hover-7);
 for(const [spread,skew,speed]of[[128,-.26,21],[100,.24,-29]]){
  c.strokeStyle='#a8e9df9c';c.lineWidth=2.2;c.setLineDash([17,13]);
  c.lineDashOffset=motion*speed;c.beginPath();c.ellipse(0,0,spread,31,skew,0,TAU);c.stroke();
 }
 c.restore();
 facetedCrystal(c,x-57,hover+26,35,105,-23);
 facetedCrystal(c,x+51,hover+25,39,119,24);
 facetedCrystal(c,x,hover+38,83,185,-13);
 facetedCrystal(c,x-26,hover+54,23,63,-8);
 for(let i=0;i<5;i++){
  const a=motion*.66+i/5*TAU;
  const sx=x+Math.cos(a)*98,sy=hover-20+Math.sin(a)*35;
  poly(c,[[sx,sy-4],[sx+3,sy],[sx,sy+4],[sx-3,sy]],'#e8f8d7',null);
 }
}
// Shared with the meadow outside the gate so both islands read as one world.
export {C as PALETTE,rnd,oval,poly,rr,line,glow,sprite,text,tree,crystalTip,lampPost};
