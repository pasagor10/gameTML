// Filled, dimensional spell silhouettes. Fixed particle budgets; visual state never changes combat.
const TAU=Math.PI*2;
const atlas=typeof Image!=='undefined'?new Image():null;
if(atlas){atlas.decoding='async';atlas.src='/assets/ui/vfx/spell-atlas-v1.webp';}
// Black-backed AI-painted textures use screen blending; no rectangular black cards.
function paint(c,index,x,y,size,alpha=1,rotation=0){
 if(!atlas?.complete||!atlas.naturalWidth)return false;
 const cell=atlas.naturalWidth/4;
 c.save();c.translate(x,y);c.rotate(rotation);c.globalAlpha*=alpha;c.globalCompositeOperation='screen';
 c.drawImage(atlas,(index%4)*cell,Math.floor(index/4)*cell,cell,cell,-size/2,-size/2,size,size);c.restore();return true;
}
const clamp=x=>Math.max(0,Math.min(1,x));
function poly(c,points,fill,stroke){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}}
function disk(c,x,y,r,color){if(r<=0)return;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function aura(c,x,y,r,color,alpha=1){if(r<=0)return;c.save();c.globalAlpha*=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.25,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
function oval(c,x,y,rx,ry,color){if(rx<=0||ry<=0)return;c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function shock(c,r,q,color){c.save();c.scale(1,.6);const radius=Math.max(1,r*(.2+q));c.strokeStyle=color;c.lineWidth=Math.max(1,12*(1-q));c.beginPath();c.arc(0,0,radius,0,TAU);c.stroke();c.restore();}
function shard(c,x,y,size,angle,color){c.save();c.translate(x,y);c.rotate(angle);poly(c,[[0,-size],[size*.36,0],[0,size*.6],[-size*.36,0]],color,'#ffffff99');poly(c,[[0,-size],[0,size*.6],[size*.36,0]],'#ffffff99');c.restore();}
function motes(c,r,q,color,count=12){for(let i=0;i<count;i++){const a=i*2.39996,d=r*(.25+q*.9)*( .65+(i%3)*.16),h=Math.sin(q*Math.PI)*(18+(i%4)*12);shard(c,Math.cos(a)*d,Math.sin(a)*d*.6-h,(3+i%3)*(1-q*.6),a+q*4,color);}}
function sword(c,size,color){if(paint(c,0,0,-80*size,185*size))return;c.save();c.scale(size,size);poly(c,[[0,9],[-13,-16],[-10,-132],[0,-153],[10,-132],[13,-16]],color,'#fff5cb');poly(c,[[0,9],[0,-153],[10,-132],[13,-16]],'#ffffff');poly(c,[[-36,-137],[-31,-149],[-7,-141],[7,-141],[31,-149],[36,-137],[10,-129],[-10,-129]],'#ffb740','#fff2ba');poly(c,[[-5,-143],[-5,-168],[5,-168],[5,-143]],'#7e4a24','#ffe09a');shard(c,0,-136,11,0,'#65eaff');for(const side of [-1,1])poly(c,[[side*14,-139],[side*49,-170],[side*42,-148],[side*60,-154],[side*36,-130]],'#fff5cf','#e4b459');c.restore();}
function plume(c,x,y,size,color,q){c.save();c.translate(x,y);c.rotate(-.2+q*.4);const g=c.createLinearGradient(0,-size*1.6,0,size*.2);g.addColorStop(0,'transparent');g.addColorStop(.4,color);g.addColorStop(1,'#fff5bc');c.fillStyle=g;c.beginPath();c.moveTo(-size*.5,0);c.bezierCurveTo(-size*1.1,-size*.8,size*.4,-size*.65,0,-size*1.8);c.bezierCurveTo(size*1.2,-size*.7,size*.85,-size*.2,size*.5,0);c.closePath();c.fill();c.restore();}
function blast(c,r,q,holy=false){const hot=holy?'#fff2ae':'#ffd06a',outer=holy?'#f3bd4f':'#f36b2d';if(paint(c,holy?9:8,0,-r*.2,r*(1.3+q*.9),1-q*.8)){shock(c,r,q,hot);motes(c,r,q,hot,10);return;}c.save();c.globalAlpha*=1-q*.7;aura(c,0,-r*.12,r*1.25,outer,.5);for(let i=0;i<7;i++){const a=i*TAU/7,d=r*(.12+q*.5);plume(c,Math.cos(a)*d,Math.sin(a)*d*.48,r*(.32+.16*(i%2))*(1-q*.35),i%2?hot:outer,q);}oval(c,0,0,r*(.2+q*.65),r*(.13+q*.3),'#ffdc8a33');aura(c,0,-15,r*(.45-q*.25),'#fffbe4',.75);shock(c,r,q,hot);motes(c,r,q,hot,14);c.restore();}
function dragon(c,r,time){if(paint(c,1,0,-10,r*2.05,.88,time*.4))return;c.save();c.scale(1,.65);const a=time*2.5;c.rotate(a);const g=c.createLinearGradient(-r,0,r,0);g.addColorStop(0,'#06564822');g.addColorStop(.5,'#1cce8bcc');g.addColorStop(1,'#d1ffb9');c.fillStyle=g;c.beginPath();for(let i=0;i<=28;i++){const t=i/28,b=t*4.8-2.8,d=r*(.65+.15*t);const x=Math.cos(b)*d,y=Math.sin(b)*d;i?c.lineTo(x,y):c.moveTo(x,y);}for(let i=28;i>=0;i--){const t=i/28,b=t*4.8-2.8,d=r*(.39+.2*t);c.lineTo(Math.cos(b)*d,Math.sin(b)*d);}c.closePath();c.fill();const hx=Math.cos(2)*r*.8,hy=Math.sin(2)*r*.8;c.translate(hx,hy);c.rotate(3.5);poly(c,[[-38,0],[-12,-20],[11,-14],[30,-5],[12,3],[24,10],[-3,18],[-22,10]],'#8affcb','#e1ffe2');poly(c,[[-14,-14],[-25,-43],[3,-22]],'#f8e6a7');poly(c,[[-24,2],[-46,-5],[-30,14]],'#31bba0');disk(c,8,-6,3,'#fff5aa');c.restore();}

export function spectacleZone(c,z,time){
 if(!['whirl','vortex','blizzard'].includes(z.kind))return false;
 const lv=Math.max(1,Math.min(5,z.lv||1)),q=clamp(z.life/z.max),r=z.r;
 c.save();c.translate(z.x,z.y);c.globalAlpha*=Math.min(1,q*4);
 if(z.kind==='whirl'){
  if(atlas?.complete&&atlas.naturalWidth){
   paint(c,11,0,0,r*1.9,.2,time*.4);
   if(z.skill==='dragonstorm')dragon(c,r,time);else paint(c,2,0,-10,r*1.85,.9,time*3);
   for(let i=0;i<4;i++){const a=-time*3+i*TAU/4;c.save();c.translate(Math.cos(a)*r*.82,Math.sin(a)*r*.5);c.rotate(a);sword(c,.25,'#c6f9ff');c.restore();}
   c.restore();return true;
  }
  aura(c,0,-10,r*1.05,z.skill==='dragonstorm'?'#2bc889':'#53a9eb',.18);
  for(let i=0;i<3;i++){const a=time*(5+i)+i*TAU/3;c.save();c.scale(1,.62);c.rotate(a);const g=c.createLinearGradient(-r,0,r,0);g.addColorStop(0,'transparent');g.addColorStop(.7,z.skill?'#49e5a9':'#65c6ff');g.addColorStop(1,'#f2ffff');c.fillStyle=g;c.beginPath();c.arc(0,0,r*(.8+i*.055),-.9,1.8);c.quadraticCurveTo(r*.1,r*.15,r*.35,-r*.45);c.closePath();c.fill();c.restore();}
  if(z.skill==='dragonstorm')dragon(c,r,time);else paint(c,2,0,-15,r*1.7,.65,time*3);
  for(let i=0;i<Math.min(6,lv+2);i++){const a=-time*4+i*TAU/(lv+2);c.save();c.translate(Math.cos(a)*r*.85,Math.sin(a)*r*.5-12);c.rotate(a+Math.PI/2);sword(c,.26, '#83deff');c.restore();}
 }else if(z.kind==='vortex'){
  if(atlas?.complete&&atlas.naturalWidth){oval(c,0,0,r*.26,r*.21,'#030211');paint(c,4,0,0,r*2.1,.9,-time*.12);for(let i=0;i<8;i++){const a=time+i*2.4,d=r*(.5+(i%3)*.2);shard(c,Math.cos(a)*d,Math.sin(a)*d*.6,4,a,'#deb8ff');}c.restore();return true;}aura(c,0,0,r*1.2,'#7942dc',.3);c.save();c.scale(1,.58);c.rotate(-.22);const g=c.createRadialGradient(0,0,r*.12,0,0,r);g.addColorStop(0,'#030011');g.addColorStop(.3,'#100327');g.addColorStop(.43,'#fbb1ff');g.addColorStop(.52,'#8d3fe4');g.addColorStop(1,'#5420bb00');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
  for(let i=0;i<4;i++){c.save();c.rotate(-time*1.8+i*TAU/4);poly(c,[[r*.2,0],[r*.75,-r*.35],[r,-r*.1],[r*.55,r*.12]],i%2?'#ab5be777':'#dcaaff66');c.restore();}c.restore();
  oval(c,0,0,r*.26,r*.19,'#030211');aura(c,0,-r*.2,r*.28,'#d2b0ff',.25);
  for(let i=0;i<12;i++){const t=(time*.35+i*.137)%1,a=i*2.4-time*1.7,d=r*(1-t*.85);shard(c,Math.cos(a)*d,Math.sin(a)*d*.58,3+(i%3),a,'#e7c8ff');}
 }else{
  aura(c,0,0,r,'#5cafff',.2);paint(c,11,0,0,r*1.8,.35,time*.3);paint(c,10,0,-r*.1,r*1.65,.65);for(let i=0;i<8;i++){const a=i*2.4,d=r*(.35+(i%3)*.2),pulse=.8+Math.sin(time*3+i)*.15;c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.6);shard(c,0,-18, (23+lv*3)*pulse,(i%2?-.25:.2),'#77d8ff');c.restore();}for(let i=0;i<16;i++){const t=(time*.7+i*.137)%1,a=i*2.4,d=r*(.3+(i%4)*.18);shard(c,Math.cos(a)*d+t*20,Math.sin(a)*d*.6-t*60,4,Math.PI/4,'#e7fbff');}
 }
 c.restore();return true;
}

export function spectacleShot(c,s,time){
 if(!['ice','crescent','rocket'].includes(s.style))return false;
 const a=Math.atan2(s.vy,s.vx),lv=Math.max(1,Math.min(5,s.lv||1));c.save();c.translate(s.x,s.y);c.rotate(a);
 if(s.style==='ice'){
  aura(c,-8,0,35,'#4bbdff',.45);poly(c,[[-65,-5],[-8,-13],[25,0],[-8,13],[-65,5]],'#8be4ff88');shard(c,1,0,25,Math.PI/2,'#97eeff');
 }else if(s.style==='crescent'){
  const r=28+lv*4;if(paint(c,2,0,0,r*2.4)){c.restore();return true;}aura(c,0,0,r*1.4,'#67bfff',.3);c.fillStyle='#78c9ffff';c.beginPath();c.arc(-r*.35,0,r,-1.35,1.35);c.quadraticCurveTo(r*.1,0,-r*.35+Math.cos(-1.35)*r,Math.sin(-1.35)*r);c.fill();c.fillStyle='#f4ffff';c.beginPath();c.arc(-r*.25,0,r*.85,-1.25,1.25);c.quadraticCurveTo(r*.3,0,-r*.25+Math.cos(-1.25)*r*.85,Math.sin(-1.25)*r*.85);c.fill();
 }else{
  const k=s.skill==='annihilation'?1.7:1+lv*.08;if(paint(c,7,-8,0,70*k,1,Math.PI/4)){c.restore();return true;}c.scale(k,k);const flicker=1+Math.sin(time*31)*.12;
  aura(c,-25,0,34,'#ff932f',.35);poly(c,[[-10,-5],[-32,-11],[-70*flicker,0],[-32,11],[-10,5]],'#ff7a21aa');poly(c,[[-10,-3],[-48*flicker,0],[-10,3]],'#fff1b4');poly(c,[[22,0],[8,-8],[-15,-8],[-15,8],[8,8]],'#8babc3','#e2f7ff');poly(c,[[22,0],[8,-8],[8,8]],'#ff4f45');poly(c,[[-15,-7],[-24,-15],[-6,-7]],'#d8e7ee');poly(c,[[-15,7],[-24,15],[-6,7]],'#d8e7ee');
 }
 c.restore();return true;
}

export function spectacleEffect(c,f,time){
 if(!['blade','meteor','nova','explosion','lightning','dashline','arcane'].includes(f.kind))return false;
 const q=clamp(1-f.life/f.max),lv=Math.max(1,Math.min(5,f.lv||1));c.save();
 if(f.kind==='dashline'){
  const dx=f.tx-f.x,dy=f.ty-f.y,len=Math.hypot(dx,dy),w=(f.width||30)*(1-q*.6);c.translate(f.x,f.y);c.rotate(Math.atan2(dy,dx));c.globalAlpha*=1-q;
  if(f.skill==='worldsplitter'){c.save();c.translate(len,0);c.rotate(-Math.PI/2);sword(c,Math.min(3.2,len/155),'#ffd76a');c.restore();}
  else{const g=c.createLinearGradient(0,-w,0,w);g.addColorStop(0,'transparent');g.addColorStop(.3,f.color||'#ae9aff');g.addColorStop(.5,'#ffffff');g.addColorStop(.7,f.color||'#ae9aff');g.addColorStop(1,'transparent');poly(c,[[0,-w*.4],[len*.93,-w],[len+30,0],[len*.93,w],[0,w*.4]],g);for(let i=0;i<5;i++)shard(c,len*(i+.5)/5,Math.sin(time*17+i)*w,7,Math.PI/2,'#e2faff');}
  aura(c,len,0,w*2,'#d3f5ff',.7);paint(c,15,len,0,w*3.5,1-q);paint(c,11,0,0,w*2.4,.65,time);c.restore();return true;
 }
 if(f.kind==='lightning'){
  const dx=f.tx-f.x,dy=f.ty-f.y,len=Math.hypot(dx,dy);c.translate(f.x,f.y);c.rotate(Math.atan2(dy,dx));const points=[[0,0]];for(let i=1;i<7;i++)points.push([len*i/7,Math.sin(i*11+f.x)*18]);points.push([len,0]);
  for(const [width,color]of[[19,'#ad7bff44'],[9,'#c9a3ff'],[3,'#ffffff']]){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=width;c.strokeStyle=color;c.stroke();}aura(c,len,0,40,'#bd85ff',.6);paint(c,12,len,0,110,.85);for(let i=0;i<4;i++)shard(c,len+Math.cos(i*1.6)*18,Math.sin(i*1.6)*18,8,i,'#fff2ff');c.restore();return true;
 }
 c.translate(f.x,f.y);
 if(f.kind==='blade'){
  const grand=f.skill==='heavensword',orbital=f.skill==='orbital',size=grand?2.4:1+lv*.15,drop=(1-Math.min(1,q*1.6))*(grand?340:220);
  aura(c,0,0,grand?170:65,orbital?'#66ddff':'#ffce56',.25);shock(c,grand?100:40,q,'#ffdc7e');
  if(orbital){paint(c,6,0,-230,160,.9);paint(c,11,0,0,150,.55,time*.5);const g=c.createLinearGradient(-45,0,45,0);g.addColorStop(0,'transparent');g.addColorStop(.35,'#47bbff99');g.addColorStop(.5,'#e6ffff');g.addColorStop(.65,'#47bbff99');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(-45,-540,90,540);c.save();c.translate(0,-260);c.rotate(time);for(let i=0;i<3;i++){c.rotate(TAU/3);poly(c,[[18,-8],[75,-16],[85,0],[75,16],[18,8]],'#73cfff88','#d8fbff');}c.restore();}
  else{c.translate(0,-drop);aura(c,0,-95*size,110*size,'#fbd275',.25);sword(c,size,'#ffc956');}
 }else if(f.kind==='meteor'){
  const r=f.r||100,fall=(1-q)*(f.skill?460:300),x=fall*.4,y=-fall,size=20+lv*5;
  oval(c,0,0,r,r*.6,'#e5863930');shock(c,r*.7,q,'#ffa761');c.translate(x,y);if(paint(c,3,0,-35,size*5.5)){c.restore();return true;}c.rotate(.4);
  const g=c.createLinearGradient(0,0,0,-220);g.addColorStop(0,'#fff1a8');g.addColorStop(.3,'#ff8628cc');g.addColorStop(1,'#ff302000');poly(c,[[-size,0],[-size*1.6,-60],[0,-240],[size*1.4,-80],[size,0]],g);aura(c,0,0,size*2,'#ff942b',.55);poly(c,[[-size,-6],[-size*.6,-size],[size*.4,-size*.9],[size,-2],[size*.6,size*.8],[-size*.4,size]],'#7b3d2e','#ffdc83');poly(c,[[0,-size*.8],[size*.4,-size*.9],[size,-2],[0,size*.5]],'#d46a36');poly(c,[[-size*.6,-6],[-4,-14],[7,-4],[size*.6,3],[3,7],[-5,3]],'#ffe39a');
 }else if(f.kind==='explosion'){
  const r=f.r||90;if(f.style==='earth'){paint(c,14,0,-r*.15,r*(1.2+q*.5),1-q*.8);oval(c,0,0,r*.85,r*.5,'#704b3a44');shock(c,r,q,'#fbd492');for(let i=0;i<10;i++){const a=i*2.4,d=r*(.3+q*.6),h=Math.sin(q*Math.PI)*(45+i%3*15);c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.6-h);c.rotate(i+q*2);poly(c,[[-9,0],[-5,-13],[9,-8],[12,4],[0,10]],'#8f6c48','#d2b382');c.restore();}aura(c,0,0,r*.7,'#ffc05c',.3);}else blast(c,r,q,f.style==='holy');
 }else{
  const r=f.r||130,gold=f.skill==='divinenova',color=gold?'#ffc34c':'#9675ed';aura(c,0,0,r*(.35+q*.6),color,.28);shock(c,r,q,gold?'#ffdb86':'#d3d6ff');
  if(gold&&paint(c,5,0,0,r*(.6+q*.8),1-q*.7,time*.06)){motes(c,r,q,'#fff0a0',10);c.restore();return true;}
  if(!gold)paint(c,13,0,-15,r*(.4+q*.5),.65*(1-q*.6),time*.1);
  if(gold){const radius=24+q*r*.55;for(let i=0;i<10;i++){const a=i*TAU/10+q*.7;poly(c,[[Math.cos(a)*radius*.7,Math.sin(a)*radius*.7],[Math.cos(a+.07)*radius*1.8,Math.sin(a+.07)*radius*1.8],[Math.cos(a+.14)*radius*.7,Math.sin(a+.14)*radius*.7]],'#ffd76c88');}aura(c,0,0,radius,'#ffd474',.6);disk(c,0,0,radius*.35,'#fff0b5');}
  else{for(let i=0;i<8;i++){const a=i*TAU/8+q;shard(c,Math.cos(a)*r*q,Math.sin(a)*r*q*.6,16*(1-q*.7),a,'#bca1ff');}aura(c,0,0,50*(1-q)+5,'#fff3ff',.6);}
  motes(c,r,q,gold?'#fff0a0':'#e3c9ff',12);
 }
 c.restore();return true;
}
