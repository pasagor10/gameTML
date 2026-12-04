const GAP=7;
const SCREEN_INSET=8;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

export function rectsOverlap(a,b,gap=0){
  return a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
}

export function placeFieldSigns(signs,{width,height},obstacles){
  const placed=[];
  for(const sign of [...signs].sort((a,b)=>b.priority-a.priority)){
    const {x,y,w,h,priority}=sign;
    if(w>width-SCREEN_INSET*2||h>height-SCREEN_INSET*2)continue;
    const xOffsets=[0,-w*.54,w*.54,-w*.93,w*.93];
    const dy=priority>=3?[-4,-49,37,-94,81,-140,125,-186,168]:[0,-38,35,-75,71,-111,106];
    const options=[];
    for(const offsetY of dy)for(const offsetX of xOffsets){
      const box={
        x:clamp(x-w/2+offsetX,SCREEN_INSET,width-w-SCREEN_INSET),
        y:clamp(y-h+offsetY,SCREEN_INSET,height-h-SCREEN_INSET),w,h,
      };
      if(obstacles.some(region=>rectsOverlap(box,region,GAP))||
         placed.some(other=>rectsOverlap(box,other.box,GAP)))continue;
      const shift=Math.hypot(box.x+w/2-x,(box.y+h-y)*1.08);
      if(shift>(priority>=3?210:126))continue;
      options.push({box,shift});
    }
    options.sort((a,b)=>a.shift-b.shift);
    if(options[0])placed.push({...sign,box:options[0].box});
  }
  return placed;
}
