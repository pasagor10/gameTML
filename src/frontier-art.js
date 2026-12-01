import {ARENA_POLYGON,isInArena} from './arena.js';
import {FRONTIER_VENDOR} from './frontier.js';
import {frontierLayout} from './frontier-layout.js';
import {rnd,oval,poly,rr,line,glow,text} from './town-art.js';

const terrainCache=new Map();
const propCache=new Map();
const reducedMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const scenery={
 fern:{cover:'tree',count:10,house:'บ้านเก็บสมุนไพรร้าง',landmark:'fern'},
 amber:{cover:'quarry',count:5,landmark:'quarry'},
 mist:{cover:'reeds',count:6,landmark:'mist'},
 snow:{cover:'tree',count:5,landmark:'snow'},
 glacier:{cover:'ice',count:6,landmark:'ice'},
 thunder:{cover:'coil',count:4,landmark:'coil'},
 cinder:{cover:'tree',count:4,landmark:'ember'},
 magma:{cover:'basalt',count:5,landmark:'vent'},
 ruins:{cover:'arch',count:4,house:'หอประตูเมืองร้าง',landmark:'arch'},
 lotus:{cover:'lotus',count:6,landmark:'lotus'},
 prism:{cover:'prism',count:6,landmark:'prism'},
 crown:{cover:'shard',count:4,landmark:'sphere'},
};
const anchors=[[-750,365],[-320,365],[230,360],[645,190],[-870,-260],[-290,-390],[250,-555],[720,-300],[-1000,670],[425,680]];

export function frontierProps(region,left,right,top,bottom){
 let props=propCache.get(region.id);
 if(!props){
  const seed=region.stage*109;
  const config=scenery[region.id]??{cover:'tree',count:7,landmark:'beacon'};
  const foreground=anchors.slice(0,config.count).map(([x,y],i)=>{
   const size=170+rnd(seed+i+52)*100;
   return {x:x+(rnd(seed+i)-.5)*115,y:y+(rnd(seed+i+30)-.5)*105,
    kind:config.cover,size,w:size*1.4,h:size*1.4,seed:seed+i};
  }).filter(p=>isInArena(p,90)&&(!region.camp||Math.hypot(p.x-FRONTIER_VENDOR.x,p.y-FRONTIER_VENDOR.y)>225));
  const {site:[x,y]}=frontierLayout(region);
  props=[
   ...foreground,
   ...(config.house?[{x:-495,y:-340,kind:'ruin',size:161,w:245,h:195,seed:seed+21,landmark:config.house}]:[]),
   ...(!region.camp?[{x,y,kind:config.landmark,size:280,w:440,h:390,seed:seed+34}]:[]),
   ...[[175,-85],[535,-490],[-655,580]].map(([x,y],i)=>({
    x,y,kind:'beacon',size:55,w:56,h:110,seed:seed+i,
   })),
  ].map(prop=>({...prop,region}));
  propCache.set(region.id,props);
 }
 return props.filter(p=>p.x+p.w/2>left&&p.x-p.w/2<right&&p.y+30>top&&p.y-p.h<bottom);
}

function ancientTree(c,prop,t){
 const {region,seed,size:s}=prop;
 const cold=region.terrain==='ice',charred=['cinder','magma','ruins'].includes(region.id);
 const sway=Math.sin(t*1.35+seed)*5;
 oval(c,0,9,s*.38,s*.105,'#17233255');
 poly(c,[[-s*.22,9],[-s*.09,-16],[-s*.045,-s*.64],[s*.06,-s*.65],[s*.09,-12],[s*.22,9],[s*.08,5],[0,13],[-s*.08,6]],charred?'#4a3743':'#6e524e','#302c3b',3);
 line(c,-s*.035,-s*.59,-s*.055,-9,'#a88a6f',3);
 for(const side of [-1,1]){
  line(c,0,-s*.4,side*s*.25+sway,-s*.79,'#483746',s*.045);
  line(c,side*s*.17,-s*.67,side*s*.31+sway,-s*.72,'#483746',s*.025);
 }
 c.save();c.translate(sway,0);
 if(cold||charred){
  for(let i=0;i<4;i++){
   const y=-s*(.43+i*.14),w=s*(.41-i*.073);
   poly(c,[[-w,y+8],[-w*.42,y-s*.11],[0,y-s*.35],[w*.38,y-s*.12],[w,y],[w*.2,y+s*.07]],cold?'#465f76':'#503f58','#2c3349',2);
   line(c,-w*.83,y-2,0,y-s*.27,region.accent,3);
  }
 }else{
  for(const [x,y,rx,ry] of [[-.29,-.67,.27,.19],[.28,-.71,.28,.2],[-.13,-.86,.34,.21],[.17,-.93,.28,.22],[0,-1.04,.25,.18]]){
   const shade=c.createLinearGradient(0,s*(y-ry),0,s*(y+ry));
   shade.addColorStop(0,region.accent);shade.addColorStop(1,'#294654');
   oval(c,s*x,s*y,s*rx,s*ry,shade);
   for(let i=0;i<4;i++)oval(c,s*(x+(rnd(seed+i+y*17)-.5)*rx),s*(y-ry*.33+i*.024),s*.027,s*.014,'#e9f3c425');
  }
 }
 c.restore();
 for(let i=0;i<4;i++){
  const a=seed+i*2.2+t*.85;
  oval(c,(i-1.5)*s*.22+Math.cos(a)*17,-s*(.38+i*.12)+Math.sin(a)*9,2.3,2.3,region.accent);
 }
}

