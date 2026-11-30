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
 {title:'ร้านอาวุธ',icon:'⚔',roof:'#3e6fd6',dark:'#223f92',light:'#86b6ff',turret:1,flag:'#2f5fc2'},
 {title:'ร้านยา',icon:'⚗',roof:'#25a39a',dark:'#126961',light:'#7fe6d8',turret:-1,flag:'#1d8a7e'},
 {title:'โรงตีเหล็ก',icon:'⚒',roof:'#55607a',dark:'#2f374c',light:'#a3b0cc',chimney:1,flag:'#a04a30'},
 {title:'ร้านสัตว์เลี้ยง',icon:'♧',roof:'#4aa457',dark:'#2a6b35',light:'#9fe39c',turret:-1,flag:'#3c8a49'},
 {title:'บ้านของคุณ',icon:'⌂',roof:'#d6584a',dark:'#8f2f27',light:'#ffa597',home:1,flag:'#c2463a'},
 {title:'กิลด์นักผจญภัย',icon:'✦',roof:'#7a52d1',dark:'#43288a',light:'#c3a6ff',turret:2,flag:'#6a3fc4'},
 {title:'หอสมุดเวทมนตร์',icon:'✧',roof:'#5148b8',dark:'#2b2577',light:'#a9a3ff',turret:1,flag:'#4a3fb0'},
 {title:'โรงเตี๊ยม',icon:'♨',roof:'#e08a3c',dark:'#93511a',light:'#ffc68a',chimney:1,flag:'#c96f22'},
];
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
 line(c,-22,eave,w+22,eave,C.gold,4);line(c,w*.16,ridge,w*.84,ridge,C.gold,3);
 shingles(c,[[w*.3,eave+2],[w*.5,ridge-h*.2],[w*.7,eave+2]],st.roof,st.dark,st.light);
 oval(c,w*.5,eave-h*.2,20,20,C.stoneDark);oval(c,w*.5,eave-h*.2,15,15,C.glass);glow(c,w*.5,eave-h*.2,30,'rgba(160,245,255,.6)');
 crystalTip(c,w*.5,ridge-h*.2+2,.8);crystalTip(c,w*.16,ridge+2,.6);crystalTip(c,w*.84,ridge+2,.6);
 if(st.turret){const sides=st.turret===2?[-1,1]:[st.turret];for(const s of sides){const x=s<0?20:w-20;turret(c,x,base,wallTop-h*.12,36,st.roof,st.dark,st.light);}}
 const sw=Math.min(w*.7,230);rr(c,w/2-sw/2,eave+8,sw,34,8,'#22305acc',C.gold,3);text(c,`${st.icon} ${st.title}`,w/2,eave+26,18);
}
function palace(c){ // the crystal palace behind the city, seen to the north
 oval(c,0,10,560,60,'#1c2c4a2a');
 stoneWall(c,-460,-180,920,190);for(let x=-420;x<=380;x+=80)archWindow(c,x,-140,34,56);
 shingles(c,[[-490,-176],[-420,-280],[420,-280],[490,-176]],'#3e6fd6','#223f92','#86b6ff');line(c,-490,-176,490,-176,C.gold,5);
 for(const s of[-1,1]){const x=s*470;stoneWall(c,x-60,-420,120,430);archWindow(c,x-17,-380,34,56);archWindow(c,x-17,-280,34,56);
  shingles(c,[[x-76,-414],[x,-600],[x+76,-414]],'#3e6fd6','#223f92','#86b6ff');line(c,x-76,-414,x+76,-414,C.gold,5);crystalTip(c,x,-596,1.3);}
 stoneWall(c,-110,-560,220,380);archWindow(c,-25,-520,50,80);archWindow(c,-25,-400,50,80);
 shingles(c,[[-136,-554],[0,-860],[136,-554]],'#3e6fd6','#223f92','#86b6ff');line(c,-136,-554,136,-554,C.gold,6);
 glow(c,0,-900,160,'rgba(140,240,255,.55)');poly(c,[[0,-990],[30,-905],[0,-850],[-30,-905]],C.crystal,C.crystalDeep,3);poly(c,[[0,-990],[6,-890],[-30,-905]],'#effeff');
 rr(c,-80,-64,160,74,[70,70,0,0],C.stoneDark);rr(c,-66,-54,132,64,[60,60,0,0],'#3a4f86');
 for(const s of[-1,1])banner(c,s*200,-170,'#2f5fc2');}
