// Floating-island scenery shared by every field drawn on ARENA_POLYGON (the twilight forest,
// the bone valley and the frontier). Same idea as Green Meadow: a sky backdrop, a cliff under a
// wobbly rim, a textured top, a hedge along the walkable edge and a tree line around the rim.
// Flat parts are painted once into 1024-px chunks; tall parts are cached sprites sorted with actors.
import {drawMeadowTree} from './meadow-tree-art.js';
import {ARENA_POLYGON} from './arena.js';
import {rnd,oval,poly,rr,line,glow,sprite} from './town-art.js';

const TAU=Math.PI*2,GROW=135,CLIFF=175;
const GATES=[{x:-910,y:975},{x:865,y:-690}];
const reducedMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;

export function createIslandRim(polygon,{grow=GROW,depth=CLIFF,roughness=1,fall,fallLength,bounds,portals,detail=true}={}){
 const center=polygon.reduce((a,p)=>({x:a.x+p.x/polygon.length,y:a.y+p.y/polygon.length}),{x:0,y:0});
 const rim=Array.from({length:180},(_,i)=>{
  const a=i/180*TAU,ux=Math.cos(a),uy=Math.sin(a);
  let r=Infinity;
  for(let j=0;j<polygon.length;j++){
   const p=polygon[j],q=polygon[(j+1)%polygon.length],ex=q.x-p.x,ey=q.y-p.y,den=ux*ey-uy*ex;
   if(Math.abs(den)<1e-9)continue;
   const t=((p.x-center.x)*ey-(p.y-center.y)*ex)/den,u=((p.x-center.x)*uy-(p.y-center.y)*ux)/den;
   if(t>0&&u>=0&&u<=1)r=Math.min(r,t);
  }
  return {a,r};
 });
 return {polygon,center,rim,grow,depth,roughness,fall,fallLength,bounds,portals,detail};
}
const FIELD_RIM=createIslandRim(ARENA_POLYGON);
function rimPoint(i,grow,dy=0,geometry=FIELD_RIM){
 const {rim,center,roughness}=geometry,{a,r}=rim[(i+rim.length)%rim.length];
 const g=grow+roughness*(18*Math.sin(i*.9)+11*Math.sin(i*2.3+1));
 return [center.x+Math.cos(a)*(r+g),center.y+Math.sin(a)*(r+g)+dy];
}
function rimPath(c,grow,dy=0,geometry=FIELD_RIM){
 const n=geometry.rim.length,pts=geometry.rim.map((_,i)=>rimPoint(i,grow,dy,geometry));
 const mid=i=>{const a=pts[i%n],b=pts[(i+1)%n];return [(a[0]+b[0])/2,(a[1]+b[1])/2];};
 c.beginPath();c.moveTo(...mid(n-1));
 for(let i=0;i<n;i++)c.quadraticCurveTo(pts[i][0],pts[i][1],...mid(i));
 c.closePath();
}
function insideRim(x,y,grow,geometry=FIELD_RIM){
 const {center,rim}=geometry;
 const a=Math.atan2(y-center.y,x-center.x),i=Math.round(((a+TAU)%TAU)/TAU*rim.length)%rim.length;
 return Math.hypot(x-center.x,y-center.y)<rim[i].r+grow;
}
const nearGate=(x,y,d)=>GATES.some(g=>Math.hypot(x-g.x,y-g.y)<d);

// ---- Themes ----
// sky: top/middle/bottom; cliff: dark, light, strata; top: three ground stops; fine: speckle tones;
// blades: grass tones or null; dots: small ground details; hedge: edge style; trees: rim scenery;
// fall: something pouring off the cliff; fx: weather drifting over the field.
const lush={sky:['#7ec4ff','#b9e1ff','#e6f5ff'],cloud:'#ffffff',cliff:['#5f4a3c','#86684f','#4d3c30'],drip:'roots',
 top:['#3f8a5a','#5ba868','#4c9560'],fine:['#a9e08a','#2f6e4a'],blades:['#2f7a4a','#9fd97a'],
 dots:{kind:'flower',colors:['#ffd34f','#ffffff','#ff9ec8','#b892ff']},hedge:'bush',hedgeColors:['#2f7a45','#46a058','#6cc070'],
 trees:['green','pine','pineDark','green'],fall:'water',fx:'firefly',lip:'#9ad67a'};
