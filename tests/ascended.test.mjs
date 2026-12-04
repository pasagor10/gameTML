import test from 'node:test';
import assert from 'node:assert/strict';
import {Run,SKILLS,activeSlots,xpNeed} from '../src/model.js';
import {rollStock,shopTier} from '../src/shop.js';
import {REQ_LEVEL} from '../src/weapons.js';

test('slots grow 4 → 5 at Lv.40 → 6 at Lv.70, preserve old builds and charge one point per rank',()=>{
 assert.equal(activeSlots('mage',39),4);assert.equal(activeSlots('mage',40),5);
 const r=new Run(()=>.5,{job:'mage'});r.level=39;r.skillPoints=12;
 for(const id of ['meteor','vortex','nova','beam'])assert.ok(r.learn(id));
 assert.equal(activeSlots(r.job,r.level),4);assert.equal(r.learn('starfall'),false);
 const before=r.skillPoints;r.level=70;assert.equal(activeSlots(r.job,r.level),6);
 assert.ok(r.learn('starfall'));assert.equal(r.skillPoints,before-1);
 assert.deepEqual(r.slots,['meteor','vortex','nova','beam','starfall']);
 assert.equal(r.learn('orbital'),false);assert.equal(r.learn('singularity'),false);
 r.level=80;for(const id of ['singularity','divinenova','ice'])assert.ok(r.learn(id));
 assert.equal(r.slots.length,6);assert.ok(r.learn('spark'));assert.equal(r.equipSkill('spark'),false);
 const restored=Run.restore(r.serialize());assert.deepEqual(restored.slots,r.slots);assert.equal(restored.skillPoints,r.skillPoints);assert.deepEqual(restored.skills,r.skills);
});
test('ascension spends saved points and increases damage and HP without affecting earlier builds',()=>{
 const r=new Run(()=>.5,{job:'knight'});r.level=70;r.skillPoints=40;
 const hp=r.maxHp,power=r.power(),sp=r.skillPower();
 for(let i=0;i<30;i++)assert.ok(r.learn('ascension'));
 assert.equal(r.learn('ascension'),false);assert.equal(r.skillPoints,10);
 assert.equal(r.maxHp,hp+750);assert.equal(r.power(),power*2.5);assert.equal(r.skillPower(),sp*2.5);
});
test('new shop unlocks wearable tiers and upgrades old low-tier stock without a refresh fee',()=>{
 for(const lv of [1,36,45,50,55,60,70,80]){
  const stock=rollStock(lv,'gunner',()=>0);assert.ok(stock.every(o=>REQ_LEVEL[o.tier]<=lv));
  for(const kind of ['weapon','armor','helmet','ring'])assert.ok(stock.some(o=>o.kind===kind&&o.tier===shopTier(lv)));
 }
 const r=new Run(()=>.5,{job:'mage'});r.level=36;r.ensureShop();r.level=70;r.gold=1000000;
 const stock=r.ensureShop();assert.ok(stock.some(o=>o.tier===9));const i=stock.findIndex(o=>o.kind==='weapon');
 const item=r.buyGear(i);assert.equal(item.tier,9);assert.ok(r.equipItem(item.id));assert.equal(r.buyGear(i),false);
});

function ready(job,stage,seed=1){
 let n=seed;const r=new Run(()=>((n=n*16807%2147483647)/2147483647),{job});r.level=75;r.need=xpNeed(75);r.skillPoints=74;r.autoLearn();
 for(const kind of ['weapon','armor','helmet','ring']){const item=r.addItem({kind,tier:9,job:kind==='weapon'?job:null});item.plus=5;r.equipped[kind]=item.id;}
 r.applyGear();r.p.hp=r.maxHp;r.supplies.potion=30;r.setPotionAt(.65);r.cleared.normal=stage-1;r.startChallenge(stage);return r;
}
// Since v0.31 field monsters hit back, so a guardian fight can be lost: each class must win most tries, not all.
test('all classes can clear normal 6-6 and 6-7 with level 75 skills and accessible shop gear',()=>{
 for(const job of ['knight','mage','gunner'])for(const stage of [56,57]){
  const lost=[];
  for(const seed of [1,7,21]){const r=ready(job,stage,seed);for(let i=0;i<3600&&r.cleared.normal<stage&&!r.stageFailed;i++)r.update(.05,r.autoInput());if(r.cleared.normal<stage)lost.push(`seed ${seed}: ${r.mode} HP ${Math.round(r.p.hp)}`);}
  assert.ok(lost.length<=1,`${job} stage ${stage} lost ${lost.join(', ')}`);
 }
});
test('late mob relief applies only to normal world six; final boss tuning does not stack',()=>{
 for(const [stage,hard,mode,expected] of [[50,false,'challenge',1],[56,false,'challenge',.65],[57,true,'challenge',1],[56,false,'raid',1]]){
  const r=new Run();r.stage=stage;r.hard=hard;r.mode=mode;assert.equal(r.lateMobDamageScale(),expected);
 }
 const r=new Run();r.stage=60;assert.equal(r.lateMobDamageScale({damageScale:.3}),1);
});
