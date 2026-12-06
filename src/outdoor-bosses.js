import {WORLD_MAPS} from './world.js';

// Field identity selects the art; these definitions supply names and combat moves.
const guardians={
 meadow:['ราชินีหนามทุ่งเขียว','slam','dash'],
 forest:['ราชันรากไม้สนธยา','summon','nova'],
 valley:['ไททันกระดูกอำพัน','dash','meteor'],
 fern:['ผู้พิทักษ์เฟิร์นโบราณ','summon','slam'],
 amber:['โกเลมยอดผาอำพัน','slam','meteor'],
 mist:['อสูรบึงหมอกเงิน','summon','nova'],
 snow:['อัศวินพายุหิมะ','dash','meteor'],
 glacier:['มังกรธารน้ำแข็ง','nova','meteor'],
 thunder:['พญาวิหคอัสนี','dash','meteor'],
 cinder:['จิ้งจอกเพลิงเถ้าถ่าน','dash','summon'],
 magma:['ยักษ์แมกมาคำราม','slam','meteor'],
 ruins:['จักรพรรดิแห่งนครเถ้าร้าง','nova','summon'],
 lotus:['จ้าวบึงบัวจันทรา','nova','summon'],
 prism:['ไททันผลึกดารา','meteor','slam'],
 crown:[WORLD_MAPS.crown.boss.name,'dash','meteor'],
};
export const outdoorBossClaim=id=>`outdoor-boss:${id}`;
export const CROWN_BOSS_MARK={id:'outdoor-boss-crown',...WORLD_MAPS.crown.boss.position,label:'ท้าทายมังกรยอดฟ้า'};
export function outdoorBossFor(id){
 const row=guardians[id];
 if(row){
  const [name,...moves]=row;
  return {name,moves};
 }
 return null;
}
