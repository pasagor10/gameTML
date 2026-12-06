import test from 'node:test';
import assert from 'node:assert/strict';
import {ARENA_POLYGON,MEADOW_POLYGON,isInArena} from '../src/arena.js';
import {frontierVendor} from '../src/frontier.js';
import {Run} from '../src/model.js';
import {FIELD_POINTS} from '../src/field-points.js';
import {fieldPools,FOREST_POOL,MEADOW_BRIDGE,MEADOW_STREAM,onLuminaWater} from '../src/lumina-terrain.js';
import {outdoorGates} from '../src/twilight.js';
import {townWalkable} from '../src/safe-town.js';
import {OUTDOOR_REGIONS,outdoorRegion} from '../src/twilight.js';
import {LUMINA_FIELDS,luminaField,outdoorLayout,WORLD_LINKS,WORLD_MAPS,WORLD_REGIONS} from '../src/world.js';

const maps=Object.values(WORLD_MAPS);
const newMaps=['camp-fern','fern','amber','mist','camp-snow','snow','glacier','thunder','camp-cinder','cinder','magma','ruins','camp-lotus','lotus','prism','crown'];
const hunts=maps.filter(map=>map.kind==='hunt');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const key=({x,y})=>`${x},${y}`;
const walkable=(map,point)=>map.id==='town'?townWalkable(point):isInArena(point,18,map.polygon);
const area=polygon=>Math.abs(polygon.reduce((sum,p,i)=>{
  const q=polygon[(i+1)%polygon.length];
  return sum+p.x*q.y-p.y*q.x;
},0))/2;

test('five hubs connect all twenty maps through reciprocal rim portals',()=>{
  assert.equal(WORLD_REGIONS.length,5);
  assert.equal(maps.length,20);
  assert.equal(hunts.length,15);
  const links=new Map(WORLD_LINKS.map(link=>[link.id,link]));
  const seen=new Set();
  const queue=['town'];
  for(const id of queue){
    if(seen.has(id))continue;
    seen.add(id);
    for(const portal of WORLD_MAPS[id].portals)queue.push(portal.to.mapId);
  }
  assert.equal(seen.size,maps.length);
  for(const map of maps){
    assert.ok(map.portals.length>=2,map.id);
    for(const portal of map.portals){
      const destination=WORLD_MAPS[portal.to.mapId];
      const peer=destination.portals.find(p=>p.id===portal.to.portalId);
      assert.ok(links.has(portal.linkId),portal.id);
      assert.equal(peer.linkId,portal.linkId);
      assert.equal(peer.to.mapId,map.id);
      assert.equal(peer.to.portalId,portal.id);
      assert.deepEqual(peer.to.position,portal.landing);
      assert.deepEqual(portal.to.position,peer.landing);
      assert.equal(peer.unlock,portal.unlock);
      assert.ok(walkable(map,portal.position)&&walkable(map,portal.landing),portal.id);
      assert.ok(dist(portal.position,portal.landing)>portal.radius*2,portal.id);
      assert.ok(dist(portal.position,portal.rim)<125,portal.id);
    }
  }
});

test('the road network can be walked from each portal to all farms and the safe spawn',()=>{
  for(const map of maps){
    assert.ok(walkable(map,map.spawn),map.id);
    assert.ok(walkable(map,map.secret.position),map.id);
    assert.ok(map.landmarks.length>=2&&map.effects.length>=4,map.id);
    assert.equal(map.boss!==null,map.kind==='hunt');
    if(map.boss)assert.ok(isInArena(map.boss.position,map.boss.radius,map.polygon),map.id);
    const edges=new Map();
    const add=(a,b)=>{
      const id=key(a);
      if(!edges.has(id))edges.set(id,new Set());
      edges.get(id).add(key(b));
    };
    for(const road of map.roads)for(let i=1;i<road.points.length;i++){
      const a=road.points[i-1],b=road.points[i],samples=Math.max(1,Math.ceil(dist(a,b)/12));
      for(let j=0;j<=samples;j++){
        const p={x:a.x+(b.x-a.x)*j/samples,y:a.y+(b.y-a.y)*j/samples};
        assert.ok(walkable(map,p),`${map.id}/${road.id} at ${key(p)}`);
      assert.ok(!onLuminaWater(map.id,p,16),`${map.id}/${road.id} enters water at ${key(p)}`);
      }
      add(a,b);add(b,a);
    }
    for(const portal of map.portals){
      const reachable=new Set(),pending=[key(portal.landing)];
      for(const id of pending){
        if(reachable.has(id))continue;
        reachable.add(id);
        for(const neighbor of edges.get(id)??[])pending.push(neighbor);
      }
      for(const target of [map.spawn,...map.spots.map(spot=>spot.position)]){
        assert.ok(reachable.has(key(target)),`${portal.id} cannot reach ${key(target)}`);
      }
    }
  }
});

