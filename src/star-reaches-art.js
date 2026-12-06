import {column,ellipse,feature,groundPattern,shadow} from './regional-field-art.js';
import {glow,line,oval,poly,rr} from './town-art.js';

const reducedMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const marble=['#e8e6eb','#aaa5b9','#fcf4df'];
const gilt=['#e9ca87','#a87e57','#fff0ba'];
const petal=['#dc83b5','#f3acce','#ffd9e8'];

function lily(c,x,y,k=1){
  c.save();c.translate(x,y);c.scale(k,k);
  c.beginPath();c.ellipse(0,0,24,11,.11,.14,Math.PI*2-.23);c.lineTo(0,0);c.closePath();
  c.fillStyle='#548e96';c.fill();c.strokeStyle='#87bdba';c.lineWidth=1.7;c.stroke();
  for(const [dx,h,w] of [[-13,14,11],[12,15,12],[-6,25,10],[6,24,10],[0,18,9]]){
    c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(dx-w,-6,dx,-h);c.quadraticCurveTo(dx+w,-h*.53,0,-2);
    c.fillStyle=w===9?petal[2]:h>18?petal[1]:petal[0];c.fill();
  }
  oval(c,0,-7,3.5,2,'#fff0ad');
  c.restore();
}
function moonPool(c,rx,ry){
  ellipse(c,0,4,rx+7,ry+7,'#8195b7',0,'#506c88',3);
  const water=c.createLinearGradient(0,-ry,0,ry);
  water.addColorStop(0,'#424f82');water.addColorStop(.6,'#5d88a9');water.addColorStop(1,'#79aabf');
  ellipse(c,0,0,rx,ry,water,0,'#b5c8d9',2);
  ellipse(c,0,-ry*.18,rx*.42,ry*.48,'#9ad2e224',-.04);
  for(const [dx,dy,k] of [[-.74,.02,1.22],[-.65,.3,1],[-.48,-.38,1.35],[-.27,.67,.88],[.44,-.53,1.4],[.63,-.33,.82],[.73,.26,1.28],[.55,.51,1.12]]){
    lily(c,rx*dx,ry*dy,k);
  }
  for(const [dx,dy] of [[-.29,-.26],[.17,.4],[.4,.04]])line(c,rx*dx-20,ry*dy,rx*dx+27,ry*dy-3,'#d5edff87',2);
}
function lotusLantern(c,x=0,y=0){
  c.save();c.translate(x,y);
  oval(c,0,4,26,7,'#25365162');
  line(c,0,2,0,-65,'#483950',5);
  poly(c,[[-14,-51],[0,-59],[14,-50],[11,-35],[-11,-35]],'#f1b6af','#8b5b80',2);
  poly(c,[[-19,-49],[0,-66],[19,-50]],'#816083','#4e405b',2);
  oval(c,0,-43,3,5,'#fff2b4');
  c.restore();
}
function moonBridge(c){
  shadow(c,132);
  ellipse(c,0,-5,130,43,'#426d95',-.15,'#88b2c7',4);
  const deck=[[-122,9],[-81,-31],[-30,-64],[16,-67],[73,-44],[122,-2],[111,15],[57,-17],[14,-35],[-26,-33],[-70,-9],[-110,21]];
  poly(c,deck,'#927a98','#483d61',3);
  for(const [x,y] of [[-104,8],[-75,-17],[-38,-41],[2,-54],[45,-42],[84,-21],[109,3]]){
    line(c,x-8,y+6,x+6,y-18,'#d6b8bb',3);
    line(c,x,y-7,x,y-31,'#604b73',5);
  }
  lotusLantern(c,-111,18);lotusLantern(c,111,17);
}
function lilyCourt(c){
  for(const [y,w] of [[9,139],[-33,111],[-74,76]]){
    ellipse(c,0,y,w,27,'#4c597a',0,'#aa99af',5);
    ellipse(c,0,y-6,w-12,19,'#5d8bab',0,'#b7c7d6',2);
    lily(c,-w*.53,y-2,.72);lily(c,w*.35,y-6,.95);
  }
  lily(c,0,-89,1.46);
}
function stiltHouse(c,market=false){
  shadow(c,market?121:75);
  const k=market?1.18:.79;c.save();c.scale(k,k);
  for(const x of [-73,-30,38,72])line(c,x,5,x,-65,'#4c435e',7);
  rr(c,-78,-103,156,72,4,'#ab8398','#534760',3);
  poly(c,[[-100,-97],[-76,-118],[0,-155],[75,-119],[101,-97],[70,-86],[-73,-86]],'#5b5d88','#454568',4);
  poly(c,[[-97,-98],[-53,-108],[0,-155],[44,-121],[99,-97],[70,-94],[-68,-94]],'#8882ae');
  rr(c,-21,-82,42,50,4,'#534668','#bc9bb4',2);
  for(const x of [-57,57])rr(c,x-13,-79,26,25,2,'#f4bf99','#725771',3);
  if(market){
    poly(c,[[-83,-40],[84,-40],[103,-24],[91,-15],[-91,-15],[-103,-24]],'#b28e9b','#5c506c',3);
    lotusLantern(c,-83,1);lotusLantern(c,83,1);
  }
  c.restore();
}
function observatory(c){
  shadow(c,100);
  for(const x of [-66,66])column(c,x,4,31,96,'#8b8aab','#5b5e83','#d4bad1');
  rr(c,-85,-107,170,20,4,'#afb3cf','#6a698d',3);
  ellipse(c,0,-119,60,24,'#5f608d',-.27,'#cab3d0',3);
  line(c,-29,-100,41,-155,'#513f76',16);line(c,-30,-103,39,-158,'#b4a4cd',7);
  oval(c,41,-158,9,7,'#f8d5bd');
  lotusLantern(c,-89,4);lotusLantern(c,89,4);
}
function waterRipple(c,theme,time,seed){
  if(reducedMotion?.matches)return;
  for(let i=0;i<3;i++){
    const a=(time*.40+i*.31+(seed%9)*.1)%1;
    c.save();c.globalAlpha*=1-a;
    ellipse(c,(i-1)*38,-5-i*3,9+a*22,3+a*8,'#00000000',0,'#dbf2ff',1.2);
    c.restore();
  }
}
function lanternLight(c,theme,time){
  if(!reducedMotion?.matches)glow(c,0,-44,21+3*Math.sin(time*3),'#ffcea25e');
}

