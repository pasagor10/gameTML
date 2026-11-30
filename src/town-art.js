import{TOWN_BUILDINGS,TOWN_NPCS,TOWN_FOUNTAIN,TOWN_SOUTH_WALL,TOWN_SOLIDS}from'./safe-town.js';
// Lanna town. The ground is cached once; buildings, walls, trees and props are
// cached sprites drawn in foot order together with the people, so a hero who
// walks behind a house or the gate is hidden by it.
const TAU=Math.PI*2;
const C={
 grass:'#6aa356',grassDeep:'#4d8a49',grassLight:'#93c46a',town:'#7fb35f',
 road:'#e2c08d',roadEdge:'#b98b58',brick:'#c9764c',brickDark:'#94492f',brickLight:'#e39a6a',
 teak:'#8b5533',teakDark:'#5a321d',teakLight:'#b07445',plaster:'#f4ead5',
 roof:'#a8402c',roofDark:'#6f2219',roofLight:'#cf6448',gold:'#f0c04f',goldDark:'#a6761c',
 water:'#4cb4c4',waterDeep:'#2b7d92',ink:'#3b2414',
};
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
function oval(c,x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function poly(c,pts,fill,stroke,width=3){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke();}}
function rr(c,x,y,w,h,r,fill,stroke,width=3){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function line(c,x1,y1,x2,y2,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
// Offscreen sprite: draw(c) in local coordinates whose origin lands at (ox,oy) inside a w×h canvas.
function sprite(w,h,ox,oy,draw){if(typeof document==='undefined')return{draw(c,x,y){c.save();c.translate(x,y);draw(c);c.restore();}};
 const cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h);const g=cv.getContext('2d');g.translate(ox,oy);draw(g);
 return{draw(c,x,y){c.drawImage(cv,x-ox,y-oy);}};}

// ---- Pieces ----
function lantern(c,x,y,k=1,color='#e8483a'){ // hanging Lanna paper lantern with a tassel
 c.save();c.translate(x,y);c.scale(k,k);line(c,0,-14,0,-4,C.teakDark,2);
 poly(c,[[-10,0],[10,0],[13,9],[10,18],[-10,18],[-13,9]],color,'#7a1d17',2);
 line(c,-10,9,10,9,'#ffd46a',2);rr(c,-6,-4,12,5,2,C.gold);rr(c,-6,17,12,4,2,C.gold);
 line(c,0,21,0,31,C.gold,2);oval(c,0,33,3,4,'#f3a540');c.restore();}
function kalae(c,x,y,s=1){ // crossed V boards at the gable apex
 c.save();c.translate(x,y);c.scale(s,s);
 for(const d of[-1,1]){c.strokeStyle=C.teakDark;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(0,10);c.quadraticCurveTo(d*16,-14,d*30,-40);c.stroke();
  c.strokeStyle=C.gold;c.lineWidth=4;c.stroke();oval(c,d*31,-42,5,5,C.gold);}
 c.restore();}
function roofTiles(c,pts,base,dark,light){
 poly(c,pts,base);c.save();poly(c,pts);c.clip();const ys=pts.map(p=>p[1]),xs=pts.map(p=>p[0]);
 const top=Math.min(...ys),bot=Math.max(...ys),l=Math.min(...xs),r=Math.max(...xs);
 for(let y=top+8,row=0;y<bot;y+=12,row++){line(c,l,y,r,y,dark,2);for(let x=l+(row%2)*9;x<r;x+=18)line(c,x,y-11,x,y,dark+'88',1.5);}
 const sheen=c.createLinearGradient(0,top,0,bot);sheen.addColorStop(0,light+'66');sheen.addColorStop(1,'#00000030');c.fillStyle=sheen;c.fillRect(l,top,r-l,bot-top);c.restore();
 poly(c,pts,null,C.roofDark,3);}
function nagaEave(c,x,y,d){ // gold curl at the end of an eave
 c.strokeStyle=C.gold;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+d*14,y+2,x+d*14,y-10);c.quadraticCurveTo(x+d*14,y-18,x+d*7,y-16);c.stroke();}