test('hunting polygons are distinct and the three playable Lumina fields are at least triple the old Meadow',()=>{
  const signatures=new Set();
  for(const map of maps){
    const signature=map.polygon.map(key).sort().join(';');
    assert.ok(!signatures.has(signature),map.id);
    signatures.add(signature);
  }
  const farmSignatures=new Set();
  for(const map of hunts){
    const original=LUMINA_FIELDS.includes(map)?MEADOW_POLYGON:ARENA_POLYGON;
    assert.ok(area(map.polygon)>=3*area(original),map.id);
    assert.ok(map.spots.length>=4&&map.spots.length<=6,map.id);
    if(!LUMINA_FIELDS.includes(map)){
      assert.equal(map.spots.length,5,map.id);
      assert.equal(map.spots.flatMap(spot=>spot.encounters).reduce((total,pack)=>total+pack.count,0),18,map.id);
    }
    const signature=map.spots.map(s=>key(s.position)).sort().join(';');
    assert.ok(!farmSignatures.has(signature),map.id);
    farmSignatures.add(signature);
    const entry=map.portals.find(p=>p.id===`${map.id}-entry`).landing;
    const near=map.spots[0],deep=map.spots.at(-1);
    assert.ok(dist(deep.position,entry)>dist(near.position,entry)*2,map.id);
    assert.ok(deep.levels.max>near.levels.max,map.id);
    assert.ok(map.spots.every(spot=>!('rewardMultiplier' in spot)),map.id);
    for(let i=0;i<map.spots.length;i++){
      const spot=map.spots[i];
      assert.ok(isInArena(spot.position,spot.radius+18,map.polygon),spot.id);
      assert.ok(dist(spot.position,map.safeZone.position)>spot.radius+map.safeZone.radius,spot.id);
      assert.ok(spot.levels.min>=map.levels.min&&spot.levels.max<=map.levels.max,spot.id);
      if(i>0)assert.ok(spot.levels.min>=map.spots[i-1].levels.min,spot.id);
    }
  }
});

test('the world registry resolves every map and runtime encounter',()=>{
  assert.equal(luminaField('town'),WORLD_MAPS.town);
  assert.equal(OUTDOOR_REGIONS.length,maps.length-1);
  for(const existing of OUTDOOR_REGIONS){
    const map=WORLD_MAPS[existing.id];
    assert.equal(luminaField(existing.id),map,existing.id);
    const ids=new Set(map.spots.flatMap(spot=>spot.encounters.map(group=>group.id)));
    for(const group of existing.habitats)assert.ok(ids.has(group.id),group.id);
  }
});

test('the Lumina layout backs runtime walkability and remaps legacy field saves to the new rest area',()=>{
  const run=new Run(()=>.5);
  for(const map of LUMINA_FIELDS){
    assert.ok(run.enterOutdoor(map.id));
    assert.equal(run.fieldPolygon(),map.polygon);
    assert.deepEqual({x:run.p.x,y:run.p.y},map.spawn);
    assert.ok(run.enemies.every(enemy=>isInArena(enemy.home,enemy.r,map.polygon)),map.id);
    for(const gate of outdoorGates(map.id)){
      const portal=map.portals.find(candidate=>candidate.to.mapId===gate.to);
      assert.deepEqual({x:gate.x,y:gate.y},portal.position);
    }
    const saved=run.serialize();
    saved.meadowPosition=map.roads[0].points[1];
    const {p}=Run.restore(saved,()=>.5);
    assert.deepEqual({x:p.x,y:p.y},saved.meadowPosition);
    delete saved.fieldLayout;
    const legacy=Run.restore(saved,()=>.5);
    assert.deepEqual({x:legacy.p.x,y:legacy.p.y},map.spawn);
  }
});

test('field water blocks actors but the meadow bridge keeps the town approach walkable',()=>{
  const run=new Run(()=>.5);
  run.enterOutdoor('meadow');
  const stream=MEADOW_STREAM[0];
  assert.ok(onLuminaWater('meadow',stream,16));
  assert.ok(!onLuminaWater('meadow',run.constrainField(stream),15));
  assert.ok(!onLuminaWater('meadow',MEADOW_BRIDGE,16));
  run.enterOutdoor('forest');
  assert.ok(onLuminaWater('forest',FOREST_POOL,16));
  assert.ok(!onLuminaWater('forest',run.constrainField(FOREST_POOL),15));
});