function cityWall(c,len){stoneWall(c,0,-10,len,64);for(let x=6;x<len-20;x+=38){rr(c,x,-30,24,22,3,C.stone,C.stoneDark,2);rr(c,x-2,-34,28,7,3,C.roof,C.roofDark,1.5);}line(c,0,-10,len,-10,C.gold,3);}
function gate(c){const o=TOWN_SOUTH_WALL.opening;
 for(const s of[-1,1]){const x=s*(o+44);turret(c,x,54,-130,50,C.roof,C.roofDark,C.roofLight);}
 stoneWall(c,-o,-120,2*o,40);rr(c,-o+8,-82,2*o-16,18,4,'#4a5778');
 for(let x=-o+16;x<o-10;x+=18)line(c,x,-82,x,-66,'#9aa6c0',3);
 for(const s of[-1,1])banner(c,s*(o+48),-102,'#3865b9');
 rr(c,-130,-171,260,57,9,'#22305aee',C.gold,3);
 text(c,'ทางออกสู่ทุ่งหญ้าเขียว',0,-151,19);
 text(c,'เดินผ่านประตูเพื่อออกจากเมือง',0,-129,13);
 crystalTip(c,0,-179,1);}
function spireBase(c){const r=TOWN_FOUNTAIN.radius,pts=[];for(let i=0;i<8;i++){const a=i/8*TAU+Math.PI/8;pts.push([Math.cos(a)*r,Math.sin(a)*r*.6]);}
 oval(c,0,14,r+20,r*.6+14,'#1c2c4a33');poly(c,pts.map(([x,y])=>[x,y+16]),C.stoneDark);poly(c,pts,C.stone,C.stoneDark,3);
 const inner=pts.map(([x,y])=>[x*.82,y*.82-3]);poly(c,inner,C.waterDeep);poly(c,inner.map(([x,y])=>[x*.88,y*.88-1]),C.water);
 rr(c,-26,-60,52,58,8,C.stone,C.stoneDark,3);rr(c,-36,-66,72,12,5,C.stoneShade,C.stoneDark,2);}
function statue(c){oval(c,0,6,60,16,'#1c2c4a33');rr(c,-50,-40,100,46,6,C.stoneShade,C.stoneDark,3);rr(c,-40,-56,80,18,4,C.stone,C.stoneDark,2);
 c.fillStyle='#b9c4d8';c.strokeStyle=C.stoneDark;c.lineWidth=2;c.beginPath();c.ellipse(0,-120,20,40,0,0,TAU);c.fill();c.stroke();oval(c,0,-172,16,16,'#c7d1e3');
 line(c,14,-140,40,-200,'#b9c4d8',8);line(c,40,-200,58,-262,'#dfe7f4',6);line(c,30,-196,52,-206,C.gold,5);line(c,-14,-130,-30,-96,'#b9c4d8',8);
 text(c,'ผู้พิทักษ์คริสตัล',0,-18,13,'#3a4a6e');}
function tree(c,k,kind){c.save();c.scale(k,k);oval(c,0,4,60,18,'#1c2c4a33');rr(c,-9,-58,18,62,6,'#7a5638','#4d3422',2);
 const cols=kind==='blossom'?['#f39ac0','#ffc2dc','#ffe3ef']:kind==='crystal'?['#5fc7e8','#93e6ff','#d0f8ff']:['#3f9a58','#5ab869','#86d47e'];
 for(const[dx,dy,r,i]of[[-30,-72,38,0],[30,-78,40,1],[0,-110,46,2],[-12,-90,30,1]])oval(c,dx,dy,r,r*.82,cols[i]);
 oval(c,-14,-128,22,10,'#ffffff40');if(kind==='crystal')for(let i=0;i<6;i++)poly(c,[[-40+i*16,-150+rnd(i)*40],[-36+i*16,-138+rnd(i)*40],[-44+i*16,-138+rnd(i)*40]],'#ffffffcc');
 c.restore();}
