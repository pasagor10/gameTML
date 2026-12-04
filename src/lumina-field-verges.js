import {isInArena} from './arena.js';
import {fieldSeed} from './lumina-field-scenes.js';
const TAU=Math.PI*2;

export const meadowTreeKinds=new Set(['green','blossom','pine']);
const meadowEdges=[
  ['wild-bank','moss-rock','thicket'],['tall-grass','stump','wild-bank'],['broken-fence','moss-rock','wild-bank'],
  ['wild-bank','tall-grass','thicket'],['moss-rock','stump','tall-grass'],
];
const valleyEdges=[
  ['scree-ledge','dry-grass','bone-scraps'],['cactus','slate-fan','dry-grass'],['bone-scraps','scree-ledge','cactus'],
  ['dry-grass','slate-fan','bone-scraps'],['cactus','bone-scraps','dry-grass'],
];

export function plantFieldVerges(map,props,{nearRoad,wet}){
  if(map.id==='forest')return;
  const meadow=map.id==='meadow',recipes=meadow?meadowEdges:valleyEdges;
  const {left,right,top,bottom}=map.bounds;
  const canPlace=(p,margin)=>isInArena(p,margin,map.polygon)&&!nearRoad(p.x,p.y,margin)&&!wet(p,margin*.6)
    &&map.portals.every(gate=>Math.hypot(p.x-gate.position.x,p.y-gate.position.y)>148)
    &&map.spots.every(spot=>Math.hypot(p.x-spot.position.x,p.y-spot.position.y)>spot.radius*.68);
  for(let row=0,y=top+83;y<bottom;y+=191,row++)for(let x=left+85+row%2*140;x<right;x+=278){
    const random=fieldSeed(x+811,y-151);
    const gx=x+76*(random()-.5),gy=y+77*(random()-.5);
    const recipe=recipes[Math.floor(random()*recipes.length)];
    const direction=random()<.5?-1:1;
    for(const [i,kind] of recipe.entries()){
      const p={x:gx+(i-1)*51*direction+(random()-.5)*41,y:gy+(i-1)*(meadow?27:17)+(random()-.5)*34};
      const major=kind==='scree-ledge'||kind==='slate-fan'||kind==='broken-fence';
      if(kind==='cactus'){
        // Cacti grow in stands of 1-4 of mixed size, and half the spots stay bare, so they never
        // read as one sprite stamped on a grid and the valley keeps about one cactus per spot.
        if(random()<.5)continue;
        const roll=random(),count=roll<.3?1:roll<.6?2:roll<.85?3:4;
        for(let j=0;j<count;j++){
          const angle=random()*TAU,reach=j?34+random()*40:0;
          const q={x:p.x+Math.cos(angle)*reach,y:p.y+Math.sin(angle)*reach*.6};
          if(!canPlace(q,30)||props.some(other=>Math.hypot(other.x-q.x,other.y-q.y)<(other.kind==='cactus'?30:39)))continue;
          props.push({...q,kind,k:.55+random()*.65,flip:random()<.5});
        }
        continue;
      }
      if(!canPlace(p,major?58:36)||props.some(other=>Math.hypot(other.x-p.x,other.y-p.y)<(major?76:39)))continue;
      props.push({...p,kind,k:.71+random()*.46,flip:direction===-1});
    }
    if(!meadow||random()>.24)continue;
    const grove={x:gx+96*direction,y:gy-57};
    if(!canPlace(grove,88)||props.some(p=>meadowTreeKinds.has(p.kind)&&Math.hypot(p.x-grove.x,p.y-grove.y)<258))continue;
    const forms=['green','blossom','pine','green','pine'];
    const trees=[];
    const count=2+Math.floor(random()*4);
    for(let i=0;i<count;i++){
      const p={x:grove.x+Math.cos(i*2.39)*99,y:grove.y+Math.sin(i*2.39)*58};
      if(canPlace(p,62))trees.push({...p,kind:forms[(i+row)%forms.length],k:.64+random()*.45,flip:random()<.5});
    }
    if(trees.length>=2)props.push(...trees);
  }
  if(!meadow)return;
  // Join the older isolated field trees to a neighbouring planting where the
  // tree can be paired without covering a road, shoreline or entrance.
  const trees=props.filter(p=>meadowTreeKinds.has(p.kind)&&isInArena(p,0,map.polygon));
  for(const tree of trees){
    if(!meadowTreeKinds.has(tree.kind)||trees.some(other=>other!==tree&&meadowTreeKinds.has(other.kind)&&Math.hypot(other.x-tree.x,other.y-tree.y)<202))continue;
    const random=fieldSeed(tree.x,tree.y),start=random()*Math.PI*2;
    let companion;
    for(const radius of [116,169]){
      for(let j=0;j<8;j++){
        const angle=start+j*Math.PI/4;
        const p={x:tree.x+Math.cos(angle)*radius,y:tree.y+Math.sin(angle)*radius*.82};
        if(!canPlace(p,58)||props.some(other=>Math.hypot(other.x-p.x,other.y-p.y)<70))continue;
        companion={...p,kind:tree.kind==='pine'?'green':'pine',k:.65+random()*.20};
        break;
      }
      if(companion)break;
    }
    if(companion){
      props.push(companion);trees.push(companion);
    }else{
      tree.kind='thicket';tree.k=Math.min(tree.k,.92);
    }
  }

}

export function isolateValleyFossils(props,landmarks){
  const big=new Map([['bone',[]],['skull',[]]]);
  const ordered=[...props].sort((a,b)=>Number(landmarks.has(b))-Number(landmarks.has(a)));
  for(const prop of ordered){
    const neighbours=big.get(prop.kind);
    if(!neighbours)continue;
    // Include the art hanging over either side of the normal desktop frame.
    // A second find inside that view becomes fragments, not a duplicate display.
    if(neighbours.some(other=>Math.abs(other.x-prop.x)<2470&&Math.abs(other.y-prop.y)<1600)){
      prop.kind=prop.kind==='bone'?'bone-scraps':'skull-chip';
      prop.k=Math.min(prop.k,.84);
    }else neighbours.push(prop);
  }
}