function flowers(c,x,y,n,seed){for(let i=0;i<n;i++){const fx=x+(rnd(seed+i)-.5)*40,fy=y+(rnd(seed+i*3)-.5)*12;oval(c,fx,fy+3,7,5,C.grassDeep);oval(c,fx,fy,3.2,3.2,['#ff8a5c','#ffd24f','#f27ab0','#ffffff'][(seed+i)%4]);}}
function pot(c,x,y,seed){rr(c,x-11,y-16,22,18,5,C.brick,C.brickDark,2);oval(c,x,y-20,15,10,C.grassDeep);flowers(c,x,y-22,4,seed);}

// A Lanna wooden house on a white plinth: hip roof, steep upper gable, kalae, lanterns.
const BUILDING_STYLE=[
 {title:'ร้านอาวุธ',emblem:'⚔',sign:'#3f5f8f',roof:C.roof},
 {title:'ร้านยาสมุนไพร',emblem:'✚',sign:'#3f7a54',roof:'#9a4a2c'},
 {title:'โรงตีเหล็ก',emblem:'⚒',sign:'#5d4a3a',roof:'#874034'},
 {title:'ร้านสัตว์เลี้ยง',emblem:'♧',sign:'#8a5b2d',roof:'#a5512f'},
 {title:'บ้านของคุณ',emblem:'⌂',sign:'#7b3a2a',roof:'#b0472f',home:true},
];
function house(c,w,h,style,seed){
 const plinth=h-30,wallTop=h*.40,eave=h*.46;
 oval(c,w/2,h+6,w*.62,26,'#1d3a2a44');
 // plinth, steps and pots
 rr(c,-6,plinth,w+12,32,6,C.plaster,'#b8a888',2);for(let x=8;x<w;x+=26)line(c,x,plinth+12,x+14,plinth+12,'#d9ccb2',2);
 rr(c,w/2-40,h-8,80,12,3,'#e9dcc0','#b8a888',2);
 // teak walls with planks and a carved rail
 rr(c,12,wallTop,w-24,plinth-wallTop,4,C.teak,C.teakDark,3);
 for(let x=24;x<w-20;x+=13)line(c,x,wallTop+4,x,plinth-2,C.teakDark+'77',2);
 rr(c,12,plinth-34,w-24,10,2,C.teakLight,C.teakDark,2);for(let x=22;x<w-20;x+=16)rr(c,x,plinth-24,6,22,2,C.teakLight,C.teakDark,1.5);
 // windows with open shutters
 for(const fx of[.2,.8]){const wx=w*fx-20,wy=wallTop+20;rr(c,wx,wy,40,36,3,'#ffe2a1',C.teakDark,3);line(c,wx+20,wy,wx+20,wy+36,C.teakDark,3);
  rr(c,wx-14,wy,12,36,2,C.teakLight,C.teakDark,2);rr(c,wx+42,wy,12,36,2,C.teakLight,C.teakDark,2);}
 // door with gold frame
 const dw=style.home?50:62,dh=Math.min(92,plinth-wallTop-6);
 rr(c,w/2-dw/2-6,plinth-dh-6,dw+12,dh+6,[10,10,0,0],C.gold);rr(c,w/2-dw/2,plinth-dh,dw,dh,[8,8,0,0],'#3a2216');
 if(!style.home){rr(c,w/2-dw/2,plinth-dh,dw/2-1,dh,[8,0,0,0],'#6d3f22');}
 // posts
 for(const fx of[.04,.96])rr(c,w*fx-6,wallTop-4,12,plinth-wallTop+6,3,C.teakDark);
 // lower hip roof
 roofTiles(c,[[-26,eave],[w*.16,h*.12],[w*.84,h*.12],[w+26,eave]],style.roof,C.roofDark,C.roofLight);
 line(c,-26,eave,w+26,eave,C.gold,4);nagaEave(c,-26,eave,-1);nagaEave(c,w+26,eave,1);
 // steep upper gable roof
 const apex=-h*.42;
 roofTiles(c,[[w*.08,h*.2],[w*.5,apex],[w*.92,h*.2]],style.roof,C.roofDark,C.roofLight);
 poly(c,[[w*.28,h*.17],[w*.5,apex+h*.17],[w*.72,h*.17]],C.teak,C.gold,3);
 for(let i=0;i<7;i++){const a=Math.PI*(.12+i*.127);line(c,w*.5,h*.17,w*.5+Math.cos(a)*w*.2*(i%2?.7:1)*(Math.cos(a)<0?1:1),h*.17-Math.sin(a)*h*.24,C.gold+'aa',2);}
 line(c,w*.08,h*.2,w*.5,apex,C.gold,4);line(c,w*.92,h*.2,w*.5,apex,C.gold,4);
 kalae(c,w*.5,apex+4,1.15);
 // hanging lanterns
 lantern(c,w*.12,eave+16,.95,seed%2?'#e8483a':'#f08a2a');lantern(c,w*.88,eave+16,.95,seed%2?'#f08a2a':'#e8483a');
 // sign
 const sw=Math.min(w*.72,200);rr(c,w/2-sw/2,eave+6,sw,32,6,style.sign,C.gold,3);
 c.font='bold 17px "Chakra Petch","Noto Sans Thai",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff3cf';c.fillText(`${style.emblem} ${style.title}`,w/2,eave+23);
 pot(c,22,h-2,seed);pot(c,w-22,h-2,seed+5);}

