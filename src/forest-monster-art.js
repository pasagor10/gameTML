const ink = '#192539';

function shape(ctx, points, color, outline = ink) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fillStyle=color;ctx.fill();
  if(outline){ctx.strokeStyle=outline;ctx.stroke();}
}

function oval(ctx,x,y,rx,ry,color,outline) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=color;ctx.fill();
  if(outline){ctx.strokeStyle=outline;ctx.stroke();}
}

function line(ctx,points,color,width=2) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.lineWidth=2.5;
}

function light(ctx,x,y,color) {
  oval(ctx,x,y,4,3,color);
  oval(ctx,x+1,y-1,1.3,1.3,'#fff6de');
}

function moonBat(ctx,t) {
  const flap=Math.sin(t*11)*12;
  ctx.translate(0,-15+Math.sin(t*5)*4);
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    shape(ctx,[[4,-13],[16,-33+flap],[38,-41+flap],[30,-24+flap],[35,-13],[22,-17],[19,-5],[11,-10]],'#59588c');
    shape(ctx,[[9,-13],[19,-29+flap],[33,-36+flap],[25,-21+flap],[23,-18],[17,-16]],'#8b76ae',null);
    line(ctx,[[9,-12],[20,-24+flap],[25,-33+flap]],'#ad95ca',1.25);
    ctx.restore();
  }
  shape(ctx,[[-10,-24],[-12,-41],[-3,-33],[6,-34],[13,-40],[12,-22],[9,-9],[0,-4],[-9,-10]],'#282641');
  shape(ctx,[[-5,-25],[0,-30],[8,-27],[8,-13],[1,-9],[-4,-13]],'#625487',null);
  light(ctx,5,-23,'#fbd088');light(ctx,-3,-23,'#fbd088');
  shape(ctx,[[0,-14],[2,-9],[5,-14]],'#ffeac9',null);
}

function thornWisp(ctx,t) {
  ctx.translate(0,Math.sin(t*3.8)*3-5);
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    shape(ctx,[[7,-24],[24,-43],[25,-28],[19,-20],[31,-22],[23,-7],[11,-10]],'#3b7863');
    line(ctx,[[9,-13],[19,-25],[23,-36]],'#87af80',1.5);
    ctx.restore();
  }
  shape(ctx,[[0,-49],[10,-36],[17,-24],[15,-12],[6,1],[1,-8],[-6,5],[-14,-12],[-15,-22],[-8,-39]],'#37665f');
  shape(ctx,[[-9,-35],[0,-43],[10,-33],[11,-17],[1,-10],[-8,-18]],'#8ab486');
  shape(ctx,[[-7,-32],[0,-37],[9,-30],[9,-20],[1,-15],[-8,-21]],'#244446',null);
  light(ctx,4,-26,'#d8f4a2');light(ctx,-3,-26,'#d8f4a2');
  line(ctx,[[-9,-11],[-16,-1],[-22,-5]],'#678f7f',2.5);
}

function duskWolf(ctx,t) {
  const step=Math.sin(t*8)*4;
  shape(ctx,[[-23,-23],[-35,-25],[-40,-39],[-30,-34],[-20,-32],[-14,-26]],'#3a4d65');
  for(const [x,y,bend] of [[-19,-15,-step],[-10,-16,step],[12,-14,step],[21,-15,-step]]){
    shape(ctx,[[x-5,y],[x+4,y],[x+5+bend,2],[x-4+bend,2],[x-7,y+4]],'#35445e');
  }
  shape(ctx,[[-27,-23],[-18,-32],[-4,-28],[10,-36],[24,-29],[24,-14],[12,-10],[-4,-16],[-19,-12]],'#617d96');
  shape(ctx,[[-21,-27],[-6,-24],[10,-34],[19,-28],[9,-25],[-8,-19]],'#90acb5',null);
  shape(ctx,[[10,-31],[12,-49],[20,-41],[27,-45],[30,-35],[39,-29],[36,-20],[25,-18],[21,-10],[15,-17],[8,-20]],'#4d627f');
  shape(ctx,[[15,-33],[24,-35],[33,-26],[36,-23],[25,-20],[21,-15],[19,-26]],'#bac6bd',null);
  shape(ctx,[[36,-29],[40,-28],[37,-24],[34,-25]],'#202336');
  light(ctx,26,-33,'#ffb981');
}

