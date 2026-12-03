import {drawMeadowTree} from './meadow-tree-art.js';
import {paintRegionSurface} from './region-paint.js';
// Green Meadow: a floating island in the same sky as Lumina. The walkable area is MEADOW_POLYGON
// from the meadow geometry; scenery is drawn in world coordinates. Flat ground is cached in chunks, tall things are
// props that the game sorts by foot y together with the hero and monsters.
import {MEADOW_FOREST_GATE} from './twilight.js';
import {MEADOW_POLYGON} from './arena.js';
import {MEADOW_GATE,MEADOW_ENTRY,MEADOW_HABITATS,MEADOW_DISCOVERIES} from './meadow.js';
import {PALETTE as C,rnd,oval,poly,rr,line,glow,sprite,text,crystalTip} from './town-art.js';

const TAU=Math.PI*2;
const H=Object.fromEntries(MEADOW_HABITATS.map(h=>[h.id,h]));
const FIELD={x:H.runner.x,y:H.runner.y};
const FOREST={x:H.bramble.x,y:H.bramble.y};
const WOODS=MEADOW_HABITATS.filter(h=>h.type==='bramble');
const RUINS={x:H.brute.x,y:H.brute.y};
const POND={x:H.slime.x+210,y:H.slime.y+110,rx:170,ry:88};
const FARM={x:-1010,y:-170,w:330,h:230};
const MILL={x:-1090,y:-430};
const SPRING={x:880,y:-880};
const GATE=MEADOW_GATE;
const BRIDGE=(()=>{const dx=-540,dy=675,l=Math.hypot(dx,dy);return{x:dx/l,y:dy/l};})();
const FAR={x:-1500,y:1720};// Lumina in the distance, at the end of the sky bridge
const CEN=MEADOW_POLYGON.reduce((a,p)=>({x:a.x+p.x/MEADOW_POLYGON.length,y:a.y+p.y/MEADOW_POLYGON.length}),{x:0,y:0});
const STREAM=[[SPRING.x,SPRING.y],[990,-560],[925,-200],[1030,200],[960,620],[1005,1060],[1015,1200],[1040,1570]];
const CLIFF=170;

// ---- Shapes ----
// Distance from the island centre to the walkable edge along an angle (the polygon is convex).
function radial(a){const ux=Math.cos(a),uy=Math.sin(a);let best=Infinity;const P=MEADOW_POLYGON;
 for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],ex=q.x-p.x,ey=q.y-p.y,den=ux*ey-uy*ex;if(Math.abs(den)<1e-9)continue;
  const t=((p.x-CEN.x)*ey-(p.y-CEN.y)*ex)/den,s=((p.x-CEN.x)*uy-(p.y-CEN.y)*ux)/den;if(t>0&&s>=0&&s<=1)best=Math.min(best,t);}
 return best;}
const RIM=Array.from({length:180},(_,i)=>{const a=i/180*TAU;return{a,r:radial(a)};});
function rimPoint(i,grow,dy=0){const {a,r}=RIM[(i+RIM.length)%RIM.length],g=grow+18*Math.sin(i*.9)+11*Math.sin(i*2.3+1);return[CEN.x+Math.cos(a)*(r+g),CEN.y+Math.sin(a)*(r+g)+dy];}
function rimPath(c,grow,dy=0){c.beginPath();const n=RIM.length,pts=RIM.map((_,i)=>rimPoint(i,grow,dy));
 const mid=i=>{const a=pts[i%n],b=pts[(i+1)%n];return[(a[0]+b[0])/2,(a[1]+b[1])/2];};c.moveTo(...mid(n-1));for(let i=0;i<n;i++)c.quadraticCurveTo(pts[i][0],pts[i][1],...mid(i));c.closePath();}
function smooth(c,pts){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];c.quadraticCurveTo(pts[i][0],pts[i][1],...m);}c.lineTo(...pts.at(-1));}
// Dirt roads: a main road from the gate through the habitats by level, and side roads to the others.
const at=id=>H[id]?[H[id].x,H[id].y]:null;
const [garden,watch,lookout]=MEADOW_DISCOVERIES;
const coords=({x,y})=>[x,y];
const ROUTES=[[[GATE.x,GATE.y],[MEADOW_ENTRY.x,MEADOW_ENTRY.y],at('slime'),at('runner'),at('bramble'),at('brute'),[MEADOW_FOREST_GATE.x,MEADOW_FOREST_GATE.y]],
 [at('slime'),[-820,360],at('west-slime')],[at('runner'),[-290,-210],at('north-bramble')],
 [at('west-slime'),[-1190,285],coords(garden)],[at('north-bramble'),[-590,-865],coords(watch)],
 [at('bramble'),[795,415],[1050,422],coords(lookout),[1340,-205],[MEADOW_FOREST_GATE.x,MEADOW_FOREST_GATE.y]]].map(r=>r.filter(Boolean)).filter(r=>r.length>1);