function lampPost(c){oval(c,0,4,14,5,'#1c2c4a33');rr(c,-4,-100,8,104,3,'#3a4560');rr(c,-12,-104,24,8,3,C.gold,C.goldDark,1.5);glow(c,0,-120,34,'rgba(140,240,255,.6)');poly(c,[[0,-136],[10,-118],[0,-106],[-10,-118]],C.crystal,C.crystalDeep,2);}
function stall(c,awning){oval(c,0,8,70,14,'#1c2c4a33');rr(c,-54,-30,108,36,4,C.wood,C.woodDark,2);
 for(let i=0;i<6;i++)oval(c,-40+i*16,-34,7,6,['#8cf0ff','#ff7fb0','#ffd24f','#9fe39c','#c3a6ff','#ff9a5c'][i]);
 rr(c,-50,-82,6,54,2,C.woodDark);rr(c,44,-82,6,54,2,C.woodDark);
 for(let i=0;i<6;i++)poly(c,[[-60+i*20,-94],[-40+i*20,-94],[-40+i*20,-76],[-50+i*20,-70],[-60+i*20,-76]],i%2?'#ffffff':awning,C.woodDark,1.5);}

// ---- Ground ----
function islandPath(c,dy=0,grow=0){c.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,n=1+.025*Math.sin(a*7)+.018*Math.sin(a*13+1);
 const x=ISLAND.x+Math.cos(a)*(ISLAND.rx+grow)*n,y=ISLAND.y+Math.sin(a)*(ISLAND.ry+grow)*n+dy;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();}
function roadPath(){const p=new Path2D();const seg=(...pts)=>{p.moveTo(...pts[0]);for(const q of pts.slice(1))p.lineTo(...q);};
 seg([0,1300],[0,-180]);seg([0,-180],[0,-600]);seg([-1300,-40],[1300,-40]);seg([-1320,470],[1320,470]);
 seg([0,-180],[-420,-470],[-650,-540]);seg([0,-180],[420,-470],[650,-540]);return p;}
