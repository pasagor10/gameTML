import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';
import {drawSkillEffect,drawZone,drawShot} from '../src/skill-fx.js';

test('ascended casts carry their visual identity without changing damage or cooldown scheduling',()=>{
 for(const [job,id] of [['knight','heavensword'],['knight','dragonstorm'],['knight','worldsplitter'],['mage','starfall'],['mage','singularity'],['mage','divinenova'],['gunner','orbital'],['gunner','annihilation'],['gunner','railgun']]){
  const r=new Run(()=>.5,{job});r.level=80;r.enemies=[];r.spawn=999;r.attack=999;r.skills[id]=1;r.slots=[id];r.addEnemy('boss',100,0);r.enemies[0].hp=r.enemies[0].max=1e9;
  r.selectTarget(r.enemies[0].id);
  r.castSkills(1,[id],1);
  for(const delayed of [...r.delayed])delayed.fn();
  assert.ok([...r.effects,...r.zones,...r.shots].some(f=>f.skill===id),id);
  assert.equal(r.skillPoints,0);assert.equal(r.skills[id],1);
 }
});
test('all enhanced rendering paths keep canvas state balanced with finite geometry at effect endpoints',()=>{
 let depth=0;const state={globalAlpha:1};const gradient={addColorStop(){}};
 const c=new Proxy({}, {get(_target,key){if(key in state)return state[key];if(key==='save')return()=>depth++;if(key==='restore')return()=>{assert.ok(depth>0);depth--;};if(key==='createLinearGradient'||key==='createRadialGradient')return(...args)=>{assert.ok(args.every(Number.isFinite));return gradient;};return(...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),String(key));if(key==='arc')assert.ok(args[2]>=0);if(key==='ellipse')assert.ok(args[2]>=0&&args[3]>=0);};},set(_target,key,value){if(typeof value==='number')assert.ok(Number.isFinite(value),String(key));state[key]=value;return true;}});
 for(const life of [0,.5,1]){
  for(const kind of ['blade','meteor','nova','explosion','dashline','arcane'])for(const skill of [null,'heavensword','orbital','divinenova','worldsplitter','railgun'])assert.ok(drawSkillEffect(c,{kind,skill,x:0,y:0,tx:200,ty:80,r:140,width:40,lv:5,life,max:1},2));
  for(const kind of ['whirl','vortex','blizzard'])drawZone(c,{kind,x:0,y:0,r:180,lv:5,life,max:1,skill:'dragonstorm'},2);
  for(const style of ['bullet','pellet','drone','crescent','rocket'])assert.ok(drawShot(c,{style,x:0,y:0,vx:100,vy:10,lv:5,life,max:1},2));
 }
 assert.equal(depth,0);
});