function temple(c){ // วิหาร with three roof tiers and ช่อฟ้า, seen behind the square
 const w=300;oval(c,0,8,190,30,'#1d3a2a40');
 rr(c,-w/2-20,-30,w+40,38,6,C.plaster,'#b8a888',2);for(let i=0;i<3;i++)rr(c,-46-i*8,-24+i*10,92+i*16,9,2,'#efe4cb','#c9b99a',1);
 rr(c,-w/2+10,-120,w-20,92,4,'#f7efdc','#c9b99a',2);
 for(let x=-w/2+34;x<w/2-20;x+=46)rr(c,x-7,-120,14,92,3,'#ead9b4','#c9b99a',1.5);
 rr(c,-34,-104,68,76,[30,30,0,0],C.gold);rr(c,-26,-96,52,68,[24,24,0,0],'#5a2a18');
 for(const [k,dy] of [[1,-120],[.78,-178],[.56,-226]]){const ww=w*k;
  roofTiles(c,[[-ww/2-24,dy],[-ww/2+18,dy-62],[ww/2-18,dy-62],[ww/2+24,dy]],'#b23a26',C.roofDark,C.roofLight);
  line(c,-ww/2-24,dy,ww/2+24,dy,C.gold,4);nagaEave(c,-ww/2-24,dy,-1);nagaEave(c,ww/2+24,dy,1);}
 poly(c,[[-60,-226],[0,-330],[60,-226]],'#b23a26',C.gold,4);poly(c,[[-40,-232],[0,-300],[40,-232]],C.gold,C.goldDark,2);
 // ช่อฟ้า: the slender hook at the ridge end
 c.strokeStyle=C.gold;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(0,-326);c.quadraticCurveTo(4,-352,22,-360);c.stroke();oval(c,24,-361,4,4,C.gold);}