function ground(c){
 const sky=c.createLinearGradient(0,-1400,0,1400);sky.addColorStop(0,'#7ec4ff');sky.addColorStop(.6,'#b9e1ff');sky.addColorStop(1,'#e4f4ff');c.fillStyle=sky;c.fillRect(-2700,-2000,5400,4000);
 for(let i=0;i<220;i++){const x=-2700+rnd(i)*5400,y=-2000+rnd(i+40)*4000;for(let k=0;k<5;k++)oval(c,x+k*34-60,y+Math.sin(k)*10,46+rnd(i+k)*30,22+rnd(i*2+k)*10,'#ffffffcc');}
 for(const[x,y,s]of[[-2350,-900,1],[2380,650,.8],[-2320,1000,.7],[2350,-1300,.9]]){c.save();c.translate(x,y);c.scale(s,s);poly(c,[[-90,0],[90,0],[40,90],[-30,110]],'#8a6b52','#5a4434',3);oval(c,0,0,95,30,C.grass);c.restore();}
 islandPath(c,90);c.fillStyle='#7a6250';c.fill();islandPath(c,50);c.fillStyle='#9b7d62';c.fill();
 c.save();islandPath(c,90);c.clip();for(let i=0;i<9;i++){line(c,-2200,ISLAND.y+ISLAND.ry*.2+i*22,2200,ISLAND.y+ISLAND.ry*.2+i*22,'#6a524233',6);}c.restore();
 for(let i=0;i<26;i++){const a=.15+i/26*(Math.PI-.3),x=Math.cos(a)*ISLAND.rx*.98,y=ISLAND.y+Math.sin(a)*ISLAND.ry+70+rnd(i)*40;poly(c,[[x-12,y],[x+12,y],[x,y+40+rnd(i+3)*50]],C.crystal,C.crystalDeep,2);}
 for(const x of[-520,520]){const top=edgeY(x)-10;const g=c.createLinearGradient(0,top,0,top+260);g.addColorStop(0,'#bff3ffee');g.addColorStop(1,'#bff3ff00');c.fillStyle=g;c.fillRect(x-40,top,80,260);
  for(let k=0;k<6;k++)line(c,x-30+k*12,top,x-30+k*12,top+150+rnd(k)*80,'#ffffff99',3);}
 islandPath(c);const g=c.createLinearGradient(0,-1100,0,1000);g.addColorStop(0,'#6db45c');g.addColorStop(1,'#7fc464');c.fillStyle=g;c.fill();
 c.save();islandPath(c);c.clip();for(let i=0;i<2600;i++){const x=-2100+rnd(i)*4200,y=-1400+rnd(i+77)*2700;oval(c,x,y,8+rnd(i+3)*20,3+rnd(i+5)*6,i%3?'#a8e07c30':'#3f8a4428');}c.restore();
 for(const x of[-520,520]){c.strokeStyle=C.waterDeep;c.lineWidth=46;c.lineCap='round';c.beginPath();c.moveTo(x*.4,700);c.quadraticCurveTo(x*.8,780,x,edgeY(x));c.stroke();c.strokeStyle=C.water;c.lineWidth=32;c.stroke();}
 const {left,right,top}=TOWN_BOUNDS;for(const x of[left-30,right+10]){rr(c,x,top-10,20,TOWN_SOUTH_WALL.y-top+60,6,C.stone,C.stoneDark,2);for(let y=top;y<TOWN_SOUTH_WALL.y+40;y+=40)rr(c,x-6,y,32,12,4,C.stoneShade,C.stoneDark,1.5);}
 const roads=roadPath();c.lineCap='round';c.lineJoin='round';c.strokeStyle=C.pathEdge;c.lineWidth=150;c.stroke(roads);c.strokeStyle=C.path;c.lineWidth=132;c.stroke(roads);
 c.lineWidth=132;for(let i=0;i<9000;i++){const x=-1400+rnd(i+3000)*2800,y=-700+rnd(i+9000)*2000;if(c.isPointInStroke(roads,x,y))rr(c,x,y,18+rnd(i)*10,9,3,i%2?'#ddd6c8':'#f6f2ea');}
 rr(c,-80,TOWN_SOUTH_WALL.y+40,160,700,10,C.stone,C.stoneDark,4);for(let y=TOWN_SOUTH_WALL.y+60;y<TOWN_SOUTH_WALL.y+740;y+=28)line(c,-70,y,70,y,C.stoneShade,2);
 for(const x of[-92,80])for(let y=TOWN_SOUTH_WALL.y+60;y<TOWN_SOUTH_WALL.y+740;y+=60){rr(c,x,y,12,30,3,C.stone,C.stoneDark,1.5);}
 const {x:fx,y:fy}=TOWN_FOUNTAIN;oval(c,fx,fy+10,300,210,C.pathEdge);oval(c,fx,fy+10,288,200,'#f4f1ea');
 for(let ring=0;ring<4;ring++){c.strokeStyle=ring%2?'#d8d1c2':'#c2d9f0';c.lineWidth=ring%2?3:5;c.beginPath();c.ellipse(fx,fy+10,170+ring*30,(170+ring*30)*.7,0,0,TAU);c.stroke();}
 c.setLineDash([18,14]);c.strokeStyle='#6fd6f6';c.lineWidth=4;c.beginPath();c.ellipse(fx,fy+10,215,150,0,0,TAU);c.stroke();c.setLineDash([]);
 for(let i=0;i<8;i++){const a=i/8*TAU;line(c,fx+Math.cos(a)*120,fy+10+Math.sin(a)*84,fx+Math.cos(a)*280,fy+10+Math.sin(a)*196,'#dcd5c6',3);}
 for(const b of TOWN_BUILDINGS)for(let x=b.x+30;x<b.x+b.w-20;x+=40){const y=b.y+b.h+18;oval(c,x,y,16,7,C.grassDeep);for(let k=0;k<3;k++)oval(c,x-8+k*8,y-3,4,4,['#ff7fb0','#ffffff','#9fd8ff','#ffd24f'][(x/40+k)%4|0]);}
}
const CHUNK=1024;const chunks=new Map();
function chunkAt(cx,cy){const key=cx+','+cy;let cv=chunks.get(key);if(!cv){cv=document.createElement('canvas');cv.width=cv.height=CHUNK+4;const g=cv.getContext('2d');g.translate(-cx*CHUNK+2,-cy*CHUNK+2);ground(g);chunks.set(key,cv);}return cv;}

