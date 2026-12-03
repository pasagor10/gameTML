import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';
import {QUESTS, LEGACY_QUESTS, SIDE_QUESTS} from '../src/quest-data.js';
import {acceptQuest, claimDailyChest, mapCompletion, readyQuest, refreshDaily, restoreQuests, turnInQuest, updateQuests} from '../src/quest-engine.js';
import {FIELD_POINTS} from '../src/field-points.js';
import {MEADOW_DISCOVERIES} from '../src/meadow.js';
import {outdoorBossClaim} from '../src/outdoor-bosses.js';

test('legacy steps 0–5 migrate with existing partial hunts and claims intact',()=>{
 for(let step=0;step<=5;step++){
  const run=new Run(()=>.5);
  const snap=run.serialize();
  delete snap.quests;
  Object.assign(snap,{questStep:step,forestKills:4,fieldClaims:{'meadow-north-watch':true}});
  const restored=Run.restore(snap,()=>.5);
  for(const q of LEGACY_QUESTS.slice(0,step))assert.equal(restored.quests.done[q.id],1);
  if(step<5)assert.ok(restored.quests.active[LEGACY_QUESTS[step].id]);
  if(step===3)assert.deepEqual(restored.quests.active['forest-hunt'].goals,[4]);
  if(step===5)assert.equal(restored.quests.active['meadow-fragment'].goals[0],1);
  assert.equal(restored.fieldClaims['meadow-north-watch'],true);
 }
 const saved=restoreQuests({active:{removed:{goals:[99]}},done:{removed:1}});
 assert.deepEqual(Object.keys(saved.active),['meet-guard']);
 assert.equal(saved.done.removed,undefined);
});

test('quests count region kills and habitat drops and pay only once on the correct turn-in',()=>{
 const state=restoreQuests();
 const honey=QUESTS.find(q=>q.id==='fern-honey');
 const blocked=QUESTS.find(q=>q.id==='crown-light');
 assert.equal(acceptQuest(state,blocked),false);
 updateQuests(state,{type:'talk',npc:'guard'});
 const kill=(region,habitat)=>updateQuests(state,{type:'kill',region,habitat},()=>0);
 kill('forest','forest-bats');
 assert.equal(state.active['first-light'].goals[0],0);
 kill('meadow','slime');
 assert.equal(state.active['first-light'].goals[0],1);
 assert.equal(acceptQuest(state,honey),true);
 kill('fern','fern-0');
 assert.equal(state.active[honey.id].goals[0],0);
 for(let i=0;i<5;i++)kill('fern','fern-1');
 assert.equal(readyQuest(state,honey),true);
 assert.equal(turnInQuest(state,honey,'guard'),null);
 assert.equal(turnInQuest(state,honey,'potions'),honey.rewards);
 assert.equal(turnInQuest(state,honey,'potions'),null);
});

test('six side quests can be active along with the main quest and three daily bounties',()=>{
 const state=restoreQuests();
 for(const q of SIDE_QUESTS.slice(0,6))assert.ok(acceptQuest(state,q));
 assert.equal(acceptQuest(state,SIDE_QUESTS[6]),false);
 const daily=refreshDaily(state,{slot:'hero-1',level:1,visited:['meadow']},150);
 for(const q of daily)assert.ok(acceptQuest(state,q));
 assert.equal(Object.keys(state.active).length,10);
});

test('daily offers are seeded, limited to unlocked regions, and consecutive clears increase the chest prize',()=>{
 const state=restoreQuests(),input={slot:'hero-daily',level:12,visited:['meadow','forest']};
 const complete=day=>{
  const quests=refreshDaily(state,input,day);
  assert.deepEqual(quests.map(q=>q.id),refreshDaily(restoreQuests(),input,day).map(q=>q.id));
  assert.ok(quests.every(q=>input.visited.includes(q.region)));
  for(const q of quests){
   assert.ok(acceptQuest(state,q));
   state.active[q.id].goals=q.goals.map(g=>g.count??1);
   assert.ok(turnInQuest(state,q,'auto'));
  }
  const reward=claimDailyChest(state,12,'forest',()=>0);
  assert.equal(reward.eggs,1);
  assert.equal(reward.gems,undefined);
  assert.equal(claimDailyChest(state,12,'forest'),null);
  return reward.gold;
 };
 const first=complete(150);
 assert.ok(complete(151)>first);
 assert.equal(state.daily.streak,2);
 assert.equal(complete(153),first);
 assert.equal(state.daily.streak,1);
});

test('exploration counts old discoveries, old boss claims and camp stamps',()=>{
 const run=new Run();
 for(const {id} of MEADOW_DISCOVERIES)run.fieldClaims[id]=true;
 run.fieldClaims[outdoorBossClaim('meadow')]=true;
 assert.equal(mapCompletion(run,'meadow'),50);
 const region='camp-fern';
 const mark=FIELD_POINTS[region].find(p=>p.kind==='discovery');
 run.fieldClaims[`${region}:${mark.id}`]=true;
 run.quests.done['camp-fern-supplies']=1;
 run.quests.stamps[region]={eventWins:1};
 assert.equal(mapCompletion(run,region),100);
});