function chedi(c){ // gilded stupa
 oval(c,0,6,90,20,'#1d3a2a40');
 for(const[w,y,h]of[[150,-24,30],[118,-50,26],[90,-72,22]])rr(c,-w/2,y,w,h,4,'#e9c35a','#9a6d1f',2);
 c.fillStyle='#f0c955';c.beginPath();c.moveTo(-48,-72);c.bezierCurveTo(-48,-150,48,-150,48,-72);c.fill();c.strokeStyle='#9a6d1f';c.lineWidth=2;c.stroke();
 for(let i=0;i<8;i++)rr(c,-20+i*1.5,-150-i*16,40-i*3,14,4,'#f3d26a','#9a6d1f',1.5);
 poly(c,[[-6,-275],[0,-330],[6,-275]],'#ffe08a','#9a6d1f',1.5);oval(c,0,-90,38,10,'#ffffff30');}

function tree(c,k,kind){c.save();c.scale(k,k);oval(c,0,4,58,18,'#1d3a2a44');rr(c,-9,-60,18,64,6,'#7a5236','#4d3222',2);
 const crown=kind==='bloom'?['#c9682f','#e88a3a','#f6b04c']:kind==='pale'?['#4f8f55','#6eab5d','#92c66e']:['#3f7d4e','#579457','#76b061'];
 for(const[dx,dy,r,i]of[[-30,-74,38,0],[30,-80,40,1],[0,-112,46,2],[-12,-90,30,1]]){oval(c,dx,dy,r,r*.82,crown[i]);}
 oval(c,-14,-128,22,10,'#ffffff30');
 if(kind==='bloom')for(let i=0;i<14;i++)oval(c,-40+rnd(i)*80,-130+rnd(i+9)*80,4,4,'#ffd36a');
 c.restore();}
function bamboo(c){oval(c,0,4,34,10,'#1d3a2a44');for(let i=0;i<7;i++){const x=-18+i*6,top=-120-rnd(i)*60;line(c,x,0,x+(i-3)*4,top,i%2?'#7fae54':'#5f9443',5);
 for(let y=-20;y>top;y-=22)line(c,x+(i-3)*4*(y/top)-3,y,x+(i-3)*4*(y/top)+3,y,'#3e6d33',2);oval(c,x+(i-3)*4,top,14,5,'#6fa84f');}}
function lampPost(c){oval(c,0,4,14,5,'#1d3a2a44');rr(c,-4,-92,8,96,3,C.teakDark);rr(c,-16,-96,32,8,3,C.teak,C.teakDark,2);lantern(c,-12,-80,.8,'#f0a03a');lantern(c,12,-80,.8,'#e8483a');}
function stall(c,awning){oval(c,0,8,70,14,'#1d3a2a44');rr(c,-54,-30,108,36,4,C.teakLight,C.teakDark,2);
 for(let i=0;i<6;i++)oval(c,-40+i*16,-34,7,6,['#f28b3c','#e8483a','#ffd24f','#7fbf4d','#f27ab0','#f28b3c'][i]);
 rr(c,-50,-80,6,52,2,C.teakDark);rr(c,44,-80,6,52,2,C.teakDark);
 for(let i=0;i<6;i++)poly(c,[[-60+i*20,-92],[-40+i*20,-92],[-40+i*20,-74],[-50+i*20,-68],[-60+i*20,-74]],i%2?'#fff3d6':awning,C.teakDark,1.5);}
function spiritHouse(c){oval(c,0,4,26,7,'#1d3a2a44');rr(c,-3,-60,6,62,2,'#d9cfb8');rr(c,-20,-74,40,14,3,'#f1e6cc','#b8a888',1.5);
 rr(c,-14,-100,28,28,3,'#f4ead5','#c9b99a',1.5);poly(c,[[-22,-98],[0,-128],[22,-98]],'#b23a26',C.gold,2);kalae(c,0,-126,.45);oval(c,0,-80,4,6,'#5a2a18');}
