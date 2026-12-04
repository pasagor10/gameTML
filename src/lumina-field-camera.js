import {explorationZoom} from './arena.js';

const clamp=(value,min,max)=>min>max?(min+max)/2:Math.max(min,Math.min(max,value));

export function luminaFieldCamera(map,player,width,height,baseZoom){
  const portrait=width<700;
  const z=portrait?explorationZoom(width,height,660,1460,.52):explorationZoom(width,height,2040,1350,baseZoom*.86);
  const cy=height/2+35,halfW=width/(2*z);
  const {left,right,top,bottom}=map.bounds;
  const nearSpawn=Math.max(0,1-Math.hypot(player.x-map.spawn.x,player.y-map.spawn.y)/770);
  const gate=map.portals.find(portal=>Math.hypot(portal.position.x-player.x,portal.position.y-player.y)<570);
  const gateFocus=portrait?gate?.position:null;
  const gateWeight=gateFocus?.x!==undefined ? .36*(1-Math.hypot(player.x-gateFocus.x,player.y-gateFocus.y)/570) : 0;
  const west=map.id==='meadow'&&!portrait;
  const followX=player.x+(portrait?91:west?-395:0)*nearSpawn;
  const followY=player.y+(portrait?28:west?219:0)*nearSpawn;
  const marginX=portrait?105:235,marginTop=portrait?72:170,marginBottom=portrait?158:265;
  return {
    z,cy,
    x:clamp(followX+(gateFocus?(gateFocus.x-player.x)*gateWeight:0),left+halfW-marginX,right-halfW+marginX),
    y:clamp(followY+(gateFocus?((gateFocus.y+86)-player.y)*gateWeight:0),
      top+cy/z-marginTop,bottom-(height-cy)/z+marginBottom),
  };
}
