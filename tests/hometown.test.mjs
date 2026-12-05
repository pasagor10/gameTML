import {VALLEY_TOWERS,VALLEY_TORCHES,VALLEY_AMBER_EVENT} from '../src/bone-valley.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Run,xpNeed} from '../src/model.js';
import {outdoorGates} from '../src/twilight.js';
import {isInArena} from '../src/arena.js';
import {luminaField} from '../src/world.js';
import {QUEST_STEPS} from '../src/quests.js';
import {MEADOW_ENTRY, MEADOW_GATE, MEADOW_HUNT_TARGET, MEADOW_HABITATS, MEADOW_RESPAWN_SECONDS, atMeadowGate} from '../src/meadow.js';
import {atTownGate, GATE_RETURN, HOME_START, TOWN_BOUNDS, TOWN_NPCS, TOWN_SPAWN, TOWN_FOUNTAIN, PORTRAIT_UNDERSIDE, townCamera} from '../src/safe-town.js';

test('the Lanna quest requires meeting the guard, hunting, and reporting back', () => {
  const run = new Run(() => .5);
  assert.equal(run.progressQuest({type:'talk',npc:'forge'}), false);
  assert.equal(run.progressQuest({type:'talk',npc:'guard'}), true);
  assert.equal(run.progressQuest({type:'talk',npc:'guard'}), false);
  assert.equal(run.enterMeadow(), true);
  for (const enemy of run.enemies.slice(0, MEADOW_HUNT_TARGET)) run.hit(enemy, enemy.hp + 1);
  assert.equal(QUEST_STEPS[run.questStep].id, 'report-guard');
  const saved = Run.restore(run.serialize());
  assert.equal(saved.meadowKills, MEADOW_HUNT_TARGET);
  assert.equal(saved.enterTown(GATE_RETURN), true);
  assert.equal(saved.progressQuest({type:'talk',npc:'guard'}), true);
  assert.equal(QUEST_STEPS[saved.questStep].id, 'forest-hunt');
});

test('v4, v5 and v6 heroes wake at home with gear, pets and highest clear intact', () => {
  for (const v of [4, 5, 6]) {
    const run = new Run(() => .5, {job:'knight'});
    run.level = 45;
    run.gold = 901;
    run.cleared.normal = 25;
    run.pets = ['chick'];
    run.petLv.chick = 3;
    run.petId = 'chick';
    const snap = {...run.serialize(), v};
    const hero = Run.restore(snap, () => .5);
    assert.equal(hero.inTown, true);
    assert.deepEqual(hero.townPosition, HOME_START);
    assert.equal(hero.serialize().v, 7);
    for (const field of ['level','job','gold','cleared','pets','petLv','petId','bag','equipped']) {
      assert.deepEqual(hero[field], snap[field], field);
    }
  }
});

test('the city gate and meadow connect and death returns to the city', () => {
  const run = new Run(() => .5);
  run.returnToVillageOnDefeat = true;
  assert.equal(run.enterTown(HOME_START), true);
  run.townGoal = TOWN_NPCS.find(n=>n.service==='exit');
  for (let i = 0; i < 200; i++) run.update(.05, {x:0,y:0});
  assert.equal(atTownGate(run.p), true);
  assert.equal(run.t, 0);
  assert.equal(run.enterMeadow(), true);
  assert.equal(run.inTown, false);
  assert.equal(run.canSummon(), false);
  assert.equal(run.p.x, MEADOW_ENTRY.x);
  assert.equal(isInArena(MEADOW_GATE,25,run.fieldPolygon()), true);
  assert.equal(atMeadowGate(MEADOW_GATE), true);
  run.retreat();
  assert.equal(run.inTown, true);
  assert.deepEqual(run.townPosition, GATE_RETURN);
  assert.equal(run.p.hp, run.maxHp);
});

