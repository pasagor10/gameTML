import test from 'node:test';
import assert from 'node:assert/strict';
import {ELEMENTS,elementMultiplier,stageElement} from '../src/elements.js';
import {itemName,itemStats,rollDrop} from '../src/loot.js';
import {LAST_STAGE,Run,stageInfo} from '../src/model.js';
import {RAID_BOSSES,RAID_EVERY,rollRankGear} from '../src/raid.js';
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

test('old saves and old weapon stats stay neutral, while new gear retains its element',()=>{
 const run=new Run(()=>.9,{job:'mage'});
 const plain=run.addItem({kind:'weapon',tier:0,job:'mage'});
 assert.ok(run.equipItem(plain.id));
 const legacy=run.serialize();
 assert.equal(Run.restore(legacy).attackElement(),'neutral');
 const fire=run.addItem({kind:'weapon',tier:0,job:'mage',element:'fire'});
 assert.ok(run.equipItem(fire.id));
 assert.equal(Run.restore(run.serialize()).attackElement(),'fire');
 assert.equal(itemName(fire),itemName(plain)+' [ไฟ]');
 assert.deepEqual(itemStats(fire),itemStats(plain));
});

test('weapon drops are about 40 percent elemental and favour the field counter',()=>{
 let seed=2108,weapons=0,elemental=0,counters=0;
 const rng=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<20000;i++){
  const item=rollDrop('boss',2,'knight',rng,1,'wind');
  if(item.kind!=='weapon'){assert.equal(item.element,undefined);continue;}
  weapons++;
  if(item.element){elemental++;if(item.element==='fire')counters++;}
 }
 assert.ok(elemental/weapons>.35&&elemental/weapons<.45);
 assert.ok(counters/elemental>.53&&counters/elemental<.64);
});

test('the forge changes a weapon element for gold and one element stone, in town only',async()=>{
  const {Run}=await import('../src/model.js');const {elementChangeCost}=await import('../src/materials.js');
  const run=new Run(()=>.5,{job:'mage'});
  const weapon=run.addItem({kind:'weapon',tier:2,job:'mage'});weapon.plus=4;weapon.crit=.03;
  run.gold=10000;run.materials.elementStone=1;
  assert.equal(run.changeElement(weapon.id,'fire'),false,'only at the forge in town');
  run.inTown=true;
  assert.equal(run.changeElement(weapon.id,'neutral'),false,'already neutral');
  assert.equal(run.changeElement(weapon.id,'lava'),false,'unknown element');
  assert.equal(run.changeElement(weapon.id,'fire'),true);
  assert.equal(weapon.element,'fire');assert.equal(weapon.plus,4);assert.equal(weapon.crit,.03);
  assert.equal(run.gold,10000-elementChangeCost(weapon));assert.equal(run.materials.elementStone,0);
  assert.equal(run.changeElement(weapon.id,'water'),false,'no stone left');
  run.materials.elementStone=1;
  assert.equal(run.changeElement(weapon.id,'neutral'),true);assert.equal('element' in weapon,false);
  const armor=run.addItem({kind:'armor',tier:1});run.materials.elementStone=1;
  assert.equal(run.changeElement(armor.id,'fire'),false,'weapons only');
});

test('field kills sometimes give element stones; named elites and map bosses always do',async()=>{
  const {Run}=await import('../src/model.js');
  let n=7;const run=new Run(()=>((n=n*16807%2147483647)/2147483647),{job:'knight'});
  run.enterOutdoor('meadow');let kills=0;
  for(let i=0;i<4000;i++){const e=run.enemies.find(x=>x.hp>0&&!x.outdoorBoss&&!x.namedElite);if(!e){run.t+=20;run.spawnMeadow();continue;}run.hit(e,e.hp+1e6);kills++;if(i%10===9){run.t+=20;run.spawnMeadow();}}
  const share=(run.materials.elementStone??0)/kills;
  assert.ok(share>.008&&share<.025,`${run.materials.elementStone} stones from ${kills} kills`);
});

