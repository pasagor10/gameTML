import {drawMeadowTree} from './meadow-tree-art.js';
import {glow,line,oval,poly,rr,rnd,sprite} from './town-art.js';

const reducedMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
export const FERN_RIDGE_ART={
  fern:{
    grass:['#437c47','#67994d','#82aa57'],road:['#506c44','#8d9656','#c0b478'],
    small:['#dded97','#d7e4bf','#a4d285','#d9aee0'],stone:['#325a50','#65806a','#a0ae82'],
    natural:['canopy-fern','frond','spore-cap','root-stone','grove-bloom','fallen-root'],
    landmarks:{fern:'giant-fern',ruin:'ruined-glass'},rim:['canopy-fern','frond','root-stone'],seed:1149,accent:'#8fce75',start:[['canopy-fern',-264,-95,1.6],['spore-cap',-195,-14,1.15],['fallen-root',-306,14,1.2],['frond',275,128,1.25],['grove-bloom',183,163,1.2]],
  },
  amber:{
    grass:['#8e5441','#b47750','#c58e5b'],road:['#754b3d','#ac7754','#dfac78'],
    small:['#ffc987','#e6a965','#a88eab','#ffda9d'],stone:['#614050','#98614f','#d99a6e'],
    natural:['amber-pillar','slag-shelf','mine-cart','amber-tree','amber-shards','amber-scrub'],
    landmarks:{quarry:'mine-steps',geode:'split-geode'},rim:['amber-tree','amber-pillar','slag-shelf'],seed:2859,accent:'#ffb245',roadwork:'rail',start:[['amber-pillar',-248,-94,1.6],['amber-shards',-187,-35,1.1],['mine-cart',-294,89,1.1],['slag-shelf',211,143,1.2]],
  },
  mist:{
    grass:['#426559','#658c79','#7c9c88'],road:['#3e6259','#688374','#a6a98a'],
    small:['#d4e8d6','#c2d4e0','#d5baa5','#afa2c5'],stone:['#325452','#617b78','#9ab2aa'],
    natural:['silver-reeds','willow','mire-lilies','fog-lantern','peat-stones','weathered-posts'],
    landmarks:{boardwalk:'marsh-boardwalk',tower:'mist-belfry'},rim:['willow','silver-reeds','peat-stones'],seed:4601,accent:'#b5d3c6',roadwork:'boards',start:[['willow',-228,-104,1.3],['fog-lantern',-179,1,1.25],['silver-reeds',-227,45,1.1],['mire-lilies',220,139,1.1]],
  },
  'camp-fern':{
    grass:['#4e7850','#739b5a','#95ac63'],road:['#526f49','#a0a164','#d1b989'],
    small:['#e4cf8b','#f2e8a5','#afd286','#e3abab'],stone:['#42624e','#728467','#abb091'],
    natural:['camp-cottage','planter-bed','market-crates','camp-pennants','frond','grove-bloom'],
    landmarks:{market:'herb-market',greenhouse:'camp-glass'},rim:['canopy-fern','frond','root-stone'],seed:7641,accent:'#c7dc89',start:[['canopy-fern',-275,64,1.23],['camp-pennants',45,-145,1.12],['planter-bed',-149,-128,1.1],['grove-bloom',-207,148,1.3]],
  },
};
export const ridgeSizes={
  'canopy-fern':[280,250],frond:[172,118],'spore-cap':[130,97],'root-stone':[148,90],'grove-bloom':[144,93],'fallen-root':[200,97],
  'amber-pillar':[151,179],'slag-shelf':[206,130],'mine-cart':[165,118],'amber-tree':[169,211],'amber-shards':[112,104],'amber-scrub':[113,80],
  'silver-reeds':[144,102],willow:[238,235],'mire-lilies':[168,74],'fog-lantern':[76,124],'peat-stones':[144,87],'weathered-posts':[148,115],
  'camp-cottage':[247,199],'planter-bed':[188,112],'market-crates':[147,100],'camp-pennants':[183,134],
  'giant-fern':[540,445],'ruined-glass':[373,233],'mine-steps':[407,228],'split-geode':[344,282],
  'marsh-boardwalk':[411,151],'mist-belfry':[290,340],'herb-market':[434,275],'camp-glass':[420,256],
};

const shadow=(c,w)=>oval(c,0,12,w,24,'#21333856');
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

