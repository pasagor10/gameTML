import test from 'node:test';
import assert from 'node:assert/strict';
import {ELEMENTS,elementMultiplier} from '../src/elements.js';
import {Run} from '../src/model.js';
import {OUTDOOR_REGIONS} from '../src/twilight.js';

test('all attack and defence pairs follow the element chart',()=>{
 const ids=['neutral','fire','water','earth','wind','holy','dark'];
 const chart=[
  [1,1,1,1,1,1,1],
  [1,.75,.7,1,1.5,1,1],
  [1,1.5,.75,.7,1,1,1],
  [1,1,1.5,.75,.7,1,1],
  [1,.7,1,1.5,.75,1,1],
  [1,1,1,1,1,.75,1.5],
  [1,1,1,1,1,1.5,.75],
 ];
 assert.deepEqual(Object.keys(ELEMENTS),ids);
 assert.deepEqual(ids.map(a=>ids.map(d=>elementMultiplier(a,d))),chart);
 assert.equal(elementMultiplier(undefined,'fire'),1);
});

test('fire damage is resisted by emberbats and strong against wind while neutral stays exact',()=>{
 const run=new Run(()=>.9,{job:'mage'});
 run.enemies=[];run.addEnemy('emberbat',100,0);run.addEnemy('archer',130,0);
 const [bat,wind]=run.enemies;
 const weapon=run.addItem({kind:'weapon',tier:0,job:'mage'});
 run.equipItem(weapon.id);
 for(const enemy of run.enemies){enemy.hp=1000;run.hit(enemy,100);assert.equal(enemy.hp,900);}
 weapon.element='fire';
 run.hit(bat,100);run.hit(wind,100);
 assert.equal(bat.hp,825);
 assert.equal(wind.hp,750);
});

test('every hunting field spawns residents with its configured mix of two or three elements',()=>{
 const run=new Run(()=>.9,{job:'knight'});
 for(const region of OUTDOOR_REGIONS.filter(region=>!region.camp)){
  assert.ok(run.enterOutdoor(region.id));
  const elements=new Set(run.enemies.filter(e=>e.meadowSlot).map(enemy=>{
   assert.ok(Object.hasOwn(ELEMENTS,enemy.element),region.id);
   assert.equal(enemy.element,region.habitats.find(spot=>spot.id===enemy.habitat).element);
   return enemy.element;
  }));
  assert.ok(elements.size===2||elements.size===3,region.id);
 }
});
