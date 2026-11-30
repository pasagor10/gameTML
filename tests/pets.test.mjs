import test from 'node:test';import assert from 'node:assert/strict';import {Run} from '../src/model.js';import {PITY,eggPrice,PET_PRICE} from '../src/pets.js';
let seed=11;const rng=()=>((seed=(seed*16807)%2147483647)/2147483647);
test('magnet is free early, then 10 charges at stage 4 and one per new stage, carried over',()=>{
  const r=new Run(()=>.5);r.state='playing';assert.ok(!r.magnetLimited());assert.ok(r.magnet());r.magnetClock=0;
  r.cleared.normal=3;assert.ok(r.startChallenge(4));assert.ok(r.magnetLimited());assert.equal(r.magnetCharges,10);
  for(let i=0;i<4;i++){r.magnetClock=0;assert.ok(r.magnet());}assert.equal(r.magnetCharges,6);
  r.magnetClock=0;r.magnetCharges=0;assert.equal(r.magnet(),false,'out of charges');r.magnetCharges=6;
  assert.ok(r.startChallenge(4));assert.equal(r.magnetCharges,6,'retrying a stage grants nothing');
  r.cleared.normal=4;assert.ok(r.startChallenge(5));assert.equal(r.magnetCharges,7,'one more charge, unused ones carry over');
  const back=Run.restore(r.serialize(),()=>.5);assert.equal(back.magnetCharges,7,'restore does not grant again');});
test('pets: buy the chick, hatch eggs with pity, and fetch far crystals',()=>{
  const r=new Run(rng);r.state='playing';r.gold=PET_PRICE;assert.ok(r.buyPet());assert.equal(r.petId,'chick');assert.equal(r.buyPet(),false,'only once');
  r.gold=eggPrice(r.stage)*PITY;r.petPity=0;let best=0;for(let i=0;i<PITY;i++){const [o]=r.hatchEggs(1);best=Math.max(best,o.tier);if(o.tier>=4)break;}assert.ok(best>=4,'pity guarantees Legendary+');
  const out=r.hatchEggs(1)||[];assert.ok(r.gold>=0);
  r.setPet('chick');r.enemies=[];r.spawn=1e9;r.gems=[{x:r.p.x+200,y:r.p.y,value:5}];const xp=r.xp,lv=r.level;
  for(let i=0;i<200&&r.gems.length;i++)r.update(.05);assert.equal(r.gems.length,0,'the pet fetched the crystal');assert.ok(r.xp>xp||r.level>lv);
  const keep=r.stash(),fresh=new Run(rng);fresh.loadStash(keep);assert.deepEqual(fresh.pets,r.pets);assert.equal(fresh.petId,'chick');});
test('pets bite monsters and level up for gold',()=>{
  const r=new Run(()=>.5);r.state='playing';r.pets=['fox'];r.setPet('fox');r.enemies=[];r.spawn=1e9;r.attack=1e9;
  r.addEnemy('elite',120,0);const e=r.enemies[0],hp=e.hp;for(let i=0;i<60;i++){r.attack=1e9;r.update(.05);}assert.ok(e.hp<hp,'the pet hit the elite');
  const atk=r.pet().atk;r.gold=0;assert.equal(r.upgradePet('fox'),false,'needs gold');r.gold=1e9;assert.ok(r.upgradePet('fox'));assert.equal(r.petLevel('fox'),2);assert.ok(r.pet().atk>atk);
  assert.equal(r.upgradePet('cat'),false,'not owned');for(let i=0;i<20;i++)r.upgradePet('fox');assert.equal(r.petLevel('fox'),10,'capped at Lv.10');
  const back=new Run();back.loadStash(r.stash());assert.equal(back.petLevel('fox'),10);});
test('pets keep fetching crystals even with monsters next to the hero',()=>{
  const r=new Run(()=>.5);r.state='playing';r.pets=['cat'];r.setPet('cat');r.spawn=1e9;r.enemies=[];
  for(let i=0;i<4;i++){r.addEnemy('brute',60,i*1.5);const e=r.enemies[r.enemies.length-1];e.hp=e.max=1e9;e.speed=0;}
  r.gems=[{x:r.p.x+260,y:r.p.y+40,value:5},{x:r.p.x-240,y:r.p.y-60,value:5}];
  for(let i=0;i<200&&r.gems.length;i++){r.p.inv=9;r.update(.05);}assert.equal(r.gems.length,0,'both far crystals were fetched');});

test('duplicate eggs level the original pet once per duplicate, with refunds at max level',()=>{
  const r=new Run(()=>.1);
  r.supplies.egg=12;
  const first=r.hatchEggs(2,{free:true});
  assert.equal(first[0].fresh,true);
  assert.equal(first[1].lv,2);
  assert.deepEqual(r.pets,['chick']);
  assert.equal(r.gold,0);
  const more=r.hatchEggs(10,{free:true});
  assert.deepEqual(more.slice(0,8).map(result=>result.lv),[3,4,5,6,7,8,9,10]);
  assert.ok(more.slice(8).every(result=>result.refund>0));
  assert.equal(r.petLevel('chick'),10);
  assert.equal(r.supplies.egg,0);
  assert.equal(Run.restore(r.serialize()).petLevel('chick'),10);
  const before=r.gold;
  r.gold+=eggPrice(r.stage);
  const [paid]=r.hatchEggs(1);
  assert.equal(r.gold,before+paid.refund);
});
