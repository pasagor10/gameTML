import {npcQuestBadge,drawQuestBadge} from './quest-ui.js';
import {createIslandRim,drawIsland} from './island-art.js';
import {drawMeadowTree} from './meadow-tree-art.js';
import {encodeLook,lookChoices} from './hero-look.js';
import {TOWN_RIM,TOWN_BUILDINGS,TOWN_NPCS,TOWN_FOUNTAIN,TOWN_GATE,TOWN_FALL,TOWN_RIVER,TOWN_BRIDGES,TOWN_STALLS,TOWN_TREES,TOWN_SOLIDS,riverX} from './safe-town.js';

const TAU=Math.PI*2;
const C={
 stone:'#f1f4fa',stoneShade:'#c9d3e3',stoneDark:'#8796b2',ink:'#2d3a5a',
 roof:'#3e6fd6',roofDark:'#223f92',roofLight:'#86b6ff',
 gold:'#ffd56e',goldDark:'#b9852a',crystal:'#8cf0ff',crystalDeep:'#2aa3d8',
 glass:'#c6f6ff',wood:'#8b5f3c',woodDark:'#5a3b24',
 grass:'#73c062',grassDeep:'#4e9b4f',grassLight:'#a5dc78',
 path:'#ece7dc',pathEdge:'#b8b0a0',water:'#63d6f2',waterDeep:'#2c93c4',
};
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

function crystalTip(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);glow(c,0,-14,34,'rgba(140,240,255,.55)');
 poly(c,[[0,-34],[9,-14],[0,0],[-9,-14]],C.crystal,C.crystalDeep,2);poly(c,[[0,-34],[2,-12],[-9,-14]],'#e6fdff');c.restore();}

