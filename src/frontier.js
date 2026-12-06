import {levelTier} from './loot.js';
import {outdoorLayout} from './world.js';

const fields=[
 ['fern','พงเฟิร์นโบราณ','#315e51','grove',['ภูตรากไม้','ผึ้งเฟิร์น','กิ้งก่าสีหยก']],
 ['amber','ผาอำพัน','#7b4f42','rock',['ตัวตุ่นอำพัน','เหยี่ยวผา','โกเลมอำพัน']],
 ['mist','บึงหมอกเงิน','#365363','marsh',['กบหมอก','แมลงปอเงิน','ปีศาจบึง']],
 ['snow','ช่องเขาเกล็ดหิมะ','#536981','ice',['หมาป่าหิมะ','ผีเสื้อน้ำแข็ง','ยักษ์หิมะ']],
 ['glacier','ธารน้ำแข็งคราม','#34577c','ice',['แมลงเกล็ดน้ำแข็ง','วิหคคราม','ผู้เฝ้าธาร']],
 ['thunder','ที่ราบอัสนี','#4d4d6d','spire',['เขี้ยวพายุ','ภูตสายฟ้า','เสาศิลามีชีวิต']],
 ['cinder','ป่าเถ้าถ่าน','#503b4d','grove',['หมาป่าถ่าน','มอดเพลิง','ภูตไม้ไหม้']],
 ['magma','ผาลาวาแดง','#53394c','rock',['ตะกวดลาวา','ค้างคาวเพลิง','โกเลมแมกมา']],
 ['ruins','นครเถ้าร้าง','#4b414e','spire',['นักรบเถ้า','วิญญาณลอย','ผู้เฝ้าซากนคร']],
 ['lotus','บึงบัวจันทรา','#354858','marsh',['กบบัว','ภูตกลีบบัว','จ้าวบึงจันทรา']],
 ['prism','ทุ่งผลึกดารา','#444069','spire',['หมาป่าดารา','สะเก็ดดาว','โกเลมปริซึม']],
 ['crown','ยอดฟ้าคริสตัล','#5a466c','rock',['อสูรยอดฟ้า','วิหคทอง','อัศวินคริสตัล']],
];
const fieldElements={
 fern:['earth','wind','earth'],amber:['earth','wind','earth'],mist:['dark','water','dark'],
 snow:['water','wind','water'],glacier:['water','earth','water'],thunder:['wind','holy','wind'],
 cinder:['fire','earth','fire'],magma:['fire','dark','fire'],ruins:['dark','wind','dark'],
 lotus:['earth','wind','earth'],prism:['holy','earth','holy'],crown:['holy','wind','holy'],
};
// Per-drop EXP rises with the cost of leveling through the frontier.
const frontierXp=[12,17,23,30,38,47,57,68,80,93,107,122];
// Normal loot tiers for stages 31–150, in field order (Run.lootBase).
const frontierLootBase=[2,4,5,6,7,8,9,10,11,11,12,13];
const bruteDropKinds=['armor','helmet','ring'];
export const frontierVendor=id=>outdoorLayout(id)?.landmarks[0]?.position;
export const FRONTIER_REGIONS=fields.flatMap(([id,name,ground,terrain,monsterNames],i)=>{
 const stage=31+i*10;
 const tier=Math.min(frontierLootBase[i]+1,levelTier(stage+9));
 const bruteKind=bruteDropKinds[i%bruteDropKinds.length];
 const field={id,name,stage,spotElements:fieldElements[id],spotGear:{brute:{kind:bruteKind,tier,chance:.10},spitter:{kind:'helmet',tier,chance:.12}},element:fieldElements[id][0],xpMultiplier:frontierXp[i],dropScale:3,level:i===0?30:stage,levels:`${stage}–${stage+9}`,ground,terrain,monsterNames};
 if(i%3!==0)return [field];
 const campId='camp-'+id;
 return [{id:campId,name:outdoorLayout(campId).name,stage:stage-2,level:field.level,levels:'จุดพักและเสบียง',
  ground:'#345c51',terrain:'grove',camp:true},field];
});
