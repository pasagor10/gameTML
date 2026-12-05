import {isInArena} from './arena.js';
import {fieldSeed} from './lumina-field-scenes.js';
import {line,oval,poly,rr} from './town-art.js';

export function regionalDecorations(map,theme,nearRoad,wet){
  const {left,right,top,bottom}=map.bounds;
  const busy=[map.spawn,map.secret.position,...map.landmarks.map(mark=>mark.position),...map.portals.map(portal=>portal.position)];
  if(map.boss)busy.push(map.boss.position);
  const props=theme.start.map(([kind,dx,dy,k])=>({kind,x:map.spawn.x+dx,y:map.spawn.y+dy,k}))
    .filter(p=>isInArena(p,65,map.polygon)&&!nearRoad(p.x,p.y,20)&&!wet(p,24));
  for(let row=0,y=top+120;y<bottom-85;y+=245,row++)for(let x=left+130+(row%2)*125;x<right-90;x+=327){
    const random=fieldSeed(x+theme.seed,y);
    const home={x:x+(random()-.5)*143,y:y+(random()-.5)*117};
    const first=Math.floor(random()*theme.natural.length);
    for(let i=0;i<3;i++){
      const kind=theme.natural[(first+i+(random()<.5?0:2))%theme.natural.length];
      const p={x:home.x+(i-1)*77+(random()-.5)*55,y:home.y+(i-1)*34+(random()-.5)*60,kind,k:.58+random()*.67};
      if(!isInArena(p,82,map.polygon)||nearRoad(p.x,p.y,35)||wet(p,24))continue;
      if(busy.some(point=>Math.hypot(point.x-p.x,point.y-p.y)<212)||
        map.spots.some(spot=>Math.hypot(spot.position.x-p.x,spot.position.y-p.y)<spot.radius*.68))continue;
      props.push(p);
    }
  }
  return props;
}

export const feature=(width,height,draw,motion)=>({size:[width,height],draw,motion});
export function ellipse(c,x,y,rx,ry,fill,angle=0,stroke,width=1){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
export const shadow=(c,width)=>oval(c,0,8,width,20,'#1d233743');

export function groundPattern(brush){
  return (c,box,nearRoad,theme)=>{
    const [base,mid]=theme.grass;
    c.fillStyle=base+'58';
    c.fillRect(box.l,box.t,box.r-box.l,box.b-box.t);
    for(let row=Math.floor((box.t-145)/131);row<=Math.ceil((box.b+145)/131);row++){
      for(let col=Math.floor((box.l-175)/187);col<=Math.ceil((box.r+175)/187);col++){
        const random=fieldSeed(col*111+theme.seed,row*157+101);
        const x=col*187+(random()-.5)*105,y=row*131+(random()-.5)*70;
        if(nearRoad(x,y,32))continue;
        const z=.55+random()*.58;
        c.save();c.translate(x,y);c.scale(z,z);
        ellipse(c,0,0,115,44,mid+'49',.17);
        brush(c,theme,random);
        c.restore();
      }
    }
  };
}

export function fractured(c,a,b,width,light){
  c.beginPath();
  c.moveTo(-94,25);c.lineTo(-55,8);c.lineTo(-19,9);c.lineTo(9,-15);
  c.lineTo(37,-6);c.lineTo(92,-34);
  c.moveTo(9,-15);c.lineTo(1,-33);c.lineTo(24,-54);
  c.moveTo(-19,9);c.lineTo(5,28);c.lineTo(35,25);
  c.lineJoin='round';c.lineWidth=width;c.strokeStyle=a;c.stroke();
  c.lineWidth=width*.42;c.strokeStyle=b;c.stroke();
  c.lineWidth=1;c.strokeStyle=light;c.stroke();
}

export function column(c,x,y,w,h,face,shade,cap){
  c.save();c.translate(x,y);
  poly(c,[[-w/2,0],[-w/2,-h],[w*.25,-h],[w*.5,-h-7],[w*.5,-7],[w*.25,0]],face,shade,2);
  poly(c,[[w*.25,0],[w*.25,-h],[w*.5,-h-7],[w*.5,-7]],shade);
  rr(c,-w*.66,-h-7,w*1.32,10,2,cap,shade,2);
  line(c,-w*.23,-h+11,-w*.23,-5,cap,1.5);
  c.restore();
}
