import {column,ellipse,feature,fractured,groundPattern,shadow} from './regional-field-art.js';
import {glow,line,oval,poly,rr} from './town-art.js';

const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;

function burntPine(c){
  shadow(c,64);
  const outline=[[-55,4],[-28,-12],[-15,-41],[-22,-77],[-55,-105],[-63,-137],[-46,-114],[-20,-103],
    [-31,-161],[-14,-137],[-6,-115],[10,-166],[7,-208],[23,-186],[20,-150],[12,-115],[37,-139],
    [54,-165],[50,-127],[23,-100],[15,-64],[34,-81],[56,-111],[47,-74],[19,-46],[19,-17],[48,5],[7,-2],[-16,8],[-29,-1]];
  poly(c,outline,'#352b36','#241e2a',3);
  poly(c,[[-16,-4],[-6,-117],[10,-166],[3,-115],[2,-19],[11,0]],'#61505a');
  line(c,-8,-69,3,-56,'#b6634d',2);line(c,6,-40,1,-20,'#d27a55',2);
}
function twinPines(c){
  c.save();c.translate(-83,1);c.scale(1.17,1.30);burntPine(c);c.restore();
  c.save();c.translate(66,12);c.scale(-1.28,1.46);burntPine(c);c.restore();
  poly(c,[[-78,-3],[-57,-24],[18,-15],[47,-28],[70,-8],[43,13],[-27,11]],'#48323a','#2e2831',2);
}
function root(c){
  shadow(c,76);
  poly(c,[[-73,7],[-57,-13],[-45,-12],[-34,-37],[-12,-42],[-5,-63],[24,-59],[26,-35],[50,-30],[58,-16],[77,0],[48,5],[18,-5],[-2,7],[-40,1]],'#392f3a','#2d2530',3);
  poly(c,[[-8,-59],[24,-59],[17,-45],[-23,-48]],'#695e6c');
  line(c,-26,-24,-47,-5,'#b96352',2);
}
function wagon(c){
  shadow(c,87);
  poly(c,[[-78,-59],[-58,-14],[51,-13],[79,-58],[37,-69],[-40,-70]],'#725052','#3e323e',4);
  for(let y=-26;y>-61;y-=12)line(c,-63,y,65,y,'#a27265',2);
  for(const x of [-53,49]){
    ellipse(c,x,-11,18,18,'#3f3340',0,'#96736a',4);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/4,dx=Math.cos(a)*15,dy=Math.sin(a)*15;
      line(c,x-dx,-11-dy,x+dx,-11+dy,'#85665f',2);
    }
  }
  line(c,56,-20,103,-6,'#b37c68',5);
}
function caravan(c){
  wagon(c);
  line(c,-86,3,-86,-123,'#54383e',7);line(c,-86,-118,55,-118,'#775558',5);
  poly(c,[[-84,-113],[31,-107],[13,-68],[-14,-76],[-43,-66],[-84,-74]],'#925358','#c17568',2);
  line(c,-87,-83,-99,-5,'#55424b',2);
}
function basalt(c,x,y,w,h){
  c.save();c.translate(x,y);
  const top=[[-w,-h-7],[-w*.38,-h-19],[w*.54,-h-20],[w,-h-9],[w*.59,-h],[ -w*.48,-h]];
  poly(c,[top[0],top[5],top[4],top[3],[w,-12],[w*.58,1],[-w*.48,2],[-w,-10]],'#4b3542','#2d252f',3);
  poly(c,[top[5],top[4],[w*.58,1],[-w*.48,2]],'#70505a');
  poly(c,top,'#88616a','#4e3844',2);
  line(c,-w*.44,-h+7,-w*.44,-5,'#aa6d66',2);
  c.restore();
}
function vent(c){
  shadow(c,87);
  oval(c,0,-5,72,22,'#462c37');
  oval(c,0,-12,47,13,'#d44c35');oval(c,0,-12,33,7,'#ffb76d');
  basalt(c,-52,2,26,34);basalt(c,46,6,27,22);basalt(c,16,16,24,14);
}
function basaltSteps(c){
  shadow(c,111);
  basalt(c,-68,-4,39,65);basalt(c,66,1,39,82);basalt(c,0,3,72,47);basalt(c,0,-32,51,71);
  line(c,-42,-82,42,-82,'#e58365',2);
}
function lavaFissure(c){
  fractured(c,'#50313b','#ef643a','#ffe29e',19);
}
function lavaBridge(c){
  c.save();c.scale(1.38,1.38);lavaFissure(c);c.restore();
  shadow(c,83);
  poly(c,[[-111,19],[-61,-24],[-15,-71],[37,-74],[82,-43],[115,-14],[97,-4],[57,-32],[31,-47],[-8,-45],[-54,-9],[-99,27]],'#493540','#2b2430',3);
  poly(c,[[-112,9],[-65,-34],[-18,-79],[39,-83],[82,-50],[113,-19],[95,-16],[55,-42],[29,-58],[-7,-55],[-52,-19],[-98,14]],'#745460','#322936',2);
  for(const [x,y] of [[-83,-11],[-48,-44],[-8,-72],[30,-79],[64,-63],[100,-32]])basalt(c,x,y,10,17);
}
function ember(c,theme,time,seed){
  if(motion?.matches)return;
  const heat=.5+Math.sin(time*2.2+seed)*.5;
  glow(c,0,-8,31+heat*27,'#ff651a5c');
  for(let i=0;i<4;i++){
    const a=(time*.55+i*.25+seed*.023)%1;
    oval(c,-27+i*18+Math.sin(a*6+i)*12,-9-a*58,2.3-a,2.6-a,i%2?'#ffd68c':'#f38a59');
  }
}
function smoke(c,theme,time,seed){
  if(motion?.matches)return;
  for(let i=0;i<4;i++){
    const a=(time*.24+i*.25+seed*.017)%1;
    oval(c,-4+a*64,-14-a*47,5+a*15,3+a*7,'#9d84904f');
  }
}

