// Only ordinary combat may advance without player input. World boss rounds use relay time.
export function canBackgroundFarm(run,auto,temporary=false){
  return (auto||temporary)&&run.state==='playing'&&!run.inTown&&!run.rift&&!run.riftReward&&
    ['meadow','farm','challenge'].includes(run.mode);
}

export function pendingFarmCheckpoint(now,pendingSeconds){
  return now-Math.max(0,Math.round(pendingSeconds*1000));
}

export function stepBackgroundFarm(run,dt){
  run.reviveOnDefeat=true;
  if(!run.magnetLimited()&&run.magnetClock<=0&&run.gems.length>=8)run.magnet();
  run.update(dt,run.autoInput());
}