function fountainBasin(c){ // octagonal brick well with the guiding crystal
 const r=TOWN_FOUNTAIN.radius,pts=[];for(let i=0;i<8;i++){const a=i/8*TAU+Math.PI/8;pts.push([Math.cos(a)*r,Math.sin(a)*r*.62]);}
 oval(c,0,10,r+14,r*.62+10,'#1d3a2a40');poly(c,pts.map(([x,y])=>[x,y+12]),C.brickDark);poly(c,pts,C.brick,C.brickDark,3);
 const inner=pts.map(([x,y])=>[x*.8,y*.8-2]);poly(c,inner,C.waterDeep);poly(c,inner.map(([x,y])=>[x*.86,y*.86-1]),C.water);
 poly(c,[[0,-104],[22,-58],[14,-26],[0,-14],[-15,-30],[-21,-56]],'#53b6d6','#22708e',3);poly(c,[[0,-104],[3,-40],[-15,-30],[-21,-56]],'#b6f7f3');}
function cityWall(c,len){ // laterite brick wall with merlons
 rr(c,0,-6,len,60,4,C.brick,C.brickDark,3);
 for(let row=0;row<4;row++){const y=4+row*13;line(c,2,y,len-2,y,C.brickDark+'aa',1.5);for(let x=(row%2)*16+8;x<len-4;x+=32)line(c,x,y-13,x,y,C.brickDark+'88',1.5);}
 for(let x=4;x<len-18;x+=34)rr(c,x,-22,22,18,2,C.brickLight,C.brickDark,2);
 line(c,0,-6,len,-6,'#f2b58a',2);}
function gate(c){ // brick gateway with a teak pavilion roof
 const o=TOWN_SOUTH_WALL.opening;
 for(const d of[-1,1]){const x=d<0?-o-46:o;rr(c,x,-70,46,124,4,C.brick,C.brickDark,3);
  for(let y=-58;y<50;y+=14)line(c,x+2,y,x+44,y,C.brickDark+'99',1.5);rr(c,x-4,-80,54,14,3,C.brickLight,C.brickDark,2);}
 roofTiles(c,[[-o-70,-78],[-o+10,-140],[o-10,-140],[o+70,-78]],C.roof,C.roofDark,C.roofLight);
 line(c,-o-70,-78,o+70,-78,C.gold,4);nagaEave(c,-o-70,-78,-1);nagaEave(c,o+70,-78,1);
 roofTiles(c,[[-o+4,-136],[0,-196],[o-4,-136]],C.roof,C.roofDark,C.roofLight);kalae(c,0,-192,.9);
 rr(c,-82,-74,164,28,5,'#5a3420',C.gold,3);c.font='bold 16px "Chakra Petch","Noto Sans Thai",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff1c8';c.fillText('ประตูเมืองลานนา',0,-60);
 lantern(c,-o-24,-64,.9);lantern(c,o+24,-64,.9);}