function glass(c,x,y,w,h,colors){
  c.save();c.translate(x,y);
  poly(c,[[-w,3],[-w*.62,-h*.68],[w*.24,-h],[w*.81,-h*.62],[w,0],[w*.25,10]],colors[0],'#484d83',2.5);
  poly(c,[[-w,3],[-w*.62,-h*.68],[w*.24,-h],[w*.19,-5]],colors[1]);
  poly(c,[[w*.24,-h],[w*.81,-h*.62],[w,0],[w*.25,10],[w*.19,-5]],colors[2]);
  line(c,w*.23,-h+6,w*.19,-7,'#eafaffb3',1.8);
  line(c,-w*.62,-h*.67,w*.60,-h*.61,'#fff0fb90',1.5);
  c.restore();
}
const blueGlass=['#84bbe3','#b6fffa','#8b84d9'], roseGlass=['#ac9cdd','#ebc9f3','#747ab8'];
const goldGlass=['#cbab71','#ffedb5','#d6a876'];
function prismPair(c){
  shadow(c,117);
  glass(c,-53,3,48,176,blueGlass);glass(c,59,5,52,201,roseGlass);
  poly(c,[[-49,-111],[61,-122],[60,-93],[-51,-94]],'#aeeefa55');
  line(c,-49,-102,60,-110,'#c1f9fd',3.5);
  glass(c,-111,9,19,61,roseGlass);glass(c,109,3,16,72,blueGlass);
}
function lens(c){
  shadow(c,115);
  column(c,-58,4,38,83,'#8177ac','#565580','#b4a5d8');
  column(c,62,4,38,83,'#8177ac','#565580','#b4a5d8');
  ellipse(c,0,-104,88,40,'#717daf',-.34,'#50476e',8);
  ellipse(c,0,-105,74,32,'#8ce3ed79',-.34,'#c0badf',5);
  ellipse(c,0,-106,51,19,'#c6eafa86',-.34,'#e4bcdf',2);
  poly(c,[[0,-139],[12,-107],[0,-81],[-12,-107]],'#e2edfc','#efffff',1.6);
}
function star(c,x,y,k){
  poly(c,[[x,y-10*k],[x+2*k,y-2*k],[x+9*k,y],[x+2*k,y+2*k],[x,y+10*k],[x-2*k,y+2*k],[x-9*k,y],[x-2*k,y-2*k]],'#edebfb');
}
function shimmer(c,theme,time,seed){
  if(reducedMotion?.matches)return;
  const level=.5+.5*Math.sin(time*1.8+seed);
  if(level<.57)return;
  c.save();c.globalAlpha*=level;
  star(c,-5+Math.sin(seed)*16,-44-level*26,.55+level*.4);
  c.restore();
}