function ruin(c,prop,t){
 const {size:s,region,seed,landmark}=prop;
 const tower=region.id==='ruins';
 const h=tower?s*.93:s*.57, w=s*(tower?.47:.65);
 oval(c,0,8,w*1.31,26,'#1b263559');
 poly(c,[[-w,3],[-w,-h],[-w*.59,-h-8],[-w*.46,-h+8],
  [0,-h*.82],[w*.3,-h+15],[w,-h-3],[w,3]],'#847b89','#3b374b',3);
 poly(c,[[w*.59,-h*.89],[w,-h-3],[w,3],[w*.56,3]],'#555065');
 for(let y=-h*.64;y<0;y+=18){
  line(c,-w+3,y,w-2,y,'#5b536a',2);
  for(let i=-2;i<=2;i++){
   const x=(i+Math.round(y/18)%2*.31)*w*.39;
   line(c,x,y,x-2,y+15,'#5b536a',1);
  }
 }
 if(!tower){
  poly(c,[[-w*1.13,-h+3],[-w*.14,-h-s*.4],[w*.15,-h-s*.34],[w*.07,-h-s*.19],
   [w*.27,-h-s*.09],[w*.69,-h+s*.035]],'#735c68','#40384d',3);
  for(let i=0;i<4;i++)line(c,-w*.92+i*15,-h,w*-.12+i*11,-h-s*.32+i*8,'#ae8580',2);
 }else{
  for(const x of [-w*.83,w*.78])rr(c,x-8,-h-16,18,20,2,'#85778f','#473d52',2);
 }
 rr(c,-w*.21,-h*.59,w*.42,h*.59,[19,19,0,0],'#342b43','#524460',3);
 poly(c,[[-w*.29,-1],[-w*.24,-h*.36],[w*.20,-h*.30],[w*.16,-1]],'#6e5657','#40364b',2);
 for(let i=0;i<5;i++){
  const x=(rnd(seed+i)-.5)*w*2.5,y=4+i*2;
  poly(c,[[x-11,y],[x-6,y-8],[x+8,y-7],[x+12,y+2]],'#88818f','#494255',1.4);
 }
 c.beginPath();c.moveTo(w*.52,-h*.69);
 c.quadraticCurveTo(w*.72+Math.sin(t*2+seed)*9,-h*.53,w*.56,-h*.27);
 c.lineTo(w*.37,-h*.31);c.lineTo(w*.35,-h*.66);c.closePath();c.fillStyle=region.accent;c.fill();
 if(landmark){
  rr(c,-78,14,156,23,4,'#2c2636dc','#b09271',1);
  text(c,landmark,0,26,13);
 }
}

