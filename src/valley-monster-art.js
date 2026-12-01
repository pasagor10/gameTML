import {oval,poly,rr,line} from './town-art.js';

const dark='#45313b';
const bone='#e7d0a4';

function scout(c,t){
  const step=Math.sin(t*7)*5;
  line(c,-6,-20,-9+step,1,bone,5);line(c,6,-20,10-step,1,bone,5);
  rr(c,-10,-32,20,21,4,'#b49672',dark,2);
  for(let y=-27;y<=-16;y+=5)line(c,-7,y,7,y,bone,2);
  line(c,-9,-28,-22,-11,bone,5);line(c,9,-28,20,-16,bone,5);
  poly(c,[[19,-13],[24,-33],[28,-39],[29,-34],[25,-12]],'#c8ced0',dark,2);
  rr(c,-13,-47,26,21,7,bone,dark,2);
  rr(c,-8,-32,16,10,3,bone,dark,2);
  oval(c,-5,-38,3,4,dark);oval(c,5,-38,3,4,dark);
  line(c,-3,-27,3,-27,'#8b725c',1.6);
}
function vulture(c,t){
  const flap=Math.sin(t*9)*10;
  c.translate(0,-13+Math.sin(t*4)*5);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    poly(c,[[5,-21],[18,-35+flap],[37,-39+flap],[50,-23+flap],[39,-25+flap],[30,-13],[10,-10]],'#79504c',dark,2.5);
    line(c,13,-20,39,-29+flap,'#bc8b70',2);c.restore();
  }
  oval(c,0,-15,13,15,'#6a4547');oval(c,4,-23,12,8,'#d8c398');
  oval(c,9,-31,9,9,'#b87b72');poly(c,[[14,-33],[26,-30],[18,-24],[14,-27]],'#efb86c',dark,2);
  oval(c,12,-33,2,2,'#432e3e');
}
function scorpion(c,t){
  const sway=Math.sin(t*7)*4;
  for(const side of [-1,1])for(let i=0;i<3;i++)line(c,side*9,-13-i*7,side*(27+sway),-1-i*9,'#6c4440',3);
  const tail=[[-8,-35],[-20,-45],[-13,-58],[2,-64],[11,-57]];
  for(let i=1;i<tail.length;i++)line(c,...tail[i-1],...tail[i],'#8a4e43',7);
  poly(c,[[7,-58],[18,-59],[14,-49]],'#ed995b',dark,2);
  oval(c,0,-21,16,22,'#a35e47');oval(c,0,-23,12,19,'#c07952');
  for(let y=-34;y<-14;y+=6)line(c,-9,y,9,y,'#9c563e',1.8);
  for(const x of [-23,23])poly(c,[[x-9,-15],[x-8,-5],[x,-1],[x+9,-5],[x+7,-17],[x+2,-9],[x-2,-9]],'#bb6a45',dark,2);
  oval(c,-5,-12,2,2,'#fff1b0');oval(c,5,-12,2,2,'#fff1b0');
}
function boar(c,t){
  const step=Math.sin(t*7)*4;
  for(const [x,d] of [[-20,step],[-12,-step],[12,-step],[20,step]])rr(c,x+d-3,-17,7,19,2,'#67434a',dark,2);
  oval(c,-3,-24,31,18,'#955c4d');
  poly(c,[[-28,-30],[-23,-46],[-14,-37],[-8,-48],[1,-39],[10,-45],[19,-36],[11,-28]],'#66404a',dark,2);
  oval(c,23,-22,19,14,'#a87560');oval(c,36,-20,10,7,'#bf8972');
  poly(c,[[28,-19],[34,-9],[42,-11],[45,-20],[39,-15],[35,-16]],bone,dark,2);
  oval(c,28,-27,2.6,2.6,dark);
}
function amberGolem(c,t){
  const shift=Math.sin(t*5)*3;
  poly(c,[[-19,-15],[-7,-16],[-6+shift,3],[-24+shift,3]],'#8a5654',dark,2.5);
  poly(c,[[7,-16],[20,-16],[26-shift,3],[9-shift,4]],'#905b53',dark,2.5);
  for(const x of [-26,26])poly(c,[[x-6,-36],[x+8,-38],[x+13,-26],[x+10,-9],[x-7,-7],[x-12,-19]],'#a86f5c',dark,2.5);
  poly(c,[[-17,-41],[0,-52],[17,-44],[22,-29],[13,-13],[-15,-15],[-23,-28]],'#b18164',dark,2.5);
  for(const [x,y,h] of [[-13,-43,20],[-1,-48,29],[13,-42,17]]){
    poly(c,[[x-6,y],[x-6,y-h*.62],[x+2,y-h],[x+8,y-h*.43],[x+5,y]],'#efb063','#825042',2);
    line(c,x+1,y-h+3,x+3,y-3,'#ffe499',1.4);
  }
  line(c,-9,-34,-3,-33,'#fff29c',2);line(c,6,-33,12,-34,'#fff29c',2);
  poly(c,[[0,-26],[7,-21],[0,-15],[-6,-20]],'#f5bc73','#8c524a',1.5);
}
const designs={
  'valley-scouts':scout,'valley-vultures':vulture,'valley-scorpions':scorpion,
  'valley-boars':boar,'valley-constructs':amberGolem,
  'valley-ridge':vulture,'valley-amber-pass':amberGolem,
};
export function drawValleyMonster(c,enemy,time){
  const draw=designs[enemy.habitat];
  if(!draw)return false;
  c.save();c.translate(enemy.x,enemy.y);
  oval(c,0,3,enemy.r,enemy.r*.35,'#50393865');
  if(enemy.walkFacing<0)c.scale(-1,1);
  if(enemy.flash>0)c.globalAlpha=.72;
  draw(c,time+enemy.id*.17);
  c.restore();
  return true;
}
