import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';

test('manual combat waits for attack and skill input and does not send the pet',()=>{
 const run=new Run(()=>.5,{job:'knight'});
 run.enterMeadow({x:0,y:0});
 run.enemies=[];
 run.addEnemy('slime');
 const target=run.enemies[0];
 Object.assign(target,{x:30,y:0,hp:5000,max:5000,speed:0,cd:99});
 run.skills.whirl=1;
 run.slots=['whirl'];
 run.pets=['chick'];
 run.petId='chick';
 run.petPos={x:25,y:0};
 for(let i=0;i<10;i++)run.update(.05,{x:0,y:0},false);
 assert.equal(target.hp,5000);
 assert.equal(run.petPos.x,25);
 assert.equal(run.cooldowns.whirl,0);
 run.update(.05,{x:0,y:0,attack:true},false);
 assert.ok(target.hp<5000);
 assert.equal(run.castEquipped('whirl',undefined,true),true);
 assert.equal(run.castEquipped('whirl',undefined,true),false);
 run.clearAutoCombat();
 assert.equal(run.zones.length,0);
 assert.equal(run.shots.some(shot=>shot.friendly),false);
});