function terrace(c){
  shadow(c,135);
  for(const [y,w] of [[8,127],[-22,105],[-48,81]]){
    poly(c,[[-w,y-9],[-w+27,y-35],[w-26,y-35],[w,y-9],[w,y+4],[-w,y+4]],marble[0],marble[1],2);
    line(c,-w+4,y-9,w-4,y-9,gilt[0],2.5);
  }
  column(c,-78,-18,24,69,...marble);column(c,84,-18,26,76,...marble);
}
function crownSpire(c){
  terrace(c);
  glass(c,0,-47,51,220,goldGlass);
  for(const x of [-65,65]){
    column(c,x,-34,22,117,...marble);
    glass(c,x,-147,16,49,goldGlass);
  }
}
function baluster(c){
  for(const x of [-56,0,56])column(c,x,3-Math.abs(x)*.06,18,46,...marble);
  poly(c,[[-69,-42],[70,-42],[77,-35],[-70,-34]],gilt[0],gilt[1],2);
}
function pavilion(c){
  shadow(c,72);
  for(const x of [-49,49])column(c,x,0,23,81,...marble);
  poly(c,[[-66,-82],[-30,-107],[0,-132],[33,-107],[68,-82],[-63,-73]],marble[0],marble[1],3);
  line(c,-62,-79,66,-84,gilt[0],4);
  oval(c,0,-134,6,8,gilt[1]);
}

const props={
  'lily-raft':feature(170,65,c=>{
    ellipse(c,0,1,81,28,'#4f7e9e',-.13,'#91b5ce',2);
    lily(c,-49,7,.8);lily(c,-12,-4,1.18);lily(c,29,3,.84);lily(c,53,-12,.65);
  },waterRipple),
  'moon-reeds':feature(141,98,c=>{
    for(const x of [-51,-32,-19,4,30,48]){line(c,x,8,x+12,-34-Math.abs(x%19),'#7aadb6',2.6);oval(c,x+11,-36-Math.abs(x%19),3.9,10,'#d6a5c3');}
    lily(c,19,7,.75);
  }),
  'lotus-lantern':feature(75,91,c=>lotusLantern(c),lanternLight),
  'moon-stone':feature(158,88,c=>{
    ellipse(c,0,9,68,19,'#345670');
    poly(c,[[-60,3],[-53,-47],[-13,-60],[29,-45],[64,-17],[50,8]],'#7290a8','#4e6380',3);
    line(c,-50,-26,35,-17,'#b0bcc9',2);
  }),
  'lily-court':feature(306,128,lilyCourt,waterRipple),'moon-bridge':feature(294,117,moonBridge,waterRipple),
  'stilt-house':feature(191,151,c=>stiltHouse(c)),pier:feature(273,200,c=>stiltHouse(c,true)),
  observatory:feature(245,184,observatory,shimmer),
  'glass-fans':feature(155,152,c=>{shadow(c,68);glass(c,0,3,27,119,blueGlass);glass(c,39,5,22,82,roseGlass);glass(c,-42,9,20,73,roseGlass);},shimmer),
  'mirror-slab':feature(168,72,c=>{
    poly(c,[[-78,5],[-38,-35],[53,-44],[82,-15],[52,12]],'#7378ad','#4c4b83',2.5);
    poly(c,[[-70,0],[-33,-31],[49,-39],[68,-19]],'#acd3e2');
  }),
  'star-plinth':feature(133,84,c=>{column(c,0,7,93,29,'#7575a4','#544e7e','#afa6d3');star(c,0,-49,1.52);},shimmer),
  'rose-blade':feature(127,189,c=>{shadow(c,45);glass(c,-7,6,31,167,roseGlass);glass(c,36,4,19,61,blueGlass);},shimmer),
  'prism-pair':feature(280,230,prismPair,shimmer),lens:feature(221,169,lens,shimmer),
  'white-terrace':feature(286,135,terrace),'crown-spire':feature(285,291,crownSpire,shimmer),
  baluster:feature(159,65,baluster),pavilion:feature(160,148,pavilion),
  'gilded-cluster':feature(145,145,c=>{shadow(c,62);glass(c,1,4,26,119,goldGlass);glass(c,-40,6,18,76,goldGlass);glass(c,40,5,17,67,goldGlass);},shimmer),
  'sky-stele':feature(108,144,c=>{shadow(c,47);column(c,0,2,42,116,...marble);column(c,0,-112,23,19,...gilt);}),
};
const waterGround=groundPattern((c,t,random)=>{
  ellipse(c,0,0,77+random()*25,23,'#507a9a99',-.19,'#8ab8c39e',2);
  line(c,-58,1,41,-10,'#bedaee7c',2);
  if(random()>.45)lily(c,10,-2,.58);
});
const glassGround=groundPattern((c,t,random)=>{
  poly(c,[[-94,12],[-55,-29],[56,-38],[91,-16],[46,28],[-24,23]],'#7e84b47c','#bdb5dd56',1.4);
  line(c,-64,-4,57,-24,random()>.5?'#a6ece891':'#efb8e78e',2);
  star(c,34,-18,.48);
});
const crownGround=groundPattern((c,t)=>{
  for(let i=-1;i<=1;i++){
    const x=i*65;
    poly(c,[[x-31,16],[x-17,-15],[x+41,-18],[x+24,9]],'#eee8e74a','#a8a4bb80',1.5);
  }
  line(c,-90,19,77,-3,'#dcbd856a',2.8);
});
const moonPalette={grass:['#526c8e','#7295b5','#b6c2dd'],road:['#57698b','#8a8baa','#b0a0b6'],
 small:['#b9d6e4','#e6b4d8','#a1becd','#bbc9e2'],stone:['#4e6288','#7a92ad','#c0c4dd'],ground:waterGround,pool:moonPool,props};

