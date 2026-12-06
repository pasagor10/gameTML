import {column,ellipse,feature,fractured,groundPattern,shadow} from './regional-field-art.js';
import {glow,line,oval,poly,rr} from './town-art.js';

const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;

function drift(c){
  c.beginPath();c.moveTo(-85,13);c.bezierCurveTo(-50,4,-57,-22,-9,-28);
  c.bezierCurveTo(23,-35,33,-4,84,7);c.bezierCurveTo(66,21,-47,30,-85,13);
  c.fillStyle='#d7eaff';c.fill();c.strokeStyle='#a0bbd7';c.lineWidth=2;c.stroke();
  c.beginPath();c.moveTo(-64,7);c.quadraticCurveTo(-6,-22,43,2);
  c.strokeStyle='#ffffffc7';c.lineWidth=3;c.stroke();
}
function snowPine(c){
  shadow(c,49);
  rr(c,-8,-46,16,50,3,'#514358','#342d44',2);
  for(const [width,y] of [[62,-31],[53,-62],[44,-93],[33,-122],[22,-151]]){
    poly(c,[[0,y-54],[-width,y+4],[-width*.47,y+2],[-14,y+13],[10,y+6],[width*.52,y+11],[width,y+4]],'#3c5971','#2b3e58',2);
    poly(c,[[0,y-54],[-width*.83,y-2],[-width*.41,y-8],[-11,y+2],[12,y-5],[width*.67,y+2],[width*.83,y-2]],'#d9edff','#b3cbe2',1.4);
  }
}
function shard(c,x,y,h,w,bright='#9ceefa',deep='#3b7eab'){
  poly(c,[[x-w,y],[x-w*.7,y-h*.62],[x+w*.3,y-h],[x+w,y-h*.32],[x+w*.7,y+4]],deep,'#395b87',2);
  poly(c,[[x-w,y],[x-w*.7,y-h*.62],[x+w*.3,y-h],[x+w*.15,y-4]],bright);
  line(c,x+w*.3,y-h+5,x+w*.15,y-9,'#e6fbff95',2);
}
function snowArch(c){
  shadow(c,115);
  const arch=[[-119,0],[-104,-118],[-57,-182],[-11,-192],[17,-178],[51,-185],[101,-126],[117,0],[75,0],[65,-102],[30,-132],[-5,-119],[-32,-139],[-65,-105],[-79,0]];
  poly(c,arch,'#69a5cd','#3f638b',4);
  poly(c,[[-104,-118],[-57,-182],[-11,-192],[17,-178],[51,-185],[101,-126],[71,-137],[45,-162],[7,-154],[-36,-164],[-67,-144]],'#dbf3ff');
  poly(c,[[-47,-142],[-18,-148],[-24,-86]],'#c3f2ff');poly(c,[[36,-137],[56,-146],[43,-82]],'#d5f3ff');
  shard(c,-111,1,52,18);shard(c,107,5,76,26);
}
function cabin(c,forge=false){
  shadow(c,forge?110:73);
  c.save();c.scale(forge?1.25:.82,forge?1.18:.79);
  rr(c,-79,-99,158,104,6,'#735653','#443c4a',3);
  for(let y=-22;y>-94;y-=16)line(c,-77,y,77,y,'#9a7463',2);
  rr(c,41,-163,23,51,3,'#8a6f72','#584956',2);
  poly(c,[[-101,-89],[-16,-169],[4,-180],[96,-100],[83,-80],[-24,-71]],'#394e6d','#304359',4);
  poly(c,[[-100,-92],[-16,-172],[4,-181],[96,-101],[85,-91],[30,-101],[-7,-93],[-31,-79]],'#e4f0ff','#acc7df',2);
  rr(c,-20,-62,44,68,4,'#493d45','#ba957c',3);
  rr(c,-65,-53,28,28,2,'#ffce82','#412e3a',3);
  line(c,-51,-51,-51,-27,'#90504b',2);
  if(forge){
    rr(c,39,-56,26,22,3,'#ff9959','#322834',3);
    poly(c,[[47,-50],[58,-50],[51,-44],[50,-39],[46,-39],[46,-45],[42,-45]],'#573847');
  }
  c.restore();
}
function snowTower(c){
  shadow(c,82);
  column(c,0,0,86,185,'#6a7487','#485668','#acc4d9');
  rr(c,-27,-197,54,43,7,'#344557','#d4ecff',4);
  oval(c,0,-174,13,14,'#f3c37a');line(c,-14,-168,14,-168,'#a4694c',2);
  poly(c,[[-59,-190],[1,-258],[57,-190],[5,-182]],'#e0eeff','#869fbe',3);
  line(c,-3,-259,-3,-284,'#9fa6bc',4);
}
function iceBridge(c){
  shadow(c,118);
  c.save();c.scale(1.28,1.12);fractured(c,'#124b73','#62badb','#b7ecff',27);c.restore();
  poly(c,[[-115,5],[-76,-37],[-22,-66],[42,-66],[89,-33],[114,-7],[102,9],[56,-22],[21,-38],[-25,-37],[-75,-11]],'#5f8da7','#284665',3);
  poly(c,[[-116,-1],[-78,-46],[-20,-76],[39,-76],[87,-44],[114,-10],[99,-10],[48,-49],[16,-57],[-21,-56],[-73,-29]],'#d1eff6','#7da6bd',2);
  for(const x of [-75,-42,0,39,74])column(c,x,-28-Math.max(0,29-Math.abs(x)/2),13,18,'#82b9cd','#446989','#d1ecf1');
}
function frozenPool(c,width=113,height=40){
  ellipse(c,0,5,width+9,height+7,'#d3f0f8',-.12,'#7eabc9',3);
  const ice=c.createLinearGradient(-width,-height,width,height);
  ice.addColorStop(0,'#acd9ee');ice.addColorStop(.43,'#7cabcf');ice.addColorStop(1,'#4c83ad');
  ellipse(c,0,0,width,height,ice,-.12,'#ebfaff',2.3);
  c.save();c.translate(-width*.19,3);c.scale(width/165,height/75);
  fractured(c,'#427aa5','#8ad5ec','#d4f9ff',11);
  c.restore();
  for(const [x,y,r] of [[-.55,.27,5],[-.4,.15,8],[.51,-.3,9],[.41,-.13,4],[.68,.04,6]]){
    ellipse(c,x*width,y*height,r,r*.53,'#acdcec80',0,'#e8fcffaf',1.5);
  }
}
function serac(c){
  shadow(c,112);
  c.save();c.translate(-18,12);drift(c);c.restore();
  for(const [x,y,h,w,color,deep] of [
    [-78,3,82,29,'#9fdde9','#527fa7'],[-36,-2,163,45,'#a8ebf4','#5a9fbf'],
    [27,3,192,47,'#c3f6ff','#5b9abb'],[76,4,92,30,'#8ad3e2','#487b9f'],
  ])shard(c,x,y,h,w,color,deep);
  line(c,15,-131,49,-143,'#c5f2ff9e',2.2);
}