function sampleCurve(pts,step=24){const out=[];const quad=(a,b,c,t)=>[(1-t)**2*a[0]+2*(1-t)*t*b[0]+t*t*c[0],(1-t)**2*a[1]+2*(1-t)*t*b[1]+t*t*c[1]];
 let from=pts[0];for(let i=1;i<pts.length-1;i++){const to=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2],n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/step);for(let k=0;k<n;k++)out.push(quad(from,pts[i],to,k/n));from=to;}
 const last=pts.at(-1),n=Math.ceil(Math.hypot(last[0]-from[0],last[1]-from[1])/step);for(let k=0;k<=n;k++)out.push([from[0]+(last[0]-from[0])*k/n,from[1]+(last[1]-from[1])*k/n]);return out;}
// A Catmull-Rom curve through every point, so roads reach each habitat.
function through(pts,step=20){const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
 for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);}}out.push(pts.at(-1));return out;}
const ROAD_LINES=ROUTES.map(r=>through(r)),ROAD=ROAD_LINES.flat(),WATER=sampleCurve(STREAM);
function polyline(c,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));}
const near=(pts,x,y,d)=>pts.some(([px,py])=>Math.hypot(px-x,py-y)<d);
function inside(x,y,m=0){const P=MEADOW_POLYGON;return P.every((a,i)=>{const b=P[(i+1)%P.length],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);return(x-a.x)*(dy/l)+(y-a.y)*(-dx/l)<-m;});}

// ---- Ground (cached) ----
function sky(c){const g=c.createLinearGradient(0,-2200,0,2200);g.addColorStop(0,'#7ec4ff');g.addColorStop(.55,'#b9e1ff');g.addColorStop(1,'#e6f5ff');c.fillStyle=g;c.fillRect(-2400,-2400,4800,4800);
 for(let i=0;i<170;i++){const x=-2400+rnd(i+500)*4800,y=-2400+rnd(i+640)*4800;for(let k=0;k<5;k++)oval(c,x+k*34-60,y+Math.sin(k)*10,46+rnd(i+k)*30,22+rnd(i*2+k)*10,'#ffffffcc');}
 for(const[x,y,s]of[[1700,-1500,1],[1750,1350,.8],[-1750,-1450,.75],[1600,-200,.55]]){c.save();c.translate(x,y);c.scale(s,s);poly(c,[[-90,0],[90,0],[40,90],[-30,110]],'#8a6b52','#5a4434',3);oval(c,0,0,95,30,C.grass);drawMeadowTree(c,.55,'green',x+y);c.restore();}}
function farLumina(c){c.save();c.translate(FAR.x,FAR.y);c.globalAlpha=.78;
 poly(c,[[-330,0],[330,0],[190,150],[40,230],[-150,170]],'#a58d78','#7a6250',3);oval(c,0,0,340,95,'#86c96c');
 for(const[x,h,w]of[[-170,150,44],[-60,250,56],[70,190,48],[180,130,40]]){rr(c,x-w/2,-h,w,h,6,'#f3f6fb','#9aa8c2',2);poly(c,[[x-w/2-8,-h],[x+w/2+8,-h],[x,-h-w*1.4]],C.roof,C.roofDark,2);}
 glow(c,-60,-330,90,'rgba(140,240,255,.6)');poly(c,[[-60,-390],[-38,-330],[-60,-270],[-82,-330]],C.crystal,C.crystalDeep,3);c.restore();}
function cliff(c){rimPath(c,140,CLIFF);c.fillStyle='#6f5848';c.fill();rimPath(c,140,CLIFF*.55);c.fillStyle='#937660';c.fill();
 c.save();rimPath(c,140,CLIFF);c.clip();for(let i=0;i<12;i++){const y=CEN.y+i*130-700;c.strokeStyle='#5a463822';c.lineWidth=7;c.beginPath();for(let x=-1800;x<=1800;x+=60)c.lineTo(x,y+Math.sin(x*.01+i)*14+(i%3)*10);c.stroke();}c.restore();
 for(let i=0;i<RIM.length;i+=3){const s=Math.sin(RIM[i].a);if(s<.15)continue;const[x,y]=rimPoint(i,138,CLIFF-6),l=50+rnd(i)*90;
  if(i%2)poly(c,[[x-14,y],[x+14,y],[x+2,y+l]],C.crystal,C.crystalDeep,2);else{poly(c,[[x-16,y],[x+16,y],[x,y+l*.7]],'#6f5848','#4d3c30',2);line(c,x+8,y,x+12+Math.sin(i)*8,y+l*.9,'#5a7f3c',3);}}}
function waterfall(c){const[x0,y0]=STREAM.at(-1),top=y0-40;const g=c.createLinearGradient(0,top,0,top+CLIFF+520);g.addColorStop(0,'#c8f4ffee');g.addColorStop(.4,'#bdefffcc');g.addColorStop(1,'#bdefff00');c.fillStyle=g;c.fillRect(x0-44,top,88,CLIFF+520);
 for(let k=0;k<7;k++)line(c,x0-34+k*11,top,x0-34+k*11,top+CLIFF+120+rnd(k+9)*160,'#ffffffaa',3);for(let k=0;k<6;k++)oval(c,x0-50+k*20,top+CLIFF+40,22,12,'#ffffff66');}
