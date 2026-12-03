// Shared geometry follows the painted forest clearing; water/trees/ruins stay outside play.
// v0.16: the clearing is ~1.6x wider (2.7x the area) than the original 2200 painted map.
export const ARENA_SIZE = 3600;
export const ARENA_HALF = ARENA_SIZE / 2;
const SOURCE_SIZE = 1254;
const mapPoint = ([x,y]) => ({x:(x-SOURCE_SIZE/2)*ARENA_SIZE/SOURCE_SIZE,y:(y-SOURCE_SIZE/2)*ARENA_SIZE/SOURCE_SIZE});
export const ARENA_POLYGON = [[300,230],[800,230],[1030,310],[1060,650],[1050,940],[900,1030],[420,1090],[250,1000],[185,780],[185,400]].map(mapPoint);
export const MEADOW_SCALE=1.25;
export const MEADOW_POLYGON=ARENA_POLYGON.map(({x,y})=>({x:x*MEADOW_SCALE,y:y*MEADOW_SCALE}));
export function constrainToArena(point, radius = 16, polygon=ARENA_POLYGON) {
  const result = { x: point.x, y: point.y };
  for (let pass=0;pass<8;pass++) {
    let moved=false;
    for(let i=0;i<polygon.length;i++) {
      const a=polygon[i],b=polygon[(i+1)%polygon.length];
      const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy),nx=-dy/length,ny=dx/length;
      const distance=(result.x-a.x)*nx+(result.y-a.y)*ny;
      if(distance<radius){result.x+=nx*(radius-distance);result.y+=ny*(radius-distance);moved=true;}
    }
    if(!moved)break;
  }
  return result;
}
export function isInArena(point, radius=0, polygon=ARENA_POLYGON) {
  return polygon.every((a,i)=>{
    const b=polygon[(i+1)%polygon.length],dx=b.x-a.x,dy=b.y-a.y;
    return ((point.x-a.x)*-dy+(point.y-a.y)*dx)/Math.hypot(dx,dy)>=radius-1e-6;
  });
}
export function enemySpawn(player,radius,angle,bodyRadius,polygon=ARENA_POLYGON) {
  let best=null,bestDistance=-1;
  for(let i=0;i<16;i++){
    const a=angle+i*Math.PI*(3-Math.sqrt(5));
    const point=constrainToArena({x:player.x+Math.cos(a)*radius,y:player.y+Math.sin(a)*radius},bodyRadius,polygon);
    const distance=Math.hypot(point.x-player.x,point.y-player.y);
    if(distance>bestDistance){best=point;bestDistance=distance;}
    if(distance>=Math.min(radius*.75,220))return point;
  }
  return best;
}
export function cameraPosition(player,width,height,zoom,offsetY=35,extent=ARENA_HALF){
  const halfWidth=width/(2*zoom),top=(height/2+offsetY)/zoom,bottom=(height/2-offsetY)/zoom;
  const clamp=(n,min,max)=>min>max?(min+max)/2:Math.max(min,Math.min(max,n));
  return {x:clamp(player.x,-extent+halfWidth,extent-halfWidth),y:clamp(player.y,-extent+top,extent-bottom)};
}

// Keep the visible world bounded as the browser window grows.
export function explorationZoom(width,height,maxWidth,maxHeight,minimum) {
  return Math.max(minimum,width/maxWidth,height/maxHeight);
}