function crystalFormation(c,s,accent,t,kind){
 const icy=kind==='ice', shards=kind==='shard';
 const bases=icy?[[-.38,0,.43,-.23],[-.04,0,1.08,-.22],[.34,-.04,.81,-.15]]:
  shards?[[-.43,-.29,.44,-.18],[.42,-.22,.51,.19],[0,-.11,.72,.02]]:
  [[-.35,-.05,.48,-.26],[.27,-.03,.64,.17],[-.04,0,.86,.05],[.12,.02,.39,-.1]];
 for(const [x,y,h,lean] of bases){
  const bx=x*s,by=y*s,top=by-h*s,tip=bx+lean*s,w=s*(icy?.13:.10);
  if(shards)oval(c,bx,10,w*1.8,8,'#1e294885');
  poly(c,[[bx-w,by],[bx-w*1.28,by-h*s*.46],[tip,top],[bx+w,by-h*s*.35],[bx+w*.85,by]],
   icy?'#72aecf':accent,'#383d61',2.5);
  poly(c,[[tip,top],[bx+w,by-h*s*.35],[bx+w*.85,by],[bx,by]],icy?'#427698':'#57477a90');
  line(c,tip,top+5,bx-w*.19,by-h*s*.18,'#e1f8f2',2);
  const px=bx+Math.sin(t*1.7+x*9)*w,py=top+18+Math.sin(t*2+x)*9;
  line(c,px-4,py,px+4,py,'#f6f9df',1.7);line(c,px,py-4,px,py+4,'#f6f9df',1.7);
 }
}
function wildLandmark(c,{size:s,seed,region,kind},t){
 const {accent}=region;
 oval(c,0,11,s*.58,s*.13,'#17233266');
 if(['ice','prism','shard'].includes(kind)){crystalFormation(c,s,accent,t,kind);return;}
 if(kind==='lotus'||kind==='reeds'||kind==='mist'){
  for(const x of [-.34,0,.31]){
   const y=x===0?-.62:-.39,sway=Math.sin(t*1.8+x*13)*s*.045;
   c.beginPath();c.moveTo(x*s,3);c.quadraticCurveTo(x*s-s*.05,y*s*.48,x*s+sway,y*s);
   c.strokeStyle=accent;c.lineWidth=s*.022;c.stroke();
   if(kind==='lotus'){
    for(const side of [-1,1])poly(c,[[x*s+sway,y*s],[x*s+sway+side*s*.17,y*s-s*.14],
     [x*s+sway+side*s*.09,y*s+s*.04]],'#cc86b4','#814b87',2);
    oval(c,x*s+sway,y*s,8,5,'#ffe3a0');
   }else oval(c,x*s+sway,y*s,s*.034,s*.075,kind==='mist'?'#c8e2d0':'#567671');
  }
  if(kind==='mist')for(let i=0;i<4;i++)oval(c,(Math.sin(t*.45+i)*.36)*s,-s*(.18+i*.095),s*.47,s*.042,'#deefef24');
 }else if(kind==='coil'||kind==='sphere'){
  for(const side of [-1,1])poly(c,[[side*s*.43,0],[side*s*.17,-s*.63],[side*s*.13,-s*.66],
   [side*s*.22,-s*.16],[side*s*.28,0]],'#676183','#423a59',2.5);
  const y=-s*.67+Math.sin(t*1.7)*8;
  glow(c,0,y,s*.36,'rgba(164,238,244,.48)');
  c.save();c.translate(0,y);c.rotate(t*.4);
  for(const [rx,ry] of [[.24,.075],[.075,.24]]){
   c.beginPath();c.ellipse(0,0,s*rx,s*ry,0,0,Math.PI*2);c.strokeStyle='#e6dbb3';c.lineWidth=2.5;c.stroke();
  }
  c.restore();
  poly(c,[[0,y-s*.11],[s*.08,y],[0,y+s*.11],[-s*.08,y]],accent,'#fff0b7',2);
 }else if(kind==='arch'){
  for(const side of [-1,1]){
   poly(c,[[side*s*.55,0],[side*s*.44,-s*.63],[side*s*.21,-s*.86],
    [side*s*.09,-s*.80],[side*s*.30,-s*.57],[side*s*.34,0]],'#7e718a','#312c43',3);
   for(let i=1;i<5;i++)line(c,side*s*.34,-i*s*.10,side*s*(.55-i*.018),-i*s*.10,'#50475e',2);
  }
  const dy=Math.sin(t*1.25)*7;
  poly(c,[[-15,-s*.75+dy],[7,-s*.83+dy],[19,-s*.71+dy],[0,-s*.62+dy]],accent,'#554264',2);
 }else if(['basalt','vent','ember','quarry'].includes(kind)){
  const hot=kind==='vent'||kind==='ember';
  for(const [dx,w,h] of [[-.36,.13,.35],[-.14,.16,.62],[.11,.15,.76],[.33,.14,.48]]){
   const px=s*dx,fx=px-w*s,rx=px+w*s;
   poly(c,[[fx,0],[fx,-h*s+12],[px,-h*s],[rx,-h*s+9],[rx,0]],hot?'#5c4056':'#69536a','#342b47',2);
   poly(c,[[px,-h*s],[rx,-h*s+9],[rx,0],[px,0]],hot?'#392d46':'#493a58');
   line(c,fx+4,-h*s+14,px,-h*s+6,accent,3);
  }
  for(let i=0;i<5;i++){
   const a=(t*.65+i*.19)%1,px=Math.sin(seed+i*2.8+a*2)*s*.34;
   oval(c,px,-s*(.23+a*.64),hot?4-a*2:2.2,hot?3-a:2.2,hot?'#ffc083':accent);
  }
 }else{
  const shade=kind==='snow'?'#d3e3ef':accent;
  for(const side of [-1,1])poly(c,[[0,0],[side*s*.05,-s*.2],[side*s*.42,-s*.61],
   [side*s*.58,-s*.48],[side*s*.37,-s*.17]],shade,'#475d77',2);
  for(let i=0;i<7;i++)oval(c,Math.sin(seed+i*2.1+t*.9)*s*.5,-s*(.1+i*.09),2.5,2.5,'#e6f6e8');
 }
}

