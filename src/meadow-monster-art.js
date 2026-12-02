import {oval,poly,line} from './town-art.js';

const ink='#283b37';
function eyes(c,positions,color='#273633'){
  for(const [x,y] of positions){
    oval(c,x,y,3.2,4.5,color);
    oval(c,x+1,y-1.7,1.1,1.3,'#fff6d7');
  }
}
function petal(c,x,y,rotation,length,color){
  c.save();c.translate(x,y);c.rotate(rotation);
  oval(c,0,-length*.55,length*.39,length*.65,color);c.restore();
}
function body(c,paint,outline=ink){
  c.fillStyle=paint;c.fill();c.strokeStyle=outline;c.lineWidth=2.5;c.stroke();
}

function berrySlime(c,t){
  const wave=Math.sin(t*6);
  c.scale(1+wave*.1,1-wave*.1);
  c.beginPath();c.moveTo(-28,-4);
  c.bezierCurveTo(-35,-17,-21,-26,-11,-34);
  c.quadraticCurveTo(1,-51,12,-34);
  c.bezierCurveTo(28,-26,35,-14,28,-4);
  c.quadraticCurveTo(0,7,-28,-4);body(c,'#e37c99','#753e5b');
  oval(c,-12,-23,10,4,'#ffb9bf');
  oval(c,-18,-9,5,2.6,'#f39fac');oval(c,19,-9,5,2.6,'#f39fac');
  eyes(c,[[-9,-14],[9,-14]]);
  c.beginPath();c.moveTo(-3,-8);c.quadraticCurveTo(0,-3,4,-8);c.strokeStyle='#783e52';c.lineWidth=1.8;c.stroke();
  poly(c,[[-1,-36],[-12,-44],[-1,-44],[3,-39],[11,-47],[15,-43],[5,-34]],'#88b254','#426a43',2);
}
function mossSlime(c,t){
  c.scale(1+Math.sin(t*5)*.07,1-Math.sin(t*5)*.09);
  c.beginPath();c.moveTo(-29,-2);
  c.quadraticCurveTo(-36,-16,-25,-27);c.quadraticCurveTo(-13,-42,5,-33);
  c.quadraticCurveTo(32,-35,34,-10);c.quadraticCurveTo(29,5,-29,-2);
  body(c,'#a7bd67');
  poly(c,[[-27,-23],[-23,-37],[-10,-44],[15,-36],[22,-24],[9,-23],[1,-27],[-7,-22]],'#6d9184','#415d58',2);
  for(const [x,y] of [[-15,-39],[-4,-42],[13,-36]])oval(c,x,y,7,4,'#a8be67');
  eyes(c,[[-8,-13],[10,-13]]);
  line(c,-3,-6,4,-6,'#53634b',1.7);
  oval(c,-20,-9,4,2,'#d1c77c');oval(c,22,-9,4,2,'#d1c77c');
}
function swiftHare(c,t){
  c.translate(0,-Math.max(0,Math.sin(t*8))*7);
  oval(c,-25,-18,10,8,'#fff1d5');
  oval(c,-6,-17,23,14,'#b78c65',ink);
  oval(c,-4,-9,15,5,'#e0bd8e');
  oval(c,-15,-2,14,5,'#8e684f',ink);oval(c,14,-3,10,4,'#bc9472',ink);
  c.save();c.translate(16,-24);c.rotate(-.37);
  oval(c,-7,-20,5,17,'#c69874',ink);oval(c,4,-22,5,19,'#d3a684',ink);
  oval(c,5,-25,2.4,11,'#edafaa');c.restore();
  oval(c,18,-22,15,14,'#d7ae86',ink);
  oval(c,28,-17,8,5,'#e8c9ab');
  eyes(c,[[23,-25]]);
  oval(c,34,-21,2.6,2.2,'#704d44');
}
function flowerSprite(c,t){
  const sway=Math.sin(t*4)*5;
  oval(c,-12,-2,10,5,'#6c9d59',ink);oval(c,11,-2,10,5,'#6c9d59',ink);
  line(c,0,-4,sway,-34,'#658f50',7);
  poly(c,[[-2,-11],[-22,-15],[-28,-25],[-16,-27],[1,-16]],'#83b764','#456c4d',2);
  poly(c,[[1,-12],[18,-18],[26,-29],[15,-28],[0,-17]],'#92bd6b','#456c4d',2);
  for(let i=0;i<7;i++)petal(c,sway,-37,i*Math.PI*2/7,13,i%2?'#edb84f':'#ffd26a');
  oval(c,sway,-37,16,14,'#cc853f',ink);
  oval(c,sway-2,-40,12,9,'#e7a452');
  eyes(c,[[sway-5,-37],[sway+5,-37]]);
  line(c,sway-2,-31,sway+3,-31,'#774e43',1.6);
}
function bellSprout(c,t){
  const sway=Math.sin(t*4.8)*4;
  oval(c,-10,-2,11,6,'#639358',ink);oval(c,10,-2,10,6,'#639358',ink);
  line(c,-1,-6,3,-42,'#6b9859',7);
  poly(c,[[2,-25],[-19,-40],[-29,-40],[-16,-24],[2,-18]],'#84ac76','#4c7253',2);
  poly(c,[[1,-30],[19,-50],[31,-52],[25,-37],[4,-23]],'#a8be79','#4c7253',2);
  c.beginPath();c.moveTo(sway-11,-43);
  c.bezierCurveTo(sway-25,-40,sway-22,-28,sway-27,-21);
  c.quadraticCurveTo(sway-14,-15,sway-8,-21);
  c.quadraticCurveTo(sway+1,-14,sway+7,-23);
  c.bezierCurveTo(sway+7,-37,sway+1,-45,sway-11,-43);body(c,'#c3b6e5','#625787');
  oval(c,sway-10,-34,8,5,'#e7d2f4');
  eyes(c,[[sway-12,-27],[sway-2,-28]]);
}
function mossBoulder(c,t){
  const shift=Math.sin(t*5)*2.7;
  poly(c,[[-20,-12],[-7,-12],[-5+shift,4],[-22+shift,4],[-25,-2]],'#7a7868',ink,2.5);
  poly(c,[[5,-12],[19,-12],[25-shift,3],[8-shift,5],[3,-2]],'#817e6e',ink,2.5);
  poly(c,[[-22,-36],[-35,-29],[-38,-13],[-29,-7],[-18,-15]],'#8c8b79',ink,2.5);
  poly(c,[[18,-33],[33,-32],[39,-17],[30,-7],[20,-14]],'#8c8b79',ink,2.5);
  poly(c,[[-24,-34],[-10,-49],[13,-49],[27,-36],[25,-17],[11,-8],[-14,-11],[-28,-22]],'#a09d83',ink,2.5);
  poly(c,[[-24,-35],[-11,-53],[8,-57],[24,-45],[22,-35],[13,-37],[4,-32],[-6,-35],[-14,-31]],'#7aa459','#4b6448',2);
  for(const [x,y] of [[-15,-45],[3,-51],[17,-42]])oval(c,x,y,6,3,'#acc477');
  line(c,-13,-28,-7,-23,'#555644',1.5);line(c,-7,-23,-11,-16,'#555644',1.5);
  eyes(c,[[-4,-26],[12,-27]]);
}