const INK='#513d4f';
const CREAM='#ffefbd';
const WATER=['#28958e','#51baa5','#8cd7bd'];
const FLAG='#b54e5e';
const reduceMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const roofColors={
 tile:['#cb694d','#843f43','#ffd39a'],plum:['#8e5696','#583850','#f2b2b3'],
 amber:['#d18940','#815044','#ffe19c'],barn:['#b34c50','#783b4c','#f9c18b'],
};
function shadow(c,x,y,w,h){oval(c,x+w*.21,y+h*.42,w,h,'#52416f4d');}
function wash(c,x,y,w,h,light,dark){
 const g=c.createLinearGradient(x,y,x+w,y+h);
 g.addColorStop(0,light);g.addColorStop(1,dark);return g;
}
function roof(c,points,colors){
 const [base,dark,light]=colors,x=Math.min(...points.map(p=>p[0])),y=Math.min(...points.map(p=>p[1]));
 const w=Math.max(...points.map(p=>p[0]))-x,h=Math.max(...points.map(p=>p[1]))-y;
 poly(c,points,wash(c,x,y,w,h,light,base),dark,3.5);
 c.save();poly(c,points);c.clip();
 for(let row=0;row<=h/13;row++){
  const yy=y+6+row*13;
  line(c,x,yy+8,x+w,yy+8,dark+'66',3);
  for(let xx=x-13+(row%2)*10;xx<x+w;xx+=20){
   c.beginPath();c.moveTo(xx,yy-2);c.quadraticCurveTo(xx-2,yy+10,xx+9,yy+11);
   c.quadraticCurveTo(xx+18,yy+9,xx+18,yy+2);
   c.strokeStyle=dark+'a0';c.lineWidth=1.65;c.stroke();
   line(c,xx+3,yy+1,xx+14,yy+1,light+'82',1.4);
  }
 }
 c.restore();
 for(let i=0;i<points.length-1;i++)if(points[i+1][1]<points[i][1]+12)line(c,...points[i],...points[i+1],light,3.2);
}
function masonry(c,x,y,w,h,stone='#e1c8ac'){
 rr(c,x,y,w,h,7,wash(c,x,y,w,h,stone,'#a691a4'),INK,2.7);
 c.save();c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,6);c.clip();
 for(let row=0;row<h/15;row++)for(let i=-1;i<w/26;i++){
  const xx=x+i*26+(row%2)*13,yy=y+row*15;
  rr(c,xx+1,yy+1,24,13,2,row%3===1?'#fff0bb38':'#75617c26');
  line(c,xx+3,yy+2,xx+20,yy+2,'#fff0c273',1.2);
 }
 c.restore();
}
function slats(c,x,y,w,h,tint='#a56b51'){
 rr(c,x,y,w,h,4,wash(c,x,y,w,h,'#e5b97d',tint),INK,3);
 for(let i=9;i<w;i+=14)line(c,x+i,y+3,x+i,y+h-3,'#713f4d46',1.5);
}
function door(c,x,foot,w,h){
 rr(c,x-w/2-4,foot-h-4,w+8,h+4,[w/2,w/2,3,3],'#c1a182',INK,2);
 rr(c,x-w/2,foot-h,w,h,[w/2,w/2,2,2],wash(c,x-w/2,foot-h,w,h,'#aa7654','#614554'),INK,2);
 for(let i=-1;i<=1;i++)line(c,x+i*w*.23,foot-h*.62,x+i*w*.23,foot-3,'#67465388',1.5);
 oval(c,x+w*.26,foot-h*.40,2.3,2.3,'#ffe299');
 rr(c,x-w*.65,foot-1,w*1.3,7,2,'#bda48e','#725e71',1.5);
}
function window(c,x,y,w,h,glaze='#efbf76'){
 rr(c,x-2,y-2,w+4,h+4,[12,12,3,3],'#885f53',INK,1.8);
 rr(c,x,y,w,h,[10,10,2,2],wash(c,x,y,w,h,'#fff0be',glaze));
 line(c,x+w/2,y+4,x+w/2,y+h-2,'#86594e',2);
 line(c,x+2,y+h*.54,x+w-2,y+h*.54,'#86594e',2);
}
// World rectangles of the painted shop signs, filled in as their sprites are baked.
const SIGNS=[];
let signOrigin=null;
export const townSigns=()=>SIGNS;
function sign(c,name,x,y,minimum){
 c.save();
 const size=27;
 c.font=`bold ${size}px "Chakra Petch","Noto Sans Thai",sans-serif`;
 const w=Math.max(minimum,c.measureText(name).width+26);
 rr(c,x-w/2,y-18,w,36,7,'#5f424a','#ffe0a3',2.5);
 if(signOrigin){
  const m=c.getTransform();
  SIGNS.push({left:signOrigin.x+m.e+(x-w/2)*m.a,right:signOrigin.x+m.e+(x+w/2)*m.a,top:signOrigin.y+m.f+(y-18)*m.d,bottom:signOrigin.y+m.f+(y+18)*m.d});
 }
 text(c,name,x,y+1,size,'#fff5da');
 c.restore();
}
function pot(c,x,y,s=1,kind=0){
 c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,2,14,5);
 poly(c,[[-11,-11],[11,-11],[8,2],[-8,2]],'#ae6653','#684b53',1.6);
 rr(c,-12,-14,24,5,2,'#e49865','#684b53',1.5);
 for(let i=0;i<5;i++){
  const dx=(i-2)*4,k=(i%3)*4;
  line(c,0,-12,dx,-22-k,i%2?'#537d48':'#82a45c',2.2);
  oval(c,dx,-22-k,3,4,kind?['#b48abd','#eea4b1','#f2d087'][i%3]:['#8db866','#b3c783','#689550'][i%3]);
 }
 c.restore();
}
function bottle(c,x,y,color){
 rr(c,x-3,y-24,6,9,1,'#d4e8d9','#5a5068',1.3);
 rr(c,x-4,y-25,8,4,1,'#b68859','#554958',1);
 oval(c,x,y-8,8,9,color);oval(c,x-3,y-11,2.5,4,'#fff6eaa8');
}
function sword(c,x,y,angle,size=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
 poly(c,[[0,-31],[5,-23],[4,-4],[-4,-4],[-5,-23]],'#d5e8ec','#51495f',1.2);
 line(c,-2,-24,-2,-7,'#ffffe1',1.3);line(c,-8,-4,8,-4,'#dda969',3);line(c,0,-3,0,6,'#806051',3);
 c.restore();
}
function armory(c,b){
 const w=b.w;
 shadow(c,0,5,135,24);
 masonry(c,-w/2,-116,w,116);
 masonry(c,-w/2+6,-143,48,143,'#ded2ba');
 masonry(c,w/2-55,-135,49,135,'#c8b8ab');
 roof(c,[[-w/2-10,-102],[-87,-154],[-24,-199],[55,-188],[w/2+10,-106]],roofColors.tile);
 for(const cx of [-102,104]){
  masonry(c,cx-22,-123,44,68,'#d4c2ad');
  for(const dx of [-16,0,16])masonry(c,cx+dx-6,-132,12,11,'#efd1a5');
 }
 door(c,6,0,49,64);
 poly(c,[[-27,-140],[25,-140],[21,-108],[0,-94],[-22,-109]],'#657b83',INK,3);
 sword(c,-5,-111,-.64,.86);sword(c,5,-111,.64,.86);
 for(const x of [-88,83]){
  slats(c,x-27,-53,57,52,'#8c604f');
  for(let i=0;i<3;i++)sword(c,x-16+i*15,-24,i%2?.11:-.10,.82);
  line(c,x-26,-20,x+29,-20,'#d0a171',4);
 }
 sign(c,'ร้านอาวุธ',5,-79,92);
}
function pharmacy(c,b){
 shadow(c,0,5,124,26);
 rr(c,-b.w/2,-100,b.w,99,7,wash(c,-105,-100,208,100,'#ffe7b2','#d4a3a6'),INK,2.7);
 roof(c,[[-122,-82],[-78,-159],[-42,-222],[-14,-205],[18,-170],[120,-97],[100,-82]],roofColors.plum);
 line(c,-111,-83,99,-83,'#e6b4a3',3);
 door(c,-56,-2,37,60);
 rr(c,-15,-65,98,45,11,'#544560','#bf967f',3);
 glow(c,28,-44,52,'#abefd88a');
 for(const [x,col] of [[0,'#9de7a9'],[19,'#b8f1ec'],[42,'#ecaeed'],[65,'#faf1a3']])bottle(c,x,-29,col);
 slats(c,-20,-23,108,10,'#917063');
 pot(c,-90,-3,.9);pot(c,76,-1,1.04,1);pot(c,102,1,.78,1);
 shadow(c,38,-3,22,7);
 oval(c,37,-9,20,13,'#64516d');oval(c,33,-14,17,5,'#b6dba1');oval(c,30,-15,7,2,'#ecffb8');
 sign(c,'ร้านยา',-10,-98,76);
}
function forge(c,b){
 shadow(c,8,7,151,28);
 masonry(c,-b.w/2,-94,b.w,94,'#c9b19a');
 masonry(c,48,-197,43,116,'#ceb5a0');
 rr(c,44,-201,51,10,3,'#8e6673',INK,2);
 roof(c,[[-145,-88],[-104,-151],[-32,-167],[42,-134],[83,-89]],roofColors.amber);
 line(c,-141,-88,82,-88,'#774b46',5);
 rr(c,-105,-84,125,83,[42,42,2,2],'#af8580',INK,3);
 rr(c,-94,-72,102,70,[37,37,2,2],'#503b50');
 rr(c,-82,-45,78,43,[21,21,2,2],'#713e4e');
 rr(c,-79,-11,75,12,3,'#cf8960',INK,2);
 slats(c,62,-26,35,25,'#936454');
 poly(c,[[52,-42],[117,-42],[105,-28],[60,-27],[51,-34]],'#7c7b99','#50415b',2.5);
 line(c,55,-41,111,-41,'#c9cad4',2);
 sign(c,'โรงตีเหล็ก',-31,-97,105);
}
function barn(c,b){
 shadow(c,0,8,135,23);
 slats(c,-b.w/2,-100,b.w,100,'#8c464c');
 roof(c,[[-133,-85],[-117,-135],[-64,-178],[-1,-191],[66,-173],[119,-128],[136,-85]],roofColors.barn);
 const side=-83;
 rr(c,-45,-78,89,78,[27,27,3,3],'#644956',INK,3);
 slats(c,-40,-65,79,62,'#af755b');
 line(c,-37,-60,33,-9,'#e1b182',3);line(c,35,-60,-37,-9,'#e1b182',3);
 rr(c,-18,-156,36,26,[12,12,1,1],'#654256','#d79e75',2);
 line(c,-13,-151,12,-133,'#f4bf81',2);line(c,13,-150,-12,-133,'#f4bf81',2);
 for(const x of [side,83]){
  window(c,x-14,-66,28,25);
  oval(c,x,-7,23,11,'#d7ab54');
  for(let i=0;i<6;i++)line(c,x-16+i*6,-1,x-14+i*6,-13,'#f2cc73',1.8);
 }
 sign(c,'ร้านสัตว์เลี้ยง',0,-100,110);
}
function cottage(c,b){
 const w=b.w,h=b.h;
 shadow(c,0,5,w*.53,20);
 if(b.id==='shed'){
  slats(c,-w/2,-h*.64,w,h*.64);
  roof(c,[[-w/2-13,-h*.53],[-w*.45,-h-35],[w*.43,-h-27],[w/2+10,-h*.54]],roofColors.amber);
  slats(c,-23,-44,46,44);pot(c,52,-2,1);return;
 }
 if(b.id==='cottage'){
  masonry(c,-w/2,-71,w,71,'#dfc89a');
  roof(c,[[-w/2-10,-60],[-30,-156],[-3,-153],[w/2+13,-63]],roofColors.plum);
  door(c,23,0,35,49);window(c,-60,-45,26,31,'#b6a5d7');
  for(const x of [-61,-38])pot(c,x,-1,.64,1);
  return;
 }
 const inn=b.id==='inn';
 rr(c,-w/2,-94,w,93,5,wash(c,-w/2,-94,w,93,'#ffedbd','#d7a78e'),INK,3);
 for(const x of [-w/2+8,-34,39,w/2-9])line(c,x,-92,x,-3,'#99665b',6);
 if(inn){
  masonry(c,53,-188,31,91);
  roof(c,[[-126,-69],[-119,-103],[-68,-175],[56,-169],[124,-95],[129,-70]],roofColors.amber);
  window(c,-80,-55,30,35);window(c,51,-55,31,35);
  door(c,-3,1,46,66);sign(c,'โรงเตี๊ยม',-3,-91,105);
 }else{
  roof(c,[[-124,-70],[-90,-150],[-22,-195],[61,-179],[129,-81],[102,-67]],roofColors.tile);
  roof(c,[[-108,-65],[-119,-83],[-93,-129],[-41,-132],[-21,-74]],roofColors.amber);
  window(c,46,-57,36,34);window(c,-82,-56,31,26);
  door(c,-1,0,45,59);pot(c,69,-1,1.2,1);
  sign(c,'บ้านของคุณ',8,-89,102);
 }
}
const BUILD_ART={arms:armory,potions:pharmacy,forge,pets:barn};
function fence(c,x,y,w,h){
 for(const [a,b]of [[[x,y],[x+w,y]],[[x,y],[x,y+h]],[[x+w,y],[x+w,y+h]],[[x,y+h],[x+w,y+h]]]){
  line(c,a[0]+5,a[1]-9,b[0]+5,b[1]-9,'#5e4e6655',5);
  for(const dy of [-16,-7]){
   line(c,a[0],a[1]+dy,b[0],b[1]+dy,'#895b51',5);
   line(c,a[0],a[1]+dy-2,b[0],b[1]+dy-2,'#e4b47a',1.8);
  }
  const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/37);
  for(let i=0;i<=count;i++){
   const px=a[0]+(b[0]-a[0])*i/count,py=a[1]+(b[1]-a[1])*i/count;
   rr(c,px-4,py-23,8,24,2,'#c18f61','#764e48',1.4);
  }
 }
}
function marketStall(c,color){
 shadow(c,3,2,49,12);
 slats(c,-40,-26,80,26);
 for(const x of [-39,39])line(c,x,-58,x,-1,'#78514b',4);
 for(let i=0;i<7;i++){
  const x=-38+i*11,t=i%2?'#f6dfaa':color;
  poly(c,[[x,-73],[x+11,-73],[x+13,-52],[x-3,-52]],t);
  rr(c,x-3,-53,15,9,3,t);
  if(i%2===0)oval(c,x+3,-25,5,4,['#cc6d52','#e1af51','#8eab6b','#b86078'][i/2]);
 }
 line(c,-39,-73,39,-73,'#ffe7ad',2);
 line(c,-44,-51,44,-51,'#7550647d',2);
}
function crate(c,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k);
 shadow(c,1,2,18,5);rr(c,-18,-20,36,22,3,'#b38057','#684953',1.6);
 for(let i=0;i<4;i++)oval(c,-13+i*8,-20-(i%2)*3,4.5,4.5,i%2?'#e89c59':'#bd5e53');
 line(c,-15,-17,15,-17,'#e0b381',2.5);line(c,-14,-13,12,-2,'#99684e',2);
 c.restore();
}
function bush(c,x,y,s,seed){
 shadow(c,x,y,24*s,9*s);
 for(const [dx,dy,k] of [[-14,0,.76],[13,0,.81],[0,-10,1]]){
  oval(c,x+dx*s,y+dy*s,19*k*s,13*k*s,'#567b58');
  oval(c,x+(dx-3)*s,y+(dy-4)*s,16*k*s,10*k*s,'#8fac64');
  oval(c,x+(dx-7)*s,y+(dy-8)*s,6*k*s,3*k*s,'#d4d57d');
 }
 if(seed%2===0)for(let i=0;i<5;i++)flower(c,x+Math.cos(i*2.4)*22*s,y-8*s+Math.sin(i*2.4)*12*s,1.1*s,seed+i);
}
function flower(c,x,y,scale,seed){
 line(c,x,y+5*scale,x,y-2*scale,'#63804a',1.4*scale);
 const col=['#f7dc89','#fff2cb','#ee8d9e','#bfa7e7'][Math.abs(seed)%4|0];
 for(let i=0;i<5;i++){
  const a=i*TAU/5;
  oval(c,x+Math.cos(a)*3.3*scale,y+Math.sin(a)*2.8*scale,2.8*scale,2.4*scale,col);
 }
 oval(c,x,y,1.7*scale,1.7*scale,'#e5ad60');
}
function rock(c,x,y,k,seed){
 shadow(c,x,y,15*k,7*k);
 const pts=[[-16,3],[-13,-6],[-4,-10],[9,-8],[14,-1],[8,5]].map(([dx,dy])=>[x+dx*k,y+dy*k]);
 poly(c,pts,seed%2===0?'#a6a595':'#bdb39a','#80768a',1.2);
 line(c,x-11*k,y-5*k,x+3*k,y-8*k,'#e6d3a9',1.2);
}
const ROADS=[
 {w:66,pts:[[-661,-145],[-504,-203],[-369,-206],[-286,-195],[10,-195],[96,-145],[171,-76],[275,12]]},
 {w:47,pts:[[-662,-142],[-610,-29],[-634,85],[-595,194],[-528,245],[-266,245],[-130,216],[-25,155],[125,99],[239,39]]},
 {w:39,pts:[[-613,458],[-565,441],[-578,380],[-565,306],[-597,234]]},
 {w:43,pts:[[-794,-370],[-727,-342],[-606,-349],[-530,-276],[-503,-205]]},
 {w:86,pts:[[465,-641],[464,-490],[469,-347],[441,-220],[410,-133],[373,-49]]},
 {w:50,pts:[[759,-160],[676,-128],[568,-60],[490,0],[415,25]]},
 {w:55,pts:[[819,170],[731,165],[668,132],[525,81],[400,36]]},
 {w:53,pts:[[568,489],[412,488],[363,397],[365,294],[363,154],[359,55]]},
];
function traceRoad(c,points){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length-1;i++)c.quadraticCurveTo(...points[i],(points[i][0]+points[i+1][0])/2,(points[i][1]+points[i+1][1])/2);
 c.lineTo(...points.at(-1));
}
function paintRoads(c){
 for(const {w,pts} of ROADS){
  traceRoad(c,pts);c.lineCap='round';c.lineJoin='round';
  for(const [dw,col] of [[10,'#858060'],[1,'#bc9868'],[-8,'#d8b77c'],[-22,'#ebce92']]){
   c.lineWidth=w+dw;c.strokeStyle=col;c.stroke();
  }
 }
 for(const {w,pts} of ROADS)for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[xx,yy]=pts[i],length=Math.hypot(xx-x,yy-y),count=Math.ceil(length/16);
  for(let j=0;j<count;j++){
   const t=j/count,k=i*257+j*3+w,side=j%2?1:-1,d=(w/2-8-rnd(k)*15)*side;
   const px=x+(xx-x)*t-(yy-y)/length*d,py=y+(yy-y)*t+(xx-x)/length*d;
   if(j%4===0)rock(c,px,py,.30+rnd(k+1)*.22,k);
   else oval(c,px,py,1.8+rnd(k+1)*3,1.2+rnd(k+2)*2,k%2?'#b79a69':'#f7d9a1');
  }
 }
}
function plaza(c){
 const {x,y}=TOWN_FOUNTAIN;
 oval(c,x+5,y+9,244,166,'#90836f');oval(c,x,y,238,161,'#dcc7a5');
 c.save();c.beginPath();c.ellipse(x,y,230,154,0,0,TAU);c.clip();
 for(let row=-7;row<=7;row++)for(let i=-10;i<=10;i++){
  const xx=x+i*29+(row%2)*14,yy=y+row*23;
  rr(c,xx,yy,28,21,4,['#e7d5b2','#d9c4a7','#efd9b3','#c9b3a1'][Math.abs(row*47+i*17)%4],'#bba787',1.1);
  line(c,xx+4,yy+3,xx+24,yy+3,'#fff0c768',1.1);
 }
 c.restore();
 for(const [rx,ry,col,w] of [[218,146,'#be9c74',3],[204,136,'#faf0ca',2],[118,80,'#bda78a',2]]){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
}
function riverPath(c,offset=0){
 const {top,bottom}=TOWN_RIVER;c.beginPath();c.moveTo(riverX(top)+offset,top);
 for(let y=top+8;y<bottom;y+=8)c.lineTo(riverX(y)+offset,y);
 c.lineTo(riverX(bottom)+offset,bottom);
}
function river(c){
 const half=TOWN_RIVER.half;
 c.beginPath();
 for(let y=TOWN_RIVER.top;y<=TOWN_RIVER.bottom;y+=4)c.lineTo(riverX(y)-half-12,y);
 for(let y=TOWN_RIVER.bottom;y>=TOWN_RIVER.top;y-=4)c.lineTo(riverX(y)+half+12,y);
 c.closePath();c.fillStyle='#c9b780';c.fill();c.lineWidth=3;c.strokeStyle='#6b9068';c.stroke();
 c.beginPath();
 for(let y=TOWN_RIVER.top;y<=TOWN_RIVER.bottom;y+=4)c.lineTo(riverX(y)-half,y);
 for(let y=TOWN_RIVER.bottom;y>=TOWN_RIVER.top;y-=4)c.lineTo(riverX(y)+half,y);
 c.closePath();c.fillStyle=wash(c,-870,-340,740,930,'#8adaa9','#258f8c');c.fill();
 for(const [offset,w,col] of [[-49,10,'#bbecb675'],[-35,9,'#a2e1c162'],[25,15,'#267b8b36'],[56,5,'#b4e8c981']]){
  riverPath(c,offset);c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
 oval(c,riverX(TOWN_RIVER.top),TOWN_RIVER.top+5,84,61,'#cbb982');
 oval(c,riverX(TOWN_RIVER.top),TOWN_RIVER.top+5,73,51,'#369c9e');
 oval(c,riverX(TOWN_RIVER.top)-7,TOWN_RIVER.top-2,64,43,'#6bccb4');
 for(let i=0;i<45;i++){
  const y=TOWN_RIVER.top+24+i*25,x=riverX(y),q=rnd(i+73);
  for(const side of [-1,1]){
   const xx=x+side*(half+9+q*9);
   if(TOWN_BRIDGES.some(b=>Math.abs(b.y-y)<b.half+17))continue;
   if(i%5<3)rock(c,xx,y,.35+q*.67,i);
   if(i%4<2)for(let j=0;j<5;j++)line(c,xx+j*4,y,xx+j*5-6,y-13-rnd(i*13+j)*16,j%2?'#93a866':'#567d59',2);
   if(i%6===3)bush(c,xx+side*19,y,.68,i);
  }
 }
 for(let i=0;i<90;i++){
  const y=TOWN_RIVER.top+17+rnd(i+451)*1097,x=riverX(y)+(rnd(i+255)-.5)*103;
  oval(c,x,y,4+rnd(i+7)*15,1.5,i%3?'#9edfc465':'#d7f4d472');
 }
}
function bridge(c,b){
 const {left:l,right:r,y,half:h}=b,stone=b.id==='stone';
 const top=y-h,foot=y+h,w=r-l,x=(l+r)/2;
 if(stone){
  shadow(c,x,foot,w*.50,21);
  c.beginPath();c.moveTo(l,foot-8);c.lineTo(r,foot-8);c.lineTo(r,foot+26);
  c.bezierCurveTo(r-w*.19,foot-10,l+w*.19,foot-10,l,foot+26);
  c.closePath();c.fillStyle=wash(c,l,foot-10,w,31,'#c3a29b','#8d738f');c.fill();c.strokeStyle='#6e5b73';c.lineWidth=2;c.stroke();
  rr(c,l,top,w,2*h,8,'#dfc6a4','#807188',2.4);
  for(let row=0;row<4;row++)for(let xx=l+3+(row%2)*10;xx<r-12;xx+=22){
   rr(c,xx,top+5+row*(2*h-12)/4,20,(2*h-16)/4,3,row%2?'#e7d3ac':'#d0bca7','#b49c92',1);
  }
  for(const yy of [top,foot]){
   c.beginPath();c.moveTo(l,yy);c.quadraticCurveTo(x,yy-25,r,yy);
   c.strokeStyle='#8d7589';c.lineWidth=10;c.stroke();
   c.strokeStyle='#e9d2ab';c.lineWidth=6;c.stroke();
   for(const x of [l+8,r-8]){masonry(c,x-5,yy-14,10,21);oval(c,x-1,yy-14,6,2,'#f8ddb2');}
  }
 }else{
  shadow(c,x,foot,w*.48,18);
  rr(c,l,top,w,2*h,8,'#a87758','#755365',3);
  for(let xx=l+5;xx<r-7;xx+=12){
   rr(c,xx,top+3,10,2*h-6,2,wash(c,xx,top,8,h,'#ebc381',xx%3?'#b4845e':'#c39565'));
   line(c,xx+2,top+7,xx+2,foot-6,'#f8deb180',1.3);
   oval(c,xx+5,foot-8,1.2,1.2,'#725264');
  }
  for(const yy of [top,foot]){
   const posts=[l+6,l+w*.35,l+w*.65,r-6];
   for(let i=1;i<posts.length;i++){
    const a=posts[i-1],z=posts[i];
    c.beginPath();c.moveTo(a,yy-15);c.quadraticCurveTo((a+z)/2,yy+2,z,yy-15);
    c.strokeStyle='#7d5750';c.lineWidth=3.5;c.stroke();
   }
   for(const xx of posts)rr(c,xx-4,yy-22,8,25,2,'#c48f5e','#765051',1.6);
  }
 }
}
function lantern(c,x,y){
 shadow(c,x,y,11,5);
 rr(c,x-3,y-48,6,48,2,'#a37459','#644b57',1.7);
 line(c,x,y-46,x+13,y-46,'#6a4e55',3);
 line(c,x+13,y-46,x+13,y-41,'#6a4e55',2);
 rr(c,x+7,y-41,12,15,3,'#f8d37e','#775254',2);
 poly(c,[[x+5,y-41],[x+13,y-48],[x+21,y-41]],'#a66c55','#795253',1.3);
}
function plot(c,x,y,w,h){
 rr(c,x,y,w,h,13,'#b49163','#8b745a',2);
 for(let yy=y+9;yy<y+h-10;yy+=20){
  rr(c,x+9,yy,w-18,13,6,'#8d664c');
  for(let xx=x+15;xx<x+w-13;xx+=14){
   oval(c,xx,yy+4,5,4,'#789859');oval(c,xx-2,yy+1,4,3,'#bdc976');
   if(yy%3!==0)oval(c,xx+2,yy+6,2.5,2.5,'#e58b59');
  }
 }
}
function laundry(c,x,y){
 for(const dx of [0,115]){shadow(c,x+dx,y,11,4);rr(c,x+dx-3,y-46,6,47,2,'#a77754','#765357',1.5);}
 c.beginPath();c.moveTo(x,y-43);c.quadraticCurveTo(x+60,y-27,x+115,y-43);c.strokeStyle='#ad825e';c.lineWidth=2;c.stroke();
 for(const [dx,h,w,col]of [[14,24,22,'#e8b085'],[44,28,27,'#ede2bb'],[83,22,18,'#b982a1']]){
  const yy=y-36;
  poly(c,[[x+dx,yy],[x+dx+w,yy+1],[x+dx+w-3,yy+h],[x+dx-3,yy+h-3]],col,'#a48083',1.2);
  line(c,x+dx+2,yy+4,x+dx+w-2,yy+5,'#fff0c3',1.3);
 }
}
function gate(c){
 const base=14;
 shadow(c,0,base,126,26);
 for(const x of [-83,83]){
  masonry(c,x-22,-88,44,base+90);
  rr(c,x-25,-100,50,16,5,'#dac4ab','#806d82',2);
  roof(c,[[x-29,-98],[x,-149],[x+28,-98]],roofColors.barn);
 }
 for(let i=0;i<12;i++){
  const a=Math.PI*i/12,b=Math.PI*(i+1)/12;
  const p=(angle,r,h)=>[Math.cos(angle)*r,-43-Math.sin(angle)*h];
  poly(c,[p(a,83,81),p(b,83,81),p(b,64,59),p(a,64,59)],i%2?'#cab6a8':'#ebd4ac','#8c7383',1.6);
  line(c,...p(a,80,77),...p(b,80,77),'#f9dfa9',2);
 }
 sign(c,'ประตูผจญภัย',0,-122,123);
 for(const x of [-115,115])line(c,x,-16,x,-168,'#86605e',4);
}
function fountain(c){
 const {rx,ry}=TOWN_FOUNTAIN;
 shadow(c,0,7,rx,ry);
 oval(c,0,7,rx,ry-5,'#a18c99');oval(c,0,-2,rx,ry-4,'#f2d9ae');
 oval(c,0,-3,rx-10,ry-13,'#7e9994');oval(c,0,-5,rx-15,ry-17,WATER[1]);
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  line(c,Math.cos(a)*(rx-10),-2+Math.sin(a)*(ry-14),Math.cos(a)*rx,-2+Math.sin(a)*(ry-5),'#ae928c',1.8);
 }
 rr(c,-8,-54,16,45,4,'#dfc1a3','#918396',1.5);
 oval(c,0,-55,27,10,'#e7cfaf');oval(c,0,-58,23,7,'#81cab1');
 poly(c,[[-12,-62],[0,-82],[11,-62],[0,-51]],'#f3d9ae','#b9968a',1.6);
}
const LAMPS=[[-573,-220],[10,-214],[-521,265],[-303,268],[8,148],[241,106],[473,122],[461,-373],[618,98],[-700,-105]];
const GARDENS=[
 [-717,-475,74,43],[-204,-451,87,58],[-921,-66,65,34],[-801,15,81,45],[-804,239,72,44],
 [-706,298,102,30],[-644,21,47,37],[-483,-316,49,37],[-471,97,48,38],[-513,-435,72,52],[-745,-368,41,30],[-848,337,40,37],[-51,508,97,69],
 [12,-336,84,55],[93,-461,63,39],[287,-485,95,40],[45,305,74,57],[87,-38,61,38],[533,-370,56,29],[923,-177,73,40],[575,-38,34,28],
 [927,169,65,39],[146,348,99,63],[-96,382,75,48],[325,421,49,36],[794,312,58,32],
];
function plantBed(c,x,y,rx,ry,seed){
 oval(c,x+3,y+3,rx+16,ry+10,'#547d5340');
 oval(c,x-4,y-5,rx+10,ry+4,'#c3c9765a');
 for(let i=0;i<38;i++){
  const a=rnd(i*19+seed)*TAU,r=Math.sqrt(rnd(i*47+seed))*1.13;
  const px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;
  if(i%9===0)bush(c,px,py,.52+rnd(seed+i)*.44,seed+i);
  else if(i%7===0)rock(c,px,py,.35+rnd(i)*.55,i);
  else if(i%3===0)flower(c,px,py,.62+rnd(i*23+seed)*.7,i+seed);
  else{
   line(c,px,py,px-3,py-9,'#61864c',1.5);
   line(c,px+4,py,px+8,py-7,'#c7d383',1.4);
  }
 }
}
const DIRECTIONS=[
 [406,-407,'ประตูเมือง',0],[32,-230,'ตลาด',1],[-507,214,'ย่านบ้าน',-1],
];
const LOOKOUT={x:640,y:503};
function directionPost(c,name,direction){
 shadow(c,0,0,24,6);
 rr(c,-4,-55,8,57,2,'#a07155','#674653',2);
 rr(c,-58,-57,116,27,5,'#674a4d','#edc892',2);
 text(c,name,8,-43,18,'#fff1cd');
 const x=-44,y=-43;
 c.save();c.translate(x,y);c.rotate(direction===0?-Math.PI/2:direction<0?Math.PI:0);
 poly(c,[[-7,-2],[1,-2],[1,-6],[8,0],[1,6],[1,2],[-7,2]],'#ffe1a4');
 c.restore();
}
function lookoutGround(c){
 const {x,y}=LOOKOUT;
 oval(c,x,y,92,37,'#9cb467');
 oval(c,x-14,y-3,61,24,'#cfbc8a');
 for(let i=0;i<12;i++){
  const px=x-59+i*10,py=y+Math.sin(i*.8)*9;
  rock(c,px,py,.31+i%3*.13,i);
 }
 plantBed(c,x-72,y-6,24,13,277);
 plantBed(c,x+51,y-14,26,15,175);
}
function lookoutBench(c){
 shadow(c,4,1,42,9);
 for(const x of [-25,24]){
  rr(c,x-4,-19,8,22,2,'#8d6353','#634956',1.5);
  rr(c,x-4,-33,8,23,2,'#906454','#634956',1.5);
 }
 rr(c,-37,-31,74,10,3,'#bc8b5f','#714c55',2);
 rr(c,-37,-17,74,9,3,'#dfb17b','#714c55',2);
 line(c,-33,-29,33,-29,'#f1ce8e',1.4);
}
function drawGround(c){
 GARDENS.forEach(([x,y,rx,ry],i)=>plantBed(c,x,y,rx,ry,i*319));
 TOWN_TREES.forEach(([x,y],i)=>plantBed(c,x,y,49,24,i*37));
 for(const {x,y} of TOWN_RIM)plantBed(c,x*.94,y*.93,58,33,x+Math.abs(y));
 plot(c,-907,-159,154,94);plot(c,-692,-399,112,68);plot(c,-809,204,100,51);
 plot(c,116,-516,106,60);plot(c,91,337,121,71);
 lookoutGround(c);
 paintRoads(c);river(c);
 for(const b of TOWN_BRIDGES)bridge(c,b);
 plaza(c);
 const g=c.createRadialGradient(-516,-370,35,-516,-370,1090);
 g.addColorStop(0,'#ffe09329');g.addColorStop(.62,'#ffe19c0d');g.addColorStop(1,'#ffe19c00');
 c.fillStyle=g;c.fillRect(-1100,-720,2200,1350);
}
function flag(c,x,y,time,variant){
 const col=variant?'#d98458':FLAG;
 const wave=t=>Math.sin(time*3.1+t*5+variant)*6*t;
 const a=Array.from({length:9},(_,i)=>[x+i*4,y+wave(i/8)]);
 const b=Array.from({length:9},(_,i)=>[x+i*4-(i===8?7:0),y+24+wave(i/8)]);
 poly(c,[...a,...b.reverse()],col,'#8b4c5e',1.3);
 line(c,x+2,y+3,x+16,y+3+wave(.5),'#f6be83',1.5);
}
function fountainJet(c,time){
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const q=(i/8+time*.77)%1,x=side*q*60,y=-68-121*q+175*q*q;
  line(c,x-2*side,y-1,x,y+5,'#edfff4',2.9*(1-q)+1.2);
  if(q>.88)oval(c,side*57,-13,4+q*7,2,'#d5f9db88');
 }
}
function bridgeFront(c,{left,right,half,id}){
 const y=half;
 c.beginPath();c.moveTo(left,y-1);
 if(id==='stone')c.quadraticCurveTo((left+right)/2,y-27,right,y-1);
 else c.lineTo(right,y-1);
 c.strokeStyle=id==='stone'?'#9d7f88':'#865d55';c.lineWidth=6;c.stroke();
 c.strokeStyle=id==='stone'?'#f3d7ab':'#d5a36d';c.lineWidth=2;c.stroke();
}
function forgeLive(c,time){
 glow(c,-43,-19,59,'#ff9d5280');
 for(let i=0;i<4;i++){
  const x=-65+i*14,tip=-27-Math.sin(time*8+i*.93)*7-i%3*7;
  poly(c,[[x-10,-7],[x-7,-18],[x+2,tip],[x+9,-16],[x+10,-7]],i%2?'#ff9850':'#ffc869');
 }
 for(let i=0;i<6;i++){
  const q=(time*.39+i/6)%1,x=71+q*54+Math.sin(q*6+i)*7,y=-206-q*83;
  oval(c,x,y,8+q*15,5+q*8,`rgba(123,106,155,${(1-q)*.51})`);
  oval(c,x-3,y-2,5+q*13,3+q*5,`rgba(219,190,203,${(1-q)*.46})`);
 }
}
function animal(c,x,y,k,color){
 c.save();c.translate(x,y);c.scale(k,k);
 shadow(c,0,2,17,6);
 oval(c,-3,-8,13,9,color);oval(c,8,-10,7,7,'#b88f7d');
 oval(c,12,-11,1.2,1.5,'#55445f');oval(c,6,-17,3,5,'#be928a');
 oval(c,-12,-11,4,4,'#fff0d2');
 line(c,-7,-3,-7,1,'#6f5768',2);line(c,5,-4,5,0,'#6f5768',2);
 c.restore();
}
let island,objects;
function cacheObjects(){
 const list=[];
 const add=(x,y,w,h,anchor,draw,live=null)=>{
  signOrigin={x:x-w/2,y:y-anchor};
  list.push({x,y,w,h,anchor,spr:sprite(w,h,w/2,anchor,draw),live});
  signOrigin=null;
 };
 for(const b of TOWN_BUILDINGS){
  const x=b.x+b.w/2,y=b.y+b.h;
  add(x,y,b.w+105,307,267,c=>(BUILD_ART[b.id]??cottage)(c,b),b.id==='forge'?forgeLive:null);
 }
 const treeSprites=new Map();
 for(const [x,y,kind,index] of TOWN_TREES){
  const key=kind+index,k=[.68,.91,1.27][index];
  if(!treeSprites.has(key))treeSprites.set(key,sprite(208*k,226*k,104*k,202*k,c=>{
   shadow(c,5,2,59*k,14*k);
   drawMeadowTree(c,k,kind,index*190+kind.length*13);
  }));
  list.push({x,y,w:208*k,h:226*k,anchor:202*k,spr:treeSprites.get(key)});
 }
 for(const s of TOWN_STALLS)add(s.x,s.y,190,104,90,c=>{
  marketStall(c,s.awning);
  if(s.awning==='#58968b')sign(c,'ตลาดผู้เล่น',0,-40,84);
 });
 for(const [x,y] of LAMPS)add(x,y,64,77,58,c=>lantern(c,0,0),(c,t)=>glow(c,13,-34,26,'#ffe088'+(36+Math.round(21*(1+Math.sin(t*8+x)))).toString(16).padStart(2,'0')));
 for(const [x,y,k]of [[176,-99,.8],[196,-92,.68],[628,139,.8],[643,150,1],[110,180,.75],[249,242,.72],[619,-83,.85],[-706,-152,.71],[-729,-150,.82]])
  add(x,y,55,49,38,c=>crate(c,0,0,k));
 const garden=TOWN_SOLIDS[6];
 add(garden.x+garden.w/2,garden.y+garden.h,181,122,112,c=>fence(c,-garden.w/2,-garden.h,garden.w,garden.h));
 add(-720,-103,161,80,58,c=>laundry(c,-62,0));
 const pen=TOWN_SOLIDS[5];
 add(pen.x+pen.w/2,pen.y+pen.h,219,169,148,c=>{
  const x=-pen.w/2,y=-pen.h;
  oval(c,2,-58,88,54,'#c6b47a');animal(c,-46,-49,1,'#f0e2be');animal(c,32,-78,.86,'#f5d8b8');animal(c,16,-29,.77,'#edcdb4');
  for(const [xx,yy] of [[-59,-96],[59,-101]]){oval(c,xx,yy,15,8,'#d6ac5d');line(c,xx-9,yy+2,xx+8,yy-4,'#f9d886',2);}
  fence(c,x,y,pen.w,pen.h);
 });
 for(const [x,y,label,dir] of DIRECTIONS)add(x,y,138,78,64,c=>directionPost(c,label,dir));
 add(LOOKOUT.x,LOOKOUT.y,106,63,54,lookoutBench);
 add(662,520,64,77,58,c=>lantern(c,0,0));
 const board=TOWN_NPCS.find(n=>n.id==='board');
 add(board.x,board.y,119,101,91,c=>{
  shadow(c,0,2,44,10);slats(c,-42,-63,83,55);
  for(const x of [-24,4,25])rr(c,x-9,-55,18,28,2,'#edd7ab','#a17a6b',1);
  roof(c,[[-50,-61],[-33,-84],[36,-83],[49,-61]],roofColors.plum);
 });
 const {x,y}=TOWN_FOUNTAIN;
 add(x,y+34,238,166,116,c=>{c.translate(0,-34);fountain(c);},(c,t)=>{c.translate(0,-34);fountainJet(c,t);});
 add(TOWN_GATE.x,TOWN_GATE.y+12,290,206,187,gate,(c,t)=>{flag(c,-113,-153,t,0);flag(c,117,-153,t,1);});
 for(const bridge of TOWN_BRIDGES){
  const cx=(bridge.left+bridge.right)/2;
  add(cx,bridge.y+bridge.half,bridge.right-bridge.left+16,52,37,c=>{
   c.translate(-cx,-bridge.half);bridgeFront(c,bridge);
  });
 }
 const b=TOWN_BRIDGES[1];
 for(const x of [b.left+14,b.right-21])add(x,b.y+b.half-1,65,67,54,c=>lantern(c,0,0),(c,t)=>glow(c,13,-34,29,`rgba(255,202,99,${.31+.13*Math.sin(t*9+x)})`));
 return list.sort((a,b)=>a.y-b.y);
}
const BLOSSOMS=TOWN_TREES.filter(tree=>tree[2]==='blossom');
function driftingPetals(c,time){
 for(let i=0;i<BLOSSOMS.length;i++){
  const [x,y]=BLOSSOMS[i],p=(time*.24+rnd(i+830))%1;
  c.save();c.translate(x+p*102-15,y-88+p*108+Math.sin(p*9+i)*8);c.rotate(p*8+i);
  c.globalAlpha=Math.min(1,p*12,(1-p)*12);
  oval(c,0,0,4.2,2.5,i%2?'#ee92ac':'#ffd6d5');
  oval(c,-1.4,-.6,1.8,1.1,'#ffe8dc');c.restore();
 }
}
function riverMotion(c,time){
 for(let i=0;i<5;i++){
  const dx=(i-2)*14,y=TOWN_FALL.y-14+Math.sin(time*5+i)*3;
  oval(c,TOWN_FALL.x+dx,y,7+(i%3)*2,2.2,'#e2f8d2a4');
 }
 for(let i=0;i<24;i++){
  const y=TOWN_RIVER.top+((time*48+i*47)%1080),x=riverX(y)+(rnd(i+19)-.5)*95;
  if(TOWN_BRIDGES.some(b=>Math.abs(b.y-y)<b.half+7))continue;
  line(c,x-7,y,x+5,y+1,'#e1fae0ba',1.6);
  if(i%3===0)oval(c,x+7,y+3,2.1,1.5,'#e1f9e6a0');
 }

}
export function drawSafeTown(c,time){
 island??=createIslandRim(TOWN_RIM,{grow:8,depth:138,roughness:.46,fall:[TOWN_FALL.x,TOWN_FALL.y],fallLength:277});
 drawIsland(c,'riverside',time,drawGround,island);
 const t=reduceMotion?.matches?0:time;
 riverMotion(c,t);
 driftingPetals(c,t);
}