export const ISLAND_THEMES={
 fern:lush,
 'lumina-meadow':{...lush,sky:['#7ebce7','#b6deef','#e2f3f6'],cloud:'#fff8e6',
  cliff:['#785971','#aa806c','#5b4a63'],top:['#88ae64','#a3bf6d','#669a62'],
  fine:['#d8e48e','#548058'],hedgeColors:['#597b4d','#789654','#a5bb61'],lip:'#d6e198'},
 'lumina-forest':{...lush,sky:['#233752','#415b73','#708899'],cloud:'#aabdbd',
  cliff:['#333b54','#53617b','#27374e'],top:['#264557','#284c51','#365652'],
  fine:['#bfcc9f','#3d625f'],blades:['#476c66','#9abb91'],
  dots:{kind:'flower',colors:['#c1a6e9','#f6d8a2','#98dbc1']},
  hedgeColors:['#294b54','#41685f','#62917b'],fall:null,fx:null,lip:'#749783'},
 'lumina-valley':{...lush,sky:['#a97882','#eab396','#fff0cc'],cloud:'#fff2d6',
  cliff:['#744c63','#a16c65','#593b56'],drip:'rock',top:['#b47b68','#cf9b76','#e1b684'],
  fine:['#f5d897','#9a635f'],blades:null,dots:{kind:'pebble',colors:['#eccb96','#a96d5b','#fff0cd']},
  hedge:'rock',hedgeColors:['#805262','#ad756e','#d8a884'],fall:null,fx:'dust',lip:'#f1ca9e'},
 riverside:{...lush,sky:['#83bdea','#bde3ef','#fff1da'],cloud:'#fff8e6',cliff:['#755970','#a57865','#564565'],
  top:['#a4bc6b','#88a65c','#628655'],fine:['#d6e499','#53784e'],blades:['#63834e','#c1d488'],
  dots:{kind:'flower',colors:['#ffe7a7','#fff4cf','#eb98ac','#b5a2dc']},lip:'#d2df95',fx:null},
 amber:{sky:['#e98f5e','#f6c486','#fde6bd'],cloud:'#fff1dc',cliff:['#6e3f31','#a1623f','#56302a'],drip:'rock',
  top:['#b0724a','#c98f5c','#b17a4e'],fine:['#f0c98a','#7d4a33'],blades:['#8a5a36','#e8c27a'],
  dots:{kind:'pebble',colors:['#e4bd86','#9a6646','#f2d49a']},hedge:'rock',hedgeColors:['#8d5a3e','#b8794f','#e0a874'],
  trees:['autumn','gold','spireAmber','autumn'],fall:null,fx:'dust',lip:'#e2ad74'},
 mist:{sky:['#8fa9b4','#c8d8d8','#eef3ef'],cloud:'#f4f8f6',cliff:['#3f514f','#5f7570','#34433f'],drip:'roots',
  top:['#4c7468','#68907f','#557d70'],fine:['#bfe0d2','#2f5248'],blades:['#2f5a50','#a9d0bf'],
  dots:{kind:'flower',colors:['#e8f4f0','#c7b7e8','#fff6c8']},hedge:'reed',hedgeColors:['#2f5a50','#4f7f6c','#8fbfa8'],
  trees:['pineDark','green','pineDark'],fall:'water',fx:'mist',lip:'#9cc7b3'},
 snow:{sky:['#9fc0e4','#d6e8f6','#f6fbff'],cloud:'#ffffff',cliff:['#56677e','#7d91aa','#45546a'],drip:'ice',
  top:['#d4e1ec','#eef5fa','#dbe7f0'],fine:['#ffffff','#a9bed2'],blades:null,
  dots:{kind:'snow',colors:['#ffffff','#c6dcf0']},hedge:'snow',hedgeColors:['#b8cbe0','#e4eef7','#ffffff'],
  trees:['snowpine','snowpine','snowpine','spireIce'],fall:'ice',fx:'snow',lip:'#ffffff'},
 glacier:{sky:['#5a8bc4','#a6d2f0','#dff4ff'],cloud:'#ffffff',cliff:['#3a5f86','#5e8fbd','#2e4c6e'],drip:'ice',
  top:['#9fd0e6','#c9e9f6','#aed9ec'],fine:['#ffffff','#6fa9c8'],blades:null,cracks:'#ffffffaa',
  dots:{kind:'shard',colors:['#e6fbff','#8be0fb']},hedge:'crystal',hedgeColors:['#5fa8d0','#9fe2fa','#e6fbff'],
  trees:['spireIce','snowpine','spireIce'],fall:'ice',fx:'snow',lip:'#e6fbff'},
 thunder:{sky:['#33355a','#5f5f8a','#9692b8'],cloud:'#c9c6e0',cliff:['#3c3f55','#5d6178','#2f3246'],drip:'rock',
  top:['#626b80','#7f879a','#6b7388'],fine:['#c9cbb0','#3f4658'],blades:['#4b5568','#c9c79a'],
  dots:{kind:'flower',colors:['#e7da8d','#fff3b0']},hedge:'rock',hedgeColors:['#4a4e66','#6b708a','#9a9fb8'],
  trees:['spireStorm','pineDark','spireStorm'],fall:null,fx:'spark',lip:'#a8acc0'},
 cinder:{sky:['#3f2a3a','#84504c','#d6895c'],cloud:'#e8b8a0',cliff:['#3a2f33','#5a4a4c','#2c2427'],drip:'rock',
  top:['#5a5055','#736768','#5f5558'],fine:['#b59a86','#2f282b'],blades:['#3f3638','#9c8676'],
  dots:{kind:'ember',colors:['#ff9a5a','#ffcf7a']},hedge:'ash',hedgeColors:['#3a3234','#5a4e50','#8a7a76'],
  trees:['charred','charred','pineDark'],fall:null,fx:'ember',lip:'#8a7a76'},
 magma:{sky:['#26131d','#622828','#c4513a'],cloud:'#a0504a',cliff:['#2e2028','#4c3238','#22171d'],drip:'lava',
  top:['#563838','#704740','#5b3b3a'],fine:['#a07060','#2a1a1e'],blades:null,cracks:'#ff7a3a',
  dots:{kind:'ember',colors:['#ff8a4a','#ffd27a']},hedge:'basalt',hedgeColors:['#2e2028','#4a3440','#ff7a3a'],
  trees:['basalt','charred','basalt'],fall:'lava',fx:'ember',lip:'#8a5a4a'},
 ruins:{sky:['#4f425f','#9f8291','#e6c2a2'],cloud:'#f0d8c8',cliff:['#4a3c44','#6e5a60','#3a2f36'],drip:'rock',
  top:['#857069','#a08880','#8a7570'],fine:['#d6bfae','#5a4a4a'],blades:['#5f5a4a','#b8b08a'],
  dots:{kind:'pebble',colors:['#c8b0a0','#8a7570','#e2cfbf']},hedge:'wall',hedgeColors:['#7d6a66','#b9a69c','#d8c8bc'],
  trees:['pillar','charred','pillar','autumn'],fall:null,fx:'dust',lip:'#c8b0a0'},
 lotus:{sky:['#121836','#2b3366','#5d5c94'],stars:true,moon:true,cloud:'#8d8fc0',cliff:['#2c3450','#46506e','#222840'],drip:'roots',
  top:['#3c5868','#527086','#435f76'],fine:['#a9c6dc','#26394a'],blades:['#2c4558','#9fc0d8'],
  dots:{kind:'petal',colors:['#f5bce9','#ffffff','#d8a2e0']},hedge:'reed',hedgeColors:['#26414e','#3f6470','#f5bce9'],
  trees:['blossom','pineDark','blossom'],fall:'water',fx:'firefly',lip:'#8fb2c8'},
 prism:{sky:['#0d1434','#263776','#4b5aa8'],stars:true,cloud:'#7a86c8',cliff:['#2c2c5a','#45457e','#22224a'],drip:'crystal',
  top:['#474d84','#5d64a0','#4d548e'],fine:['#c8d8ff','#2e3266'],blades:null,
  dots:{kind:'shard',colors:['#b9eaff','#e0c8ff','#9ae5ec']},hedge:'crystal',hedgeColors:['#5a4f9a','#9ae5ec','#e0c8ff'],
  trees:['spirePrism','spirePrism','pineDark'],fall:null,fx:'spark',lip:'#9aa2dc'},
 crown:{sky:['#6574bd','#c2aedd','#ffe3bd'],cloud:'#ffffff',cliff:['#4a4070','#6d62a0','#3a325a'],drip:'crystal',
  top:['#7b88bd','#9ba7d4','#8390c4'],fine:['#fff3d0','#4e5a8a'],blades:null,
  dots:{kind:'shard',colors:['#ffe6a0','#ffffff','#e8d7a3']},hedge:'marble',hedgeColors:['#c8c4dc','#ecebf6','#e8c870'],
  trees:['spireGold','spireGold','blossom'],fall:'water',fx:'spark',lip:'#f2e8c8'},
 forest:{sky:['#16233f','#2f4566','#5b6e8e'],stars:true,moon:true,cloud:'#8ea0be',cliff:['#24323c','#3c5058','#1c2830'],drip:'roots',
  top:['#2c4f50','#3f6563','#36595a'],fine:['#97afa8','#193d38'],blades:['#1f4440','#7fa892'],
  dots:{kind:'flower',colors:['#c6ffe7','#ad84d2']},hedge:'bush',hedgeColors:['#1f4a44','#2f6458','#4f8a74'],
  trees:['pineDark','green','pineDark','fir'],fall:'water',fx:'firefly',lip:'#5f8e7b'},
 valley:{sky:['#5f3f4c','#b5776a','#e8ad7c'],cloud:'#ffd8bc',cliff:['#5f4350','#8a5a52','#4c3440'],drip:'rock',
  top:['#b47a65','#d4a06a','#c58f62'],fine:['#f8d89a','#a5634f'],blades:['#9a6a48','#e8c890'],
  dots:{kind:'pebble',colors:['#f0cfa0','#a56a50','#fff0d0']},hedge:'rock',hedgeColors:['#8a5a4a','#b47a60','#e0b088'],
  trees:['autumn','charred','gold','spireAmber'],fall:null,fx:'dust',lip:'#f0c890'},
};
for(const [camp,field] of [['camp-fern','fern'],['camp-snow','snow'],['camp-cinder','cinder'],['camp-lotus','lotus']])ISLAND_THEMES[camp]=ISLAND_THEMES[field];
export const islandTheme=id=>ISLAND_THEMES[id]??lush;

