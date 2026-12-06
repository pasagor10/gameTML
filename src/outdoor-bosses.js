import {WORLD_MAPS} from './world.js';

// Art stages select existing boss silhouettes independently from the combat stage.
const guardians={
 meadow:['ราชินีหนามทุ่งเขียว',1,'slam','dash'],
 forest:['ราชันรากไม้สนธยา',1,'summon','nova'],
 valley:['ไททันกระดูกอำพัน',61,'dash','meteor'],
 fern:['ผู้พิทักษ์เฟิร์นโบราณ',1,'summon','slam'],
 amber:['โกเลมยอดผาอำพัน',31,'slam','meteor'],
 mist:['อสูรบึงหมอกเงิน',71,'summon','nova'],
 snow:['อัศวินพายุหิมะ',21,'dash','meteor'],
 glacier:['มังกรธารน้ำแข็ง',51,'nova','meteor'],
 thunder:['พญาวิหคอัสนี',81,'dash','meteor'],
 cinder:['จิ้งจอกเพลิงเถ้าถ่าน',131,'dash','summon'],
 magma:['ยักษ์แมกมาคำราม',11,'slam','meteor'],
 ruins:['จักรพรรดิแห่งนครเถ้าร้าง',41,'nova','summon'],
 lotus:['จ้าวบึงบัวจันทรา',91,'nova','summon'],
 prism:['ไททันผลึกดารา',111,'meteor','slam'],
 crown:[WORLD_MAPS.crown.boss.name,141,'dash','meteor'],
};
export const outdoorBossClaim=id=>`outdoor-boss:${id}`;
export const CROWN_BOSS_MARK={id:'outdoor-boss-crown',...WORLD_MAPS.crown.boss.position,label:'ท้าทายมังกรยอดฟ้า'};
export function outdoorBossFor(id){
 const row=guardians[id];
 if(row){
  const [name,artStage,...moves]=row;
  return {name,artStage,moves};
 }
 return null;
}