function grassTop(c){rimPath(c,140);const g=c.createLinearGradient(0,-1300,0,1400);g.addColorStop(0,'#6cb45a');g.addColorStop(.5,'#84c765');g.addColorStop(1,'#78bd5f');c.fillStyle=g;c.fill();
 c.save();rimPath(c,140);c.clip();
 for(let i=0;i<70;i++){const x=-1500+rnd(i+70)*3000,y=-1300+rnd(i+170)*2700;oval(c,x,y,120+rnd(i)*160,60+rnd(i+2)*80,i%2?'#9fd97a26':'#4f9b4c22');}
 for(let i=0;i<4200;i++){const x=-1500+rnd(i)*3000,y=-1300+rnd(i+77)*2700;oval(c,x,y,6+rnd(i+3)*16,2.5+rnd(i+5)*5,i%3?'#b4e68530':'#3f8a4430');}
 for(let i=0;i<900;i++){const x=-1500+rnd(i+4000)*3000,y=-1300+rnd(i+5000)*2700;line(c,x,y,x-3+rnd(i)*6,y-9-rnd(i+1)*6,i%2?'#4e9b4f88':'#9fd97a88',2);}
 c.restore();
 // A soft lip of light grass along the rim.
 rimPath(c,140);c.strokeStyle='#a8dc7a';c.lineWidth=8;c.stroke();}
function flower(c,x,y,col,s=1){for(let k=0;k<5;k++){const a=k/5*TAU;oval(c,x+Math.cos(a)*3*s,y+Math.sin(a)*2.4*s,2.6*s,2.2*s,col);}oval(c,x,y,1.8*s,1.6*s,'#ffe48a');}
function flowerField(c){const cols=['#ff8fb8','#ffd34f','#b892ff','#ffffff','#ff9d5c'];
 for(let i=0;i<14;i++){const a=rnd(i+900)*TAU,d=rnd(i+930)*300,x=FIELD.x+Math.cos(a)*d*1.3,y=FIELD.y+Math.sin(a)*d*.8;oval(c,x,y,90+rnd(i)*60,50+rnd(i+1)*30,['#f7b6d222','#ffe58a22','#cdb5ff22'][i%3]);}
 for(let i=0;i<1500;i++){const a=rnd(i+1000)*TAU,d=Math.sqrt(rnd(i+3000))*430,x=FIELD.x+Math.cos(a)*d*1.35,y=FIELD.y+Math.sin(a)*d*.85;if(near(ROAD,x,y,46))continue;
  const patch=Math.floor((Math.sin(x*.008)+Math.cos(y*.011)+2)*1.25)%cols.length;line(c,x,y+6,x,y,'#3f8a44',1.5);flower(c,x,y,cols[patch],.8+rnd(i)*.5);}
 // Scattered flowers across the whole island.
 for(let i=0;i<700;i++){const x=-1350+rnd(i+6000)*2700,y=-1200+rnd(i+6500)*2600;if(!inside(x,y,10)||near(ROAD,x,y,40)||near(WATER,x,y,40))continue;flower(c,x,y,cols[i%cols.length],.7);}}
function forestFloor(c,FOREST){const g=c.createRadialGradient(FOREST.x,FOREST.y,60,FOREST.x,FOREST.y,560);g.addColorStop(0,'#3f7f4400');g.addColorStop(.35,'#3f7f4466');g.addColorStop(1,'#3f7f4400');c.fillStyle=g;c.fillRect(FOREST.x-600,FOREST.y-600,1200,1200);
 for(let i=0;i<500;i++){const a=rnd(i+7000)*TAU,d=180+rnd(i+7100)*330,x=FOREST.x+Math.cos(a)*d*1.25,y=FOREST.y+Math.sin(a)*d*.85;oval(c,x,y,5,3,['#c48a3a','#a86b2a','#5f8f3a','#d8a54a'][i%4]+'aa');}
 for(const[dx,dy,r]of[[-250,160,1],[230,-170,.8]]){c.save();c.translate(FOREST.x+dx,FOREST.y+dy);c.rotate(-.3);rr(c,-60*r,-12*r,120*r,24*r,12*r,'#7a5638','#4d3422',2);oval(c,60*r,0,10*r,12*r,'#c49a6c');oval(c,-20*r,-12*r,16,6,'#6fae5a');c.restore();}
 // Mushrooms.
 for(let i=0;i<16;i++){const a=rnd(i+7300)*TAU,d=170+rnd(i+7400)*120,x=FOREST.x+Math.cos(a)*d*1.2,y=FOREST.y+Math.sin(a)*d*.8;if(near(ROAD,x,y,40))continue;rr(c,x-2,y-8,4,9,2,'#f4ead8');oval(c,x,y-9,7,4.5,i%3?'#e35a5a':'#f0b44a');oval(c,x-2,y-10,1.5,1.2,'#fff');}}