// ---- Ground pieces ----
function flower(c,x,y,col,s=1){
 for(let k=0;k<5;k++){const a=k/5*TAU;oval(c,x+Math.cos(a)*3*s,y+Math.sin(a)*2.4*s,2.6*s,2.2*s,col);}
 oval(c,x,y,1.8*s,1.6*s,'#ffe48a');
}
function dot(c,kind,x,y,col,i){
 if(kind==='flower'){line(c,x,y+6,x,y,'#3f6a44',1.5);flower(c,x,y,col,.75+rnd(i)*.45);}
 else if(kind==='pebble'){const r=3+rnd(i)*5;oval(c,x+1,y+2,r*1.1,r*.6,'#00000022');oval(c,x,y,r,r*.62,col);oval(c,x-r*.3,y-r*.25,r*.4,r*.2,'#ffffff55');}
 else if(kind==='snow'){oval(c,x,y,4+rnd(i)*6,1.6+rnd(i+1)*2,col);if(i%5===0){line(c,x-3,y-6,x+3,y-6,'#ffffffcc',1);line(c,x,y-9,x,y-3,'#ffffffcc',1);}}
 else if(kind==='ember'){oval(c,x,y,3+rnd(i)*3,1.6+rnd(i)*1.4,col+'cc');oval(c,x,y,1.4,1,'#fff0c0');}
 else if(kind==='petal'){c.save();c.translate(x,y);c.rotate(rnd(i)*TAU);oval(c,0,0,3.6,1.8,col);c.restore();}
 else poly(c,[[x-3,y],[x-1,y-7-rnd(i)*6],[x+2,y-5],[x+3,y]],col,'#ffffff55',1);
}
function sky(c,th,box,geometry){
 const {bounds}=geometry;
 const g=c.createLinearGradient(0,bounds?.top??-2300,0,bounds?.bottom??2300);
 g.addColorStop(0,th.sky[0]);g.addColorStop(.55,th.sky[1]);g.addColorStop(1,th.sky[2]);
 c.fillStyle=g;c.fillRect(box.l,box.t,box.r-box.l,box.b-box.t);
 if(th.stars)for(let i=0;i<700;i++){
  const x=-2800+rnd(i+300)*5600,y=-2800+rnd(i+900)*5600;
  if(x<box.l||x>box.r||y<box.t||y>box.b||insideRim(x,y,geometry.grow+40,geometry))continue;
  const r=.8+rnd(i+1500)*1.8;oval(c,x,y,r,r,i%7?'#ffffffaa':'#fff3c0');
 }
 if(geometry.fall){
  for(const [x,y,k] of [[-735,773,1],[-188,920,1.3],[455,832,1.24],[940,730,.91]]){
   for(let i=0;i<5;i++){
    oval(c,x+(i-2)*56*k,y+(i%2)*13*k,(58+rnd(i+147)*24)*k,26*k,'#cdd5e291');
    oval(c,x+(i-2)*53*k-6,y-8+(i%2)*13*k,(56+rnd(i+14)*20)*k,23*k,'#fff3dfce');
   }
  }
 }
 if(th.moon){const mx=-1750,my=-1550;glow(c,mx,my,260,'rgba(255,250,220,.35)');oval(c,mx,my,90,90,'#fff8e0');oval(c,mx+26,my-18,22,18,'#efe6c8');oval(c,mx-30,my+24,14,12,'#efe6c8');}
 const cloudLeft=bounds?bounds.left-600:-2800,cloudTop=bounds?bounds.top-600:-2800;
 const cloudWidth=bounds?bounds.right-bounds.left+1200:5600,cloudHeight=bounds?bounds.bottom-bounds.top+1200:5600;
 for(let i=0;i<(bounds?230:150);i++){
  const x=cloudLeft+rnd(i+500)*cloudWidth,y=cloudTop+rnd(i+640)*cloudHeight;
  if(x<box.l-260||x>box.r+260||y<box.t-120||y>box.b+120||insideRim(x,y,geometry.grow+120,geometry))continue;
  for(let k=0;k<5;k++)oval(c,x+k*34-60,y+Math.sin(k)*10,46+rnd(i+k)*30,22+rnd(i*2+k)*10,th.cloud+(th.stars?'40':'b0'));
 }
 // Little islets drifting in the distance.
 for(const [x,y,s] of [[1750,-1550,1],[1820,1350,.8],[-1800,-1350,.7],[1700,-150,.55],[-1850,850,.6]]){
  if(x+130*s<box.l||x-130*s>box.r||y-60*s>box.b||y+130*s<box.t)continue;
  c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=.9;
  poly(c,[[-95,0],[95,0],[45,95],[-30,118]],th.cliff[1],th.cliff[0],3);
  oval(c,0,0,98,30,th.top[1]);oval(c,-20,-6,60,14,th.lip+'88');
  c.restore();
 }
}
function cliff(c,th,geometry){
 const {depth,grow,center,rim,bounds}=geometry;
 rimPath(c,grow,depth,geometry);c.fillStyle=th.cliff[0];c.fill();
 rimPath(c,grow,depth*.55,geometry);c.fillStyle=th.cliff[1];c.fill();
 c.save();rimPath(c,grow,depth,geometry);c.clip();
 const strataTop=bounds?.top??center.y-800,strataBottom=bounds?bounds.bottom+depth+80:strataTop+13*130;
 for(let i=0,y=strataTop;y<=strataBottom;y+=130,i++){c.strokeStyle=th.cliff[2]+'55';c.lineWidth=7;c.beginPath();
  for(let x=(bounds?.left??-1800)-100;x<=(bounds?.right??1800)+100;x+=60)c.lineTo(x,y+Math.sin(x*.01+i)*14+(i%3)*10);
  c.stroke();
 }
 if(geometry.fall){
  for(let i=0;i<26;i++){
   const j=5+i*3,[x,y]=rimPoint(j,grow,0,geometry);
   poly(c,[[x-23,y+24],[x+9,y+27],[x+22,y+depth*.76],[x-1,y+depth*.87]],i%2?'#c08c7550':'#61547843');
   line(c,x+3,y+35,x+14,y+depth*.63,'#f5c6a136',2.3);
  }
  // Exposed bedding below the southeast overlook, following the original rim.
  for(const [offset,color,weight] of [[61,'#e2aa8588',7],[79,'#6f596f',10],[100,'#bb8993',6],[117,'#665471',8]]){
   c.beginPath();
   for(let j=7;j<38;j++){
    const [x,y]=rimPoint(j,grow,offset+5*Math.sin(j*.36),geometry);
    if(j===7)c.moveTo(x,y);else c.lineTo(x,y);
   }
   c.lineCap='round';c.lineJoin='round';c.lineWidth=weight;c.strokeStyle=color;c.stroke();
  }
 }
 c.restore();
 for(let i=0;i<rim.length;i+=3){
  if(Math.sin(rim[i].a)<.15)continue;
  const [x,y]=rimPoint(i,grow-2,depth-6,geometry),l=50+rnd(i)*90;
  if(th.drip==='roots'){
   poly(c,[[x-16,y],[x+16,y],[x,y+l*.7]],th.cliff[0],th.cliff[2],2);
   if(geometry===FIELD_RIM)line(c,x+8,y,x+12+Math.sin(i)*8,y+l*.9,'#5a7f3c',3);
   else{
    c.beginPath();c.moveTo(x-7,y-5);c.bezierCurveTo(x+18,y+l*.24,x-21,y+l*.58,x+4,y+l*.89);
    c.strokeStyle='#624737';c.lineWidth=6;c.stroke();
    c.beginPath();c.moveTo(x-7,y-5);c.bezierCurveTo(x+14,y+l*.24,x-21,y+l*.58,x+2,y+l*.84);
    c.strokeStyle='#c59b64';c.lineWidth=2;c.stroke();
    if(i%2===0){
     c.beginPath();c.moveTo(x+1,y+l*.37);c.quadraticCurveTo(x+15,y+l*.48,x+16,y+l*.68);
     c.strokeStyle='#996a55';c.lineWidth=2.6;c.stroke();
    }
   }
  }
  else if(th.drip==='ice')poly(c,[[x-12,y],[x+12,y],[x+1,y+l]],'#d8f2ff','#7fb8d8',2);
  else if(th.drip==='crystal')poly(c,[[x-13,y],[x+13,y],[x+2,y+l]],th.hedgeColors[1],th.hedgeColors[0],2);
  else if(th.drip==='lava'){poly(c,[[x-16,y],[x+16,y],[x,y+l*.7]],th.cliff[0],th.cliff[2],2);if(i%2)line(c,x,y+4,x+2,y+l*.8,'#ff7a3acc',3);}
  else poly(c,[[x-16,y],[x+16,y],[x,y+l*.65]],th.cliff[0],th.cliff[2],2);
 }
}
const FALL=34;// rim index of the waterfall, on the lower right away from both gates
function fallStill(c,th,geometry){
 const {depth,grow,fall}=geometry;
 if(!th.fall)return;
 const [x0,y0]=fall??rimPoint(FALL,grow-20,0,geometry),top=y0-30;
 const col=th.fall==='lava'?['#ffb070','#ff7a3a','#ff7a3a00']:th.fall==='ice'?['#f0fbffee','#cdeefacc','#cdeefa00']:['#c8f4ffee','#bdefffcc','#bdefff00'];
 const length=geometry.fallLength??depth+540;
 const g=c.createLinearGradient(0,top,0,top+length);
 g.addColorStop(0,col[0]);g.addColorStop(.4,col[1]);g.addColorStop(1,col[2]);
 c.fillStyle=g;c.fillRect(x0-44,top,88,length);
 let streak=th.fall==='lava'?'#ffe0a0aa':'#ffffffaa';
 if(geometry.fallLength){
  streak=c.createLinearGradient(0,top,0,top+length);
  streak.addColorStop(0,'#ffffffb3');streak.addColorStop(.5,'#ffffff7d');streak.addColorStop(1,'#ffffff00');
 }
 for(let k=0;k<7;k++){
  const h=geometry.fallLength?length*(.79+rnd(k+9)*.21):depth+120+rnd(k+9)*160;
  line(c,x0-34+k*11,top,x0-34+k*11,top+h,streak,3);
 }
}
// A pool on the rim feeding the fall, drawn over the island top.
function fallPool(c,th,geometry){
 if(!th.fall)return;
 const [x0,y0]=rimPoint(FALL,geometry.grow-20,0,geometry);
 c.save();c.translate(x0-10,y0-20);c.rotate(-.5);
 oval(c,0,0,96,46,th.fall==='lava'?'#3a2228':th.lip);
 oval(c,0,-3,80,36,th.fall==='lava'?'#ff7a3a':th.fall==='ice'?'#bfe8fa':'#5cc4e8');
 oval(c,-20,-12,34,8,'#ffffff66');
 c.restore();
}
function top(c,th,box,geometry){
 const {grow,bounds}=geometry;
 rimPath(c,grow,0,geometry);
 const g=c.createLinearGradient(0,bounds?.top??-1300,0,bounds?.bottom??1400);
 g.addColorStop(0,th.top[0]);g.addColorStop(.5,th.top[1]);g.addColorStop(1,th.top[2]);
 c.fillStyle=g;c.fill();
 if(!geometry.detail){c.strokeStyle=th.lip;c.lineWidth=8;c.stroke();return;}
 c.save();rimPath(c,grow,0,geometry);c.clip();
 const inBox=(x,y,m)=>x>box.l-m&&x<box.r+m&&y>box.t-m&&y<box.b+m;
 for(let i=0;i<80;i++){
  const x=-1500+rnd(i+70)*3000,y=-1400+rnd(i+170)*2900;if(!inBox(x,y,300))continue;
  const rx=120+rnd(i)*170,gr=c.createRadialGradient(x,y,0,x,y,rx);
  const col=i%2?th.fine[0]:th.fine[1];gr.addColorStop(0,col+'30');gr.addColorStop(1,col+'00');
  c.save();c.translate(x,y);c.scale(1,.5+rnd(i+2)*.2);c.translate(-x,-y);c.fillStyle=gr;c.fillRect(x-rx,y-rx,rx*2,rx*2);c.restore();
 }
 for(let i=0;i<4600;i++){
  const x=-1500+rnd(i)*3000,y=-1400+rnd(i+77)*2900;if(!inBox(x,y,20))continue;
  oval(c,x,y,6+rnd(i+3)*16,2.5+rnd(i+5)*5,(i%3?th.fine[0]:th.fine[1])+'2e');
 }
 if(th.blades)for(let i=0;i<1300;i++){
  const x=-1500+rnd(i+4000)*3000,y=-1400+rnd(i+5000)*2900;if(!inBox(x,y,20))continue;
  line(c,x,y,x-3+rnd(i)*6,y-9-rnd(i+1)*7,(i%2?th.blades[0]:th.blades[1])+'88',2);
 }
 if(th.cracks)for(let i=0;i<60;i++){
  let x=-1300+rnd(i+8800)*2600,y=-1200+rnd(i+8900)*2500;if(!inBox(x,y,160))continue;
  c.beginPath();c.moveTo(x,y);
  for(let k=0;k<5;k++){x+=(rnd(i*7+k)-.5)*90;y+=(rnd(i*7+k+3)-.3)*50;c.lineTo(x,y);}
  c.strokeStyle=th.cracks+(th.cracks.length>7?'':'99');c.lineWidth=2.5;c.stroke();
  if(th.cracks==='#ff7a3a'){c.strokeStyle='#ffd08044';c.lineWidth=7;c.stroke();}
 }
 for(let i=0;i<900;i++){
  const x=-1450+rnd(i+6000)*2900,y=-1350+rnd(i+6500)*2800;if(!inBox(x,y,12))continue;
  dot(c,th.dots.kind,x,y,th.dots.colors[i%th.dots.colors.length],i);
 }
 c.restore();
 rimPath(c,grow,0,geometry);c.strokeStyle=th.lip;c.lineWidth=8;c.stroke();
}
// Bushes, rocks or drifts just outside the walkable edge so the boundary reads as scenery.
function hedge(c,th,box,geometry=FIELD_RIM){
 const [dark,mid,light]=th.hedgeColors;
 const P=geometry.polygon;
 for(let i=0;i<P.length;i++){
  const a=P[i],b=P[(i+1)%P.length],len=Math.hypot(b.x-a.x,b.y-a.y),nx=(b.y-a.y)/len,ny=-(b.x-a.x)/len;
  for(let d=20;d<len;d+=44){
   const k=i*97+d,x=a.x+(b.x-a.x)*d/len+nx*(30+rnd(k)*18),y=a.y+(b.y-a.y)*d/len+ny*(30+rnd(k)*18);
   const atPortal=geometry.portals?geometry.portals.some(portal=>Math.hypot(x-portal.rim.x,y-portal.rim.y)<160):nearGate(x,y,170);
   if(atPortal||x<box.l-60||x>box.r+60||y<box.t-60||y>box.b+60)continue;
   const s=.8+rnd(k+3)*.5;
   if(th.hedge==='bush'||th.hedge==='reed'&&rnd(k+1)<.45){
    oval(c,x,y+8,30*s,10*s,'#1c2c4a2a');oval(c,x-14*s,y,20*s,17*s,dark);oval(c,x+12*s,y-2,22*s,18*s,mid);oval(c,x,y-10*s,18*s,14*s,light);
    if(rnd(k+2)<.3)flower(c,x+4,y-12*s,th.dots.colors[i%th.dots.colors.length]);
   }else if(th.hedge==='reed'){
    oval(c,x,y+4,22*s,7*s,'#1c2c4a2a');
    for(let r=0;r<6;r++)line(c,x-12+r*5,y,x-14+r*6+Math.sin(r)*3,y-24*s-rnd(k+r)*14,r%2?dark:mid,2.5);
    if(rnd(k+5)<.35){oval(c,x+6,y-30*s,4,7,light);}
   }else if(th.hedge==='snow'){
    oval(c,x,y+6,34*s,11*s,'#5a7a9a33');oval(c,x,y,32*s,15*s,mid);oval(c,x-6,y-5*s,22*s,8*s,light);
    if(rnd(k+1)<.3){oval(c,x+16,y-4,12*s,9*s,'#9aa8b8');oval(c,x+13,y-8,8*s,4*s,light);}
   }else if(th.hedge==='crystal'){
    oval(c,x,y+5,24*s,8*s,'#1c2c4a33');
    for(const [dx,h,w] of [[-10,26,6],[2,40,8],[13,22,6]]){const X=x+dx*s,H=h*s*(.8+rnd(k+dx)*.5),W=w*s;
     poly(c,[[X-W,y],[X-W,y-H+W],[X,y-H],[X+W,y-H+W],[X+W,y]],mid,dark,1.5);poly(c,[[X,y-H],[X+W,y-H+W],[X+W,y],[X,y]],dark+'88');line(c,X-W*.4,y-H+W,X-W*.4,y-3,light,1.2);}
   }else if(th.hedge==='basalt'||th.hedge==='ash'){
    oval(c,x,y+6,26*s,9*s,'#00000033');poly(c,[[x-22*s,y+4],[x-18*s,y-16*s],[x-2,y-24*s],[x+18*s,y-14*s],[x+22*s,y+4]],dark,'#00000055',1.5);
    poly(c,[[x-18*s,y-16*s],[x-2,y-24*s],[x+18*s,y-14*s],[x,y-10*s]],mid);
    if(rnd(k+1)<.5)line(c,x-8*s,y-8*s,x+6*s,y-2,th.hedge==='basalt'?light:'#ff9a5a88',2);
   }else if(th.hedge==='wall'){
    rr(c,x-24*s,y-20*s,48*s,24*s,3,mid,dark,1.5);line(c,x-24*s,y-8*s,x+24*s,y-8*s,dark,1.2);line(c,x,y-20*s,x,y-8*s,dark,1.2);
    if(rnd(k+1)<.5)rr(c,x-14*s,y-34*s,22*s,14*s,2,light,dark,1.2);
   }else if(th.hedge==='marble'){
    oval(c,x,y+5,26*s,9*s,'#1c2c4a33');rr(c,x-20*s,y-14*s,40*s,18*s,5,mid,dark,1.5);oval(c,x,y-14*s,18*s,5*s,light);
    if(rnd(k+1)<.4){glow(c,x,y-20*s,16,'rgba(255,230,150,.45)');oval(c,x,y-18*s,4,4,light);}
   }else{
    oval(c,x,y+6,24*s,10*s,'#1c2c4a33');oval(c,x,y,22*s,15*s,mid);oval(c,x-5,y-5,12*s,6*s,light);
   }
  }
 }
}

