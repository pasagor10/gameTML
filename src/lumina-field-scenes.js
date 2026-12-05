// Each composition has one landmark, some middle-sized props and its own planted edge.
// Positions are offsets from the playable route. Individual combat and portal coordinates
// stay in world.js.
const sites={
  mill:[
    ['windmill',-149,-86,1.26],['garden',13,8,1.18],['garden',106,-58,.91],
    ['fence',-10,54,1.02],['wagon',157,43,.88],['barrel',-79,13,.87],['barrel',-50,28,.66],
    ['blossom',-237,5,1.22],['green',210,-63,.94],['flowers',-173,74,1.25],
    ['flowers',71,83,1.04],['thicket',185,116,.83],
  ],
  pond:[
    ['pool',0,0,1.15],['blossom',-132,-32,1.18],['blossom',101,-75,.92],['green',159,-27,1.12],
    ['bench',0,81,.98],['reeds',83,33,.86],['reeds',-78,42,1.16],['fence',143,57,.68],
    ['flowers',-125,70,1.15],['flowers',85,83,.82],['thicket',-134,32,.71],
  ],
  orchard:[
    ['green',-120,-52,1.27],['blossom',56,-73,1.25],['blossom',141,15,.72],
    ['fence',-12,64,1.18],['fence',119,51,.84],['bench',-22,-3,.84],
    ['flowers',-139,68,1.22],['flowers',83,82,.98],['garden',189,8,.75],
    ['wagon',38,96,.62],['thicket',-180,-7,.91],
  ],
  meadowRuin:[
    ['ruin',22,-34,1.18],['blossom',-128,-50,.91],['green',166,11,1.09],
    ['pine',-180,26,1.09],['rock-slate',64,54,.66],['barrel',-62,40,.66],
    ['flowers',-103,72,.82],['flowers',132,81,1.25],['thicket',93,-19,.65],
  ],
  moon:[
    ['pool',0,0,1],['fir-tall',-138,-36,1.09],['fir-wide',129,-38,1.19],['fir-young',182,26,.78],
    ['fallen',-2,69,.86],['fern',-79,62,.93],['mushrooms',83,67,1.06],['lantern',-109,23,1.10],
    ['lantern',104,31,.83],['rock-slate',-128,76,.51],['reeds',20,33,1],
  ],
  grove:[
    ['fir-wide',-64,-88,1.24],['fir-tall',77,-86,1.24],['fir-young',147,-41,.92],['green',-154,-13,1.14],
    ['fallen',11,38,1.2],['stump',-114,68,.93],['fern',-170,62,1.13],['fern',121,64,.83],
    ['mushrooms',64,68,1.36],['mushrooms',-40,112,.91],['lantern',-45,22,.94],
  ],
  trailShrine:[
    ['ruin',7,-31,.95],['fir-tall',-115,-78,1.19],['fir-wide',89,-48,1.16],
    ['fir-young',150,-15,.86],['fern',-117,43,1.14],['fern',140,60,.81],
    ['mushrooms',68,65,1.16],['lantern',-72,32,1.07],['stump',-27,74,.68],
  ],
  forestRuin:[
    ['temple',4,-63,1.2],['fir-tall',-164,-35,1.24],['green',151,-49,1.04],['fir-young',175,20,.84],
    ['lantern',-96,35,1.08],['lantern',88,32,.82],['fern',-119,78,.92],
    ['mushrooms',132,65,1.08],['rock-slate',-32,86,.64],['stump',-159,52,.66],
  ],
  fossil:[
    ['bone',-54,-44,1.49],['skull',102,29,1.11],['rock-boulder',-192,31,1.11],
    ['rock-shale',-122,80,.75],['rock-slate',119,104,.69],['rock-pillar',175,-31,.90],
    ['crystal',-72,81,.92],['thicket',181,66,.58],['reeds',-142,13,.64],
  ],
  talus:[
    ['rock-shale',-113,-46,1.20],['rock-slate',28,-16,1.39],['rock-boulder',157,13,.88],
    ['rock-pillar',-154,35,.72],['rock-slate',-44,74,.64],['crystal',79,66,1.02],
    ['reeds',145,97,.74],['thicket',-15,87,.73],['skull',-99,91,.48],
  ],
  valleyCamp:[
    ['camp',18,-50,1.18],['wagon',138,36,.83],['fence',9,82,.83],['barrel',-81,24,.83],
    ['barrel',-53,43,.60],['rock-boulder',-157,-11,.89],['rock-slate',-147,79,.67],
    ['rock-shale',146,-61,.87],['crystal',117,106,.73],['thicket',-6,117,.58],
  ],
  quarry:[
    ['rock-pillar',31,-45,1.29],['rock-boulder',-111,-25,1.32],['rock-shale',143,12,1.09],
    ['rock-slate',-34,76,.78],['crystal',76,35,1.26],['crystal',-136,49,.76],
    ['skull',158,92,.75],['rock-boulder',21,100,.64],['reeds',-71,112,.61],
  ],
};

