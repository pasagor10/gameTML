import test from 'node:test';
import assert from 'node:assert/strict';
import {canBackgroundFarm,pendingFarmCheckpoint} from '../src/background-auto.js';

test('hidden AUTO advances ordinary combat and preserves deliberate pauses and shared rounds',()=>{
 const state={state:'playing',mode:'meadow'};
 for(const mode of ['meadow','farm','challenge'])assert.equal(canBackgroundFarm({...state,mode},true),true);
 for(const changes of [{mode:'raid'},{mode:'rift'},{state:'paused'},{state:'market'},{state:'regionMap'},{inTown:true},{riftReward:{}}]){
  assert.equal(canBackgroundFarm({...state,...changes},true),false);
 }
 assert.equal(canBackgroundFarm(state,false),false);
 assert.equal(canBackgroundFarm(state,false,true),true);
 assert.equal(canBackgroundFarm({...state,state:'paused'},false,true),false);
});

test('saved checkpoint retains an unprocessed backlog without replaying completed simulation',()=>{
 const now=30000;
 assert.equal(pendingFarmCheckpoint(now,3.25),26750);
 assert.equal(pendingFarmCheckpoint(now,0),now);
 assert.equal(pendingFarmCheckpoint(now,-1),now);
});