// ---- Chunked ground ----
const CHUNK=1024;
let chunkKey=null,chunks=new Map();
function chunkAt(key,cx,cy,paint){
 if(chunkKey!==key){chunkKey=key;chunks=new Map();}
 const id=cx+','+cy;let cv=chunks.get(id);
 if(!cv){
  cv=document.createElement('canvas');cv.width=cv.height=CHUNK+4;
  const g=cv.getContext('2d');g.translate(-cx*CHUNK+2,-cy*CHUNK+2);
  paint(g,{l:cx*CHUNK-2,t:cy*CHUNK-2,r:(cx+1)*CHUNK+2,b:(cy+1)*CHUNK+2});
  chunks.set(id,cv);
  if(chunks.size>24)chunks.delete(chunks.keys().next().value);
 }
 return cv;
}
function viewBox(c){
 const m=c.getTransform().inverse(),W=c.canvas.width,H=c.canvas.height;
 const pts=[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m));
 return {l:Math.min(...pts.map(p=>p.x)),r:Math.max(...pts.map(p=>p.x)),t:Math.min(...pts.map(p=>p.y)),b:Math.max(...pts.map(p=>p.y))};
}
// Paints the island for `id`, then `extra` (the field's own roads and landmarks, in world
// coordinates) clipped to the island top, into cached chunks; then the animated layer.
export function drawIsland(c,id,time,extra,geometry=FIELD_RIM){
 if(typeof document==='undefined'||!c.getTransform)return;
 const th=islandTheme(id),box=viewBox(c),{grow}=geometry;
 const paint=(g,b)=>{sky(g,th,b,geometry);cliff(g,th,geometry);fallStill(g,th,geometry);top(g,th,b,geometry);if(!geometry.fall)fallPool(g,th,geometry);
  if(extra){g.save();rimPath(g,grow,0,geometry);g.clip();extra(g,b);g.restore();}
  if(geometry===FIELD_RIM||geometry.portals)hedge(g,th,b,geometry);};
 for(let cx=Math.floor(box.l/CHUNK);cx<=Math.floor(box.r/CHUNK);cx++)
  for(let cy=Math.floor(box.t/CHUNK);cy<=Math.floor(box.b/CHUNK);cy++)
   c.drawImage(chunkAt(id,cx,cy,paint),cx*CHUNK-2,cy*CHUNK-2);
 islandLive(c,th,reducedMotion?.matches?0:time,box,geometry);
}