function violetSpore(ctx,t) {
  const bounce=Math.sin(t*4.3)*2;
  oval(ctx,-10,-3,7,4,'#af9ba6',ink);oval(ctx,9,-3,7,4,'#af9ba6',ink);
  ctx.translate(0,bounce);
  shape(ctx,[[-11,-28],[9,-29],[12,-20],[16,-6],[9,-1],[-9,-2],[-15,-8],[-11,-20]],'#dec3a7');
  shape(ctx,[[-29,-25],[-24,-35],[-14,-45],[-1,-51],[9,-49],[21,-41],[29,-29],[26,-23],[13,-19],[-11,-20]],'#78589c');
  shape(ctx,[[-26,-28],[-15,-38],[-6,-43],[8,-45],[16,-41],[9,-39],[-6,-36],[-19,-28]],'#a684c0',null);
  for(const [x,y,r] of [[-14,-32,4],[6,-42,5],[17,-31,3],[-2,-27,3]])oval(ctx,x,y,r,r*.65,'#e6a3d1');
  oval(ctx,-5,-11,2.5,3.2,ink);oval(ctx,6,-12,2.5,3.2,ink);
  line(ctx,[[3,-5],[7,-6],[10,-5]],'#896384',1.5);
  for(let i=0;i<3;i++){
    const phase=(t*.55+i/3)%1;
    oval(ctx,20+i*5+phase*8,-26-phase*13,2+phase,'#e8b4d8');
  }
}

function runeStone(ctx,t) {
  const step=Math.sin(t*5)*4;
  shape(ctx,[[-13,-16],[-3,-16],[-2,3],[-15+step,3],[-19,-3]],'#465964');
  shape(ctx,[[4,-17],[14,-17],[20,1],[7-step,4],[3,-4]],'#526974');
  shape(ctx,[[-15,-42],[-28,-36],[-31,-20],[-23,-12],[-15,-17],[-10,-32]],'#6f8990');
  shape(ctx,[[14,-39],[28,-35],[31,-18],[22,-12],[15,-21],[9,-32]],'#6f898d');
  shape(ctx,[[-14,-41],[1,-51],[17,-41],[20,-24],[11,-13],[-8,-14],[-18,-28]],'#748b96');
  shape(ctx,[[-5,-55],[9,-57],[16,-49],[12,-38],[-4,-36],[-11,-46]],'#9ba9a3');
  line(ctx,[[-8,-35],[-2,-26],[-5,-17]],'#3e606c',2);
  shape(ctx,[[1,-35],[7,-28],[1,-19],[-5,-27]],'#71d4ca');
  line(ctx,[[2,-45],[11,-47]],'#acffe6',2.5);
}

function rootSentinel(ctx,t) {
  const sway=Math.sin(t*4)*3;
  shape(ctx,[[-13,-23],[-8,-15],[-12,-5],[-27,1],[-31,-4],[-19,-10],[-19,-22]],'#5c575d');
  shape(ctx,[[12,-24],[23,-15],[23,-6],[33,3],[19,3],[10,-5],[4,-18]],'#4a4b56');
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    shape(ctx,[[13,-48],[25,-52],[32,-43],[34,-33+sway],[41,-22+sway],[36,-13+sway],[25,-18],[23,-30],[10,-38]],'#746c63');
    line(ctx,[[14,-46],[26,-41],[30,-26+sway],[34,-17+sway]],'#b19b78',2);
    ctx.restore();
  }
  shape(ctx,[[-16,-47],[0,-56],[16,-49],[21,-34],[14,-20],[2,-13],[-14,-20],[-21,-34]],'#5d635d');
  shape(ctx,[[-12,-46],[2,-50],[13,-43],[15,-30],[2,-20],[-11,-28]],'#858773',null);
  shape(ctx,[[-9,-56],[-15,-66],[-13,-78],[-7,-70],[-3,-72],[2,-66],[7,-72],[14,-76],[13,-63],[9,-55]],'#8a7660');
  shape(ctx,[[-10,-62],[-3,-66],[8,-64],[11,-55],[4,-45],[-7,-49]],'#b0a78a');
  shape(ctx,[[-7,-60],[5,-61],[8,-55],[2,-51],[-5,-53]],'#4e405f',null);
  light(ctx,1,-57,'#edabfd');
  shape(ctx,[[2,-41],[12,-34],[3,-23],[-7,-31]],'#c486e3');
  line(ctx,[[2,-37],[6,-34],[2,-29],[-1,-33]],'#ffe0ff',1.5);
}

const designs = {
  'forest-bats':moonBat,
  'forest-thorns':thornWisp,
  'forest-runners':duskWolf,
  'forest-spitters':violetSpore,
  'forest-guards':runeStone,
  'root-sentinel':rootSentinel,
};

export function drawForestMonster(ctx,enemy,time) {
  const design=designs[enemy.forestGuardian?'root-sentinel':enemy.habitat];
  if(!design)return false;
  ctx.save();ctx.translate(enemy.x,enemy.y);
  ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.lineCap='round';
  const scale=enemy.forestGuardian?1.3:1;
  ctx.scale(scale,scale);
  oval(ctx,2,1,enemy.r*.94,enemy.r*.32,'#142a3c80');
  if(enemy.walkFacing<0)ctx.scale(-1,1);
  ctx.globalAlpha=enemy.flash>0?.7:1;
  design(ctx,time+enemy.id*.17);
  ctx.restore();
  return true;
}