// ---- Ground (cached) ----
function ground(c){
 const g=c.createLinearGradient(0,-900,0,900);g.addColorStop(0,'#4f8a4c');g.addColorStop(1,'#5e9a50');c.fillStyle=g;c.fillRect(-1200,-900,2400,1800);
 for(let i=0;i<900;i++){const x=-1200+rnd(i)*2400,y=-900+rnd(i+77)*1800;oval(c,x,y,10+rnd(i+3)*26,4+rnd(i+5)*8,i%3?'#7cb4602a':'#3e7a4128');}
 // the moat around the walls
 c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-1040,-700);c.bezierCurveTo(-860,-260,-1000,340,-790,560);c.bezierCurveTo(-480,740,480,720,800,540);c.bezierCurveTo(1010,350,840,-260,1040,-700);
 c.strokeStyle='#3a6e46';c.lineWidth=150;c.stroke();c.strokeStyle=C.waterDeep;c.lineWidth=118;c.stroke();c.strokeStyle=C.water;c.lineWidth=84;c.stroke();
 for(let i=0;i<40;i++){const t=i/40,x=-760+t*1520,y=640+40*Math.cos(x/420);oval(c,x,y-20+rnd(i)*40,14,2.5,'#c9f2ee99');}
 for(let i=0;i<14;i++){const x=-700+i*108,y=630+38*Math.cos(x/420);oval(c,x+20,y,12,7,'#5fae6a');oval(c,x+20,y-2,3,3,'#f7a6c8');}
 // town lawn
 rr(c,-790,-560,1580,1090,70,'#5d9550');rr(c,-760,-520,1520,1010,56,C.town);
 for(let i=0;i<500;i++){const x=-740+rnd(i+900)*1480,y=-500+rnd(i+1900)*960;oval(c,x,y,6+rnd(i)*14,2+rnd(i+1)*4,i%2?'#9fcd7533':'#5a944a2a');}
 // south road across the bridge
 rr(c,-62,440,124,260,8,C.road,C.roadEdge,4);rr(c,-78,560,156,110,6,C.teakLight,C.teakDark,4);for(let x=-70;x<70;x+=14)line(c,x,566,x,664,C.teakDark+'88',2);
 // laterite roads with soft edges
 const roads=g2=>{g2.beginPath();g2.moveTo(0,470);g2.lineTo(0,-20);g2.moveTo(0,-20);g2.quadraticCurveTo(-170,-40,-280,-160);g2.moveTo(0,-20);g2.quadraticCurveTo(180,-40,305,-160);
  g2.moveTo(-510,140);g2.quadraticCurveTo(-450,290,-225,276);g2.lineTo(0,235);g2.moveTo(0,170);g2.quadraticCurveTo(320,214,510,140);};
 roads(c);c.strokeStyle=C.roadEdge;c.lineWidth=118;c.stroke();roads(c);c.strokeStyle=C.road;c.lineWidth=100;c.stroke();
 for(let i=0;i<260;i++){const t=rnd(i+400),x=(rnd(i+500)-.5)*80,y=470-t*480;oval(c,x,y,3+rnd(i)*4,2,'#c9a06c66');}
 // brick square around the well
 const {x:fx,y:fy}=TOWN_FOUNTAIN;oval(c,fx,fy+10,210,150,C.roadEdge);oval(c,fx,fy+10,200,142,'#d79a6a');
 for(let ring=0;ring<6;ring++){const rx=95+ring*20,ry=rx*.7;for(let k=0;k<18+ring*4;k++){const a=k/(18+ring*4)*TAU;rr(c,fx+Math.cos(a)*rx-8,fy+10+Math.sin(a)*ry-4,16,8,2,ring%2?'#e5ad7b':'#cf8c5c');}}
 // flower beds along the houses and the lawn
 for(const b of TOWN_BUILDINGS){for(let x=b.x+30;x<b.x+b.w-20;x+=46)flowers(c,x,b.y+b.h+16,3,Math.round(x));}
 for(const[x,y]of[[-640,300],[-600,-360],[640,-360],[640,300],[-560,-300],[560,-300],[230,110],[-60,-330],[60,-330]])flowers(c,x,y,8,x+y);
 // the north is the temple ground: a white platform behind the square
 rr(c,-200,-560,400,120,10,'#efe4cb','#c9b99a',2);}