test('meadow residents hold habitat positions, respawn, and restore at the saved player location', () => {
  const run = new Run(() => .5);
  run.enterMeadow();
  const group = run.enemies.filter(enemy => enemy.habitat==='slime');
  const population = MEADOW_HABITATS.reduce((total,habitat) => total+habitat.count,0);
  assert.equal(group.length, 5);
  assert.equal(run.enemies.length, population);
  assert.ok(run.enemies.every(enemy=>Math.hypot(enemy.x-run.p.x,enemy.y-run.p.y)>enemy.aggro));
  run.hit(group[0], group[0].hp + 1);
  run.update(.05);
  assert.equal(run.enemies.filter(enemy => enemy.habitat==='slime'&&enemy.hp>0).length, 4);
  for(let elapsed=0;elapsed<MEADOW_RESPAWN_SECONDS+1.2;elapsed+=.05) run.update(.05);
  assert.equal(run.enemies.filter(enemy => enemy.habitat==='slime'&&enemy.hp>0).length, 5);
  // Count spot residents only: a gold-goblin field event may also be out by now.
  assert.equal(run.enemies.filter(enemy=>enemy.hp>0&&enemy.meadowSlot).length,population);
  Object.assign(run.p, {x:20,y:100});
  const restored = Run.restore(run.serialize());
  assert.equal(restored.mode, 'meadow');
  assert.equal(restored.p.x, 20);
  assert.equal(restored.p.y, 100);
  assert.equal(restored.enemies.length, population);
});

test('the city camera follows the hero and frames the island on wide screens', () => {
  for (const [width,height] of [[1280,800],[3440,1440],[390,664]]) {
    const home = townCamera(HOME_START,width,height);
    const market = townCamera({x:360,y:-185},width,height);
    const edge=width/home.z;
    assert.ok(edge<=2620);
    assert.ok(market.x>home.x);
    if(width>=1280)assert.ok(edge>=TOWN_BOUNDS.right-TOWN_BOUNDS.left);
    else assert.ok(market.x-home.x>400,'the portrait camera follows the river crossing');
    if(width>=700)assert.ok(home.y>market.y);
    else{
      const top=market.y-height/(2*market.z);
      assert.ok(top>=TOWN_BOUNDS.top-60,"the portrait camera shows at most a sliver of sky above the gate");
    }
  }
});

test('the portrait town camera fits the fountain and two shopkeepers on entry',()=>{
  const width=375,height=812;
  const camera=townCamera(TOWN_SPAWN,width,height);
  const x=point=>width/2+(point.x-camera.x)*camera.z;
  const y=point=>camera.cy+(point.y-camera.y)*camera.z;
  assert.ok((TOWN_BOUNDS.top-(camera.y-height/(2*camera.z)))*camera.z<height*.08);
  assert.ok(x({x:TOWN_FOUNTAIN.x-TOWN_FOUNTAIN.rx})>0&&x({x:TOWN_FOUNTAIN.x+TOWN_FOUNTAIN.rx})<width,'the whole fountain is on screen');
  // Clear of the top HUD (~130px) and the bottom bar (~120px).
  const shops=TOWN_NPCS.filter(n=>['arms','potions','forge','pets'].includes(n.id)&&x(n)>20&&x(n)<width-20&&y(n)>130&&y(n)<height-120);
  assert.ok(shops.length>=2,`only ${shops.map(n=>n.id)} on screen`);
});

test('the portrait town camera keeps the island underside to a sliver at the south rim',()=>{
  for(const [width,height] of [[375,812],[390,664],[430,932]]){
    const camera=townCamera({x:565,y:560},width,height);
    const underside=(camera.y+height/(2*camera.z)-TOWN_BOUNDS.bottom)*camera.z;
    assert.ok(underside<=PORTRAIT_UNDERSIDE+1,`${width}x${height}: ${Math.round(underside)}px under the rim`);
  }
});

test('meadow monsters patrol their own habitats while the southern entrance stays clear', () => {
  const run = new Run(() => .5);
  run.enterMeadow();
  const resident = run.enemies.find(enemy=>enemy.habitat==='slime');
  const start = {...resident.home};
  let furthest=0;
  for(let i=0;i<120;i++){
    run.update(.05);
    furthest=Math.max(furthest,Math.hypot(resident.x-start.x,resident.y-start.y));
  }
  assert.ok(furthest>20&&furthest<65);
  assert.ok(isInArena(resident,resident.r,run.fieldPolygon()));
  assert.equal(run.p.hp,run.maxHp);
  Object.assign(resident,{x:start.x+390,y:start.y});
  run.update(.05);
  assert.equal(resident.returning,true);
  assert.ok(resident.x<start.x+390);
});

