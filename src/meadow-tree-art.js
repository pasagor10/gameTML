import {oval,poly,rnd} from './town-art.js';

const leafColors=['#236547','#37844a','#61a747','#91c551','#bdd56e'];
const blossomColors=['#aa5982','#d9749e','#ec8db2','#f8a9c7','#ffcedc'];

function leaf(c,x,y,length,width,angle,color,vein){
 c.save();c.translate(x,y);c.rotate(angle);
 c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(-width,-length*.24,-width*.75,-length*.76,0,-length);
 c.bezierCurveTo(width*.92,-length*.72,width*.9,-length*.28,0,0);
 c.fillStyle=color;c.fill();
 if(vein){
  c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(-width*.18,-length*.55,0,-length*.88);
  c.strokeStyle=vein;c.lineWidth=.82;c.stroke();
 }
 c.restore();
}

function flower(c,x,y,r,color,center){
 for(let i=0;i<5;i++){
  const a=i*2*Math.PI/5;
  oval(c,x+Math.cos(a)*r*.74,y+Math.sin(a)*r*.66,r*.6,r*.58,color);
 }
 if(center)oval(c,x,y,r*.32,r*.3,center);
}

function branch(c,start,bend,end,width){
 c.lineCap='round';
 for(const [weight,color] of [[1,'#553b32'],[.74,'#876044'],[.28,'#ad8258']]){
  c.beginPath();c.moveTo(...start);c.quadraticCurveTo(...bend,...end);
  c.lineWidth=width*weight;c.strokeStyle=color;c.stroke();
 }
}

function roots(c,seed){
 oval(c,6,7,65,14,'#234b3f58');
 oval(c,-8,3,45,9,'#4b843e');
 for(let i=0;i<17;i++){
  const x=(rnd(seed+i*7)-.5)*108,y=2+rnd(seed+i*7+4)*10;
  leaf(c,x,y,6+rnd(seed+i*7+2)*11,2.2,(rnd(seed+i*7+1)-.5)*1.35,leafColors[2+i%3]);
 }
 poly(c,[[26,9],[24,4],[29,-2],[40,-3],[47,3],[47,8],[37,12]],'#777d70');
 poly(c,[[24,4],[29,-2],[40,-3],[44,1],[33,6]],'#abb3a0');
 for(const [x,y,r] of [[-42,5,3.5],[-29,9,4.5],[17,8,3],[49,4,2.8]])flower(c,x,y,r,'#fff4d4','#fac44e');
}

function trunk(c,seed){
 const wood=c.createLinearGradient(-26,0,30,0);
 wood.addColorStop(0,'#573b30');wood.addColorStop(.38,'#9e6c43');
 wood.addColorStop(.58,'#af8050');wood.addColorStop(1,'#604334');
 c.beginPath();c.moveTo(-33,7);c.bezierCurveTo(-13,0,-13,-19,-12,-34);
 c.quadraticCurveTo(-11,-57,-23,-76);c.quadraticCurveTo(-13,-84,-3,-79);
 c.quadraticCurveTo(4,-67,7,-57);c.lineTo(19,-76);c.lineTo(28,-70);
 c.bezierCurveTo(11,-50,9,-21,18,-8);c.quadraticCurveTo(23,0,36,6);
 c.lineTo(16,5);c.lineTo(6,11);c.lineTo(-4,6);c.lineTo(-17,11);c.closePath();
 c.fillStyle=wood;c.fill();c.strokeStyle='#563e32';c.lineWidth=1.8;c.stroke();
 for(let i=0;i<6;i++){
  const x=-13+i*4,tip=-33-rnd(seed+i)*37;
  c.beginPath();c.moveTo(x*1.6,4);c.bezierCurveTo(x-7,-16,x+5,-42,x,tip);
  c.strokeStyle=i%2?'#bc8e5c':'#6f4937';c.lineWidth=1.2;c.stroke();
 }
 oval(c,2,-27,4,8,'#6f4b38');oval(c,2,-27,2,4.6,'#51392e');
}

