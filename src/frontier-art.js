import {frontierLandmarks,drawFrontierLandmark} from './frontier-landmarks.js';
import {drawMeadowTree} from './meadow-tree-art.js';
import {regionPalette} from './region-paint.js';
import {drawWoodlandFir} from './woodland-art.js';
import {ARENA_POLYGON,isInArena} from './arena.js';
import {FRONTIER_VENDOR} from './frontier.js';
import {frontierLayout} from './frontier-layout.js';
import {drawIsland,islandProps,drawIslandProp} from './island-art.js';
import {rnd,oval,poly,rr,line,glow,text,sprite} from './town-art.js';

const groundCache=new Map();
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
    kind:config.cover,size,w:size*(region.id==='fern'?1.7:1.4),h:size*1.4,seed:seed+i};
  }).filter(p=>isInArena(p,90)&&(!region.camp||Math.hypot(p.x-FRONTIER_VENDOR.x,p.y-FRONTIER_VENDOR.y)>225));
  const {site:[x,y]}=frontierLayout(region);
  props=[
   ...foreground,
   ...(region.id==='amber'?[
    {x:-685,y:368,size:1.24,treeStyle:'autumn'},
    {x:593,y:335,size:1.02,treeStyle:'gold'},
    {x:-341,y:-478,size:.86,treeStyle:'autumn'},
    {x:478,y:-355,size:.95,treeStyle:'gold'},
   ].map((p,i)=>({...p,w:184*p.size,h:215*p.size,kind:'amber-tree',seed:seed+i})):[]),
   ...scatteredScenery(region),
   ...islandProps(region.id,(px,py)=>{
    const {route,site:[sx,sy]}=frontierLayout(region);
    if(Math.hypot(px-sx,py-sy)<330||Math.hypot(px+495,py+340)<220)return false;
    if(region.camp&&Math.hypot(px-FRONTIER_VENDOR.x,py-FRONTIER_VENDOR.y)<300)return false;
    if(region.habitats.some(h=>Math.hypot(px-h.x,py-h.y)<(h.spread??110)+110))return false;
    if([...anchors,[175,-85],[535,-490],[-655,580]].some(([ax,ay])=>Math.hypot(px-ax,py-ay)<170))return false;
    return !route.slice(1).some((p,j)=>{
     const q=route[j],dx=p.x-q.x,dy=p.y-q.y,t=Math.min(1,Math.max(0,((px-q.x)*dx+(py-q.y)*dy)/(dx*dx+dy*dy)));
     return Math.hypot(px-q.x-t*dx,py-q.y-t*dy)<150;
    });
   }),
   ...frontierLandmarks(region),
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

const fernLeafSprites=new Map();
const fernLeafColors=[
 ['#285044','#47774f','#75a366','#9ac478'],
 ['#396341','#65994d','#9ac367','#c0dc83'],
 ['#597741','#8bac57','#bad571','#e2e9a0'],
];

function paintFernFrond(c,[shadow,green,light,vein]){
 const length=128;
 c.strokeStyle=vein;c.lineWidth=1.15;
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.5,-length*.18,length,0);c.stroke();
 for(let i=1;i<=15;i++){
  const u=i/16,px=length*u,py=-length*.36*u*(1-u);
  const reach=length*.29*Math.sin(Math.PI*u)**.8*(1-u*.35);
  for(const side of [-1,1]){
   const y=py+side*reach,tip=px+reach*.68;
   c.beginPath();c.moveTo(px-3,py);
   c.bezierCurveTo(px-7,py+side*reach*.48,tip-7,y+side*2,tip,y);
   c.quadraticCurveTo(tip-4,y-side*reach*.37,px+5,py);
   c.fillStyle=side===1?green:shadow;c.fill();
   c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+1,y-side*reach*.34,tip-1,y);
   c.strokeStyle=light+'63';c.lineWidth=.52;c.stroke();
   if(i%3===0){
    c.beginPath();c.moveTo(px+2,py+side*reach*.47);
    c.lineTo(px+5,py+side*reach*.66);c.stroke();
   }
  }
 }
}