// ---- Scene objects ----
let objects;
function buildObjects(){
 const list=[];const add=(x,y,spr)=>list.push({x,y,spr});
 TOWN_BUILDINGS.forEach((b,i)=>{const st=STYLES[i]||STYLES[4];const ox=120,oy=b.h*.9+80;const s=sprite(b.w+240,b.h*1.9+130,ox,oy,c=>house(c,b.w,b.h,st));list.push({x:b.x,y:b.y+b.h,spr:{draw:c=>s.draw(c,b.x,b.y)}});});
 const wall=TOWN_SOUTH_WALL.y,o=TOWN_SOUTH_WALL.opening,{left,right}=TOWN_BOUNDS,len=right-o-94+40;
 const ws=sprite(len+20,140,10,50,c=>cityWall(c,len));list.push({x:left-40,y:wall+54,spr:{draw:c=>ws.draw(c,left-40,wall)}});list.push({x:o+94,y:wall+54,spr:{draw:c=>ws.draw(c,o+94,wall)}});
 const gs=sprite(480,420,240,330,gate);list.push({x:0,y:wall+56,spr:{draw:c=>gs.draw(c,0,wall)}});
 const pb=sprite(300,200,150,100,spireBase);list.push({x:TOWN_FOUNTAIN.x,y:TOWN_FOUNTAIN.y+TOWN_FOUNTAIN.radius*.6,spr:{draw:c=>pb.draw(c,TOWN_FOUNTAIN.x,TOWN_FOUNTAIN.y)},spire:true});
 add(0,-960,sprite(1240,1160,620,1010,palace));
 const lp=sprite(80,170,40,160,lampPost);for(const[x,y]of[[-200,-20],[200,-20],[-110,250],[110,250],[-110,560],[110,560],[-700,-140],[700,-140],[-460,330],[460,330],[-1000,560],[1000,560]])add(x,y,lp);
 for(const s of TOWN_SOLIDS){const sp=s.kind==='statue'?sprite(160,300,80,280,statue):sprite(150,140,75,120,c=>stall(c,s.awning));add(s.x+s.w/2,s.y+s.h,sp);}
 const kinds=[['green',1],['blossom',1.05],['crystal',.95],['green',1.2]].map(([k,s])=>sprite(150*s,190*s,75*s,150*s,c=>tree(c,s,k)));
 const inside=[[-1380,-560],[1380,-560],[-1000,-760],[1000,-760],[-360,-760],[360,-760],[-1380,90],[1380,90],[-800,-260],[800,-260],[-300,90],[300,100],[-1050,40],[1050,40],[-260,560],[300,560],[-900,560],[900,580],[-1350,580],[1350,580]];
 inside.forEach(([x,y],i)=>add(x,y,kinds[i%4]));
 for(let i=0;i<40;i++){const a=i/40*TAU,x=Math.cos(a)*1880,y=ISLAND.y+Math.sin(a)*1220;if(y>600&&Math.abs(x)<700)continue;if(y<-900&&Math.abs(x)<700)continue;add(x,y,kinds[(i+1)%4]);}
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
 const items=[];for(const o of objects){if(o.spire)items.push({y:o.y,draw:()=>{o.spr.draw(c);spire(c,time);}});else items.push({y:o.y,draw:()=>o.spr.draw(c,o.x,o.y)});}
 FLAGS.forEach(([x,y],i)=>items.push({y,draw:()=>flag(c,x,y,time,i)}));
 const labels=[];
 const person=(x,y,fn,name,color)=>items.push({y,draw:()=>{c.save();c.translate(x,y);c.scale(.68,.68);c.translate(-x,-y);fn();c.restore();labels.push([name,x,y,color]);}});
 for(const n of TOWN_NPCS)if(n.service!=='exit')person(n.x,n.y,()=>drawHero(c,n.x,n.y,{job:n.job,appearance:n.id==='potions'||n.id==='pets'?'b':'a',tier:n.tier,armor:1,helmet:-1,time}),n.name,'#fff0bb');
 for(const p of peers){const s=p.s;person(p.x,p.y,()=>drawHero(c,p.x,p.y,{job:s.job,appearance:s.app,look:s.look,tier:s.tier,plus:s.plus,armor:s.armor,helmet:s.helmet,time,moving:s.mv,direction:s.dir,facing:s.face}),`${s.name} · Lv.${s.lv}`,'#c6f6e1');}
 const drawSelf=()=>drawHero(c,self.p.x,self.p.y,{job:self.job,appearance:self.appearance,look:self.look,tier:self.weaponTier,plus:self.weaponPlus,armor:self.armorLook,helmet:self.helmetLook,time,moving:self.moving,direction:self.direction,facing:self.facing});
 person(self.p.x,self.p.y,drawSelf,self.name,'#fff6cd');
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
 // A faint copy on top keeps the player's own hero visible behind roofs and the gate.
 c.save();c.globalAlpha=.38;c.translate(self.p.x,self.p.y);c.scale(.68,.68);c.translate(-self.p.x,-self.p.y);drawSelf();c.restore();
 c.save();c.textAlign='center';c.font='bold 16px "Chakra Petch","Noto Sans Thai",sans-serif';c.lineWidth=4;c.strokeStyle='#1c2c4ae8';
 for(const[name,x,y,color]of labels){c.strokeText(name,x,y-82);c.fillStyle=color;c.fillText(name,x,y-82);}c.restore();}
