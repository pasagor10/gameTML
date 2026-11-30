import {ARENA_HALF, ARENA_POLYGON, ARENA_SIZE, isInArena} from './arena.js';

let background;
const mill = {x:-1320,y:1180};

function ellipse(ctx,x,y,rx,ry,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fill();
}

function polygon(ctx,points,fill) {
  ctx.fillStyle=fill;
  ctx.beginPath();
  for (const [i,p] of points.entries()) {
    if (i===0) ctx.moveTo(p.x,p.y);
    else ctx.lineTo(p.x,p.y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx) {
  const water=ctx.createLinearGradient(0,-ARENA_HALF,0,ARENA_HALF);
  water.addColorStop(0,'#234a50');
  water.addColorStop(.5,'#316f74');
  water.addColorStop(1,'#214f5b');
  ctx.fillStyle=water;
  ctx.fillRect(-ARENA_HALF,-ARENA_HALF,ARENA_SIZE,ARENA_SIZE);

  let seed=83409;
  const random=()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
  for (let i=0;i<330;i++) {
    const x=random()*3510-1755,y=random()*3450-1725;
    ellipse(ctx,x,y,10+i%28,1+i%2,'#85c7bf45');
  }
  polygon(ctx,ARENA_POLYGON.map(({x,y})=>({x:x*1.064,y:y*1.06+22})),'#68766b');
  polygon(ctx,ARENA_POLYGON.map(({x,y})=>({x:x*1.025,y:y*1.026+10})),'#a3a188');
  const grass=ctx.createLinearGradient(-500,-800,800,1200);
  grass.addColorStop(0,'#779a61');
  grass.addColorStop(.56,'#a8bd72');
  grass.addColorStop(1,'#8bad69');
  polygon(ctx,ARENA_POLYGON,grass);

  for (let i=0;i<1250;i++) {
    const x=random()*3000-1500,y=random()*2800-1400;
    if (!isInArena({x,y},20)) continue;
    ellipse(ctx,x,y,6+i%17,3+i%6,i%2?'#637e4e24':'#d7d69b26');
    if (i%8===0) {
      const color=['#eac581','#f1dda6','#e8b4b3'][i%3];
      for (const [dx,dy] of [[-5,1],[2,-5],[8,4]]) {
        ellipse(ctx,x+dx,y+dy,2.5,2.5,color);
      }
    }
  }

  for (const [i,a] of ARENA_POLYGON.entries()) {
    const b=ARENA_POLYGON[(i+1)%ARENA_POLYGON.length];
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    for (let d=45;d<length-40;d+=84) {
      const x=a.x+(b.x-a.x)*d/length,y=a.y+(b.y-a.y)*d/length;
      const outside={x:x*1.052,y:y*1.06};
      ellipse(ctx,outside.x,outside.y,24,13,'#667a70');
      ellipse(ctx,outside.x-5,outside.y-5,15,5,'#c3c1a0');
    }
  }

  ellipse(ctx,mill.x,mill.y-2,195,118,'#c7bf94');
  ellipse(ctx,mill.x-6,mill.y-14,178,101,'#7b9e61');
  ellipse(ctx,mill.x,mill.y+12,92,39,'#294b3d60');
  for(const [dx,dy,radius] of [[-121,7,25],[107,25,31],[70,-49,22]]) {
    ellipse(ctx,mill.x+dx,mill.y+dy+9,radius,13,'#47694d');
    ellipse(ctx,mill.x+dx-4,mill.y+dy,radius*.82,13,'#759858');
  }
  polygon(ctx,[{x:mill.x-49,y:mill.y},{x:mill.x-35,y:mill.y-112},{x:mill.x+32,y:mill.y-112},{x:mill.x+49,y:mill.y}],'#d5bc88');
  polygon(ctx,[{x:mill.x-50,y:mill.y-105},{x:mill.x,y:mill.y-164},{x:mill.x+52,y:mill.y-105}],'#965b4c');
  ctx.fillStyle='#66523b';
  ctx.fillRect(mill.x-12,mill.y-42,24,42);
}

function drawMill(ctx,time) {
  ctx.save();
  ctx.translate(mill.x,mill.y-101);
  ctx.rotate(time*.48);
  for (let i=0;i<4;i++) {
    ctx.rotate(Math.PI/2);
    ctx.fillStyle='#5d4e3f';
    ctx.fillRect(-3,-81,6,86);
    ctx.fillStyle='#e9d8ad';
    ctx.fillRect(3,-78,18,50);
    ctx.strokeStyle='#9f8a64';
    ctx.strokeRect(3,-78,18,50);
  }
  ellipse(ctx,0,0,8,8,'#bd9159');
  ctx.restore();
}

export function drawMeadow(ctx,time) {
  if (!background) {
    background=document.createElement('canvas');
    background.width=background.height=1800;
    const buffer=background.getContext('2d');
    buffer.translate(900,900);
    buffer.scale(.5,.5);
    drawGround(buffer);
  }
  ctx.drawImage(background,-ARENA_HALF,-ARENA_HALF,ARENA_SIZE,ARENA_SIZE);
  drawMill(ctx,time);
}
