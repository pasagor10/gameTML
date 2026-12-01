// Only ordinary combat may advance without player input. World boss rounds use relay time.
export function canBackgroundFarm(run,auto){
  return auto&&run.state==='playing'&&!run.inTown&&!run.rift&&!run.riftReward&&
    ['meadow','farm','challenge'].includes(run.mode);
}

export function pendingFarmCheckpoint(now,pendingSeconds){
  return now-Math.max(0,Math.round(pendingSeconds*1000));
}