// The guiding crystal floats over the plaza with two turning rune rings.
function spire(c,time){const {x,y}=TOWN_FOUNTAIN,bob=Math.sin(time*1.6)*8,cy=y-150+bob;
 glow(c,x,cy,170,'rgba(140,240,255,.45)');
 c.save();c.translate(x,cy+40);for(const[k,sp]of[[1,1],[.72,-1.4]]){c.setLineDash([22,12]);c.lineDashOffset=time*30*sp;c.strokeStyle=`rgba(150,240,255,${.85*k})`;c.lineWidth=4;c.beginPath();c.ellipse(0,0,120*k,34*k,0,0,TAU);c.stroke();}c.setLineDash([]);c.restore();
 poly(c,[[x,cy-110],[x+40,cy-20],[x+22,cy+60],[x,cy+80],[x-24,cy+56],[x-38,cy-24]],'#4cc3ea','#1f7fb0',4);
 poly(c,[[x,cy-110],[x+6,cy+10],[x-24,cy+56],[x-38,cy-24]],'#bff6ff');poly(c,[[x,cy-110],[x+40,cy-20],[x+6,cy+10]],'#86e6fb');
 for(let i=0;i<6;i++){const a=time*.9+i/6*TAU;oval(c,x+Math.cos(a)*90,cy+30+Math.sin(a)*26,4,4,'#e9fdffcc');}}
// Shared with the meadow outside the gate so both islands read as one world.
export {C as PALETTE,rnd,oval,poly,rr,line,glow,sprite,text,tree,crystalTip,lampPost};