function ruinsFloor(c){const {x,y}=RUINS;oval(c,x,y+6,330,210,'#8c9686');oval(c,x,y,320,200,'#c9cfc8');
 c.save();c.beginPath();c.ellipse(x,y,318,198,0,0,TAU);c.clip();
 for(let row=-5;row<=5;row++)for(let col=-8;col<=8;col++){const i=(row+5)*17+col+8,tx=x+col*40+(row%2?20:0),ty=y+row*38;if(rnd(i+8000)<.16){oval(c,tx+18,ty+16,18,12,'#7fbf62');continue;}
  rr(c,tx,ty,38,36,4,rnd(i+8100)<.5?'#dfe3dc':'#d3d8d0','#a7aea4',1.5);if(rnd(i+8200)<.2)oval(c,tx+6+rnd(i)*24,ty+30,10,4,'#6fae5a');if(rnd(i+8300)<.15)line(c,tx+8,ty+6,tx+26,ty+24,'#9aa198',1.5);}
 c.restore();
 // Rune circle.
 c.strokeStyle='#7fe3ff';c.lineWidth=4;c.beginPath();c.ellipse(x,y,150,95,0,0,TAU);c.stroke();c.lineWidth=2;c.beginPath();c.ellipse(x,y,112,70,0,0,TAU);c.stroke();
 for(let i=0;i<10;i++){const a=i/10*TAU;text(c,'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾ'[i],x+Math.cos(a)*131,y+Math.sin(a)*82.5,16,'#5fcbe8');}
 // Fallen blocks.
 for(const[dx,dy,w,a]of[[-250,90,70,.3],[260,40,56,-.4],[-120,-150,48,.8],[200,150,40,.1]]){c.save();c.translate(x+dx,y+dy);c.rotate(a);rr(c,-w/2,-w*.3,w,w*.6,5,'#e6e9e4','#8a9288',2);oval(c,-w*.2,-w*.3,w*.25,5,'#6fae5a');c.restore();}}
function pond(c){const {x,y,rx,ry}=POND;oval(c,x,y+6,rx+26,ry+22,'#d8c48e');oval(c,x,y,rx+14,ry+12,'#bfae7c');
 const g=c.createRadialGradient(x,y,10,x,y,rx);g.addColorStop(0,'#3aa8d8');g.addColorStop(1,'#6ad6f2');c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
 oval(c,x-50,y-30,70,12,'#ffffff40');
 for(let i=0;i<9;i++){const a=rnd(i+8500)*TAU,d=.25+rnd(i+8600)*.6,px=x+Math.cos(a)*rx*d,py=y+Math.sin(a)*ry*d;c.fillStyle='#4fae55';c.beginPath();c.ellipse(px,py,18,11,0,.3,TAU-.1);c.lineTo(px,py);c.fill();c.strokeStyle='#2f7d3c';c.lineWidth=1.5;c.stroke();if(i%3===0){flower(c,px+4,py-3,'#ff9ec8',1.4);}}
 for(let i=0;i<26;i++){const a=i/26*TAU,px=x+Math.cos(a)*(rx+6),py=y+Math.sin(a)*(ry+6);if(Math.sin(a)>.4)continue;for(let k=0;k<3;k++)line(c,px+k*4-4,py,px+k*5-6,py-22-rnd(i+k)*12,'#4b8f3e',2.5);if(i%4===0)rr(c,px-2,py-30,4,12,2,'#7a5034');}
 for(const[dx,dy]of[[-230,-10],[-200,40],[-168,80]])oval(c,x+dx,y+dy,16,9,'#c9c2b2');}
function stream(c){smooth(c,STREAM);c.lineCap='round';c.lineJoin='round';c.strokeStyle='#c9b98a';c.lineWidth=78;c.stroke();c.strokeStyle=C.waterDeep;c.lineWidth=60;c.stroke();c.strokeStyle=C.water;c.lineWidth=44;c.stroke();
 for(let i=0;i<WATER.length;i+=4){const[x,y]=WATER[i];line(c,x-8,y,x+8,y+2,'#ffffff88',2);}
 // The spring: a little crystal pool where the stream begins.
 oval(c,SPRING.x,SPRING.y+6,96,56,'#c9b98a');oval(c,SPRING.x,SPRING.y,84,48,C.waterDeep);oval(c,SPRING.x,SPRING.y-4,70,38,C.water);
 for(let i=0;i<7;i++){const a=i/7*TAU;oval(c,SPRING.x+Math.cos(a)*94,SPRING.y+Math.sin(a)*54,16,10,'#b8c0c8');}
 // Stepping stones.
 for(const k of[22,23,24]){const[x,y]=WATER[Math.min(WATER.length-1,k*2)];oval(c,x-22,y,13,8,'#d8dde2');oval(c,x+20,y+4,12,7,'#d8dde2');}}
function farm(c){const {x,y,w,h}=FARM;rr(c,x-w/2-10,y-h/2-10,w+20,h+20,14,'#a98a5c');
 for(let r=0;r<6;r++){const ry=y-h/2+16+r*36;rr(c,x-w/2,ry,w,26,10,'#8a6a42');for(let k=0;k<9;k++){const cx=x-w/2+20+k*36;oval(c,cx,ry+8,10,8,r%2?'#6fbf4f':'#8fd35f');if(r%2===0)oval(c,cx+2,ry+3,4,4,'#ff9d3c');}}
 for(let k=0;k<=12;k++){const fx=x-w/2-18+k*(w+36)/12;rr(c,fx-3,y+h/2+6,6,22,2,C.wood,C.woodDark,1.5);rr(c,fx-3,y-h/2-36,6,22,2,C.wood,C.woodDark,1.5);}
 line(c,x-w/2-18,y+h/2+12,x+w/2+18,y+h/2+12,C.wood,4);line(c,x-w/2-18,y-h/2-30,x+w/2+18,y-h/2-30,C.wood,4);}
