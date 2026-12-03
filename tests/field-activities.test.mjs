import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';
import {FIELD_POINTS} from '../src/field-points.js';
import {beginFieldEvent,stepFieldActivities} from '../src/field-events.js';
import {stepGather,GATHER_DURATION,GATHER_RESPAWN} from '../src/gather.js';
import {mapCompletion} from '../src/quest-engine.js';

test('field event announces, spawns targets, rewards one time and returns after cooldown',()=>{
 const run=new Run(()=>.5,{job:'knight'});
 const event=FIELD_POINTS.meadow.find(p=>p.kind==='event');
 run.enterMeadow(event);
 assert.equal(run.fieldActivity.event.phase,'idle');
 assert.equal(run.interactField().mark.kind,'event');
 const state=run.fieldActivity.event;
 assert.equal(state.phase,'announce');
 run.t=state.until;
 stepFieldActivities(run,0);
 assert.equal(state.phase,'active');
 const targets=run.enemies.filter(e=>e.fieldEvent);
 assert.equal(targets.length,6);
 for(const e of targets)run.hit(e,1e9);
 stepFieldActivities(run,0);
 assert.equal(state.phase,'won');assert.equal(state.bestCombo,6);
 assert.equal(run.quests.stamps.meadow.eventWins,1);
 assert.equal(mapCompletion(run,'meadow'),15);
 const gold=run.gold;
 stepFieldActivities(run,0);
 assert.equal(run.gold,gold);
 run.t=state.until;stepFieldActivities(run,0);
 assert.equal(state.phase,'cooldown');assert.equal(beginFieldEvent(run),false);
 run.t=state.until;stepFieldActivities(run,0);
 assert.equal(state.phase,'idle');assert.equal(beginFieldEvent(run),true);
 run.t=state.until;stepFieldActivities(run,0);
 run.t=state.until;stepFieldActivities(run,0);
 assert.equal(state.phase,'failed');
});

test('F starts gathering, taking a hit interrupts it, and collected nodes return after 90 seconds',()=>{
 const run=new Run(()=>.5,{job:'knight'});
 const point=FIELD_POINTS.meadow.find(p=>p.kind==='gather');
 run.enterMeadow(point);
 assert.equal(run.interactField().id,'gather-start');
 run.damage(1,'test');
 assert.equal(run.gathering,null);
 assert.equal(run.materials.herb,undefined);
 assert.equal(run.interactField().id,'gather-start');
 run.t+=GATHER_DURATION;
 stepGather(run,115);
 assert.equal(run.materials.herb,1);
 assert.equal(run.interactField(),null);
 run.t+=GATHER_RESPAWN;
 assert.equal(run.interactField().id,'gather-start');
});

test('a new region introduces a gold goblin in the first 30 seconds',()=>{
 const run=new Run(()=>.5);
 run.enterMeadow();
 run.t=16;stepFieldActivities(run,.05);
 const goblin=run.enemies.find(e=>e.goldGoblin);
 assert.ok(goblin);
 const gold=run.gold;
 stepFieldActivities(run,.05);
 assert.ok(run.coins.length>0);
 run.hit(goblin,1e6);
 assert.ok(run.gold>gold);
});

test('the forest ritual needs three manual interactions in sequence',()=>{
 const run=new Run(()=>.5,{job:'knight'});
 const region='forest';
 const points=FIELD_POINTS[region],origin=points.find(p=>p.kind==='event');
 run.enterOutdoor(region,origin);
 assert.ok(run.interactField());
 run.t=run.fieldActivity.event.until;
 stepFieldActivities(run,0);
 const [first,second,third]=points.filter(p=>p.kind==='ritual');
 Object.assign(run.p,second);
 assert.equal(run.interactField(),null);
 for(const point of [first,second,third]){
  Object.assign(run.p,point);
  assert.equal(run.interactField().mark.kind,'ritual');
 }
 stepFieldActivities(run,0);
 assert.equal(run.fieldActivity.event.phase,'won');
 assert.equal(run.materials.mushroomRare,1);
});

test('valley defense rewards three cleared waves and fails after leaving the ring',()=>{
 const run=new Run(()=>.5,{job:'knight'});
 const region='valley',origin=FIELD_POINTS[region].find(p=>p.kind==='event');
 run.enterOutdoor(region,origin);
 assert.ok(run.interactField());
 const state=run.fieldActivity.event;
 run.t=state.until;
 stepFieldActivities(run,0);
 for(let wave=1;wave<=3;wave++){
  stepFieldActivities(run,0);
  assert.equal(state.wave,wave);
  for(const e of run.enemies.filter(e=>e.fieldEvent&&e.hp>0))run.hit(e,1e9);
  run.t=state.nextWave;
 }
 stepFieldActivities(run,0);
 assert.equal(state.phase,'won');
 run.t=state.until;stepFieldActivities(run,0);
 run.t=state.until;stepFieldActivities(run,0);
 assert.ok(beginFieldEvent(run));
 run.t=state.until;stepFieldActivities(run,0);
 run.p.x+=325;stepFieldActivities(run,3);
 assert.equal(state.phase,'failed');
 assert.equal(run.quests.stamps.valley.eventWins,1);
});