function fernFrond(c,x,y,length,angle,tone){
 let leaf=fernLeafSprites.get(tone);
 if(!leaf){
  leaf=sprite(288,182,24,90,art=>{art.scale(2,2);paintFernFrond(art,fernLeafColors[tone]);});
  fernLeafSprites.set(tone,leaf);
 }
 c.save();c.translate(x,y);c.rotate(angle);c.scale(length/256,length/256);
 leaf.draw(c,0,0);
 c.restore();
}

function ancientFern(c,s,seed,t){
 c.save();c.scale(s/220,s/220);
 oval(c,2,10,95,20,'#102d3780');
 const bark=c.createLinearGradient(-43,0,44,0);
 bark.addColorStop(0,'#845843');bark.addColorStop(.38,'#a37650');bark.addColorStop(1,'#453740');
 c.beginPath();c.moveTo(-76,9);c.quadraticCurveTo(-35,-13,-28,-51);
 c.bezierCurveTo(-13,-104,-25,-147,-17,-176);
 c.quadraticCurveTo(-12,-194,6,-204);
 c.bezierCurveTo(-2,-177,19,-159,23,-128);
 c.bezierCurveTo(25,-112,25,-88,30,-69);
 c.quadraticCurveTo(29,-18,77,7);c.lineTo(40,4);c.lineTo(19,15);
 c.lineTo(-1,7);c.lineTo(-33,16);c.lineTo(-42,6);c.closePath();
 c.fillStyle=bark;c.fill();c.strokeStyle='#332c37';c.lineWidth=3;c.stroke();
 c.lineCap='round';
 for(const [x,tip,color] of [[-17,-149,'#c39665'],[-7,-110,'#65443e'],[8,-127,'#583943'],[19,-95,'#bd8b61']]){
  c.beginPath();c.moveTo(x*1.8,6);c.bezierCurveTo(x-9,-37,x+10,-84,x,tip);
  c.strokeStyle=color;c.lineWidth=2.4;c.stroke();
 }
 for(const [x,y,rx] of [[-47,4,24],[-20,-24,14],[24,-9,20],[55,4,18]]){
  oval(c,x,y,rx,5,'#486544');oval(c,x-3,y-2,rx*.68,2,'#88a360');
 }
 const branches=[
  {base:[-11,-97],bend:[-38,-139],end:[-83,-163],width:17,leaves:[[84,2.97,0],[88,-2.66,1],[62,-1.84,1],[79,2.45,0],[65,-.94,1]]},
  {base:[9,-124],bend:[41,-143],end:[72,-173],width:14,leaves:[[96,.15,0],[83,-.42,1],[85,.76,0],[70,-1.02,1],[62,-2.17,1]]},
  {base:[-1,-141],bend:[-20,-187],end:[-30,-217],width:12,leaves:[[94,-2.75,0],[83,-2.2,1],[76,-1.46,2],[86,-.65,1],[72,.07,1]]},
  {base:[8,-149],bend:[32,-191],end:[54,-212],width:9,leaves:[[77,-.36,1],[63,-1.16,2],[58,-1.9,1],[65,.21,1]]},
 ];
 for(const {base,bend,end,width} of branches){
  for(const [stroke,color] of [[width,'#503b38'],[width*.57,'#916647'],[width*.15,'#c08b59']]){
   c.beginPath();c.moveTo(...base);c.quadraticCurveTo(...bend,...end);
   c.strokeStyle=color;c.lineWidth=stroke;c.stroke();
  }
 }
 const lean=(rnd(seed)-.5)*.14;
 for(const [branch,{end:[x,y],leaves}] of branches.entries()){
  for(const [i,[len,angle,tone]] of leaves.entries()){
   const sway=Math.sin(t*1.3+seed+branch*.8+i*.41)*.035;
   fernFrond(c,x,y,len,angle+lean+sway,tone);
  }
 }
 for(const [i,[x,y]] of [[-27,-73],[14,-46],[-21,-19]].entries()){
  const hue=Math.sin(t*2+i)*.14+.7;
  c.globalAlpha*=hue;
  oval(c,x,y,4,3,'#b6ed8d');
  c.globalAlpha/=hue;
 }
 c.restore();
}

