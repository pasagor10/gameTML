import test from 'node:test';
import assert from 'node:assert/strict';
import {isInArena} from '../src/arena.js';
import {fieldDecorations} from '../src/lumina-field-art.js';
import {luminaFieldCamera} from '../src/lumina-field-camera.js';
import {fieldRoadDestinations} from '../src/lumina-field-scenes.js';
import {meadowTreeKinds} from '../src/lumina-field-verges.js';
import {LUMINA_FIELDS,luminaField} from '../src/world.js';

const width=1440,height=900;
const baseZoom=.88;
function sampleField(map){
  const props=fieldDecorations(map),{bounds}=map,samples=[];
  for(let y=bounds.top+90;y<bounds.bottom;y+=180)for(let x=bounds.left+106;x<bounds.right;x+=212){
    if(!isInArena({x,y},25,map.polygon))continue;
    const {x:cx,y:cy,z,cy:screenCenter}=luminaFieldCamera(map,{x,y},width,height,baseZoom);
    let land=0;
    for(let row=0;row<10;row++)for(let col=0;col<14;col++){
      const p={x:cx+((col+.5)*width/14-width/2)/z,y:cy+((row+.5)*height/10-screenCenter)/z};
      if(isInArena(p,0,map.polygon))land++;
    }
    const count=props.filter(p=>{
      const sx=(p.x-cx)*z+width/2,sy=(p.y-cy)*z+screenCenter;
      return sx>=0&&sx<=width&&sy>=0&&sy<=height;
    }).length;
    samples.push({x,y,count,land:land/140});
  }
  return samples;
}

test('desktop field views meet 60 percent of Twilight Forest decorative density',()=>{
  const fields=new Map(LUMINA_FIELDS.map(map=>[map.id,sampleField(map)]));
  const forest=fields.get('forest').filter(view=>view.land>=.96);
  const threshold=Math.ceil(.60*forest.reduce((sum,view)=>sum+view.count,0)/forest.length);
  assert.ok(threshold>0);
  for(const [id,samples] of fields)for(const view of samples){
    // A cliff view can contain considerable sky. Apply the same density to its
    // sampled land area, and the full quota when the frame is over the field.
    const required=view.land>=.96?threshold:Math.ceil(threshold*view.land);
    assert.ok(view.count>=required,`${id} ${view.x},${view.y}: ${view.count}/${required} pieces`);
  }
});

test('a normal desktop viewport cannot contain two giant ribs or two giant skulls',()=>{
  const map=luminaField('valley'),props=fieldDecorations(map);
  const {z}=luminaFieldCamera(map,map.spawn,width,height,baseZoom);
  for(const kind of ['bone','skull']){
    const giant=props.filter(prop=>prop.kind===kind);
    assert.ok(giant.length>0);
    for(const [i,a] of giant.entries())for(const b of giant.slice(0,i)){
      assert.ok(Math.abs(a.x-b.x)>=width/z+(a.w+b.w)/2||Math.abs(a.y-b.y)>=height/z+Math.max(a.h,b.h),
        `${kind} repeats within the same frame at ${a.x},${a.y} and ${b.x},${b.y}`);
    }
  }
});

test('Meadow forks share a signed approach before paths split to distinct destinations',()=>{
  const map=luminaField('meadow'),destinations=fieldRoadDestinations(map);
  const forks=map.roads.filter(road=>road.kind==='fork');
  assert.equal(forks.length,2);
  for(const fork of forks){
    const sign=destinations.find(destination=>destination.id===fork.id);
    assert.ok(sign.name.includes(' · '));
    for(const id of fork.branches){
      const branch=map.roads.find(road=>road.id===id);
      assert.deepEqual(branch.points[0],fork.points.at(-1));
      assert.ok(branch.width<fork.width);
    }
  }
});

test('Meadow trees have a visible companion in the same planting',()=>{
  const trees=fieldDecorations(luminaField('meadow')).filter(p=>meadowTreeKinds.has(p.kind));
  assert.ok(trees.length>0);
  for(const tree of trees){
    assert.ok(trees.some(other=>other!==tree&&Math.hypot(other.x-tree.x,other.y-tree.y)<202),
      `isolated ${tree.kind} at ${tree.x},${tree.y}`);
  }
});