// ---- Scene objects ----
let groundCanvas,objects;
function buildObjects(){
 const list=[];const add=(x,y,spr)=>list.push({x,y,spr});
 const tall=(w,h)=>({w:w+140,h:h*1.55+90,ox:70,oy:h*.55+60});
 TOWN_BUILDINGS.forEach((b,i)=>{const t=tall(b.w,b.h);const s=sprite(t.w,t.h,t.ox,t.oy,c=>house(c,b.w,b.h,BUILDING_STYLE[i]||BUILDING_STYLE[4],i));list.push({x:b.x,y:b.y+b.h,spr:{draw:(c,x,y)=>s.draw(c,b.x,b.y)}});});
 const wall=TOWN_SOUTH_WALL.y,o=TOWN_SOUTH_WALL.opening;
 const left=sprite(700,120,10,40,c=>cityWall(c,739-o-46+10)),right=sprite(700,120,10,40,c=>cityWall(c,739-o-46+10));
 list.push({x:-739,y:wall+54,spr:{draw:c=>left.draw(c,-739,wall)}});list.push({x:o+36,y:wall+54,spr:{draw:c=>right.draw(c,o+36,wall)}});
 const gt=sprite(420,340,210,250,gate);list.push({x:0,y:wall+54,spr:{draw:c=>gt.draw(c,0,wall)}});
 const fb=sprite(220,240,110,140,fountainBasin);list.push({x:TOWN_FOUNTAIN.x,y:TOWN_FOUNTAIN.y+TOWN_FOUNTAIN.radius*.62,spr:{draw:c=>fb.draw(c,TOWN_FOUNTAIN.x,TOWN_FOUNTAIN.y)}});
 const tp=sprite(460,420,230,380,temple);add(0,-470,tp);const ch=sprite(200,360,100,340,chedi);add(-300,-640,ch);add(320,-660,ch);
 const lp=sprite(60,120,30,110,lampPost);for(const[x,y]of[[-150,-10],[150,-10],[-235,-185],[250,-185],[-80,300],[80,300]])add(x,y,lp);
 for(const s of TOWN_SOLIDS){const sp=sprite(150,180,75,160,s.kind==='spirit'?spiritHouse:c=>stall(c,s.awning||'#e8483a'));add(s.x+s.w/2,s.y+s.h,sp);}
 const trees=[['green',1],['pale',1.1],['bloom',.95]].map(([k,s])=>sprite(150*s,190*s,75*s,150*s,c=>tree(c,s,k)));const bb=sprite(90,200,45,185,bamboo);
 const treeAt=[[-700,-470],[700,-480],[-720,-185],[720,-185],[-712,250],[712,250],[-580,-470],[590,-470],[-600,295],[600,300],[200,60],[-560,-330]];
 treeAt.forEach(([x,y],i)=>add(x,y,i%4===3?bb:trees[i%3]));
 for(let i=0;i<34;i++){const a=i/34*TAU,x=Math.cos(a)*1030,y=Math.sin(a)*800;if(y>480&&Math.abs(x)<200)continue;add(x,y,trees[i%3]);}
 for(let i=0;i<18;i++)add(-1100+i*130,-820+rnd(i)*40,trees[(i+1)%3]);
 return list;}
// Tung flags sway, so they are drawn live.
const TUNG=[[-85,40],[85,40],[-85,190],[85,190],[-80,-280],[80,-280]];
function tung(c,x,y,time,i){oval(c,x,y+3,10,4,'#1d3a2a44');rr(c,x-3,y-170,6,172,2,'#d7c39a',C.teakDark,1.5);line(c,x-14,y-166,x+14,y-166,C.teakDark,4);
 const sway=Math.sin(time*2.2+i)*7,cols=[['#e8483a','#ffd24f'],['#f08a2a','#ffffff'],['#3f8fc9','#ffd24f']][i%3];
 c.beginPath();c.moveTo(x-10,y-164);c.lineTo(x+10,y-164);for(let k=1;k<=6;k++){const yy=y-164+k*20,sx=sway*k/6;c.lineTo(x+10+sx,yy);}c.lineTo(x+sway,y-34);c.lineTo(x-10+sway,y-44);
 for(let k=6;k>=1;k--){const yy=y-164+k*20;c.lineTo(x-10+sway*k/6,yy);}c.closePath();c.fillStyle=cols[0];c.fill();c.strokeStyle='#7a1d17';c.lineWidth=1.5;c.stroke();
 for(let k=1;k<6;k++){const yy=y-164+k*20;line(c,x-10+sway*k/6,yy,x+10+sway*k/6,yy,cols[1],2);}}