test('twilight gate checks level, keeps forest progress on reload, and returns near the meadow gate',async()=>{
  const {FOREST_HUNT_TARGET,FOREST_LEVEL,FOREST_MEADOW_GATE,MEADOW_FOREST_GATE,MEADOW_FOREST_RETURN}=await import('../src/twilight.js');
  const run=new Run(()=>.5,{job:'knight'});
  run.enterMeadow();
  run.questStep=QUEST_STEPS.findIndex(step=>step.id==='forest-hunt');
  run.level=FOREST_LEVEL-1;
  assert.ok(isInArena(MEADOW_FOREST_GATE,20,luminaField('meadow').polygon));
  assert.ok(isInArena(FOREST_MEADOW_GATE,20,luminaField('forest').polygon));
  Object.assign(run.p,MEADOW_FOREST_GATE);
  assert.equal(run.crossOutdoorGate(),'locked');
  run.level=FOREST_LEVEL;
  assert.equal(run.crossOutdoorGate(),'stage-boss');
  const guardian=run.enemies.find(enemy=>enemy.outdoorBoss);
  assert.ok(guardian);
  assert.equal(run.crossOutdoorGate(),'stage-boss');
  assert.equal(run.enemies.filter(enemy=>enemy.outdoorBoss).length,1);
  run.hit(guardian,guardian.hp+1);
  assert.equal(run.crossOutdoorGate(),'forest');
  assert.equal(run.stage,11);
  assert.equal(run.enemies.length,22);
  for(const enemy of run.enemies.slice(0,FOREST_HUNT_TARGET))run.hit(enemy,enemy.hp+1);
  assert.equal(QUEST_STEPS[run.questStep].id,'valley-hunt');
  assert.equal(run.meadowKills,0);
  const restored=Run.restore(run.serialize(),()=>.5);
  assert.equal(restored.outdoorRegion,'forest');
  assert.equal(restored.forestKills,FOREST_HUNT_TARGET);
  assert.equal(QUEST_STEPS[restored.questStep].id,'valley-hunt');
  Object.assign(restored.p,FOREST_MEADOW_GATE);
  assert.equal(restored.crossOutdoorGate(),'meadow');
  assert.deepEqual({x:restored.p.x,y:restored.p.y},MEADOW_FOREST_RETURN);
  assert.equal(restored.crossOutdoorGate(),null);
});

test('twilight landmarks heal on cooldown and the temple guardian pays out once',async()=>{
  const {FOREST_LANDMARKS,FOREST_SPRING_COOLDOWN}=await import('../src/twilight.js');
  const [spring,ruins]=FOREST_LANDMARKS;
  const run=new Run(()=>.5,{job:'knight'});
  run.enterOutdoor('forest',spring);
  assert.equal(run.nearFieldMark().id,spring.id);
  run.p.hp=25;
  assert.equal(run.interactField().id,spring.id);
  assert.equal(run.p.hp,run.maxHp);
  assert.equal(run.interactField().remaining,FOREST_SPRING_COOLDOWN);
  const resumed=Run.restore(run.serialize(),()=>.5);
  assert.equal(resumed.interactField().remaining,FOREST_SPRING_COOLDOWN);
  resumed.t+=FOREST_SPRING_COOLDOWN;
  resumed.p.hp=10;
  assert.equal(resumed.interactField().id,spring.id);
  Object.assign(resumed.p,{x:ruins.x,y:ruins.y});
  assert.equal(resumed.interactField().id,ruins.id);
  assert.equal(resumed.interactField(),null);
  const guardian=resumed.enemies.find(enemy=>enemy.forestGuardian);
  const luck=resumed.supplies.luck;
  resumed.hit(guardian,guardian.hp+1);
  assert.equal(resumed.supplies.luck,luck+1);
  assert.equal(resumed.fieldClaims[ruins.id],true);
  resumed.hit(guardian,guardian.hp+1);
  assert.equal(resumed.supplies.luck,luck+1);
  const cleared=Run.restore(resumed.serialize(),()=>.5);
  assert.equal(cleared.interactField(),null);
});