const scenesByMap={
  meadow:{
    entry:[['mill',-320,-51],['pond',250,190],['meadowRuin',-231,347],['orchard',-1040,-284]],
    junctions:['mill','pond','meadowRuin','pond'],
    farms:['pond','meadowRuin','mill','pond','meadowRuin','mill'],
    shoulders:['orchard','meadowRuin','pond'],
    paths:['pond','orchard','mill'],
  },
  forest:{
    entry:[['forestRuin',-359,-223],['moon',255,160],['grove',-216,266],['trailShrine',350,-277]],
    junctions:['moon','grove','forestRuin','grove'],
    farms:['grove','forestRuin','moon','grove','forestRuin'],
    shoulders:['trailShrine','grove','forestRuin'],
    paths:['grove','trailShrine','forestRuin'],
  },
  valley:{
    entry:[['fossil',-289,-290],['valleyCamp',262,-191],['quarry',174,254],['talus',-409,342]],
    junctions:['fossil','valleyCamp','quarry','fossil'],
    farms:['fossil','quarry','valleyCamp','fossil','quarry','fossil'],
    shoulders:['talus','valleyCamp','quarry'],
    paths:['quarry','talus','valleyCamp'],
  },
};

// Clearings between public routes have their own compositions. They also give
// players landmarks to navigate by when they leave the main path.
const clearings={
  meadow:[
    ['meadowRuin',2435,1190],['pond',-2680,-1400],['mill',575,1930],
    ['meadowRuin',-3145,-290],['pond',110,-2140],['mill',-355,-1030],
    ['meadowRuin',2900,-660],['pond',1505,1560],['meadowRuin',-820,1930],
    ['mill',-1750,-1400],['pond',-3145,80],['mill',2900,80],
    ['meadowRuin',-2215,-2140],['pond',-820,450],['mill',-1160,-2160],['pond',2415,-1700],['meadowRuin',-3080,860],
  ],
  forest:[
    ['moon',799,1920],['forestRuin',-1991,-670],['grove',1729,-670],
    ['grove',-1061,-2890],['forestRuin',334,2660],['grove',1729,1920],
    ['moon',-131,-2890],['moon',-1991,-1780],['moon',1264,-300],
    ['grove',-1061,-300],['forestRuin',1729,-300],['grove',799,2290],['grove',790,-2760],
  ],
  valley:[
    ['quarry',-880,-1204],['fossil',515,-1574],['fossil',2840,1016],
    ['valleyCamp',-415,-464],['fossil',-880,1386],['quarry',1910,-1574],
    ['quarry',515,1386],['fossil',-1810,-834],['valleyCamp',3305,-94],
    ['fossil',2375,-1574],['quarry',-3205,-1204],['valleyCamp',980,1386],
  ],
};

export function fieldScenes(map){
  const plan=scenesByMap[map.id],spine=map.roads[0].points;
  const result=plan.entry.map(([kind,dx,dy])=>({kind,x:map.spawn.x+dx,y:map.spawn.y+dy}));
  const add=(kind,x,y,compact=false)=>result.push({kind,x,y,compact});
  for(const [i,p] of spine.slice(1).entries()){
    const side=i%2?1:-1;
    add(plan.junctions[i],p.x+side*305,p.y-side*210);
  }
  for(const [i,spot] of map.spots.entries()){
    const {x,y}=spot.position,side=i%2?-1:1;
    add(plan.farms[i],x+side*315,y-185);
    // A farm should read as a clearing between landmarks, including from the
    // side opposite the approach road. Keep the middle available to fight in.
    for(const [j,dx,dy] of [[0,-391,105],[1,27,362],[2,367,167]]){
      const wx=x+dx,wy=y+dy;
      if(wx<map.bounds.left+155||wx>map.bounds.right-155||wy<map.bounds.top+153||wy>map.bounds.bottom-158)continue;
      if(result.some(scene=>Math.hypot(wx-scene.x,wy-scene.y)<288))continue;
      add(plan.shoulders[(i+j)%3],wx,wy,j!==0);
    }
  }
  const roads=map.roads.filter(road=>road.kind==='main'||road.kind==='boss');
  for(const [roadIndex,road] of roads.entries())for(let i=1;i<road.points.length;i++){
    const a=road.points[i-1],b=road.points[i],dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
    for(let d=440;d<length-280;d+=670){
      const side=(roadIndex+i+Math.floor(d/670))%2?1:-1;
      const x=a.x+(dx*d-dy*side*257)/length,y=a.y+(dy*d+dx*side*257)/length;
      if(result.some(scene=>Math.hypot(x-scene.x,y-scene.y)<425))continue;
      add(plan.paths[(roadIndex+i+Math.floor(d/670))%3],x,y,true);
    }
  }
  for(const [kind,x,y] of clearings[map.id])add(kind,x,y,true);
  return result.map((scene,index)=>({...scene,biome:map.id,
    variant:scene.kind==='valleyCamp'
      ?(result.findIndex(other=>other.kind===scene.kind)===index?'original':index%2?'dig':'wreck')
      :result.slice(0,index).some(other=>other.kind===scene.kind&&Math.hypot(scene.x-other.x,scene.y-other.y)<3000)
        ?'remix':'original'}));
}