function broadCanopy(c,seed,kind){
 const bloom=kind==='blossom';
 const colors=bloom?blossomColors:kind==='autumn'?['#793d4a','#a9443e','#d96437','#ee9139','#ffcc64']:
  kind==='gold'?['#77563a','#aa7337','#d49832','#e9b747','#ffe08a']:leafColors;
 const edge=bloom?'#8a3f66':kind==='autumn'?'#5e2c36':kind==='gold'?'#5e4330':'#1b4a3a';
 // A full rounded crown: overlapping puffs, each shaded dark below-right and lit
 // top-left, so the tree reads as one solid mass instead of scattered leaves.
 const wob=(i,amt)=>(rnd(seed+i)-.5)*amt;
 // Side puffs stay within the 175-unit sprite width (±87) even with the jitter below.
 const puffs=[[-46,-94,29],[45,-98,29],[-36,-126,34],[34,-130,34],[0,-154,33],[0,-104,38]]
  .map(([x,y,r],i)=>[x+wob(i*3,8),y+wob(i*3+1,6),r+wob(i*3+2,5)]);
 for(const [x,y,r] of puffs)oval(c,x,y+2,r+3,r*.86+3,edge);
 for(const [x,y,r] of puffs)oval(c,x+3,y+4,r,r*.84,colors[1]);
 for(const [x,y,r] of puffs)oval(c,x-2,y-3,r*.86,r*.7,colors[2]);
 for(const [x,y,r] of puffs){
  oval(c,x-r*.28,y-r*.3,r*.52,r*.36,colors[3]);
  oval(c,x-r*.38,y-r*.42,r*.22,r*.14,colors[4]);
 }
 // Leaf (or petal) texture along each puff's rim, darker underneath, lighter on top.
 for(const [j,[x,y,r]] of puffs.entries()){
  const n=bloom?16:12;
  for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2+wob(j*40+i,.4),k=seed+j*91+i*5;
   const px=x+Math.cos(a)*r*.78,py=y+Math.sin(a)*r*.62,below=Math.sin(a)>.15;
   const tone=below?1:Math.cos(a)<-.2?4:3;
   if(bloom)flower(c,px,py,4+rnd(k+1)*3.5,colors[tone],i%4===0?'#ffdb80':null);
   else leaf(c,px,py+5,9+rnd(k+1)*7,4+rnd(k+2)*2,a+Math.PI/2,colors[tone],below?null:'#dae98660');
  }
  if(j%2===0)flower(c,x-r*.3,y-r*.18,bloom?6:4.5,bloom?'#fff3f5':'#fffae7','#f6c75c');
 }
}

function fir(c,seed,dark){
 for(let i=0;i<6;i++){
  const y=-35-i*22,w=58-i*9,tip=y-43;
  const shade=c.createLinearGradient(-w,tip,w,y);
  shade.addColorStop(0,dark?'#8da96a':'#b7ce75');
  shade.addColorStop(.36,dark?'#467a61':'#598d62');
  shade.addColorStop(1,'#214c50');
  c.beginPath();c.moveTo(i%2?3:-3,tip);
  c.quadraticCurveTo(-w*.42,y-6,-w,y);
  c.quadraticCurveTo(-w*.68,y+12,-w*.4,y+5);
  c.quadraticCurveTo(-w*.18,y+20,0,y+9);
  c.quadraticCurveTo(w*.24,y+20,w*.46,y+5);
  c.quadraticCurveTo(w*.79,y+12,w,y-2);
  c.quadraticCurveTo(w*.44,y-6,i%2?3:-3,tip);
  c.fillStyle=shade;c.fill();c.strokeStyle='#295652';c.lineWidth=1.05;c.stroke();
  c.beginPath();c.moveTo(-2,tip+4);c.quadraticCurveTo(-w*.43,y-5,-w*.9,y);
  c.strokeStyle='#d1db8a86';c.lineWidth=1.35;c.stroke();
 }
}

export function drawMeadowTree(c,scale,kind,seed=0){
 c.save();c.scale(scale,scale);
 roots(c,seed);
 trunk(c,seed);
 if(kind.startsWith('pine'))fir(c,seed,kind==='pineDark');
 else{
  branch(c,[-4,-44],[-17,-77],[-46,-100],13);
  branch(c,[8,-53],[23,-79],[44,-104],11);
  branch(c,[1,-60],[0,-98],[-6,-123],12);
  broadCanopy(c,seed,kind);
 }
 c.restore();
}