function thornBoar(c,t){
  for(const [i,x] of [-16,-7,8,17].entries()){
    const stride=Math.sin(t*9+i*Math.PI)*3;
    line(c,x,-12,x+stride,-1,'#493335',5);
  }
  c.beginPath();
  c.ellipse(-4,-19,24,14,0,0,Math.PI*2);
  body(c,'#865748');
  poly(c,[[-24,-27],[-22,-38],[-14,-32],[-9,-40],[-3,-33],[3,-39],[9,-31],[14,-25]],'#624041',ink,2);
  poly(c,[[7,-27],[13,-35],[18,-27],[25,-23],[30,-14],[19,-10],[9,-16]],'#a2765a',ink,2);
  oval(c,26,-17,6,4,'#bf886a');
  poly(c,[[20,-13],[25,-12],[30,-21],[28,-12],[23,-8]],'#fff0c1',ink,1.2);
  eyes(c,[[18,-24]]);
}

const designs={boar:thornBoar,slime:berrySlime,'west-slime':mossSlime,runner:swiftHare,bramble:flowerSprite,'north-bramble':bellSprout,brute:mossBoulder};

export function drawMeadowMonster(ctx,enemy,time){
  const draw=designs[enemy.habitat];
  if(!draw)return false;
  ctx.save();ctx.translate(enemy.x,enemy.y);
  oval(ctx,0,2,enemy.r*1.15,enemy.r*.35,'#21453659');
  if(enemy.walkFacing<0)ctx.scale(-1,1);
  if(enemy.flash>0)ctx.globalAlpha=.72;
  draw(ctx,time+enemy.id*.19);
  ctx.restore();
  return true;
}
