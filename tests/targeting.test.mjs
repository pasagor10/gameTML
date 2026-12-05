import test from 'node:test';
import assert from 'node:assert/strict';
import {ATTACK_RANGE,Run,xpNeed} from '../src/model.js';
import {canBackgroundFarm,stepBackgroundFarm} from '../src/background-auto.js';

test('target selection cycles by distance and clears on death, travel, or loss of sight',()=>{
  const run=new Run(()=>.5,{job:'knight'});
  run.enemies=[];
  run.addEnemy('slime',200,0);
  run.addEnemy('slime',100,0);
  run.addEnemy('slime',700,0);
  const [far,near,outside]=run.enemies;
  assert.equal(run.cycleTarget(),near);
  assert.equal(run.cycleTarget(),far);
  assert.equal(run.cycleTarget(),near);
  assert.equal(run.selectTarget(outside.id),outside);
  outside.x=run.p.x+901;
  assert.equal(run.currentTarget(),null);
  run.selectTarget(near.id);
  assert.equal(Run.restore(run.serialize()).targetId,null);
  run.hit(near,near.hp+1);
  assert.equal(run.targetId,null);
  run.selectTarget(far.id);
  assert.ok(run.enterOutdoor('meadow'));
  assert.equal(run.targetId,null);
});

test('manual basic attacks need a target, chase to class range, and skip nearby bystanders',()=>{
  const run=new Run(()=>.9,{job:'assassin'});
  run.spawn=999;run.enemies=[];
  run.addEnemy('brute',225,0);
  run.addEnemy('brute',55,0);
  const [target,bystander]=run.enemies;
  for(const enemy of run.enemies)Object.assign(enemy,{speed:0,cd:999,hp:500,max:500});
  run.basicAttack(.05,1,1);
  assert.equal(bystander.hp,500);
  run.selectTarget(target.id);run.chase=true;
  assert.equal(run.inRange(target,ATTACK_RANGE.assassin),false);
  for(let i=0;i<60&&target.hp===500;i++)run.update(.05,{x:0,y:0},false);
  assert.ok(run.p.x>0);
  assert.ok(run.inRange(target,ATTACK_RANGE.assassin));
  assert.ok(target.hp<500);
  assert.equal(bystander.hp,500);
});

test('mage projectiles reach a moving target across the full attack range',()=>{
  const run=new Run(()=>.9,{job:'mage'});
  run.spawn=999;run.enemies=[];
  run.addEnemy('brute',350,0);
  run.addEnemy('brute',150,0);
  const [target,bystander]=run.enemies;
  run.selectTarget(target.id);
  run.basicAttack(.05,1,1);
  assert.equal(run.shots[0].style,'orb');
  const hp=target.hp,other=bystander.hp;
  for(let i=0;i<20&&target.hp===hp;i++){target.y+=6;run.update(.05,{x:0,y:0},false);}
  assert.ok(target.hp<hp);
  assert.equal(bystander.hp,other);
});

test('enemy skills without a target do not cost MP and self skills still cast',()=>{
  const run=new Run(()=>.9,{job:'knight'});
  run.skills={ice:1,whirl:1};run.slots=['ice','whirl'];
  const mp=run.mp;
  assert.equal(run.castEquipped('ice',undefined,true),false);
  assert.equal(run.mp,mp);
  assert.ok(run.events.some(event=>event.type==='need_target'&&event.id==='ice'));
  assert.equal(run.castEquipped('whirl',undefined,true),true);
  assert.equal(run.mp,mp-run.manaCost('whirl'));
});

test('an out-of-range skill walks, casts once, and spends MP once',()=>{
  const run=new Run(()=>.9,{job:'novice'});
  run.spawn=999;run.enemies=[];run.skills.spark=1;run.slots=['spark'];
  run.addEnemy('brute',500,0);
  const target=run.enemies[0],hp=target.hp;
  Object.assign(target,{speed:0,cd:999});
  run.selectTarget(target.id);run.mp=run.maxMp();
  // Without regeneration the exact debit can be checked across the whole walk.
  run.regenMana=()=>{};
  const mp=run.mp;
  assert.equal(run.castEquipped('spark',undefined,true),false);
  assert.equal(run.mp,mp);
  assert.equal(run.queuedSkill.id,'spark');
  for(let i=0;i<65;i++)run.update(.05,{x:0,y:0},false);
  assert.ok(run.p.x>0);
  assert.ok(target.hp<hp);
  assert.equal(run.queuedSkill,null);
  assert.equal(run.mp,mp-run.manaCost('spark'));
  assert.ok(!run.events.some(event=>event.type==='out_of_range'));
});

test('AUTO prefers an elemental advantage, respects range, and accepts manual selection',()=>{
 const run=new Run(()=>.9,{job:'mage'});
 run.enterOutdoor('meadow');
 run.enemies=[];run.spawn=999;
 const weapon=run.addItem({kind:'weapon',tier:0,job:'mage'});
 weapon.element='fire';run.equipItem(weapon.id);
 run.addEnemy('brute');run.addEnemy('archer');
 const [earth,wind]=run.enemies;
 Object.assign(earth,{x:run.p.x+385,y:run.p.y,element:'earth',speed:0,cd:999});
 Object.assign(wind,{x:run.p.x+405,y:run.p.y,element:'wind',speed:0,cd:999});
 const input=run.autoInput();
 assert.equal(run.currentTarget(),wind);
 assert.ok(input.x>0);
 run.basicAttack(.05,1,1);
 assert.equal(run.shots.length,0);
 assert.equal(run.selectTarget(earth.id),earth);
 run.autoInput();
 assert.equal(run.currentTarget(),earth);
});

test('five minutes of background AUTO earns kills and a level and uses a potion in each Lumina field',()=>{
 for(const [region,level,tier] of [['meadow',5,0],['forest',15,2],['valley',25,3]]){
  let seed=137;
  const run=new Run(()=>((seed=seed*16807%2147483647)/2147483647),{job:'mage'});
  run.level=level;run.need=xpNeed(level);run.xp=run.need-1;run.skillPoints=level-1;run.autoLearn();
  for(const kind of ['weapon','armor','helmet','ring']){
   const item=run.addItem({kind,tier,job:kind==='weapon'?'mage':null});
   item.plus=4;run.equipped[kind]=item.id;
  }
  run.applyGear();
  assert.ok(run.enterOutdoor(region));
  run.p.hp=run.maxHp*.53;run.setPotionAt(.55);run.supplies.potion=30;
  assert.ok(canBackgroundFarm(run,true));
  for(let i=0;i<6000;i++)stepBackgroundFarm(run,.05);
  assert.ok(run.kills>0,region);
  assert.ok(run.level>level,region);
  assert.ok(run.events.some(e=>e.type==='potion'),region);
  assert.equal(run.retreats,0,region);
 }
});

test('the target frame names the monster, not the place it lives in',async()=>{
  const {outdoorRegion,monsterName}=await import('../src/twilight.js');
  assert.equal(monsterName('โพรงค้างคาวสนธยา'),'ค้างคาวสนธยา');
  assert.equal(monsterName('ฝูงแร้งผาหิน'),'แร้งผาหิน');
  assert.equal(monsterName('สไลม์เบอร์รี'),'สไลม์เบอร์รี');
  const monsters=id=>outdoorRegion(id).habitats.map(h=>h.monster);
  assert.deepEqual(monsters('forest'),['ค้างคาวสนธยา','หนามเงา','เขี้ยวราตรี','เห็ดสปอร์ม่วง','โกเลมหินรูน']);
  assert.equal(monsters('valley')[0],'ทหารโครงกระดูก');
});