test('the playable frontier islands use world polygons and keep valid legacy save positions',()=>{
  const run=new Run(()=>.5,{job:'mage'});
  for(const id of newMaps){
    const map=outdoorLayout(id);
    assert.equal(map,WORLD_MAPS[id]);
    assert.ok(run.enterOutdoor(id));
    assert.equal(run.fieldPolygon(),map.polygon);
    assert.deepEqual({x:run.p.x,y:run.p.y},map.spawn);
    assert.equal(run.enemies.length,id.startsWith('camp')?0:18);
    const secret=FIELD_POINTS[id].find(mark=>mark.name===map.secret.name);
    assert.ok(secret&&walkable(map,secret)&&dist(secret,map.secret.position)<160,id);
    for(const enemy of run.enemies)assert.ok(isInArena(enemy.home,enemy.r,map.polygon),id);
    for(const gate of outdoorGates(id)){
      const portal=map.portals.find(candidate=>candidate.to.mapId===gate.to);
      assert.deepEqual({x:gate.x,y:gate.y},portal.position);
      if(outdoorLayout(gate.to)){
        assert.deepEqual(gate.arrival,portal.to.position);
        assert.ok(isInArena(gate.arrival,16,outdoorLayout(gate.to).polygon));
      }
    }
    const save=run.serialize();
    delete save.fieldLayout;
    save.meadowPosition={x:0,y:0};
    const kept=Run.restore(save,()=>.5);
    assert.deepEqual({x:kept.p.x,y:kept.p.y},save.meadowPosition);
    save.meadowPosition={x:9000,y:9000};
    const remapped=Run.restore(save,()=>.5);
    assert.deepEqual({x:remapped.p.x,y:remapped.p.y},map.spawn);
  }
});


function checkRegionalGates(regionId){
  const region=WORLD_REGIONS.find(region=>region.id===regionId);
  const ids=[region.hub,...region.fields];
  const links=WORLD_LINKS.filter(({from,to})=>ids.includes(from)||ids.includes(to));
  const run=new Run(()=>.5,{job:'mage'});
  run.level=150;
  for(const link of links){
    for(const [from,to] of [[link.from,link.to],[link.to,link.from]]){
      const label=from+' → '+to;
      const gate=outdoorGates(from).find(gate=>gate.to===to);
      assert.ok(gate,label);
      const source=outdoorLayout(from),target=outdoorLayout(to);
      const portal=source.portals.find(portal=>portal.to.mapId===to);
      const back=target.portals.find(portal=>portal.to.mapId===from);
      assert.deepEqual({x:gate.x,y:gate.y},portal.position,label);
      const arrival=back.landing;
      assert.deepEqual(gate.arrival,arrival,label);
      run.enterOutdoor(from,gate);
      run.visitedOutdoor=[from];
      if(link.unlock==='discovered-both'){
        assert.equal(gate.shortcut,true,label);
        assert.equal(run.crossOutdoorGate(),'undiscovered',label);
      }else if(link.from===from){
        assert.equal(gate.level,outdoorRegion(to).level,label);
        run.level=gate.level-1;
        assert.equal(run.crossOutdoorGate(),'locked',label);
        run.level=150;
      }
      run.visitedOutdoor.push(to);
      assert.equal(run.crossOutdoorGate(),to,label);
      assert.deepEqual({x:run.p.x,y:run.p.y},arrival,label);
      assert.ok(isInArena(run.p,18,target.polygon),label);
    }
  }
  const camp=outdoorLayout(region.hub);
  assert.equal(frontierVendor(camp.id),camp.landmarks[0].position);
  assert.equal(outdoorRegion(camp.id).camp,true);
}

test('Frost Range gates and shortcuts connect in both directions',()=>checkRegionalGates('frost-range'));

test('Ash Marches gates and shortcuts connect in both directions',()=>checkRegionalGates('ash-marches'));

test('Star Reaches gates connect in both directions through Ruins and the Crown shortcut',()=>{
  checkRegionalGates('star-reaches');
  assert.deepEqual(outdoorGates('crown').map(gate=>gate.to),['prism','camp-lotus']);
});


test('Star Reaches lotus ponds block movement while their road network stays clear',()=>{
  const run=new Run(()=>.5);
  for(const id of ['camp-lotus','lotus']){
    assert.ok(fieldPools(id).length>=3,id);
    run.enterOutdoor(id);
    for(const pond of fieldPools(id)){
      assert.ok(onLuminaWater(id,pond,16),id);
      assert.ok(!onLuminaWater(id,run.constrainField(pond),15),id);
    }
  }
});


test('restored outdoor saves fall back to Meadow for an unknown region ID',()=>{
  const run=new Run(()=>.5);
  run.enterOutdoor('meadow');
  const saved=run.serialize();
  saved.outdoorRegion='removed-field';
  const restored=Run.restore(saved,()=>.5);
  assert.equal(restored.outdoorRegion,'meadow');
  assert.equal(restored.fieldPolygon(),WORLD_MAPS.meadow.polygon);
});