function islandLive(c,th,t,box,geometry){
 const {grow,depth,fall}=geometry;
 if(th.fall){
  const [wx,wy]=fall??rimPoint(FALL,grow-20,0,geometry),col=th.fall==='lava'?'#ffd08ab0':'#ffffffb0';
  for(let k=0;k<8;k++){
   const q=(t*1.4+k/8)%1,reach=geometry.fallLength?geometry.fallLength-30:depth+200;
   const y=wy-30+q*reach,color=geometry.fallLength?`rgba(255,255,255,${.8*(1-q)})`:col;
   line(c,wx-32+k*9,y,wx-32+k*9,y+30,color,3);
  }
  for(let k=0;k<5;k++)oval(c,wx-46+k*23,wy+depth-10+Math.sin(t*3+k)*4,18,9,th.fall==='lava'?'#ffb07055':'#ffffff55');
 }
 // Clouds drifting under the island.
 for(let i=0;i<4;i++){const span=geometry.bounds?geometry.bounds.right-geometry.bounds.left+1300:4400;const x=((t*14+i*span/4)%span)+(geometry.bounds?geometry.bounds.left-650:-2200),y=(geometry.bounds?geometry.bounds.bottom+90:1580)+i*80;if(y>box.b+60||y<box.t-60)continue;for(let k=0;k<4;k++)oval(c,x+k*40,y+Math.sin(k)*8,50,22,th.cloud+'99');}
 if(!th.fx)return;
 const w=box.r-box.l,h=box.b-box.t;
 c.save();
 for(let i=0;i<34;i++){
  const fx=rnd(i+40)*w,fy=rnd(i+80)*h;
  if(th.fx==='snow'){const x=box.l+(fx+Math.sin(t*.8+i)*30+t*12)%w,y=box.t+(fy+t*(40+i%5*8))%h;oval(c,x,y,2.6,2.6,'#ffffffcc');}
  else if(th.fx==='ember'){const x=box.l+(fx+Math.sin(t+i)*20)%w,y=box.b-(fy+t*(30+i%4*10))%h;oval(c,x,y,2.4,2.4,i%3?'#ff9a5acc':'#ffd27acc');}
  else if(th.fx==='firefly'){const x=box.l+fx+Math.sin(t*.5+i)*40,y=box.t+fy+Math.cos(t*.6+i*1.3)*30,on=.5+.5*Math.sin(t*3+i*2);glow(c,x,y,10,`rgba(255,250,170,${on*.7})`);}
  else if(th.fx==='spark'){const on=Math.max(0,Math.sin(t*2+i*1.7));if(on>.2){const x=box.l+fx,y=box.t+fy;line(c,x-5*on,y,x+5*on,y,'#ffffffcc',1.5);line(c,x,y-5*on,x,y+5*on,'#ffffffcc',1.5);}}
  else if(th.fx==='dust'){const x=box.l+(fx+t*25)%w,y=box.t+fy+Math.sin(t+i)*12;oval(c,x,y,2,1.4,'#fff0d099');}
  else if(th.fx==='mist'&&i<10){const x=box.l+((fx+t*18)%(w+600))-300,y=box.t+fy;oval(c,x,y,220,26,'#eef6f21c');}
 }
 c.restore();
}

