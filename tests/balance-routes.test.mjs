import test from 'node:test';
import assert from 'node:assert/strict';
import {Run,xpNeed} from '../src/model.js';
import {createCharacterStore} from '../src/characters.js';

test('auto routes spend points on their priority and survive save and level-up',()=>{
  for(const [route,skill] of [['crit','spark'],['rapid','haste'],['power','might']]){
    const r=new Run(()=>.5,{job:'knight'});
    r.level=12;r.skillPoints=1;r.autoBuild=route;r.autoLearn();
    assert.equal(r.skills[skill],1);
    const restored=Run.restore(r.serialize(),()=>.5);
    assert.equal(restored.autoBuild,route);
    restored.xp=restored.need;
    restored.checkLevel();
    assert.equal(restored.skills[skill],2);
    assert.equal(restored.skillPoints,0);
  }
});

test('XP requirements rise faster and late-stage enemy HP scales with hero level',()=>{
  for(const [level,multiplier] of [[1,2],[21,2.5],[41,3],[150,3]]) {
    const previous=3*Math.round(4+4*level+.35*level*level);
    assert.equal(xpNeed(level),Math.round(previous*multiplier));
  }
  const r=new Run(()=>.5);
  r.stage=100;r.enemies=[];r.addEnemy('slime',200,0);
  const old=r.enemies[0].max;
  r.level=150;r.addEnemy('slime',200,0);
  assert.equal(r.enemies[1].max,old*3);
  assert.equal(Run.restore({...r.serialize(),need:1},()=>.5).need,xpNeed(150));
});

test('reset opens a fresh roster and archives the previous roster and saves',()=>{
  const data=new Map([['tilmo-save','old'],['tilmo-topup-recovery:wallet','keep']]);
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const roster=createCharacterStore(storage);
  const other=roster.create({appearance:'a'});
  roster.setItem('tilmo-save','second');
  roster.reset();
  assert.equal(roster.list().length,1);
  assert.equal(roster.getItem('tilmo-save'),null);
  assert.equal(createCharacterStore(storage).getItem('tilmo-save'),null);
  assert.equal(data.get('hero-1:tilmo-save'),'old');
  assert.equal(data.get(other+':tilmo-save'),'second');
  assert.equal(data.get('tilmo-topup-recovery:wallet'),'keep');
  assert.equal(JSON.parse([...data].find(([k])=>k.startsWith('tilmo-roster-backup:'))[1]).slots.length,2);
});


test('boss bonus crystals give less XP in the early worlds',()=>{
  const run=new Run(()=>.5);
  for(const [stage,value] of [[5,340],[10,390],[40,600]]){
    run.stage=stage;run.gems=[];
    run.dropGems({type:'boss',x:0,y:0});
    assert.equal(run.gems.find(g=>g.gold).value,value);
  }
});

test('helmet appearance mode persists without affecting equipment bonuses',()=>{
  const run=new Run(()=>.5);
  const helmet=run.addItem({kind:'helmet',tier:0});
  assert.ok(run.equipItem(helmet.id));
  const hp=run.maxHp;
  assert.equal(run.helmetLook,0);
  run.showEquippedHelmet=false;
  assert.equal(run.helmetLook,-1);
  assert.equal(run.partyState().helmet,-1);
  assert.equal(run.gearItem('helmet').id,helmet.id);
  assert.equal(run.maxHp,hp);
  const restored=Run.restore(run.serialize());
  assert.equal(restored.helmetLook,-1);
  assert.equal(restored.maxHp,hp);
  const fresh=new Run();fresh.loadStash(run.stash());
  assert.equal(fresh.helmetLook,-1);
  fresh.showEquippedHelmet=true;
  assert.equal(fresh.helmetLook,0);
});