function fossil(c){
  shadow(c,97);
  shard(c,-16,-2,198,75,'#70cbdc','#378dad');
  shard(c,73,4,108,34);shard(c,-84,8,89,33);
  line(c,-52,-16,45,-109,'#c9ead6',7);
  for(let i=0;i<5;i++){
    const x=-42+i*14,y=-31-i*13;
    c.beginPath();c.moveTo(x-13,y-21);c.quadraticCurveTo(x+12,y-13,x+30,y+2);
    c.strokeStyle='#f4eed6';c.lineWidth=4-i*.25;c.stroke();
  }
}
function stormRock(c){
  shadow(c,57);
  poly(c,[[-54,2],[-46,-56],[-19,-103],[23,-91],[52,-57],[57,-8],[22,9]],'#4e506c','#2d304b',3);
  poly(c,[[-46,-56],[-19,-103],[23,-91],[8,-65],[-12,-54]],'#747b9e');
  poly(c,[[16,-81],[7,-61],[24,-52],[8,-31],[30,-54],[16,-61]],'#bfaff4');
}
function lightningRod(c){
  shadow(c,39);
  column(c,0,3,29,116,'#747a99','#394056','#c5b9f4');
  for(const x of [-16,16]){
    line(c,0,-108,x,-139,'#c99d6d',4);
    oval(c,x,-140,4,4,'#f8d9a9');
  }
  oval(c,0,-123,7,8,'#bfaff3');
}
function coil(c){
  shadow(c,104);
  lightningRod(c);
  c.save();c.translate(-58,3);c.scale(.74,.68);lightningRod(c);c.restore();
  c.save();c.translate(58,3);c.scale(.74,.68);lightningRod(c);c.restore();
  for(const j of [0,12,24])ellipse(c,0,-52-j,43,8,'#a2725b',0,'#e4b394',2);
  line(c,-58,-85,0,-48,'#292e48',4);line(c,0,-48,58,-85,'#292e48',4);
}
function sigil(c){
  shadow(c,104);
  ellipse(c,0,0,93,43,'#30364f',0,'#7a86a5',4);
  ellipse(c,0,-5,72,31,'#4a4972',0,'#b1a5da',2);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a)*68,y=Math.sin(a)*27-6;
    poly(c,[[x-7,y],[x,y-5],[x+7,y],[x,y+5]],'#d1b9fa');
  }
}
function stormCrystals(c){
  shadow(c,74);
  for(const [x,y,h,w,lit,dark] of [
    [-42,3,55,28,'#aa9cc8','#515578'],[20,1,125,38,'#c2a9f3','#665e92'],[51,8,71,23,'#c7badf','#55587d'],
  ])shard(c,x,y,h,w,lit,dark);
  line(c,1,-56,34,-66,'#ffdc9eb0',2.2);
}
function scorch(c){
  oval(c,0,3,59,21,'#39344e8c');
  c.save();c.scale(.65,.48);fractured(c,'#2f2c43','#534063','#b78ec67e',13);c.restore();
}
function stormBolt(c,theme,time,seed){
  if(motion?.matches)return;
  const phase=(time+(seed%11)*.47)%6;
  if(phase>.30)return;
  const strike=[[-40,-193],[-12,-161],[-26,-146],[25,-126],[9,-109],[43,-91],[13,-64],[-1,-10]];
  c.save();c.globalAlpha*=1-phase/.35;
  for(let i=1;i<strike.length;i++){
    line(c,...strike[i-1],...strike[i],'#9c83ff85',8);
    line(c,...strike[i-1],...strike[i],'#eef0ff',2.3);
  }
  line(c,25,-126,54,-144,'#d0c7ff',2);line(c,43,-91,63,-105,'#d0c7ff',2);
  glow(c,0,-10,41,'#c5b0ff98');c.restore();
}