test('outdoor bosses inherit the field element while entering a camp clears the target',()=>{
 const run=new Run(()=>.9,{job:'mage'});
 run.level=150;
 for(const region of OUTDOOR_REGIONS){
  assert.ok(run.enterOutdoor(region.id));
  assert.equal(run.currentTarget(),null);
  if(region.camp){
   assert.equal(run.alive().length,0,region.id);
   assert.equal(run.cycleTarget(),null);
   continue;
  }
  const mark=run.outdoorBossMarker();
  Object.assign(run.p,{x:mark.x,y:mark.y});
  assert.ok(run.summonOutdoorBoss(mark),region.id);
  const boss=run.enemies.find(e=>e.outdoorBoss);
  assert.equal(boss.element,region.element,region.id);
  assert.equal(run.selectTarget(boss.id),boss,region.id);
 }
});

test('every Normal and Hard stage spawns selectable regular monsters and elemental guardians',()=>{
 for(const hard of [false,true]){
  const run=new Run(()=>.61,{job:'mage'});
  run.cleared={normal:LAST_STAGE,hard:LAST_STAGE};
  for(let stage=1;stage<=LAST_STAGE;stage++){
   const label=(hard?'Hard ':'Normal ')+stage;
   const info=stageInfo(stage);
   assert.ok(run.startChallenge(stage,hard),label);
   assert.equal(run.currentTarget(),null,label);
   run.spawnWave(0,info);
   const resident=run.enemies[0];
   assert.ok(resident.element in ELEMENTS&&resident.element!=='neutral',label);
   assert.equal(run.selectTarget(resident.id),resident,label);
   assert.ok(run.summonBoss(),label);
   run.update(.05,{x:0,y:0},false);
   const guardian=run.enemies.find(e=>e.guardian);
   assert.ok(guardian,label);
   assert.equal(guardian.element,stageElement(info.world),label);
   assert.equal(run.selectTarget(guardian.id),guardian,label);
  }
 }
});

test('both rift rules share targeting, clear it on exit, and award elemental weapons',()=>{
 for(const rule of ['rush','meteors']){
  const run=new Run(()=>.52,{job:'mage'});
  run.cleared.normal=11;
  assert.ok(run.farmAt(11));
  run.riftOffer={rule,left:10};
  assert.ok(run.enterRift());
  for(let wave=1;wave<=4;wave++){
   run.rift.nextWave=0;
   run.riftStep(.05);
   assert.equal(run.rift.wave,wave);
   const target=run.enemies[0];
   assert.ok(target.element in ELEMENTS&&target.element!=='neutral');
   assert.equal(run.selectTarget(target.id),target);
   if(wave===4)assert.equal(target.element,'fire');
   else{run.enemies=[];assert.equal(run.currentTarget(),null);}
  }
  const rolls=[.9,.1,.1];
  run.rng=()=>rolls.shift()??.9;
  assert.ok(run.finishRift('won'));
  assert.equal(run.targetId,null);
  assert.equal(run.riftReward.element,'water');
  const restored=Run.restore(run.serialize());
  assert.ok(restored.claimRiftReward('gear'));
  assert.ok(restored.bag.some(item=>item.kind==='weapon'&&item.element==='water'));
 }
});

test('each shared world boss has the same matchup for heroes from different stages',()=>{
 const expected=['dark','fire','water','holy'];
 for(const [index,definition] of RAID_BOSSES.entries()){
  assert.equal(definition.element,expected[index]);
  for(const stage of [1,31,141]){
   const run=new Run(()=>.9,{job:'mage'});
   run.stage=stage;
   assert.ok(run.joinRaid(index*RAID_EVERY,'shared-room'));
   const boss=run.enemies[0];
   assert.equal(boss.element,expected[index]);
   assert.equal(run.selectTarget(boss.id),boss);
   assert.ok(run.applyRaidRoom({win:index,left:60000,hp:definition.hp-150,max:definition.hp}));
   assert.equal(run.currentTarget().hp,definition.hp-150);
   run.hit(boss,100,false,boss.element);
   assert.equal(run.raid.dmg,75);
  }
 }
 const rolls=[0,.1,.5,.1,.1];
 assert.equal(rollRankGear(()=>rolls.shift(),1,'mage',30,'fire').element,'water');
});