const masonry=['#a38982','#62515e','#cbb4a0'];
function fragments(c){
  shadow(c,79);
  for(const [x,y,w,h] of [[-58,3,29,38],[-18,9,22,61],[22,3,41,22],[61,-6,20,36]])column(c,x,y,w,h,...masonry);
}
function colonnade(c){
  shadow(c,112);
  for(const [x,h] of [[-82,96],[-33,104],[22,69],[77,83]]) column(c,x,0,32,h,...masonry);
  poly(c,[[-106,-113],[-79,-124],[-33,-126],[2,-123],[-12,-104],[-102,-99]],'#ad928a','#655564',2);
  line(c,-95,-111,-10,-114,'#d2b7a4',2);
}
function cityGate(c){
  shadow(c,143);
  for(const x of [-110,0,110])column(c,x,8,43,129,...masonry);
  for(const x of [-56,56]){
    c.save();c.translate(x,-20);
    c.beginPath();c.moveTo(-59,-71);c.quadraticCurveTo(-53,-117,0,-122);c.quadraticCurveTo(51,-117,57,-71);
    c.strokeStyle='#5b4b59';c.lineWidth=34;c.stroke();
    c.strokeStyle='#b1988a';c.lineWidth=25;c.stroke();
    for(let i=0;i<7;i++){
      const a=Math.PI+i*Math.PI/6;
      line(c,Math.cos(a)*46,-70+Math.sin(a)*40,Math.cos(a)*59,-70+Math.sin(a)*54,'#725e63',2);
    }
    c.restore();
  }
  poly(c,[[-52,-123],[-34,-119],[-40,-83],[-49,-90],[-54,-80]],'#765b7d');
}
function statue(c){
  shadow(c,85);
  column(c,-20,8,89,33,...masonry);
  column(c,-22,-27,62,42,...masonry);
  poly(c,[[-55,-66],[-43,-117],[-57,-143],[-35,-163],[-10,-158],[-1,-181],[16,-172],[7,-143],
    [24,-128],[11,-106],[19,-72],[-14,-61]],'#a68c8a','#655765',3);
  poly(c,[[-43,-117],[-35,-112],[-23,-121],[-18,-105],[-28,-91],[-4,-70],[-21,-69],[-35,-91]],'#685866');
  for(const [x,y,w,h] of [[54,8,51,37],[74,9,29,19]])column(c,x,y,w,h,...masonry);
  ellipse(c,52,-37,19,16,'#b39b8c',-.23,'#685563',3);
  line(c,55,-43,66,-44,'#655563',2);
}
function banner(c){
  column(c,-37,5,21,113,...masonry);
  poly(c,[[-37,-111],[44,-104],[32,-59],[11,-69],[0,-56],[-14,-72],[-37,-67]],'#78637e','#baa0af',2);
  line(c,-31,-92,31,-86,'#ae8d9c',2);
}
function warehouse(c){
  shadow(c,120);
  rr(c,-107,-105,214,109,4,'#a36856','#543a46',4);
  for(let row=0;row<5;row++){
    const y=-9-row*17;
    line(c,-105,y,105,y,'#784c49',2);
    for(let x=-92+(row%2)*13;x<100;x+=28)line(c,x,y,x,y-16,'#875750',1.5);
  }
  poly(c,[[-125,-98],[-92,-145],[70,-151],[123,-105],[106,-93],[-80,-84]],'#694656','#493649',4);
  for(let x=-98;x<91;x+=18)line(c,x,-98,x+17,-127,'#9e6263',2);
  rr(c,-35,-59,69,66,7,'#493844','#cf8e6f',3);
  for(const x of [-64,69])rr(c,x-13,-63,26,24,2,'#f4bf7e','#553d48',3);
}
function bellTower(c){
  shadow(c,76);
  column(c,-47,3,29,137,'#a06e5f','#5e414a','#d4a183');
  column(c,47,3,29,137,'#a06e5f','#5e414a','#d4a183');
  rr(c,-64,-155,128,31,2,'#946457','#4b3643',3);
  poly(c,[[-78,-156],[-49,-185],[49,-185],[78,-156]],'#6d4655','#4b3643',3);
  poly(c,[[0,-131],[-10,-117],[-15,-100],[-25,-94],[25,-94],[15,-100],[10,-117]],'#deb178','#886052',2);
  oval(c,0,-90,6,7,'#aa694f');
}
function awning(c){
  shadow(c,75);
  for(const x of [-65,65])line(c,x,4,x,-89,'#58404a',5);
  for(let i=0;i<5;i++){
    const x=-72+i*29;
    poly(c,[[x,-88],[x+29,-88],[x+36,-58],[x+6,-51]],i%2?'#d9b18a':'#a65a60','#85515a',1.5);
  }
  rr(c,-46,-35,92,39,3,'#946558','#573d49',3);
}
const props={
  'burnt-pine':feature(154,225,burntPine),root:feature(165,82,root),
  'ash-bank':feature(185,79,c=>{
    poly(c,[[-84,4],[-59,-19],[-26,-19],[-10,-46],[26,-39],[39,-23],[76,-13],[85,8],[20,15]],'#6d5660','#443843',2);
    line(c,-55,-7,-7,-29,'#9c7776',3);
  },smoke),
  'charcoal-wagon':feature(221,80,wagon),
  'twin-pines':feature(345,320,twinPines),caravan:feature(223,151,caravan),
  vent:feature(177,97,vent,ember),'lava-fissure':feature(204,102,lavaFissure,ember),
  'basalt-stack':feature(176,143,c=>{shadow(c,71);basalt(c,-44,0,27,43);basalt(c,41,-3,27,68);basalt(c,0,5,33,94);}),
  slag:feature(158,79,c=>{
    for(const [x,y,r] of [[-58,2,21],[-16,-6,33],[36,-8,24],[57,7,15]])poly(c,[[x-r,y],[x-r*.4,y-r],[x+r*.65,y-r*.7],[x+r,y]],'#5a3b46','#9a5554',2);
  }),
  'basalt-steps':feature(257,159,basaltSteps,ember),'lava-bridge':feature(326,140,lavaBridge,ember),
  fragments:feature(181,86,fragments),colonnade:feature(236,139,colonnade),
  'city-banner':feature(140,133,banner),'dry-fountain':feature(164,87,c=>{
    ellipse(c,0,4,75,29,'#77636c',0,'#bd9f90',4);
    ellipse(c,0,-1,57,17,'#5d5266',0,'#967b7e',3);
    column(c,0,1,27,44,...masonry);
    ellipse(c,0,-43,30,11,'#b3a192',0,'#bfa894',2);
  },smoke),
  'city-gate':feature(310,175,cityGate),statue:feature(223,211,statue),
  warehouse:feature(267,171,warehouse),'bell-tower':feature(191,208,bellTower),
  awning:feature(168,112,awning),'cinder-fence':feature(188,76,c=>{
    for(let i=0;i<5;i++)column(c,-70+i*35,5-i*3,32,29+(i%3)*6,...masonry);
  }),
};