function flakes(c,theme,time,seed){
  if(motion?.matches)return;
  for(let i=0;i<6;i++){
    const a=(time*.31+i*.173+seed*.014)%1;
    oval(c,-68+a*137,-38+Math.sin(a*4+i)*16,2.5+a,1.6,'#f5fcffb8');
  }
}
function iceGlint(c,theme,time,seed){
  if(motion?.matches)return;
  const lit=Math.max(0,Math.sin(time*1.7+seed));
  if(lit>.58)glow(c,4,-46,10+lit*12,'#d3f8ff8b');
}
function discharge(c,theme,time,seed){
  if(motion?.matches)return;
  const phase=(time+seed%8)%4;
  if(phase>.22)return;
  const zig=[[-59,-92],[-38,-124],[-13,-101],[4,-137],[24,-113],[58,-94]];
  for(let i=1;i<zig.length;i++)line(c,...zig[i-1],...zig[i],'#d7d2ff',2.6);
  glow(c,4,-128,37,'#bb9cff65');
}
function chimney(c,theme,time){
  if(motion?.matches)return;
  for(let i=0;i<5;i++){
    const a=(time*.29+i*.2)%1;
    oval(c,65+Math.sin(a*4)*21,-191-a*45,4+a*8,4+a*7,'#e7e0e477');
  }
}

const props={
  pine:feature(152,222,snowPine),drift:feature(182,55,drift,flakes),
  'ice-teeth':feature(125,127,c=>{shard(c,-28,3,75,23);shard(c,9,2,109,29);shard(c,36,9,63,19);},iceGlint),
  'snow-bank':feature(220,70,c=>{
    c.save();c.translate(24,-9);c.scale(.83,1.18);drift(c);c.restore();
    c.save();c.translate(-27,6);c.scale(.77,.86);drift(c);c.restore();
  },flakes),
  'frozen-pool':feature(250,105,c=>frozenPool(c),iceGlint),
  serac:feature(231,210,serac,iceGlint),
  'storm-crystals':feature(163,207,stormCrystals,stormBolt),
  scorch:feature(148,84,scorch,discharge),
  'snow-sled':feature(158,99,c=>{
    shadow(c,72);
    for(const y of [-1,13])line(c,-64,y,60,y-17,'#695059',5);
    poly(c,[[-57,-14],[15,-57],[66,-42],[15,-13]],'#b17a63','#60495b',3);
    rr(c,-28,-59,43,35,4,'#8d7773','#493952',2);
  }),
  cabin:feature(180,167,c=>cabin(c)),
  forge:feature(270,236,c=>cabin(c,true),chimney),
  'snow-tower':feature(156,292,snowTower),
  'snow-arch':feature(260,212,snowArch),
  'ice-plate':feature(192,82,c=>fractured(c,'#397eac','#9dddea','#e3fbff',13)),
  'ice-shelf':feature(183,97,c=>{
    poly(c,[[-82,-28],[-32,-66],[53,-55],[83,-19],[38,12],[-47,2]],'#8ad2e4','#4c7fa4',3);
    poly(c,[[-82,-28],[-47,2],[38,12],[83,-19],[38,-8],[-47,-18]],'#538fae');
    line(c,-26,-55,-48,-24,'#d0f7ff',3);
  }),
  'ice-bubbles':feature(166,75,c=>{
    for(const [x,y,r] of [[-53,-18,13],[-21,-5,18],[14,-25,27],[56,-17,9]])ellipse(c,x,y,r,r*.55,'#acf0f273',0,'#d0f8fd',2);
  }),
  'ice-bridge':feature(262,105,iceBridge),
  fossil:feature(246,222,fossil,iceGlint),
  'storm-rock':feature(128,123,stormRock),
  'storm-flag':feature(110,113,c=>{
    line(c,-38,1,-38,-108,'#9aa2b6',5);
    poly(c,[[-35,-103],[44,-91],[18,-66],[42,-57],[-35,-64]],'#645999','#c8b4e9',2);
    poly(c,[[0,-93],[-8,-76],[4,-79],[2,-67],[17,-85],[5,-82],[10,-91]],'#f2d6a3');
  }),
  'storm-panels':feature(160,87,c=>{
    shadow(c,67);
    for(const x of [-39,32])poly(c,[[x-36,0],[x-14,-39],[x+31,-46],[x+34,-8]],'#555671','#9298bb',2);
    line(c,-50,-6,47,-27,'#282d42',4);
  }),
  coil:feature(210,165,coil,discharge),sigil:feature(220,88,sigil,iceGlint),
};