export function drawSafeTown(c,time){
 if(!groundCanvas&&typeof document!=='undefined'){groundCanvas=document.createElement('canvas');groundCanvas.width=2400;groundCanvas.height=1800;const g=groundCanvas.getContext('2d');g.translate(1200,900);ground(g);}
 if(groundCanvas)c.drawImage(groundCanvas,-1200,-900);else ground(c);
 const ripple=30+(time%2)*14;c.save();c.globalAlpha=.55*(1-(time%2)/2);c.strokeStyle='#e4ffff';c.lineWidth=2;
 c.beginPath();c.ellipse(TOWN_FOUNTAIN.x,TOWN_FOUNTAIN.y-4,ripple,ripple*.6,0,0,TAU);c.stroke();c.restore();}

export function drawTownResidents(c,time,drawHero,peers,self){
 objects??=buildObjects();
 const items=objects.map(o=>({y:o.y,draw:()=>o.spr.draw(c,o.x,o.y)}));
 TUNG.forEach(([x,y],i)=>items.push({y,draw:()=>tung(c,x,y,time,i)}));
 // the crystal in the well glows above everything at its spot
 items.push({y:TOWN_FOUNTAIN.y+TOWN_FOUNTAIN.radius*.62+1,draw:()=>{const p=.6+.4*Math.sin(time*2.4);const gl=c.createRadialGradient(TOWN_FOUNTAIN.x,TOWN_FOUNTAIN.y-60,4,TOWN_FOUNTAIN.x,TOWN_FOUNTAIN.y-60,90);gl.addColorStop(0,`rgba(170,250,255,${.45*p})`);gl.addColorStop(1,'rgba(170,250,255,0)');c.fillStyle=gl;c.fillRect(TOWN_FOUNTAIN.x-90,TOWN_FOUNTAIN.y-150,180,180);}});
 const labels=[];
 const person=(x,y,fn,name,color)=>items.push({y,draw:()=>{c.save();c.translate(x,y);c.scale(.72,.72);c.translate(-x,-y);fn();c.restore();labels.push([name,x,y,color]);}});
 for(const n of TOWN_NPCS)if(n.service!=='exit')person(n.x,n.y,()=>drawHero(c,n.x,n.y,{job:n.job,appearance:n.id==='potions'||n.id==='pets'?'b':'a',tier:n.tier,armor:1,helmet:-1,time}),n.name,'#fff0bb');
 for(const p of peers){const s=p.s;person(p.x,p.y,()=>drawHero(c,p.x,p.y,{job:s.job,appearance:s.app,look:s.look,tier:s.tier,plus:s.plus,armor:s.armor,helmet:s.helmet,time,moving:s.mv,direction:s.dir,facing:s.face}),`${s.name} · Lv.${s.lv}`,'#c6f6e1');}
 const drawSelf=()=>drawHero(c,self.p.x,self.p.y,{job:self.job,appearance:self.appearance,look:self.look,tier:self.weaponTier,plus:self.weaponPlus,armor:self.armorLook,helmet:self.helmetLook,time,moving:self.moving,direction:self.direction,facing:self.facing});
 person(self.p.x,self.p.y,drawSelf,self.name,'#fff6cd');
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
 // A faint copy on top keeps the player's own hero visible behind roofs and the gate.
 c.save();c.globalAlpha=.38;c.translate(self.p.x,self.p.y);c.scale(.72,.72);c.translate(-self.p.x,-self.p.y);drawSelf();c.restore();
 // names last so a roof never hides who someone is
 c.save();c.textAlign='center';c.font='bold 16px "Chakra Petch","Noto Sans Thai",sans-serif';c.lineWidth=4;c.strokeStyle='#29321ee8';
 for(const[name,x,y,color]of labels){c.strokeText(name,x,y-82);c.fillStyle=color;c.fillText(name,x,y-82);}c.restore();}