export const STAR_ART={
  'camp-lotus':{...moonPalette,grass:['#637e9a','#889fba','#c3d3e4'],road:['#66678b','#9e8ead','#d0b0b4'],
    natural:['stilt-house','lotus-lantern','lily-raft','moon-reeds'],rim:['stilt-house','moon-reeds','lotus-lantern'],
    landmarks:{pier:'pier',observatory:'observatory'},seed:5834,
    start:[['stilt-house',-202,-103,1.33],['lotus-lantern',-84,113,1.35],['lily-raft',190,139,1.32],['stilt-house',213,-87,1.2]]},
  lotus:{...moonPalette,natural:['lily-raft','moon-reeds','lotus-lantern','moon-stone'],rim:['moon-stone','lily-raft','moon-reeds'],
    landmarks:{lotus:'lily-court','moon-bridge':'moon-bridge'},seed:7914,
    start:[['moon-reeds',-185,-98,1.45],['lily-raft',-223,27,1.43],['lotus-lantern',174,107,1.4],['lily-raft',238,131,1.35]]},
  prism:{grass:['#5c608c','#7e83b4','#c7c9e6'],road:['#52547e','#8184b0','#aea7cd'],
    small:['#d6d6ee','#abdde7','#dfb2de','#c1b7e3'],stone:['#4f527f','#7f79a8','#b5b8db'],ground:glassGround,props,
    natural:['glass-fans','mirror-slab','star-plinth','rose-blade'],rim:['rose-blade','glass-fans','mirror-slab'],
    landmarks:{prism:'prism-pair',lens:'lens'},seed:7531,
    start:[['glass-fans',-189,-103,1.58],['rose-blade',-232,52,1.25],['star-plinth',171,111,1.32],['mirror-slab',235,153,1.4]]},
  crown:{grass:['#b8aebd','#d0c4c5','#f0e7e3'],road:['#aa94a3','#d5bcc0','#eee1c8'],
    small:['#f7e5b7','#e1caa1','#eae2ec','#d8c3af'],stone:['#978ba0','#beb1bb','#ece1dc'],ground:crownGround,props,
    natural:['baluster','pavilion','gilded-cluster','sky-stele'],rim:['sky-stele','gilded-cluster','baluster'],
    landmarks:{terrace:'white-terrace','crown-crystal':'crown-spire'},seed:10039,
    start:[['pavilion',-215,-118,1.3],['gilded-cluster',-236,29,1.38],['baluster',167,129,1.25],['sky-stele',234,151,1.24]]},
};