const snowGround=groundPattern((c,t)=>{
  for(const y of [-16,1,19]){
    c.beginPath();c.moveTo(-90,y+16);c.bezierCurveTo(-42,y-9,20,y+15,93,y-11);
    c.strokeStyle=y===1?t.grass[2]+'d4':t.stone[1]+'59';c.lineWidth=y===1?5:2;c.stroke();
  }
});
const iceGround=groundPattern((c,t,random)=>{
  const kind=random();
  if(kind<.27)frozenPool(c,91,34);
  else if(kind<.45)drift(c);
  else fractured(c,t.stone[0]+'c9',t.stone[1]+'da',t.grass[2]+'e0',10);
});
const stormGround=groundPattern((c,t,random)=>{
  poly(c,[[-80,13],[-57,-9],[17,-33],[62,-27],[93,-12],[39,19],[-31,29]],t.stone[1]+'74',t.stone[0]+'7b',2);
  if(random()>.46)scorch(c);
});
const snowPalette={grass:['#97b7d1','#b9d6e9','#e4f5ff'],road:['#7693b3','#aec2d4','#e0e8ec'],
  small:['#e9f7ff','#cce3fa','#b6cde5','#d5d4f5'],stone:['#547194','#98b2d1','#c2e3f4'],ground:snowGround,props};

export const FROST_ART={
  'camp-snow':{...snowPalette,grass:['#b3c7d9','#d4e2ee','#f1f6ff'],road:['#738298','#b6a5a5','#e2d0bb'],
    natural:['cabin','pine','snow-sled','drift'],rim:['pine','drift','pine'],landmarks:{forge:'forge',tower:'snow-tower'},
    seed:7821,start:[['cabin',-190,-108,1.3],['pine',-238,-33,1.4],['snow-sled',147,117,1.15],['drift',-183,104,1.2]]},
  snow:{...snowPalette,grass:['#97b7d1','#b9d6e9','#e4f5ff'],
    natural:['pine','drift','ice-teeth','snow-bank'],rim:['pine','ice-teeth','drift'],landmarks:{'ice-arch':'snow-arch',tower:'snow-tower'},
    seed:3102,start:[['pine',-192,-104,1.3],['pine',-284,-21,1.5],['drift',174,143,1.6],['snow-sled',-155,104,1.16]]},
  glacier:{grass:['#5494b6','#78b9d2','#b8edf4'],road:['#4a819f','#80b4c9','#bee3ec'],
    small:['#cdfaff','#9cdeee','#a5dbed','#93b6ec'],stone:['#2d688e','#84d8e9','#ccf8ff'],ground:iceGround,props,
    natural:['serac','snow-bank','frozen-pool','ice-shelf','ice-plate','ice-bubbles'],rim:['serac','ice-shelf','snow-bank'],
    landmarks:{'ice-bridge':'ice-bridge',fossil:'fossil'},seed:4504,
    start:[['serac',-228,-106,1.52],['frozen-pool',-202,64,1.34],['ice-plate',182,119,1.5],['snow-bank',-214,168,1.12]]},
  thunder:{grass:['#51536f','#666683','#9e97bb'],road:['#3c405d','#716f89','#a190aa'],
    small:['#ada6d9','#9c9fbf','#c6adf0','#e9cbab'],stone:['#373a54','#707393','#a6a9c9'],ground:stormGround,props,
    natural:['storm-rock','storm-rock','storm-crystals','scorch','storm-panels'],rim:['storm-rock','storm-crystals','scorch'],
    landmarks:{coil:'coil',sigil:'sigil'},seed:5847,
    start:[['storm-rock',-208,-106,1.4],['storm-crystals',-255,27,1.32],['storm-flag',196,103,1.1],['scorch',-185,142,1.18]]},
};