const ashGround=groundPattern((c,t)=>{
  poly(c,[[-98,10],[-61,-11],[-33,-13],[-17,-30],[23,-38],[74,-24],[95,1],[60,29],[-26,25]],t.stone[0]+'83');
  for(const y of [-11,2,12])line(c,-45,y+11,47,y-9,t.stone[2]+'62',2);
});
const lavaGround=groundPattern((c,t)=>fractured(c,t.stone[0],t.stone[1]+'d5',t.small[0]+'b3',9));
const cityGround=groundPattern((c,t,random)=>{
  for(let row=0;row<3;row++){
    for(let col=0;col<4;col++){
      if(random()<.15)continue;
      const x=-94+col*45+row*15,y=-24+row*18;
      poly(c,[[x,y],[x+42,y],[x+53,y+15],[x+11,y+15]],t.stone[(col+row)%3]+'6a',t.stone[0]+'9e',1.6);
    }
  }
});

export const ASH_ART={
  'camp-cinder':{grass:['#84625f','#a37969','#bd9581'],road:['#765454','#9e776f','#d5af97'],
    small:['#dec0a5','#e4a584','#bd9090','#e3b9ab'],stone:['#5e4855','#8e6a68','#cfaa93'],ground:cityGround,props,
    natural:['awning','warehouse','cinder-fence','charcoal-wagon'],rim:['cinder-fence','burnt-pine','ash-bank'],
    landmarks:{tower:'bell-tower',warehouse:'warehouse'},seed:7145,
    start:[['warehouse',-214,-117,1.10],['awning',-200,49,1.28],['charcoal-wagon',185,127,1.05],['cinder-fence',-184,143,1.1]]},
  cinder:{grass:['#66525b','#836068','#ae7c70'],road:['#58434d','#8b6866','#b78a75'],
    small:['#e4a17c','#b79a9f','#d4938b','#956c78'],stone:['#4d3b48','#7c626a','#b38d8a'],ground:ashGround,props,
    natural:['burnt-pine','root','ash-bank','charcoal-wagon'],rim:['burnt-pine','burnt-pine','ash-bank'],
    landmarks:{'charred-tree':'twin-pines',caravan:'caravan'},seed:9266,
    start:[['burnt-pine',-195,-96,1.64],['burnt-pine',-263,7,1.31],['ash-bank',189,149,1.24],['root',-197,133,1.24]]},
  magma:{grass:['#4e333f','#70434a','#9d5047'],road:['#462d39','#785354','#ae796d'],
    small:['#ffc68c','#e67859','#f4a071','#9f6670'],stone:['#362735','#ec643f','#bc7970'],ground:lavaGround,props,
    natural:['vent','lava-fissure','basalt-stack','slag'],rim:['basalt-stack','vent','slag'],
    landmarks:{basalt:'basalt-steps','lava-bridge':'lava-bridge'},seed:8620,
    start:[['basalt-stack',-186,-108,1.42],['lava-fissure',-217,47,1.4],['vent',163,119,1.18],['slag',-188,156,1.22]]},
  ruins:{grass:['#8a727a','#a08581','#bb958b'],road:['#665462','#9b8182','#c8aaa0'],
    small:['#d7b3a5','#c6a4af','#d7c2b0','#b5a2b8'],stone:['#65525f','#9b858b','#c9ad9d'],ground:cityGround,props,
    natural:['fragments','colonnade','city-banner','dry-fountain'],rim:['colonnade','fragments','city-banner'],
    landmarks:{'ruin-gate':'city-gate',statue:'statue'},seed:6303,
    start:[['colonnade',-217,-108,1.46],['fragments',-184,44,1.3],['city-banner',186,133,1.2],['dry-fountain',-201,138,1.18]]},
};