function road(c){c.lineCap='round';c.lineJoin='round';for(const[w,col]of[[70,'#b0925f'],[58,'#dcc28a'],[40,'#e8d4a2']])for(const[i,r]of ROAD_LINES.entries()){polyline(c,r);c.strokeStyle=col;c.lineWidth=i?w*.8:w;c.stroke();}
 for(let i=0;i<ROAD.length;i++){const[x,y]=ROAD[i];for(let k=0;k<2;k++){const ox=(rnd(i*3+k)-.5)*44,oy=(rnd(i*5+k)-.5)*30;oval(c,x+ox,y+oy,3+rnd(i+k)*3,2+rnd(i+k+1)*2,'#bda673');}}}
function bridge(c){c.save();c.translate(GATE.x,GATE.y+20);c.rotate(Math.atan2(BRIDGE.y,BRIDGE.x)-Math.PI/2);const L=760;
 rr(c,-70,0,140,L,10,'#9aa6bc');rr(c,-62,0,124,L,8,'#eef1f6');for(let y=18;y<L;y+=34)line(c,-58,y,58,y,'#cfd6e2',3);
 for(const s of[-1,1]){rr(c,s*66-6,0,12,L,5,C.stoneShade,C.stoneDark,2);for(let y=60;y<L;y+=160){rr(c,s*66-9,y,18,26,4,C.stone,C.stoneDark,2);glow(c,s*66,y-14,30,'rgba(140,240,255,.55)');oval(c,s*66,y-6,7,7,C.crystal);}}
 c.restore();}
// Bushes and rocks along the walkable edge, so the invisible wall reads as a hedge.
function hedge(c){const P=MEADOW_POLYGON;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],len=Math.hypot(b.x-a.x,b.y-a.y),nx=(b.y-a.y)/len,ny=-(b.x-a.x)/len;
  for(let d=20;d<len;d+=46){const k=i*97+d,x=a.x+(b.x-a.x)*d/len+nx*(30+rnd(k)*18),y=a.y+(b.y-a.y)*d/len+ny*(30+rnd(k)*18);if(Math.hypot(x-GATE.x,y-GATE.y)<170)continue;
   if(rnd(k+1)<.22){oval(c,x,y+6,24,10,'#1c2c4a33');oval(c,x,y,22,15,'#b3b9b0');oval(c,x-5,y-5,12,6,'#d9ddd6');}
   else{oval(c,x,y+8,30,10,'#1c2c4a2a');oval(c,x-14,y,20,17,'#3f8f4c');oval(c,x+12,y-2,22,18,'#4fa55a');oval(c,x,y-10,18,14,'#6cc070');if(rnd(k+2)<.3)flower(c,x+4,y-12,['#ff8fb8','#ffffff','#ffd34f'][i%3]);}}}}
function discoveryGround(c){
 for(const {x,y,kind} of MEADOW_DISCOVERIES){
  oval(c,x,y+4,166,100,kind==='garden'?'#83ab5f':'#94b678');
  oval(c,x,y,122,72,kind==='garden'?'#b2bd77':'#c2c293');
  if(kind==='garden'){
   for(const side of [-1,1])for(let i=0;i<5;i++){
    const py=y-44+i*20,px=x+side*82;
    rr(c,px-29,py-8,58,15,5,'#796347');
    for(let j=0;j<5;j++)flower(c,px-21+j*10,py-2,j%2?'#fff3c8':'#dd9eda');
   }
  }else{
   for(let i=0;i<11;i++){
    const a=i/11*TAU;
    oval(c,x+Math.cos(a)*121,y+Math.sin(a)*71,12,7,i%2?'#a6a69a':'#d0c7aa');
   }
  }
 }
}

function ground(c){sky(c);farLumina(c);cliff(c);waterfall(c);grassTop(c);
 c.save();rimPath(c,140);c.clip();c.globalAlpha=.34;paintRegionSurface(c,'meadow');c.restore();
 for(const f of WOODS)forestFloor(c,f);ruinsFloor(c);flowerField(c);farm(c);pond(c);stream(c);road(c);discoveryGround(c);hedge(c);bridge(c);}
const CHUNK=1024,chunks=new Map();
function chunkAt(cx,cy){const key=cx+','+cy;let cv=chunks.get(key);if(!cv){cv=document.createElement('canvas');cv.width=cv.height=CHUNK+4;const g=cv.getContext('2d');g.translate(-cx*CHUNK+2,-cy*CHUNK+2);ground(g);chunks.set(key,cv);}return cv;}