const WALKERS=[
 {path:[[195,32],[231,-32],[305,-62],[457,-54],[515,22],[480,97],[370,119],[258,104]],speed:26,job:'cleric',appearance:'b'},
 {path:[[260,185],[325,160],[463,159],[517,107],[526,47],[494,-23],[461,-68],[367,-85],[288,-57],[208,22]],speed:31,job:'novice',appearance:'a'},
].map(walker=>{
 const edges=walker.path.map(([x,y],i)=>{
  const [a,b]=walker.path[(i+1)%walker.path.length];
  return {x,y,a,b,d:Math.hypot(a-x,b-y)};
 });
 return {...walker,edges,length:edges.reduce((sum,e)=>sum+e.d,0)};
});
function passerby(p,time){
 let distance=time*p.speed%p.length;
 for(const e of p.edges){
  if(distance<=e.d){const t=distance/e.d;return {x:e.x+(e.a-e.x)*t,y:e.y+(e.b-e.y)*t,direction:e.b>e.y?'se':'n',facing:Math.sign(e.a-e.x)};}
  distance-=e.d;
 }
 return {x:p.edges[0].x,y:p.edges[0].y};
}
function residentStyle(appearance,hair,hairColour,outfit,outfitColour,held,gear={}){
 const look=encodeLook({...lookChoices('',appearance),hair,hairColour,outfit,outfitColour,custom:1,outfitOverride:1});
 return {look,appearance,held,tier:0,hideWeapon:true,...gear};
}
const RESIDENTS={
 arms:residentStyle('a',4,2,2,14,'blade'),
 potions:residentStyle('b',5,13,3,4,'bottle'),
 forge:residentStyle('a',6,5,2,12,'hammer'),
 pets:residentStyle('b',3,3,0,2,'basket'),
 market:residentStyle('b',7,0,2,3,'scales'),
 inn:residentStyle('b',10,11,1,13,'pitcher'),
 guard:residentStyle('a',9,1,3,10,'spear',{helmet:2}),
};
function residentProp(c,kind){
 c.save();
 if(kind==='hammer'){
  poly(c,[[-12,-47],[13,-47],[16,-13],[0,-7],[-16,-13]],'#9a603f',INK,2.5);
  line(c,-8,-44,-20,-63,'#e7b477',3);line(c,8,-44,20,-63,'#e7b477',3);
  rr(c,-8,-27,16,9,2,'#c78954','#775060',1.3);
  line(c,30,-20,45,-49,'#a87a57',6);
  poly(c,[[25,-56],[34,-66],[53,-56],[51,-46],[44,-41],[25,-50]],'#a2abb8',INK,2.5);
  line(c,29,-55,37,-62,'#f3e2c3',2);
 }else if(kind==='spear'){
  line(c,34,-5,40,-91,'#634552',5.5);line(c,33,-6,39,-91,'#c1905c',2.5);
  poly(c,[[40,-108],[49,-85],[40,-80],[31,-85]],'#c9dce4',INK,2);
  line(c,40,-103,40,-84,'#fff1c8',1.8);
 }else if(kind==='bottle'){
  glow(c,33,-37,19,'#e0adff83');
  bottle(c,31,-24,'#c98ff2');
 }else if(kind==='blade'){
  sword(c,27,-26,.52,1.5);
 }else if(kind==='basket'){
  poly(c,[[21,-28],[48,-28],[43,-14],[25,-14]],'#b88355',INK,2);
  c.beginPath();c.arc(34,-28,10,Math.PI,TAU);c.strokeStyle='#9a694c';c.lineWidth=3;c.stroke();
  oval(c,30,-27,5,4,'#efb169');oval(c,39,-27,4,4,'#e5c689');
 }else if(kind==='scales'){
  line(c,32,-21,32,-49,'#deae58',3);line(c,20,-45,44,-45,'#dfb768',3);
  for(const x of [20,44]){
   line(c,x,-43,x,-33,'#ae8062',1.8);
   oval(c,x,-32,7,3.2,'#ebbc62');
  }
 }else if(kind==='pitcher'){
  oval(c,34,-28,11,12,'#d4a47b');oval(c,40,-29,5,8,'#7f5760');
  oval(c,33,-28,8,10,'#e1b585');rr(c,28,-40,10,5,2,'#a67563',INK,1.5);
 }
 c.restore();
}
// Resident names hang below the feet; shop signs and the talk bubble own the space above.
export const NAME_DROP=24;
function residentName(c,name,x,y){
 c.save();
 c.font='bold 19px "Chakra Petch","Noto Sans Thai",sans-serif';
 const width=c.measureText(name).width+16;
 rr(c,x-width/2,y-11,width,22,6,'#624553e8','#ffe2a0',1.1);
 text(c,name,x,y+1,19,'#fff2cf');
 c.restore();
}
// The quest mark floats over the head unless a shop sign hangs there; then it
// moves beside the head. drawQuestBadge writes its glyph 76 units above the point.
function badgePoint(n){
 const hits=(x,y)=>SIGNS.some(r=>x+14>r.left&&x-14<r.right&&y-76+6>r.top&&y-76-24<r.bottom);
 for(const p of [{x:n.x,y:n.y-32},{x:n.x+36,y:n.y+6},{x:n.x-36,y:n.y+6},{x:n.x+36,y:n.y+24},{x:n.x-36,y:n.y+24},{x:n.x+38,y:n.y+36}])if(!hits(p.x,p.y))return p;
 return {x:n.x+36,y:n.y+6};
}
function visibleTown(c){
 const m=c.getTransform(),w=c.canvas.width,h=c.canvas.height;
 return {left:-m.e/m.a-90,right:(w-m.e)/m.a+90,top:-m.f/m.d-60,bottom:(h-m.f)/m.d+75};
}
export function drawTownResidents(c,time,drawHero,peers,self){
 objects??=cacheObjects();
 const t=reduceMotion?.matches?0:time,box=visibleTown(c);
 const visible=({x,y,w=98,h=119,anchor=h})=>x+w/2>box.left&&x-w/2<box.right&&y+h-anchor>box.top&&y-anchor<box.bottom;
 const people=[];
 // Each person blinks on a rhythm of their own (cutout.js), keyed by their name or walker slot.
 const person=(x,y,look,name,color,npc=false)=>{
  if(visible({x,y}))people.push({x,y,look:{blinkSeed:name,...look},name,color,npc});
 };
 for(const n of TOWN_NPCS)if(n.service!=='exit'&&n.service!=='quest-board'){
  person(n.x,n.y,{job:n.job,...RESIDENTS[n.id],time},n.name.split(' · ')[0],'#fff2cc',true);
 }
 for(const p of peers){
  const s=p.s;person(p.x,p.y,{job:s.job,appearance:s.app,look:s.look,tier:s.tier,plus:s.plus,armor:s.armor,helmet:s.helmet,time,moving:s.mv,direction:s.dir,facing:s.face},`${s.name} · Lv.${s.lv}`,'#d7f6de');
 }
 for(const [slot,walker] of WALKERS.entries()){
  const p=passerby(walker,t);
  person(p.x,p.y,{blinkSeed:`walker-${slot}`,job:walker.job,appearance:walker.appearance,direction:p.direction,facing:p.facing,moving:!reduceMotion?.matches,time:t});
 }
 person(self.p.x,self.p.y,{job:self.job,appearance:self.appearance,look:self.look,tier:self.weaponTier,plus:self.weaponPlus,armor:self.armorLook,helmet:self.helmetLook,time,moving:self.moving,direction:self.direction,facing:self.facing},self.name,'#fff8d9');
 people.sort((a,b)=>a.y-b.y);
 let i=0;
 const names=[];
 const drawPerson=p=>{
  shadow(c,p.x,p.y+5,20,6);
  c.save();c.translate(p.x,p.y);c.scale(.69,.69);drawHero(c,0,0,p.look);
  if(p.npc)residentProp(c,p.look.held);
  c.restore();
  if(p.npc)names.push(p);
  else if(p.name){
   c.save();c.textAlign='center';c.font='700 15px "Chakra Petch","Noto Sans Thai",sans-serif';
   c.strokeStyle='#514354';c.lineWidth=3;c.strokeText(p.name,p.x,p.y-81);c.fillStyle=p.color;c.fillText(p.name,p.x,p.y-81);c.restore();
  }
 };
 for(const o of objects){
  while(i<people.length&&people[i].y<o.y)drawPerson(people[i++]);
  if(!visible(o))continue;
  o.spr.draw(c,o.x,o.y);
  if(o.live){c.save();c.translate(o.x,o.y);o.live(c,t);c.restore();}
 }
 while(i<people.length)drawPerson(people[i++]);
 for(const p of names)residentName(c,p.name,p.x,p.y+NAME_DROP);
 for(const n of TOWN_NPCS)if(visible(n))drawQuestBadge(c,badgePoint(n),npcQuestBadge(self,n.id));
}

export {C as PALETTE,rnd,oval,poly,rr,line,glow,sprite,text,crystalTip};