test('the bone valley route opens at level 21 and resumes with its own hunt and population',async()=>{
  const {VALLEY,VALLEY_LEVEL,VALLEY_HUNT_TARGET,FOREST_VALLEY_GATE,FOREST_VALLEY_RETURN,VALLEY_FOREST_GATE}=await import('../src/bone-valley.js');
  const run=new Run(()=>.5,{job:'knight'});
  run.enterOutdoor('forest',FOREST_VALLEY_GATE);
  assert.ok(isInArena(FOREST_VALLEY_GATE,20,luminaField('forest').polygon)&&isInArena(VALLEY_FOREST_GATE,20,luminaField('valley').polygon));
  run.level=VALLEY_LEVEL-1;
  assert.equal(run.crossOutdoorGate(),'locked');
  run.level=VALLEY_LEVEL;
  run.questStep=QUEST_STEPS.findIndex(step=>step.id==='valley-hunt');
  assert.equal(run.crossOutdoorGate(),'stage-boss');
  const guardian=run.enemies.find(enemy=>enemy.outdoorBoss);
  assert.ok(guardian);
  assert.equal(run.crossOutdoorGate(),'stage-boss');
  assert.equal(run.enemies.filter(enemy=>enemy.outdoorBoss).length,1);
  run.hit(guardian,guardian.hp+1);
  assert.equal(run.crossOutdoorGate(),'valley');
  assert.equal(run.stage,VALLEY.stage);
  assert.equal(run.enemies.length,VALLEY.habitats.reduce((total,habitat)=>total+habitat.count,0));
  assert.equal(run.enemies.length,36);
  for(const enemy of run.enemies.slice(0,VALLEY_HUNT_TARGET))run.hit(enemy,enemy.hp+1);
  assert.equal(run.questStep,QUEST_STEPS.length);
  const restored=Run.restore(run.serialize(),()=>.5);
  assert.equal(restored.outdoorRegion,'valley');
  assert.equal(restored.valleyKills,VALLEY_HUNT_TARGET);
  assert.equal(restored.forestKills,0);
  assert.equal(restored.questStep,QUEST_STEPS.length);
  Object.assign(restored.p,VALLEY_FOREST_GATE);
  assert.equal(restored.crossOutdoorGate(),'forest');
  assert.deepEqual({x:restored.p.x,y:restored.p.y},FOREST_VALLEY_RETURN);
  assert.equal(restored.crossOutdoorGate(),null);
});

test('upper Bone Valley offers faster farming from level 28 to the level 30 camp gate',()=>{
  const run=new Run(()=>.5,{job:'gunner'});
  run.enterOutdoor('valley');
  run.level=28;run.need=xpNeed(28);run.xp=Math.round(run.need*.66);
  const upper=enemy=>enemy.hp>0&&['valley-constructs','valley-amber-pass'].includes(enemy.habitat);
  const first=run.enemies.find(upper);
  run.hit(first,first.hp+1);
  assert.equal(run.gems[0].value,30);
  assert.equal(run.meadowRespawns.get(first.meadowSlot),run.t+12);
  run.xp+=run.gems.pop().value;run.checkLevel();
  // Smaller packs take up to 18 waves to provide the previous ten waves' kill budget.
  for(let wave=0;wave<18&&run.level<30;wave++){
    for(const enemy of run.enemies.filter(upper))run.hit(enemy,enemy.hp+1);
    run.xp+=run.gems.reduce((sum,gem)=>sum+gem.value,0);run.gems=[];
    run.checkLevel();
    run.t+=12;run.spawnMeadow();
  }
  assert.equal(run.level,30);
  const gate=outdoorGates('valley').find(g=>g.to==='camp-fern');
  Object.assign(run.p,gate);
  assert.equal(run.crossOutdoorGate(),'towers');
});

