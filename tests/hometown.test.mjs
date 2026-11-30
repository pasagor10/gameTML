import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';
import {isInArena} from '../src/arena.js';
import {QUEST_STEPS} from '../src/quests.js';
import {MEADOW_ENTRY, MEADOW_GATE, MEADOW_HUNT_TARGET, atMeadowGate} from '../src/meadow.js';
import {atTownGate, GATE_RETURN, HOME_START} from '../src/safe-town.js';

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
  assert.equal(saved.questStep, QUEST_STEPS.length);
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
  run.townGoal = {x:0,y:425};
  for (let i = 0; i < 100; i++) run.update(.05, {x:0,y:0});
  assert.equal(atTownGate(run.p), true);
  assert.equal(run.t, 0);
  assert.equal(run.enterMeadow(), true);
  assert.equal(run.inTown, false);
  assert.equal(run.canSummon(), false);
  assert.equal(run.p.x, MEADOW_ENTRY.x);
  assert.equal(isInArena(MEADOW_GATE, 25), true);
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
  assert.equal(group.length, 2);
  for (const enemy of group) run.hit(enemy, enemy.hp + 1);
  run.update(.05);
  assert.equal(run.enemies.filter(enemy => enemy.habitat==='slime'&&enemy.hp>0).length, 2);
  Object.assign(run.p, {x:20,y:100});
  const restored = Run.restore(run.serialize());
  assert.equal(restored.mode, 'meadow');
  assert.equal(restored.p.x, 20);
  assert.equal(restored.p.y, 100);
  assert.equal(restored.enemies.length, 8);
});

test('the city camera follows the hero and limits the map in view on wide screens', async () => {
  const {townCamera, TOWN_BOUNDS} = await import('../src/safe-town.js');
  for (const [width,height] of [[1280,800],[3440,1440],[390,664]]) {
    const home = townCamera(HOME_START,width,height);
    const market = townCamera({x:360,y:-185},width,height);
    assert.ok(width/home.z<TOWN_BOUNDS.right-TOWN_BOUNDS.left);
    assert.ok(height/home.z<TOWN_BOUNDS.bottom-TOWN_BOUNDS.top);
    assert.ok(market.x-home.x>400);
    // wide enough to see a good part of the town, not one house
    if (width>=1280) assert.ok(width/home.z>=1100);
    assert.ok(home.y-market.y>300);
  }
});