// ---- Props (sorted with the actors) ----
function pillar(c,h,broken){oval(c,0,4,36,11,'#1c2c4a33');rr(c,-30,-14,60,18,4,'#d9ddd6','#7f8a80',2);rr(c,-20,-h,40,h-10,4,'#eef0ec','#7f8a80',2);
 for(const x of[-10,0,10])line(c,x,-h+10,x,-18,'#cdd3cb',3);
 if(broken)poly(c,[[-21,-h],[-12,-h-20],[-2,-h-8],[8,-h-26],[21,-h]],'#eef0ec','#7f8a80',2);else{rr(c,-27,-h-16,54,16,4,'#d9ddd6','#7f8a80',2);crystalTip(c,0,-h-18,.5);}
 oval(c,-14,-16,14,6,'#6fae5a');oval(c,12,-h*.55,6,12,'#6fae5acc');line(c,-8,-h*.7,4,-h*.5,'#a9b0a6',2);}
function arch(c){for(const s of[-1,1]){c.save();c.translate(s*110,0);pillar(c,190,false);c.restore();}
 rr(c,-150,-236,300,40,8,'#e2e6df','#7f8a80',3);for(let i=0;i<7;i++)text(c,'ᚠᚢᚦᚨᚱᚲᚷ'[i],-108+i*36,-216,18,'#5fcbe8');crystalTip(c,0,-240,.9);
 poly(c,[[-150,-236],[-120,-262],[-60,-246]],'#e2e6df','#7f8a80',2);}
function crystals(c,s=1){c.save();c.scale(s,s);oval(c,0,4,40,12,'#1c2c4a33');glow(c,0,-40,70,'rgba(140,240,255,.5)');
 for(const[x,h,w]of[[-22,60,14],[0,90,18],[22,50,12],[-8,40,10]])poly(c,[[x-w,0],[x-w*.7,-h*.75],[x,-h],[x+w*.7,-h*.75],[x+w,0]],C.crystal,C.crystalDeep,2.5);
 poly(c,[[-2,-80],[4,-62],[-4,-50]],'#ffffffcc');c.restore();}
function millTower(c){oval(c,0,6,70,18,'#1c2c4a33');poly(c,[[-48,0],[-34,-150],[34,-150],[48,0]],'#efe3c8','#8f7a5a',3);
 for(let y=-130;y<0;y+=26)line(c,-44+(-y)*.09,y,44-(-y)*.09,y,'#d9c9a6',2);rr(c,-14,-48,28,48,[14,14,0,0],C.wood,C.woodDark,2);rr(c,-9,-108,18,20,[9,9,2,2],C.glass,C.woodDark,2);
 poly(c,[[-46,-146],[0,-214],[46,-146]],'#d9555f','#8c2f37',3);oval(c,0,-160,11,11,'#bd9159');}
function blades(c,x,y,t){c.save();c.translate(x,y-160);c.rotate(t*.6);for(let i=0;i<4;i++){c.rotate(TAU/4);rr(c,-3,-110,6,112,2,'#5d4e3f');rr(c,4,-106,24,70,2,'#f4ead0','#9f8a64',1.5);line(c,4,-80,28,-80,'#9f8a64',1);line(c,4,-58,28,-58,'#9f8a64',1);}oval(c,0,0,10,10,'#8f6a42');c.restore();}
function hay(c){oval(c,0,4,46,13,'#1c2c4a33');c.fillStyle='#e8c25a';c.beginPath();c.ellipse(0,-22,44,30,0,Math.PI,0);c.lineTo(44,0);c.lineTo(-44,0);c.closePath();c.fill();c.strokeStyle='#a9852e';c.lineWidth=2;c.stroke();for(let i=-3;i<=3;i++)line(c,i*11,-2,i*9,-44+Math.abs(i)*4,'#c99f3e',2);}
function scarecrow(c){oval(c,0,4,26,8,'#1c2c4a33');rr(c,-4,-110,8,114,3,C.wood,C.woodDark,2);rr(c,-46,-86,92,8,3,C.wood,C.woodDark,2);poly(c,[[-30,-88],[30,-88],[22,-40],[-22,-40]],'#5b8fd9','#2f5aa0',2);
 oval(c,0,-112,18,18,'#f0d9a8');poly(c,[[-30,-120],[30,-120],[0,-150]],'#d9b45a','#9a7a2e',2);oval(c,-6,-112,2.5,2.5,'#333');oval(c,6,-112,2.5,2.5,'#333');for(const s of[-1,1])line(c,s*46,-82,s*54,-72,'#e8c25a',3);}
function signpost(c){oval(c,0,4,22,7,'#1c2c4a33');rr(c,-4,-92,8,96,3,C.wood,C.woodDark,2);
 for(const[y,dir,label]of[[-84,1,'ทุ่งดอกไม้'],[-58,-1,'เมือง'],[-32,1,'สระสไลม์']]){c.save();c.translate(0,y);c.scale(dir,1);poly(c,[[4,-10],[76,-10],[90,0],[76,10],[4,10]],'#c49a6c',C.woodDark,2);c.restore();c.font='bold 12px "Noto Sans Thai",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#4a2f18';c.fillText(label,dir*46,y);}}