test('four tower trials block the valley exit until cleared and activated',()=>{
 const run=new Run(()=>.5,{job:'gunner'});
 run.level=30;run.need=xpNeed(30);
 run.enterOutdoor('valley');
 const gate=outdoorGates('valley').find(g=>g.to==='camp-fern');
 Object.assign(run.p,gate);assert.equal(run.crossOutdoorGate(),'towers');
 for(const [i,tower] of VALLEY_TOWERS.entries()){
  assert.ok(isInArena(tower,20,run.fieldPolygon()));
  Object.assign(run.p,tower);
  if(i===0){run.level=22;assert.equal(run.interactField().id,'valley-level');run.level=30;}
  assert.equal(run.interactField().id,'valley-guard-start');
  const guards=run.enemies.filter(e=>e.valleyTrial===tower.id);
  assert.equal(guards.length,3);assert.ok(guards.every(e=>e.trialLevel===tower.level));
  assert.equal(run.interactField(),null);
  for(const guard of guards)run.hit(guard,guard.hp+1);
  assert.equal(run.valleyMarkStatus(tower),'ready');
  assert.equal(run.valleyTowersLit(),i);
  assert.equal(run.interactField().id,'valley-tower-lit');
 }
 const restored=Run.restore(run.serialize());
 assert.equal(restored.valleyTowersLit(),4);
 Object.assign(restored.p,gate);
 assert.equal(restored.crossOutdoorGate(),'stage-boss');
  const guardian=restored.enemies.find(enemy=>enemy.outdoorBoss);
  assert.ok(guardian);
  assert.equal(restored.crossOutdoorGate(),'stage-boss');
  assert.equal(restored.enemies.filter(enemy=>enemy.outdoorBoss).length,1);
  restored.hit(guardian,guardian.hp+1);
  assert.equal(restored.crossOutdoorGate(),'camp-fern');
 restored.enterOutdoor('valley',gate);
 restored.fieldClaims={};
 assert.equal(restored.crossOutdoorGate(),'camp-fern','players who already reached the camp can still travel');
});

test('lighting all three torches unlocks a one-time amber golem challenge with a progression reward',()=>{
 const run=new Run(()=>.5,{job:'gunner'});
 run.level=28;run.need=xpNeed(28);run.xp=Math.round(run.need*.66);
 run.enterOutdoor('valley');
 Object.assign(run.p,VALLEY_AMBER_EVENT);
 assert.equal(run.interactField(),null);
 for(const torch of VALLEY_TORCHES){
  Object.assign(run.p,torch);assert.equal(run.interactField().id,'valley-torch');
 }
 Object.assign(run.p,VALLEY_AMBER_EVENT);
 assert.equal(run.interactField().id,'valley-amber-start');
 const boss=run.enemies.find(e=>e.valleyTrial===VALLEY_AMBER_EVENT.id);
 const potion=run.supplies.potion;
 run.hit(boss,boss.hp+1);run.checkLevel();
 assert.ok(run.level>=30);
 assert.equal(run.supplies.potion,potion+10);
 const restored=Run.restore(run.serialize());
 Object.assign(restored.p,VALLEY_AMBER_EVENT);assert.equal(restored.interactField(),null);
 assert.equal(restored.supplies.potion,potion+10);
});

test('outdoor monsters pause between fixed destinations and stagger the start of their patrol',()=>{
  const run=new Run(()=>.5);
  const a={id:0,x:0,y:0,r:12,home:{x:0,y:0},aggro:100,speed:90};
  const b={...a,id:10};
  for(const e of [a,b])assert.equal(run.stepHabitatPatrol(e,.05,300),true);
  run.t=.4;
  run.stepHabitatPatrol(a,.05,300);
  run.stepHabitatPatrol(b,.05,300);
  assert.ok(a.patrol.target);
  assert.equal(b.patrol.target,null);
  const destination=a.patrol.target;
  run.t=.45;
  run.stepHabitatPatrol(a,.05,300);
  assert.equal(a.patrol.target,destination);
  Object.assign(a,destination);
  run.stepHabitatPatrol(a,.05,300);
  assert.equal(a.patrol.target,null);
  run.t+=.3;
  run.stepHabitatPatrol(a,.05,300);
  assert.equal(a.x,destination.x);
  assert.equal(a.y,destination.y);
  assert.equal(run.stepHabitatPatrol(a,.05,30),false);
  assert.equal(a.patrol,null);
});