// ---- Rim scenery (tall, sorted with actors) ----
function spire(c,k,[main,deep,light],glowCol){
 oval(c,0,5,46*k,12*k,'#1c2c4a33');
 if(glowCol)glow(c,0,-70*k,90*k,glowCol);
 for(const [dx,h,w] of [[-26,90,13],[0,150,18],[24,110,14],[-8,60,10],[38,55,9]]){
  const X=dx*k,H=h*k,W=w*k;
  poly(c,[[X-W,0],[X-W,-H+W],[X,-H],[X+W,-H+W],[X+W,0]],main,deep,2);
  poly(c,[[X,-H],[X+W,-H+W],[X+W,0],[X,0]],deep+'99');
  line(c,X-W*.45,-H+W*1.2,X-W*.45,-6,light,1.6);
 }
}
function rockSpire(c,k,[dark,mid,light]){
 oval(c,0,5,50*k,13*k,'#1c2c4a38');
 poly(c,[[-40*k,2],[-30*k,-60*k],[-14*k,-130*k],[6*k,-150*k],[22*k,-100*k],[36*k,-40*k],[44*k,2]],mid,dark,2.5);
 poly(c,[[6*k,-150*k],[22*k,-100*k],[36*k,-40*k],[44*k,2],[8*k,2],[4*k,-80*k]],dark+'aa');
 for(let i=0;i<4;i++)line(c,-30*k+i*4*k,-30*k-i*28*k,10*k+i*3*k,-34*k-i*28*k,light+'88',2);
}
function charred(c,k,seed){
 oval(c,0,5,40*k,11*k,'#00000040');
 poly(c,[[-14*k,2],[-7*k,-70*k],[-4*k,-150*k],[3*k,-150*k],[8*k,-70*k],[16*k,2]],'#3a2e30','#1e1719',2);
 c.lineCap='round';
 for(const [x1,y1,x2,y2,w] of [[0,-70,-46,-122,8],[0,-92,42,-140,7],[0,-120,-26,-170,5],[-30,-104,-52,-100,4],[26,-118,40,-160,4],[2,-140,18,-182,4]]){
  line(c,x1*k,y1*k,x2*k,y2*k,'#3a2e30',w*k);
 }
 line(c,-2*k,-20*k,1*k,-80*k,'#ff8a4a66',2);
 if(seed%2)for(const [x,y] of [[-46,-122],[42,-140],[18,-182]])oval(c,x*k,y*k,3,3,'#ff9a5a');
}
function basalt(c,k){
 oval(c,0,5,50*k,13*k,'#00000044');
 for(const [dx,h,w] of [[-30,70,14],[-12,120,15],[6,150,15],[24,100,14],[40,60,12]]){
  const X=dx*k,H=h*k,W=w*k;
  rr(c,X-W,-H,W*2,H,2,'#3a2a34','#1e141a',2);
  poly(c,[[X-W,-H],[X,-H-6*k],[X+W,-H],[X,-H+5*k]],'#5a4450');
  line(c,X-W*.3,-H+12*k,X+W*.2,-H*.4,'#ff7a3acc',2);
 }
 glow(c,0,-30*k,70*k,'rgba(255,120,60,.25)');
}
function pillar(c,k,seed){
 oval(c,0,5,34*k,10*k,'#1c2c4a33');
 rr(c,-28*k,-14*k,56*k,16*k,3,'#b9a69c','#6d5a56',2);
 const h=(110+(seed%5)*16)*k;
 rr(c,-18*k,-h,36*k,h-12*k,3,'#d8c8bc','#6d5a56',2);
 for(const x of [-8,0,8])line(c,x*k,-h+6,x*k,-18*k,'#a8968c',1.5);
 poly(c,[[-20*k,-h],[-8*k,-h-18*k],[2*k,-h-6*k],[12*k,-h-22*k],[20*k,-h]],'#d8c8bc','#6d5a56',2);
 line(c,-16*k,-h*.5,-6*k,-h*.3,'#7d9a5a',3);
}
function snowpine(c,k,seed){
 drawMeadowTree(c,k,'pineDark',seed);
 for(let i=0;i<6;i++){const y=(-35-i*22)*k,w=(58-i*9)*k;oval(c,-w*.18,y-10*k,w*.62,6*k,'#f2f8ff');oval(c,w*.3,y-4*k,w*.32,4*k,'#dce9f5');}
 oval(c,0,4,62*k,14*k,'#eef5fb');oval(c,-14*k,0,30*k,6*k,'#ffffff');
}
const TREE_SIZE={spire:[120,190],rock:[110,170],charred:[120,200],basalt:[120,180],pillar:[80,190],tree:[175,212]};
function paintRimTree(c,kind,k,seed){
 if(kind==='spireIce')spire(c,k,['#bfeaff','#5f9cc4','#ffffff'],'rgba(160,230,255,.35)');
 else if(kind==='spirePrism')spire(c,k,['#9ae5ec','#5a4f9a','#ffffff'],'rgba(190,160,255,.35)');
 else if(kind==='spireGold')spire(c,k,['#ffe6a0','#a6844a','#fffbe8'],'rgba(255,220,140,.35)');
 else if(kind==='spireAmber')rockSpire(c,k,['#6e3f31','#a8694a','#f2c08a']);
 else if(kind==='spireStorm'){rockSpire(c,k,['#33364a','#5d6178','#e7da8d']);}
 else if(kind==='charred')charred(c,k,seed);
 else if(kind==='basalt')basalt(c,k);
 else if(kind==='pillar')pillar(c,k,seed);
 else if(kind==='snowpine')snowpine(c,k,seed);
 else drawMeadowTree(c,k,kind==='fir'?'pineDark':kind,seed);
}
function sizeOf(kind){
 if(kind.startsWith('spireA')||kind==='spireStorm')return TREE_SIZE.rock;
 if(kind.startsWith('spire'))return TREE_SIZE.spire;
 return TREE_SIZE[kind]??TREE_SIZE.tree;
}
const propCache=new Map();
// Tall rim scenery for a field: a tree line around the back and sides of the island.
export function islandProps(id,clear=()=>true){
 let list=propCache.get(id);
 if(!list){
  const th=islandTheme(id),{rim}=FIELD_RIM;list=[];
  for(let i=0;i<rim.length;i+=2){
   if(Math.sin(rim[i].a)>.55)continue;
   const kind=th.trees[(i*7)%th.trees.length],seed=i*31+id.length*7;
   const [x,y]=rimPoint(i,30+rnd(seed)*80),k=.75+rnd(seed+1)*.45;
   if(nearGate(x,y,230)||!clear(x,y))continue;
   const [bw,bh]=sizeOf(kind),w=bw*k,h=bh*k;
   list.push({x,y,w,h,kind:'island',seed,spr:sprite(w+40,h+50,w/2+20,h+25,g=>paintRimTree(g,kind,k,seed))});
  }
  // Groves inside the field, a few trees each, kept off roads, camps and monster grounds.
  const inner=th.trees.filter(kind=>kind!=='pillar');
  for(let gi=0;gi<26;gi++){
   const gx=-1150+rnd(gi*13+id.length+700)*2300,gy=-1000+rnd(gi*13+id.length+800)*2200;
   if(!insideRim(gx,gy,-220)||nearGate(gx,gy,300)||!clear(gx,gy))continue;
   const n=2+Math.floor(rnd(gi+900)*3);
   for(let j=0;j<n;j++){
    const seed=gi*97+j*13+id.length,a=rnd(seed+5)*TAU,d=j?70+rnd(seed+6)*70:0;
    const x=gx+Math.cos(a)*d*1.3,y=gy+Math.sin(a)*d*.8;
    if(!insideRim(x,y,-160)||!clear(x,y)||list.some(p=>Math.hypot(p.x-x,(p.y-y)*1.4)<95))continue;
    const kind=inner[(gi+j)%inner.length],k=.7+rnd(seed+7)*.35,[bw,bh]=sizeOf(kind),w=bw*k,h=bh*k;
    list.push({x,y,w,h,kind:'island',seed,spr:sprite(w+40,h+50,w/2+20,h+25,g=>paintRimTree(g,kind,k,seed))});
   }
  }
  list.sort((a,b)=>a.y-b.y);
  propCache.set(id,list);
 }
 return list;
}
export function drawIslandProp(c,p,time){
 const t=reducedMotion?.matches?0:time;
 c.save();c.translate(p.x,p.y);c.rotate(Math.sin(t*1.1+p.seed)*.012);
 p.spr.draw(c,0,0);
 c.restore();
}