function discoveryProp(c,kind){
 if(kind==='garden'){
  for(const x of [-74,74]){
   rr(c,x-8,-65,16,69,3,'#956541','#70553a',2);
   poly(c,[[x-8,-61],[x,-77],[x+8,-61]],'#d7b87b','#70553a',2);
  }
  rr(c,-85,-78,170,16,4,'#58744d','#3c5d48',2);
  for(let i=0;i<10;i++)flower(c,-65+i*14,-76+Math.sin(i)*4,i%2?'#ead2e6':'#fff2a3');
  rr(c,-28,-19,56,23,4,'#a67a4e','#735b40',2);
 }else if(kind==='watch'){
  for(const x of [-44,44]){
   poly(c,[[x-9,6],[x-5,-105],[x+8,-105],[x+12,6]],'#88684c','#5d4a3d',2.3);
  }
  line(c,-46,-81,45,-12,'#9b7653',8);line(c,44,-81,-45,-12,'#9b7653',8);
  rr(c,-57,-118,114,20,5,'#bb9b69','#705941',2);
  poly(c,[[-68,-121],[-9,-174],[53,-155],[69,-121]],'#6078a0','#405775',3);
  poly(c,[[-70,-121],[-9,-174],[12,-152],[-28,-121]],'#7f9cbd');
  for(let i=0;i<5;i++)line(c,-49,-122-i*7,57-i*7,-122-i*7,'#b5c7dc73',1.5);
 }else{
  rr(c,-53,-13,106,21,5,'#adb1a6','#71827b',2);
  poly(c,[[-36,-12],[-31,-68],[-15,-99],[15,-105],[35,-71],[37,-12]],'#778e9b','#526e7a',2.5);
  poly(c,[[-31,-68],[-15,-99],[15,-105],[22,-80],[-9,-58]],'#a7c2c5');
  crystalTip(c,0,-74,.54);
  glow(c,0,-52,39,'rgba(131,230,255,.33)');
 }
}

let props;
function add(list,x,y,w,h,draw,live){list.push({x,y,w,h,spr:sprite(w,h+40,w/2,h+20,draw),live});}
function buildProps(){const list=[];
 for(const mark of MEADOW_DISCOVERIES)add(list,mark.x,mark.y,210,195,c=>discoveryProp(c,mark.kind));
 const ok=(x,y,m=70)=>MEADOW_DISCOVERIES.every(mark=>Math.hypot(x-mark.x,y-mark.y)>158)&&!near(ROAD,x,y,m)&&!near(WATER,x,y,60)&&MEADOW_HABITATS.every(h=>Math.hypot(x-h.x,y-h.y)>(h.spread||110)+(h.type==='bramble'?110:70))&&Math.hypot(x-POND.x,(y-POND.y)*1.6)>POND.rx+50&&Math.hypot(x-GATE.x,y-GATE.y)>200&&!(Math.abs(x-FARM.x)<FARM.w/2+60&&Math.abs(y-FARM.y)<FARM.h/2+70)&&Math.hypot(x-MILL.x,y-MILL.y)>110&&Math.hypot(x-SPRING.x,y-SPRING.y)>140&&Math.hypot((x-RUINS.x)/1.5,y-RUINS.y)>220;
 const kinds=['pine','green','pineDark','blossom'];
 const plant=(x,y,kind,k)=>add(list,x,y,175*k,212*k,c=>drawMeadowTree(c,k,kind,x+y));
 // The bramble wood: a ring of trees around the habitat with a gap where the road comes in.
 for(const[j,f]of WOODS.entries())for(let i=0;i<46;i++){const a=rnd(i+9000+j*50)*TAU,d=230+rnd(i+9100+j*50)*(j?190:260),x=f.x+Math.cos(a)*d*1.3,y=f.y+Math.sin(a)*d*.9;if(!inside(x,y,-40)||!ok(x,y,80))continue;plant(x,y,i%3?'pineDark':'green',.8+rnd(i+9200)*.4);}
 // A tree line around the island rim, just outside the walkable edge.
 for(let i=0;i<RIM.length;i+=2){const s=Math.sin(RIM[i].a);if(s>.55)continue;const[x,y]=rimPoint(i,40+rnd(i+9300)*70);if(!ok(x,y,90))continue;plant(x,y,kinds[(i*7)%4],.75+rnd(i+9400)*.45);}
 // Scattered groves inside.
 for(let i=0;i<70;i++){const x=-1570+rnd(i+9500)*3140,y=-1430+rnd(i+9600)*3060;if(!inside(x,y,40)||!ok(x,y,110))continue;if(list.some(p=>Math.hypot(p.x-x,p.y-y)<170))continue;plant(x,y,kinds[i%4],.7+rnd(i+9700)*.35);}
 // New side trails have their own groves, clear of the discovery interaction points.
 for(const [mark,kind] of [[garden,'blossom'],[watch,'pine'],[lookout,'green']]){
  for(const [dx,dy,k] of [[-165,-74,.87],[150,-142,.82],[141,150,.72],[-123,155,.79]]){
   const x=mark.x+dx,y=mark.y+dy;
   if(inside(x,y,42)&&ok(x,y,70))plant(x,y,kind,k);
  }
 }
 // Blossom trees by the pond.
 for(const[dx,dy]of[[150,-110],[230,40],[-40,-130]])plant(POND.x+dx,POND.y+dy,'blossom',.8);
 // Ruins: a broken ring of pillars, the arch behind and crystals.
 for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.62+Math.PI,x=RUINS.x+Math.cos(a)*270,y=RUINS.y+Math.sin(a)*165;if(near(ROAD,x,y,60))continue;const h=110+rnd(i+9800)*90,broken=i%3!==1;add(list,x,y,90,h+40,c=>pillar(c,h,broken));}
 add(list,RUINS.x,RUINS.y-190,340,300,arch);
 for(const[dx,dy,s]of[[-330,-60,.9],[340,-110,1.1],[200,190,.7],[-220,170,.8]])add(list,RUINS.x+dx,RUINS.y+dy,120*s,130*s,c=>crystals(c,s));
 // Farm.
 add(list,MILL.x,MILL.y,150,240,millTower,(c,t)=>blades(c,MILL.x,MILL.y,t));
 for(const[dx,dy]of[[230,-60],[260,40],[-60,170]])add(list,FARM.x+dx,FARM.y+dy,100,70,hay);
 add(list,FARM.x+40,FARM.y-10,120,160,scarecrow);
 // A signpost marks the trail just inside the gate.
 add(list,MEADOW_ENTRY.x+90,MEADOW_ENTRY.y-30,200,110,signpost);
 return list.sort((a,b)=>a.y-b.y);}

