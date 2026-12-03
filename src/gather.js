export const GATHER_DURATION=1.2;
export const GATHER_RESPAWN=90;
export function startGather(run,mark){
 if(run.gathering||(run.gatherAt[mark.id]??0)>run.t)return false;
 run.gathering={mark,start:run.t,end:run.t+GATHER_DURATION};
 return true;
}
export function cancelGather(run){
 if(!run.gathering)return;
 run.gathering=null;
 run.emit('gather_cancel');
}
export function stepGather(run,range){
 const active=run.gathering;
 if(!active)return;
 const {mark,end}=active;
 if(Math.hypot(run.p.x-mark.x,run.p.y-mark.y)>range){cancelGather(run);return;}
 if(run.t<end)return;
 run.gathering=null;
 run.gatherAt[mark.id]=run.t+GATHER_RESPAWN;
 const amount=1+(run.rng()<.35?1:0);
 run.materials[mark.node]=(run.materials[mark.node]??0)+amount;
 run.questEvent({type:'gather',region:mark.region,node:mark.node,amount});
 run.emit('gather_won',{name:mark.name,amount});
 run.cue('loot','rare');
}
