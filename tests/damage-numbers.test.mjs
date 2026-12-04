import test from 'node:test';import assert from 'node:assert/strict';
import {layoutDamageNumbers,drawDamageNumbers} from '../src/damage-numbers.js';
const hit=(value,targetId=1,life=.6)=>({kind:'number',targetId,value,x:100,y:100,life,max:.75});
test('hit stacks show the latest five per enemy, newest at the bottom, with zoom-independent spacing',()=>{
 const effects=Array.from({length:8},(_,i)=>hit(100+i));
 for(const zoom of [.3,.6,1]){const rows=layoutDamageNumbers(effects,zoom);assert.deepEqual(rows.map(r=>r.f.value),[103,104,105,106,107]);assert.ok(rows[0].y<rows.at(-1).y);assert.ok(Math.abs((rows[1].y-rows[0].y)*zoom-22)<1e-9);}
 assert.equal(layoutDamageNumbers([...effects,hit(900,2)]).length,6);
 assert.equal(layoutDamageNumbers(Array.from({length:80},(_,i)=>hit(i+10,i))).length,40);
});
test('non-damage, tiny and expired entries are ignored; layout never mutates combat effects',()=>{
 const effects=[hit(500),hit(0),hit(NaN),hit(25,1,0),{kind:'xpText',value:50}],copy=structuredClone(effects);
 assert.equal(layoutDamageNumbers(effects).length,1);assert.deepEqual(effects,copy);
 let depth=0;const ctx=new Proxy({measureText:()=>({width:200}),createLinearGradient:()=>({addColorStop(){}})},{get(o,k){if(k in o)return o[k];if(k==='save')return()=>depth++;if(k==='restore')return()=>depth--;return()=>{};},set(o,k,v){o[k]=v;return true;}});
 drawDamageNumbers(ctx,[{...hit(555555),crit:true}],.6);assert.equal(depth,0);
});