export function drawFrontierProp(c,prop,time){
 const t=reducedMotion?.matches?0:time;
 c.save();c.translate(prop.x,prop.y);
 if(prop.kind==='tree')ancientTree(c,prop,t);
 else if(prop.kind==='ruin')ruin(c,prop,t);
 else if(prop.kind!=='beacon')wildLandmark(c,prop,t);
 else{
  const {region,seed}=prop,h=-67+Math.sin(t*2+seed)*6;
  oval(c,0,2,23,8,'#191f305c');
  poly(c,[[-18,1],[-12,-35],[0,-42],[12,-35],[18,1]],'#5c536c','#312b47',2);
  glow(c,0,h,36,'rgba(173,228,242,.42)');
  poly(c,[[0,h-16],[10,h],[0,h+13],[-10,h]],region.accent,'#f5d8ae',1.5);
 }
 c.restore();
}

function feature(c,x,y,region,size){
 const {accent,terrain}=region;
 oval(c,x,y,size*.53,size*.16,'#141c294c');
 if(terrain==='marsh'){
  oval(c,x,y,size*.56,size*.3,'#355965');
  for(const side of[-1,1])poly(c,[[x,y],[x+side*size*.21,y-size*.32],[x+side*size*.28,y-4]],accent,'#394b67',2);
 }else if(terrain==='grove'){
  rr(c,x-size*.09,y-size*.55,size*.18,size*.57,3,'#77574d','#3a3947',2);
  poly(c,[[x-size*.48,y-size*.29],[x-size*.32,y-size*.53],[x-size*.38,y-size*.56],
   [x,y-size*1.36],[x+size*.38,y-size*.56],[x+size*.32,y-size*.53],[x+size*.48,y-size*.29]],
   '#435f68','#293547',2);
  line(c,x,y-size*1.3,x-size*.31,y-size*.55,accent,2);
 }else{
  const peak=terrain==='rock'?.78:1.36;
  poly(c,[[x-size*.42,y],[x-size*.3,y-size*.53],[x,y-size*peak],[x+size*.38,y-size*.4],[x+size*.45,y]],
   accent,'#3e4058',2);
  poly(c,[[x,y-size*peak],[x+size*.38,y-size*.4],[x+size*.45,y],[x+size*.13,y]],'#30395284');
 }
}
function groundLandmark(c,region,{motif,site:[x,y]}){
 const {accent,ground,stage}=region;
 c.save();c.translate(x,y);
 if(['pools','lotuses','clearing'].includes(motif)){
  const pools=motif==='clearing'?[[0,0,230,128]]:[[-132,70,155,82],[128,6,174,92],[20,-162,114,68]];
  for(const [px,py,rx,ry] of pools){
   oval(c,px,py,rx+13,ry+9,'#233c4c');
   oval(c,px,py,rx,ry,motif==='clearing'?'#b4ac884f':motif==='pools'?'#658b98':'#455b80');
   for(let i=0;i<12;i++){
    const angle=i*2.4,r=Math.sqrt(i/12);
    oval(c,px+Math.cos(angle)*rx*r,py+Math.sin(angle)*ry*r,8+i%3*3,2+i%4,accent+'a0');
   }
  }
 }else if(['fissure','lava','roots'].includes(motif)){
  const marks=[[-420,-220],[-215,-145],[-130,-5],[72,65],[125,175],[320,250]];
  for(const [width,color] of [[92,'#252d45'],[66,motif==='lava'?'#d24d48':motif==='roots'?'#293f49':'#5089ad'],[11,accent]]){
   c.beginPath();marks.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));
   c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
 }else{
  const glyph=motif==='sigil'||motif==='prisms';
  const sizes=motif==='terraces'?[285,216,150,86]:motif==='quarry'?[260,192,122]:[215,159,96];
  for(const [i,r] of sizes.entries()){
   if(glyph){
    c.beginPath();c.ellipse(0,0,r,r*.54,i*.16,0,Math.PI*2);
    c.strokeStyle=i%2?accent:'#272d4d';c.lineWidth=i===0?6:3;c.stroke();
   }else{
    const points=[[-r,-r*.15],[-r*.54,-r*.58],[r*.23,-r*.63],[r,-r*.17],[r*.73,r*.37],[-r*.52,r*.46]];
    poly(c,points,i%2?ground:accent+'44',accent+'ad',2);
   }
  }
  for(let i=0;i<17;i++){
   const px=(rnd(stage+i)-.5)*340,py=(rnd(stage+i+35)-.5)*160;
   if(motif==='blocks')rr(c,px,py,32+i%4*12,14,2,'#ada1aa','#4c465c',2);
   else if(motif==='drifts')oval(c,px,py,30+i%5*7,10,'#daecf0ad');
   else if(motif==='embers')oval(c,px,py,11+i%5,5,i%3?'#342b3d':'#e58565');
   else poly(c,[[px-7,py],[px,py-14],[px+7,py],[px,py+6]],accent+'b0');
  }
 }
 c.restore();
}
function terrain(c,region){
 c.fillStyle='#203248';c.fillRect(-1800,-1800,3600,3600);
 poly(c,ARENA_POLYGON.map(({x,y})=>[x,y]),region.ground,region.accent,5);
 c.save();c.clip();
 const seed=region.stage*173;
 for(let i=0;i<420;i++){
  const x=-1300+rnd(seed+i)*2600,y=-1150+rnd(seed+i+4000)*2450;
  oval(c,x,y,13+rnd(seed+i+21)*25,7,i%3?'#ffffff12':'#0b19232b');
 }
 const layout=frontierLayout(region),{route}=layout;
 groundLandmark(c,region,layout);
 for(const [color,width] of [['#26334e',region.camp?104:86],[region.accent,region.camp?88:70],['#524e6375',region.camp?76:58]]){
  c.beginPath();c.moveTo(route[0].x,route[0].y);
  for(const {x,y} of route.slice(1))c.lineTo(x,y);
  c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();
 }
 for(let i=0;i<86;i++){
  const x=-1210+rnd(seed+i+921)*2450,y=-1040+rnd(seed+i+526)*2250;
  if(route.slice(1).some((p,j)=>{
   const q=route[j],dx=p.x-q.x,dy=p.y-q.y;
   const t=Math.min(1,Math.max(0,((x-q.x)*dx+(y-q.y)*dy)/(dx*dx+dy*dy)));
   return Math.hypot(x-q.x-t*dx,y-q.y-t*dy)<125;
  })||region.habitats.some(h=>Math.hypot(x-h.x,y-h.y)<h.spread+25))continue;
  feature(c,x,y,region,28+rnd(seed+i+736)*80);
 }
 c.restore();
}
export function drawFrontier(c,region){
 let image=terrainCache.get(region.id);
 if(!image){
  image=c.canvas.ownerDocument.createElement('canvas');image.width=image.height=1200;
  const paint=image.getContext('2d');paint.scale(1/3,1/3);paint.translate(1800,1800);
  terrain(paint,region);terrainCache.set(region.id,image);
  if(terrainCache.size>4)terrainCache.delete(terrainCache.keys().next().value);
 }
 c.drawImage(image,-1800,-1800,3600,3600);
}
export function drawCamp(c,time){
 const {x,y}=FRONTIER_VENDOR;
 if(reducedMotion?.matches)time=0;
 c.save();c.translate(x,y);
 oval(c,0,15,147,48,'#23314085');
 for(const side of[-1,1]){
  const tx=side*91;
  poly(c,[[tx-56,15],[tx-17,-61],[tx+22,-68],[tx+68,15]],'#bd8e68','#473a50',4);
  poly(c,[[tx-25,15],[tx+4,-52],[tx+34,15]],'#52465d','#51435d',2);
  line(c,tx+4,-52,tx+4,15,'#e5be87',2);
 }
 for(let i=0;i<5;i++){
  const drift=(time*19+i*17)%85;
  oval(c,Math.sin(drift*.045)*12,-4-drift,4+drift*.11,2+drift*.06,'#e9d6b735');
 }
 glow(c,0,27,65,'rgba(255,166,99,.5)');
 poly(c,[[-17,34],[-12,12],[0,-6+Math.sin(time*6)*4],[13,16],[16,34]],'#ef9b5b','#f9c87d',2);
 rr(c,-74,-118,148,30,5,'#272138','#d8af78',2);
 text(c,'เสบียง · กด E',0,-102,16);
 c.restore();
}