function ancientTree(c,prop,t){
 const {region,seed,size:s}=prop;
 if(region.id==='fern'){ancientFern(c,s,seed,t);return;}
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
 for(let i=0;i<8;i++){
  const x=(rnd(seed+i*7)-.5)*w*1.8,y=-h*(.14+rnd(seed+i*7+3)*.7);
  line(c,x-5,y,x+8,y-2,'#cbbbba80',1.3);
  if(i%2===0){line(c,x,y,x-4,y+9,'#40394e',1.4);line(c,x-4,y+9,x+1,y+14,'#40394e',1.1);}
 }
 for(const x of [-w*.95,-w*.65,w*.71,w*.99]){
  oval(c,x,6,10,4,'#677747');
  line(c,x,4,x-4,-9,'#9aa851',2.7);
  line(c,x+3,4,x+7,-5,'#87934b',2.4);
 }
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
   if(kind==='quarry'){
    const y=-h*s;
    poly(c,[[fx,y+12],[px,y],[rx,y+9],[rx-5,y+14],[px+7,y+10],[px-3,y+25],[px-8,y+13],[fx+3,y+18]],'#9fac45');
    line(c,fx+4,y+12,px,y+3,'#d7d777',1.5);
    line(c,px+6,y+30,px+4,-8,'#a993aa55',1.2);
   }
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

export function drawFrontierProp(c,prop,time,fade=false){
 if(prop.kind==='island'){c.save();if(fade)c.globalAlpha*=.4;drawIslandProp(c,prop,time);c.restore();return;}
 const t=reducedMotion?.matches?0:time;
 c.save();c.translate(prop.x,prop.y);
 if(fade)c.globalAlpha*=.4;
 if(prop.kind==='fir')drawWoodlandFir(c,0,0,prop.w,prop.h,prop.seed%2,Math.sin(t*1.4+prop.seed)*.03);
 else if(prop.kind==='amber-tree'){
  c.rotate(Math.sin(t*1.25+prop.seed)*.012);
  drawMeadowTree(c,prop.size,prop.treeStyle,prop.seed);
 }else if(prop.kind==='outcrop')drawOutcrop(c,prop.region,prop.size,prop.seed);
 else if(prop.kind==='shore-herbs')wildLandmark(c,{...prop,kind:'reeds'},t);
 else if(prop.kind==='regional-detail')drawFrontierLandmark(c,prop,t);
 else if(prop.kind==='tree')ancientTree(c,prop,t);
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

function scatteredScenery(region){
 const {route}=frontierLayout(region),seed=region.stage*173;
 const props=[];
 for(let i=0;i<86;i++){
  const x=-1210+rnd(seed+i+921)*2450,y=-1040+rnd(seed+i+526)*2250;
  const size=28+rnd(seed+i+736)*80;
  if(!isInArena({x,y},size)||route.slice(1).some((p,j)=>{
   const q=route[j],dx=p.x-q.x,dy=p.y-q.y;
   const t=Math.min(1,Math.max(0,((x-q.x)*dx+(y-q.y)*dy)/(dx*dx+dy*dy)));
   return Math.hypot(x-q.x-t*dx,y-q.y-t*dy)<125;
  })||region.habitats.some(h=>Math.hypot(x-h.x,y-h.y)<h.spread+25))continue;
  if(region.camp&&Math.hypot(x-FRONTIER_VENDOR.x,y-FRONTIER_VENDOR.y)<200)continue;
  const kind=region.terrain==='grove'?'fir':region.terrain==='marsh'?'shore-herbs':'outcrop';
  props.push({x,y,size,w:size*1.5,h:size*1.4,kind,seed:seed+i});
 }
 return props;
}

function drawOutcrop(c,region,size,seed){
 const cold=region.terrain==='ice',hot=region.id==='magma',amber=region.id==='amber';
 const ruin=region.id==='ruins',arcane=['prism','crown','thunder'].includes(region.id);
 const [,stone,cap,accent]=regionPalette(region.id);
 const width=size*.52,height=size*(cold?.86:ruin?.65:.72);
 oval(c,0,4,size*.65,size*.17,'#141c2959');
 if(ruin){
  for(const [x,y,w] of [[-.38,-.04,.48],[-.07,-.12,.56],[.31,0,.38]]){
   rr(c,(x-w*.5)*size,y*size-height*.45,w*size,height*.51,2,stone,'#453747',1.4);
   line(c,(x-w*.4)*size,y*size-height*.38,(x+w*.33)*size,y*size-height*.38,cap,1.6);
  }
  return;
 }
 const top=[-width*.32,-height],right=[width*.38,-height*.74],side=[width*.95,-height*.28];
 poly(c,[[-width,1],[-width*.71,-height*.54],top,right,side,[width*.79,5],[-width*.1,8]],stone,'#383642',1.8);
 poly(c,[[-width*.71,-height*.54],top,right,[0,-height*.42]],cap);
 poly(c,[right,side,[width*.79,5],[width*.13,2],[0,-height*.42]],'#25243e50');
 for(let i=0;i<3;i++){
  const x=(rnd(seed+i*3)-.5)*width,y=-height*(.16+i*.15);
  line(c,x-6,y+2,x+5,y,hot?'#f2a35f77':'#efe5ba60',1.2);
 }
 if(cold||arcane||(amber&&seed%3===0)){
  const crystal=cold?'#a0e5fa':amber?'#68c9ff':accent;
  for(const [x,y,h] of [[-.39,-.02,.23],[.16,.02,.34],[.49,.05,.18]]){
   const bx=x*size,by=y*size,tip=by-h*size,w=h*size*.24;
   poly(c,[[bx-w,by],[bx-w,tip+w],[bx,tip],[bx+w,tip+w],[bx+w,by]],crystal,'#48587c',1.1);
   poly(c,[[bx,tip],[bx+w,tip+w],[bx+w,by],[bx,by]],'#38539265');
   line(c,bx-1,tip+3,bx-w*.5,by-3,'#e4fbff',1);
  }
 }else if(!hot){
  for(let i=0;i<8;i++){
   const x=(rnd(seed+i*7)-.5)*width*2.3,y=3+Math.abs(x)*.08;
   poly(c,[[x-4,y],[x-3,y-6],[x+3,y-9],[x+4,y-4],[x+1,y]],i%2?'#94a747':'#557446');
  }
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
function groundDetails(region){
 let details=groundCache.get(region.id);
 if(details)return details;
 const seed=region.stage*173;
 details=[];
 for(let i=0;i<620;i++){
  const x=-1250+rnd(seed+i*7)*2500,y=-1150+rnd(seed+i*7+2)*2450;
  if(!isInArena({x,y},18))continue;
  details.push({x,y,size:4+rnd(seed+i*7+4)*11,variant:i%3,seed:seed+i*7});
 }
 groundCache.set(region.id,details);
 return details;
}

// Broad light and shadow pools that break the single gradient into rolling terrain.
const patchCache=new Map();
function groundPatches(region){
 let patches=patchCache.get(region.id);
 if(patches)return patches;
 const seed=region.stage*311+7;
 patches=[];
 for(let i=0;i<46;i++){
  const x=-1200+rnd(seed+i*5)*2400,y=-1100+rnd(seed+i*5+1)*2300;
  if(!isInArena({x,y},-120))continue;
  const r=110+rnd(seed+i*5+2)*230;
  patches.push({x,y,rx:r,ry:r*(.42+rnd(seed+i*5+3)*.22),tone:i%3===0?0:i%3===1?1:2});
 }
 patchCache.set(region.id,patches);
 return patches;
}

function groundTexture(c,terrain,{x,y,size,variant,seed},colors,light){
 const color=colors[variant];
 if(terrain==='grove'||terrain==='marsh'){
  // Grass or reed tufts: a few short blades over a soft shadow.
  oval(c,x,y+1,size*.8,size*.24,colors[0]);
  const blades=terrain==='marsh'?3:4,tall=terrain==='marsh'?1.5:1;
  for(let b=0;b<blades;b++){
   const dx=(b-(blades-1)/2)*size*.32,lean=(rnd(seed+b)-.5)*size*.5;
   line(c,x+dx,y,x+dx+lean,y-size*tall*(.7+rnd(seed+b+3)*.5),b%2?light:color,1.6);
  }
  if(terrain==='marsh'&&variant===1)oval(c,x+size*1.4,y+size*.5,size*1.3,size*.34,'#bfe6e22a');
 }else if(terrain==='ice'){
  // Snow drifts with a bright upper lip and the odd glint.
  oval(c,x,y,size*1.25,size*.38,colors[0]);
  oval(c,x-size*.15,y-size*.12,size*1.05,size*.26,'#eef8fb55');
  if(variant===2){line(c,x-3,y-size*.7,x+3,y-size*.7,'#ffffffaa',1.2);line(c,x,y-size*.7-3,x,y-size*.7+3,'#ffffffaa',1.2);}
 }else if(terrain==='spire'){
  // Cracked flagstones and small shards.
  poly(c,[[x-size,y],[x-size*.4,y-size*.42],[x+size*.8,y-size*.3],[x+size,y+size*.2],[x-size*.2,y+size*.38]],colors[0]);
  line(c,x-size*.6,y-size*.05,x+size*.5,y+size*.06,color,1.3);
  if(variant===2)poly(c,[[x-3,y],[x,y-size*1.1],[x+3,y]],light);
 }else{
  // Rock: pebble clusters with a lit top.
  for(let k=0;k<3;k++){
   const px=x+(k-1)*size*.75,py=y+(k%2)*size*.25,r=size*(.32+rnd(seed+k)*.3);
   oval(c,px,py+r*.25,r*1.1,r*.6,colors[0]);
   oval(c,px,py,r,r*.62,color);
   oval(c,px-r*.3,py-r*.25,r*.45,r*.22,light);
  }
 }
}

export function drawFrontier(c,region,bounds,time=0){
 const [shadow,light,trail,accent,roadEdge]=regionPalette(region.id);
 // The island (sky, cliff, textured top, hedge) is shared art; the field's own pools,
 // ground details, landmark footprint and road are painted on top into the same cache.
 drawIsland(c,region.id,time,(g,box)=>{
  const {left,right,top,bottom}={left:box.l,right:box.r,top:box.t,bottom:box.b};
  for(const {x,y,rx,ry,tone} of groundPatches(region)){
   if(x+rx<left||x-rx>right||y+ry<top||y-ry>bottom)continue;
   const fill=tone===0?light:tone===1?shadow:accent;
   // Soft-edged pool: a radial fade squashed into an ellipse, so no hard rings show.
   const gr=g.createRadialGradient(0,0,0,0,0,rx);
   gr.addColorStop(0,fill+(tone===2?'1c':'2e'));gr.addColorStop(.55,fill+(tone===2?'0e':'18'));gr.addColorStop(1,fill+'00');
   g.save();g.translate(x,y);g.scale(1,ry/rx);
   g.beginPath();g.arc(0,0,rx,0,Math.PI*2);g.fillStyle=gr;g.fill();
   g.restore();
  }
  const colors=[shadow+'66',roadEdge+'65',accent+'66'];
  for(const detail of groundDetails(region)){
   const {x,y,size}=detail;
   if(x+size<left||x-size>right||y+size<top||y-size>bottom)continue;
   groundTexture(g,region.terrain,detail,colors,light+'99');
  }
  const layout=frontierLayout(region),{route}=layout;
  groundLandmark(g,region,layout);
  for(const [color,width] of [[shadow,region.camp?104:86],[roadEdge,region.camp?88:70],[trail,region.camp?76:58]]){
   g.beginPath();g.moveTo(route[0].x,route[0].y);
   for(const {x,y} of route.slice(1))g.lineTo(x,y);
   g.lineJoin='round';g.lineCap='round';g.lineWidth=width;g.strokeStyle=color;g.stroke();
  }
  // Pebbles along the road edges, as in the meadow.
  for(let j=1;j<route.length;j++){
   const q=route[j-1],p=route[j],n=Math.ceil(Math.hypot(p.x-q.x,p.y-q.y)/26);
   for(let k=0;k<n;k++){
    const u=k/n,x=q.x+(p.x-q.x)*u,y=q.y+(p.y-q.y)*u,i=j*400+k;
    oval(g,x+(rnd(i)-.5)*50,y+(rnd(i+1)-.5)*34,2.5+rnd(i+2)*3,1.6+rnd(i+3)*1.8,roadEdge+'aa');
   }
  }
 });
}
export function drawCamp(c,time,region){
 const {x,y}=FRONTIER_VENDOR;
 if(reducedMotion?.matches)time=0;
 c.save();c.translate(x,y);
 oval(c,0,15,147,48,'#23314085');
 for(const side of[-1,1]){
  const tx=side*91;
  poly(c,[[tx-56,15],[tx-17,-61],[tx+22,-68],[tx+68,15]],region?.accent??'#bd8e68','#473a50',4);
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