function marshPlants(c,kind,size,accent){
  const petals=kind==='mire-lilies';
  oval(c,0,11,size*.58,size*.13,'#17233266');
  for(const x of [-.34,0,.31]){
    const y=x===0?-.62:-.39;
    c.beginPath();c.moveTo(x*size,3);c.quadraticCurveTo((x-.05)*size,y*size*.48,x*size,y*size);
    c.strokeStyle=accent;c.lineWidth=size*.022;c.stroke();
    if(petals){
      for(const side of [-1,1])poly(c,[[x*size,y*size],[(x+side*.17)*size,(y-.14)*size],[(x+side*.09)*size,(y+.04)*size]],'#cc86b4','#814b87',2);
      oval(c,x*size,y*size,8,5,'#ffe3a0');
    }else oval(c,x*size,y*size,size*.034,size*.075,'#567671');
  }
}

function glasshouse(c,ruined){
  shadow(c,159);
  rr(c,-154,-87,308,104,9,'#426b62','#294c46',4);
  poly(c,[[-162,-86],[-109,-161],[87,-161],[165,-85]],'#a8d4ba70','#375b52',5);
  poly(c,[[-146,-83],[-102,-148],[0,-148],[0,-83]],'#d9edb938','#678d6f',2);
  poly(c,[[12,-147],[83,-147],[149,-85],[12,-85]],'#63b79e55','#466f61',3);
  for(let i=-3;i<=3;i++){
    const x=i*39;
    line(c,x*.73,-160,x,-86,'#4b7265',3);
    line(c,x,-86,x,15,'#304c42',4);
    if(!ruined||i%3===1)rr(c,x+5,-69,29,56,3,'#7bb8a076','#8ec7ad',1.5);
  }
  rr(c,-23,-62,47,80,7,'#315149','#213e36',3);
  for(const x of [-115,103]){
    rr(c,x-31,2,67,18,6,'#785841','#4e4937',3);
    for(let i=0;i<5;i++)oval(c,x-23+i*12,0,11,6,i%2?'#8caa5d':'#acc87b');
  }
  if(ruined)for(let i=0;i<8;i++)oval(c,-120+i*27,-i*8,17,8,i%2?'#68895e':'#a5ba61');
}
function cottage(c,market=false){
  shadow(c,market?179:88);
  const w=market?155:83;
  rr(c,-w,-105,w*2,125,8,'#b58a5d','#573f3b',4);
  for(let i=-w+11;i<w-5;i+=22)line(c,i,-94,i,15,'#846345',1.9);
  poly(c,[[-w-16,-102],[-w*.68,-155],[w*.43,-178],[w+17,-101],[w*.85,-88],[-w*.91,-89]],
    market?'#37695a':'#4b7963','#284c3e',5);
  for(let i=0;i<5;i++)line(c,-w*.84+i*8,-101-i*8,w*.9-i*14,-107-i*10,'#a2bd7988',2.2);
  rr(c,-24,-67,51,86,7,'#725240','#463637',4);
  for(const x of [-w*.61,w*.43]){
    rr(c,x-13,-77,34,40,5,'#ffdf95','#64544a',3);
    line(c,x+4,-75,x+4,-37,'#857252',2);
  }
  if(!market)return;
  poly(c,[[-141,-78],[139,-78],[163,-37],[-161,-37]],'#deb868','#785541',3);
  for(let i=0;i<8;i++){
    const x=-141+i*36;
    if(i%2===0)poly(c,[[x,-77],[x+19,-77],[x+23,-37],[x-4,-37]],'#6c9f75');
    oval(c,x-3,-34,16,7,i%2?'#d6ba75':'#7ca379');
  }
  for(const x of [-129,117]){rr(c,x-19,8,44,22,3,'#90694c','#533f38',3);oval(c,x,5,20,6,'#bfc17b');}
}
function boardwalk(c){
  shadow(c,188);
  for(const [x,y] of [[-168,-2],[-110,-24],[-52,-39],[10,-42],[72,-33],[133,-18],[175,-4]]){
    line(c,x-13,y-14,x-13,y+31,'#453e3b',6);
    rr(c,x-31,y-5,64,26,4,'#a98667','#67554a',2.5);
    line(c,x-20,y+2,x+21,y+4,'#d5b389',2);
    line(c,x-21,y-24,x-21,y+4,'#7a6351',5);
  }
  c.beginPath();c.moveTo(-192,-26);c.quadraticCurveTo(0,-113,185,-24);c.lineWidth=4;c.strokeStyle='#9d8462';c.stroke();
}
function belfry(c){
  shadow(c,114);
  for(const y of [2,-15,-33])rr(c,-93-y*.33,y,186+y*.66,22,5,'#71847c','#42585b',3);
  poly(c,[[-68,-27],[-47,-221],[49,-221],[70,-27]],'#708b83','#3e5655',5);
  poly(c,[[9,-27],[8,-220],[49,-221],[70,-27]],'#4e6869','#40575a',3);
  for(let y=-58;y>-220;y-=25)line(c,-58-(y+40)*.12,y,62+(y+40)*.12,y,'#a4b1a278',2.2);
  rr(c,-37,-245,73,72,31,'#3e5359','#a9b5a1',4);
  poly(c,[[-23,-191],[-15,-221],[11,-221],[22,-191]],'#ceae6f','#735e52',3);
  oval(c,0,-190,22,5,'#e6c887');
  poly(c,[[-72,-234],[-13,-289],[45,-269],[75,-234]],'#466d71','#324c54',5);
  for(const x of [-41,49]){line(c,x,-145,x,-115,'#534e46',3);rr(c,x-9,-117,20,24,3,'#eac58c','#566368',2);}
}
function minerals(c,kind,seed){
  const sizes=kind==='split-geode'?[.85,1.24,1.03,1.51,1.17]:[.49,.80,.62];
  shadow(c,kind==='split-geode'?145:66);
  for(const [i,k] of sizes.entries()){
    const x=(i-(sizes.length-1)/2)*43;
    const y=(rnd(seed+i+10)-.5)*17;
    const h=(kind==='split-geode'?128:91)*k;
    poly(c,[[x-26*k,y+11],[x-21*k,y-h*.71],[x-8*k,y-h],[x+28*k,y-h*.7],[x+23*k,y+7]],
      '#926047','#623e40',3);
    poly(c,[[x-9*k,y+4],[x-8*k,y-h],[x+28*k,y-h*.7],[x+23*k,y+7]],i%2?'#be7650':'#dd9c49');
    poly(c,[[x-16*k,y-h*.41],[x-6*k,y-h*.76],[x+13*k,y-h*.57],[x+5*k,y-h*.31]],i%2?'#ffc471':'#ffe3a0');
  }
}
function mineSteps(c){
  shadow(c,180);
  for(let i=0;i<5;i++){
    const x=-167+i*25,y=9-i*29,w=324-i*38;
    poly(c,[[x,y],[x+22,y-35],[x+w-30,y-35],[x+w,y-6],[x+w-7,y+11],[x+12,y+13]],
      i%2?'#b17956':'#c88b5c','#694941',3);
    line(c,x+14,y,x+w-12,y-4,'#f2bd8c',3);
  }
  for(const x of [-136,130]){line(c,x,9,x+9,-87,'#685045',5);glow(c,x+8,-91,26,'#ffd07760');oval(c,x+8,-91,9,11,'#ffd077');}
}
function smallProp(c,p,theme){
  const {kind,seed}=p;
  if(kind==='amber-tree'){drawMeadowTree(c,.81,'autumn',seed);return;}
  if(kind==='willow'){
    shadow(c,86);
    for(const [x,y,r,col] of [[-32,-114,57,'#385e60'],[27,-134,64,'#507773'],[64,-120,45,'#648781']]){
      line(c,-12,5,x,y,'#46544c',11);oval(c,x,y,r,r*.52,col);
      oval(c,x-12,y-13,r*.74,r*.33,'#83a193');
      for(let i=0;i<5;i++){
        const dx=x-r*.74+i*r*.36,dy=y+5+rnd(seed+i)*14;
        c.beginPath();c.moveTo(dx,dy);c.quadraticCurveTo(dx-7,dy+29,dx+5,dy+51+rnd(seed+i+4)*23);
        c.strokeStyle=i%2?'#749884':'#5e8278';c.lineWidth=3;c.stroke();
      }
    }
    return;
  }
  if(kind==='frond'||kind==='silver-reeds'||kind==='mire-lilies'||kind==='amber-scrub'){
    if(kind==='frond')ancientFern(c,78,seed,0);
    else marshPlants(c,kind,124,theme.accent);
    return;
  }
  if(kind==='amber-pillar'||kind==='amber-shards'){minerals(c,kind,seed);return;}
  if(kind==='camp-cottage'){cottage(c);return;}
  if(kind==='camp-pennants'||kind==='weathered-posts'){
    for(const x of [-60,59])line(c,x,10,x,-95,'#765542',6);
    line(c,-61,-96,61,-88,'#b68d61',3);
    for(let i=0;i<5;i++){const x=-53+i*23;poly(c,[[x,-92],[x+17,-91],[x+7,-69]],i%2?'#eac581':theme.accent);}
    return;
  }
  if(kind==='fog-lantern'){
    line(c,0,9,0,-76,'#615b46',7);line(c,0,-74,13,-84,'#5d5745',4);
    rr(c,6,-76,23,25,5,'#eed298','#594e48',3);return;
  }
  if(kind==='canopy-fern'){
    shadow(c,96);
    for(const [x,y,rx,ry,style] of [[-45,-123,56,31,'#366b59'],[8,-151,78,39,'#43805d'],[52,-127,62,29,'#569460']]){
      line(c,0,5,x,y,'#584b39',12);oval(c,x,y,rx,ry,style);
      oval(c,x-rx*.23,y-ry*.4,rx*.75,ry*.61,'#8fb65f');
      oval(c,x-rx*.38,y-ry*.73,rx*.47,ry*.29,'#b4c77b');
    }
    for(let i=0;i<10;i++){const x=Math.sin(seed+i*3.1)*93,y=-110-rnd(seed+i)*75;oval(c,x,y,6,3.5,i%2?'#9cbd6a':'#cad990');}
    return;
  }
  if(['spore-cap','grove-bloom','planter-bed'].includes(kind)){
    if(kind==='planter-bed')rr(c,-76,-25,152,38,9,'#91634b','#5e503a',4);
    for(let i=0;i<7;i++){
      const x=(i-3)*19,y=-rnd(seed+i)*28;
      line(c,x,10,x+2,y,'#7c9156',3);
      oval(c,x+2,y,kind==='spore-cap'?12:8,5,theme.small[i%4]);
      oval(c,x+1,y-2,3,2,'#fff2bf');
    }
    return;
  }
  if(kind==='mine-cart'||kind==='market-crates'){
    shadow(c,63);
    for(const x of [-37,41])oval(c,x,8,13,13,'#4f4846');
    rr(c,-57,-54,115,58,8,'#907158','#4e4540',4);
    for(let i=0;i<5;i++)line(c,-46+i*21,-44,-46+i*21,-1,'#c69b68',3);
    if(kind==='mine-cart'){c.save();c.translate(0,-40);c.scale(.59,.41);minerals(c,'amber-shards',seed);c.restore();}
    return;
  }
  const colors=theme.stone;
  for(let i=0;i<4;i++){
    const x=(i-1.5)*36,y=-rnd(seed+i)*14,r=13+rnd(seed+i+5)*13;
    poly(c,[[x-r,y+8],[x-r*.69,y-12],[x-4,y-r],[x+r*.6,y-r*.7],[x+r,y+5]],colors[i%3],colors[0],3);
    line(c,x-r*.57,y-12,x-4,y-r,colors[2],2);
  }
  if(kind==='fallen-root')line(c,-83,1,79,-22,'#6d5442',12);
}

const landmarks={
  'ruined-glass':c=>glasshouse(c,true),'camp-glass':c=>glasshouse(c,false),'herb-market':c=>cottage(c,true),
  'mine-steps':mineSteps,'split-geode':(c,p)=>minerals(c,p.kind,p.seed),'marsh-boardwalk':boardwalk,'mist-belfry':belfry,
};
export function drawRidgeProp(c,p,theme){
  const draw=landmarks[p.kind];
  if(draw)draw(c,p);else smallProp(c,p,theme);
}
export function drawRidgeMotion(c,p,theme,time){
  const t=reducedMotion?.matches?0:time;
  if(p.kind==='giant-fern'){ancientFern(c,398,p.seed,t);return true;}
  if(p.kind==='herb-market'){
    for(let i=0;i<5;i++){const q=(t*.34+i*.2)%1;oval(c,81+Math.sin(q*5)*17,-125-q*105,8+q*17,4+q*9,'#f4e4c748');}
  }else if(p.kind==='split-geode')glow(c,0,-120,62+Math.sin(t*2)*11,'#ffbd665c');
  else if(p.kind==='mist-belfry')for(const x of [-41,49])glow(c,x,-105,22+Math.sin(t*2+x)*3,'#f6d29a5a');
  return false;
}
