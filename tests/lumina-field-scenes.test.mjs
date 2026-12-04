import test from 'node:test';
import assert from 'node:assert/strict';
import {LUMINA_FIELDS,luminaField} from '../src/world.js';
import {fieldRoadDestinations,fieldScenes,scenePieces} from '../src/lumina-field-scenes.js';
import {forestCanopyCoverage,forestTrees,underForestCrown} from '../src/lumina-forest-canopy.js';
import {onLuminaWater} from '../src/lumina-terrain.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const placed=scene=>scenePieces(scene).map(prop=>({...prop,x:prop.x-scene.x,y:prop.y-scene.y}));

// A nearby copy is recognizable even with a little jitter. Match each prop
// once, allowing small offsets and scale changes in an otherwise identical prop.
function commonPieces(a,b){
  const matches=Array(b.length).fill(-1);
  function pair(i,visited){
    const prop=a[i];
    for(const [j,candidate] of b.entries()){
      if(visited.has(j)||prop.kind!==candidate.kind||prop.flip!==candidate.flip
         ||Math.abs(prop.k-candidate.k)>.16||distance(prop,candidate)>39)continue;
      visited.add(j);
      if(matches[j]===-1||pair(matches[j],visited)){
        matches[j]=i;
        return true;
      }
    }
    return false;
  }
  let matched=0;
  for(let i=0;i<a.length;i++)if(pair(i,new Set()))matched++;
  return matched;
}

test('scenes within 3,000 world units share at most half of their placement',()=>{
  for(const map of LUMINA_FIELDS){
    const scenes=fieldScenes(map),recipes=scenes.map(placed);
    for(const [i,scene] of scenes.entries())for(let j=0;j<i;j++){
      if(distance(scene,scenes[j])>=3000)continue;
      const total=Math.min(recipes[i].length,recipes[j].length);
      assert.ok(commonPieces(recipes[i],recipes[j])<=total*.5,
        `${map.id}: ${scene.kind} ${scene.x},${scene.y} and ${scenes[j].kind} ${scenes[j].x},${scenes[j].y}`);
    }
  }
});

test('forest ponds use wood and stone accents and Bone Valley keeps one intact camp',()=>{
  const forest=fieldScenes(luminaField('forest')).flatMap(scenePieces);
  assert.ok(forest.some(prop=>prop.kind==='pool')&&forest.some(prop=>prop.kind==='fallen'));
  assert.ok(forest.every(prop=>prop.kind!=='bench'));
  const valley=fieldScenes(luminaField('valley')).flatMap(scenePieces);
  assert.equal(valley.filter(prop=>prop.kind==='camp').length,1);
  for(const feature of ['mine-props','wreck','ore','shovel'])assert.ok(valley.some(prop=>prop.kind===feature),feature);
});

test('each Lumina road ends at a named destination or a connected road',()=>{
  for(const map of LUMINA_FIELDS){
    const destinations=fieldRoadDestinations(map);
    for(const road of map.roads)for(const end of [road.points[0],road.points.at(-1)]){
      const feature=destinations.find(item=>distance(item.position,end)<1);
      const joiningRoad=map.roads.some(other=>other!==road&&other.points.some(point=>distance(point,end)<1));
      assert.ok(feature?.name||joiningRoad,`${map.id}/${road.id} at ${end.x},${end.y}`);
    }
  }
  assert.ok(fieldRoadDestinations(luminaField('valley')).some(d=>d.kind==='lookout'&&d.name));
});

test('forest crowns cover at least 40% of the ground outside its roads and clearings',()=>{
  const map=luminaField('forest');
  const scenery=fieldScenes(map).flatMap(scenePieces);
  const trees=forestTrees(map,scenery,p=>onLuminaWater(map.id,p,42));
  assert.ok(forestCanopyCoverage(map,trees)>=.40);
  assert.ok(trees.some(tree=>tree.kind==='canopy'&&underForestCrown(tree.crown,tree.crown)));
  for(const spot of map.spots){
    assert.ok(trees.every(tree=>distance(tree,spot.position)>spot.radius));
    assert.ok(trees.filter(tree=>distance(tree,spot.position)<spot.radius+300).length>=8);
  }
});