// ---- Animated details over the cached ground ----
function live(c,t){
 // Waterfall streaks and spray.
 const[wx,wy]=STREAM.at(-1);for(let k=0;k<8;k++){const q=(t*1.4+k/8)%1;line(c,wx-32+k*9,wy-30+q*(CLIFF+200),wx-32+k*9,wy+q*(CLIFF+200),'#ffffffb0',3);}
 for(let k=0;k<5;k++)oval(c,wx-46+k*23,wy+CLIFF-10+Math.sin(t*3+k)*4,18,9,'#ffffff55');
 // Stream sparkles drifting downstream.
 for(let i=0;i<14;i++){const q=(t*.08+i/14)%1,[x,y]=WATER[Math.floor(q*(WATER.length-1))];oval(c,x+Math.sin(i)*12,y,4,2,'#ffffffcc');}
 // Pond ripples.
 for(let i=0;i<3;i++){const q=(t*.4+i/3)%1;c.strokeStyle=`rgba(255,255,255,${.5*(1-q)})`;c.lineWidth=2;c.beginPath();c.ellipse(POND.x-40+i*40,POND.y+i*12-10,10+q*40,5+q*20,0,0,TAU);c.stroke();}
 // The rune circle breathes.
 c.save();c.globalAlpha=.25+.2*Math.sin(t*1.8);glow(c,RUINS.x,RUINS.y,170,'rgba(140,240,255,.7)');c.restore();
 // Fireflies in the wood, butterflies over the flowers.
 for(let i=0;i<16;i++){const a=t*.3+i*1.7,x=FOREST.x+Math.cos(a+i)*(180+i*14)*1.2,y=FOREST.y+Math.sin(a*1.3+i)*(120+i*8),on=.5+.5*Math.sin(t*3+i*2);glow(c,x,y,10,`rgba(255,250,170,${on*.8})`);}
 for(let i=0;i<7;i++){const a=t*.5+i*2.1,x=FIELD.x+Math.cos(a)*(120+i*30),y=FIELD.y-20+Math.sin(a*1.7)*(70+i*10),f=Math.abs(Math.sin(t*12+i))*5+1,col=['#ffd34f','#ff8fb8','#b892ff','#ffffff'][i%4];oval(c,x-f,y,f,4,col);oval(c,x+f,y,f,4,col);}
 // Clouds drifting under the island.
 for(let i=0;i<4;i++){const x=((t*14+i*900)%4400)-2200,y=1500+i*80;for(let k=0;k<4;k++)oval(c,x+k*40,y+Math.sin(k)*8,50,22,'#ffffffaa');}}

export function drawMeadow(c,time){
 if(typeof document==='undefined')return;
 const m=c.getTransform().inverse(),W=c.canvas.width,Hh=c.canvas.height,pts=[[0,0],[W,0],[0,Hh],[W,Hh]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m));
 const x0=Math.floor(Math.min(...pts.map(p=>p.x))/CHUNK),x1=Math.floor(Math.max(...pts.map(p=>p.x))/CHUNK),y0=Math.floor(Math.min(...pts.map(p=>p.y))/CHUNK),y1=Math.floor(Math.max(...pts.map(p=>p.y))/CHUNK);
 for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++)c.drawImage(chunkAt(cx,cy),cx*CHUNK-2,cy*CHUNK-2);
 live(c,time);}
// Tall scenery inside a view box, sorted by foot y.
export function meadowProps(left,right,top,bottom){
 if(typeof document==='undefined')return [];props??=buildProps();
 return props.filter(p=>p.x+p.w/2>left&&p.x-p.w/2<right&&p.y>top&&p.y-p.h<bottom);}
// fade thins a prop while someone stands behind it.
export function drawMeadowProp(c,p,time,fade=false){if(fade){c.save();c.globalAlpha=.42;}p.spr.draw(c,p.x,p.y);p.live?.(c,time);if(fade)c.restore();}