const variants={
  meadow:{
    tall:['blossom','green','pine'],
    structure:['ruin','fence','lookout','waypost'],
    small:['flowers','thicket','garden','barrel','bench','reeds','rock-slate'],
  },
  forest:{
    tall:['fir-tall','fir-wide','fir-young','green'],
    structure:['ruin','temple','fallen','waypost'],
    small:['fir-young','fern','mushrooms','stump','fallen','rock-slate','lantern','reeds'],
  },
  valley:{
    tall:['rock-shale','rock-pillar','rock-boulder','bone'],
    structure:['skull','rock-boulder','crystal','mine-props','wreck','waypost'],
    small:['crystal','rock-slate','rock-shale','ore','barrel','reeds','thicket','skull'],
  },
};
const tallKinds=new Set(['green','blossom','pine','fir-tall','fir-wide','fir-young','rock-pillar','rock-boulder','bone']);
const structureKinds=new Set(['windmill','ruin','temple','fence','wagon','skull','camp']);

export function fieldSeed(x,y){
  let state=(Math.imul(Math.round(x),374761393)^Math.imul(Math.round(y),668265263))>>>0;
  return ()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  };
}

export function scenePieces(scene){
  const scale=scene.compact ? .80 : 1;
  const random=fieldSeed(scene.x,scene.y);
  const layout=sites[scene.kind];
  const pick=options=>options[Math.floor(random()*options.length)];
  // Rank the slots using this site's seed. A repeat changes at least two thirds
  // of the slots, keeping the pool as a geographic anchor where there is one.
  const remix=scene.variant!=='original';
  const ranks=layout.map(([kind],index)=>({index,order:kind==='pool'?2:random()}));
  ranks.sort((a,b)=>a.order-b.order);
  const changed=new Set(ranks.slice(0,Math.ceil(layout.length*2/3)).map(rank=>rank.index));
  return layout.map(([initial,dx,dy,k],index)=>{
    let kind=initial,flip=false;
    if(remix&&changed.has(index)){
      const group=tallKinds.has(kind)?'tall':structureKinds.has(kind)?'structure':'small';
      kind=pick(variants[scene.biome][group].filter(option=>option!==kind));
      dx+=(random()-.5)*129;
      dy+=(random()-.5)*103;
      k*=.71+random()*.68;
      flip=random()<.50;
    }
    if(scene.variant==='dig'||scene.variant==='wreck'){
      // Only the rest area has an intact travelling camp. These replacements
      // are tied to its large and small fixture positions, not decoration RNG.
      if(index===0)kind=scene.variant==='dig'?'mine-props':'wreck';
      if(index===1)kind=scene.variant==='dig'?'ore':'fallen';
      if(index===3)kind=scene.variant==='dig'?'shovel':'rock-slate';
    }
    return {kind,x:scene.x+dx*scale,y:scene.y+dy*scale,k:k*scale,flip};
  });
}

export function fieldRoadDestinations(map){
  const destinations=[
    {id:map.safeZone.id,position:map.spawn,kind:'rest',name:map.safeZone.name},
    ...map.spots.map(spot=>({...spot,kind:'farm'})),
    ...map.landmarks.map(mark=>({...mark,kind:'landmark'})),
    ...map.portals.map(portal=>({...portal,kind:portal.unlock==='open'?'gate':'lookout',name:'จุดชมวิวริมหน้าผา'})),
  ];
  if(map.boss)destinations.push({...map.boss,kind:'boss'});
  for(const lane of map.roads.filter(road=>road.kind==='fork')){
    const position=lane.points.at(-1);
    const branches=lane.branches.map(id=>destinations.find(place=>place.id===id)).filter(Boolean);
    const name=branches.map(branch=>branch.name).join(' · ');
    destinations.push({id:lane.id,kind:'fork',position,approach:lane.points[0],name,branches});
  }
  return destinations;
}

export function fieldWaypoints(map){
  const links=map.portals.filter(portal=>portal.unlock==='open');
  const path=map.roads[0].points;
  return [
    ...(map.spots[0]?[{id:'field-first-farm',position:{x:map.spawn.x+77,y:map.spawn.y-111},target:map.spots[0].position,name:map.spots[0].name}]:[]),
    ...path.slice(2,4).flatMap((p,i)=>{
      const link=links.find(portal=>portal.id.endsWith('-exit'));
      return link?[{id:'field-route-'+i,position:{x:p.x+(i%2?72:-88),y:p.y+76},target:link.position,mapId:link.to.mapId}]:[];
    }),
  ];
}
