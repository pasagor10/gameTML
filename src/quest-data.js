import {FIELD_CONTENT,CAMP_KEEPERS} from './field-content.js';
import {OUTDOOR_REGIONS,outdoorRegion,FOREST_LANTERNS} from './twilight.js';
import {VALLEY_TOWERS,VALLEY_TORCHES} from './bone-valley.js';
import {VALLEY_HUNT_TARGET, VALLEY_NAME} from './bone-valley.js';
import {FOREST_HUNT_TARGET} from './twilight.js';
import {MEADOW_HUNT_TARGET} from './meadow.js';

export const MAIN_QUEST_TITLE = 'ตามแสงสุดท้าย';
export const GUARD_DIALOGUE = [
  'ตื่นแล้วหรือ เมื่อคืนข้าเห็นแสงตกลงไปในทุ่งหญ้าเขียว',
  'ช่วงนี้มอนสเตอร์ออกมาใกล้ถนน ช่วยจัดการพวกมันแล้วกลับมาบอกข้าที',
  'เดินผ่านประตูเมืองไปตามถนน หากเจออันตรายให้กลับมาที่นี่',
];

const guard = 'guard';
export const QUEST_STEPS = [
  {id:'meet-guard',title:'แผนที่จากนายเฝ้าประตู',text:'คุยกับนายเฝ้าประตูเมือง',giver:guard,goal:{type:'talk',npc:guard}},
  {id:'first-light',title:'แสงนอกกำแพง',text:`กำจัดมอนสเตอร์ในทุ่งหญ้าเขียว ${MEADOW_HUNT_TARGET} ตัว`,giver:guard,goal:{type:'meadow_hunt',count:MEADOW_HUNT_TARGET}},
  {id:'report-guard',title:'ข่าวจากทุ่งหญ้า',text:'กลับไปรายงานนายเฝ้าประตูเมือง',giver:guard,goal:{type:'talk',npc:guard}},
  {id:'forest-hunt',title:'เงาในป่าสนธยา',text:`กำจัดมอนสเตอร์ในป่าไม้สนธยา ${FOREST_HUNT_TARGET} ตัว`,giver:guard,goal:{type:'forest_hunt',count:FOREST_HUNT_TARGET}},
  {id:'valley-hunt',title:'รอยเท้าใต้ซากกระดูก',text:`กำจัดมอนสเตอร์ใน${VALLEY_NAME} ${VALLEY_HUNT_TARGET} ตัว`,giver:guard,goal:{type:'valley_hunt',count:VALLEY_HUNT_TARGET}},
];

const regions=['town','meadow','town','forest','valley'];
export const LEGACY_QUESTS=QUEST_STEPS.map((step,i)=>({
 ...step,kind:'main',region:regions[i],level:[1,1,1,11,21][i],turnIn:'auto',
 requires:i?[QUEST_STEPS[i-1].id]:[],
 goals:[step.goal.type==='talk'?step.goal:{type:'kill',region:regions[i],count:step.goal.count}],
 rewards:{},
}));

const kill=(region,count)=>({type:'kill',region,count});
const mark=(id,label)=>({type:'interact',mark:id,label});
const trail=(region,n=3)=>Array.from({length:n},(_,i)=>mark(`${region}-trail-${i}`,`ตามรอยแสง ${i+1}`));
const event=region=>({type:'event',event:FIELD_CONTENT[region].id,label:FIELD_CONTENT[region].name});
const gather=(region,count)=>({type:'gather',region,node:FIELD_CONTENT[region].node,count,label:FIELD_CONTENT[region].material});
const collect=(region,index,count,label)=>({type:'collect',from:outdoorRegion(region).habitats[index].id,item:FIELD_CONTENT[region].node,count,chance:.65,label});
const boss=region=>({type:'boss',region,label:`โค่นบอสแห่ง${outdoorRegion(region).name}`});
const escort=region=>({type:'escort',routeId:`${region}-escort`,label:'คุ้มกันถึงจุดหมาย'});
const talk=npc=>({type:'talk',npc});
const pay=(level,weight)=>({gold:Math.round((90+level*28)*weight),weight,potions:2});
const chapter=(id,region,level,title,text,goals,turnIn='auto',extra={})=>({
 id,kind:'main',region,level,title,text,dialogue:[text],giver:turnIn==='auto'?'guard':turnIn,turnIn,goals,rewards:{...pay(level,1.5),...extra},
});
const chapters=[
 chapter('meadow-fragment','meadow',6,'เศษผลึกในแสงแรก','หอเฝ้าลมบันทึกทิศที่แสงตกไว้ ตามรอยไปถึงรังราชินีหนาม',[mark('meadow-north-watch','อ่านบันทึกหอเฝ้าลม'),boss('meadow')]),
 chapter('forest-fragment','forest',16,'เสียงจากวิหารรากไม้','ดื่มน้ำจันทราแล้วปลุกผู้เฝ้าวิหาร พลังของเศษผลึกกำลังปลุกทั้งป่า',[mark('forest-spring','ดื่มน้ำจันทรา'),mark('forest-ruins','ปลุกผู้เฝ้าวิหาร'),boss('forest')]),
 chapter('valley-fragment','valley',25,'แสงใต้ซากกระดูก','จุดคบเพลิงให้ขบวนผ่านทาง เปิดหอพลังแล้วเผชิญไททันกระดูก',[...VALLEY_TORCHES.map(m=>mark(m.id,m.name)),...VALLEY_TOWERS.map(m=>mark(m.id,m.name)),boss('valley')]),
 chapter('camp-fern-arrive','camp-fern',29,'ทางสู่ชายแดน','ทาลารออยู่ที่ค่าย ช่วยคุ้มกันเสบียงก่อนออกตามรอยแสง',[talk('tala'),escort('camp-fern')],'tala'),
 chapter('fern-arrive','fern',31,'รอยแสงในพงเฟิร์น','ตามรอยเศษผลึกไปจนถึงผู้พิทักษ์เฟิร์น',[...trail('fern'),boss('fern')]),
 chapter('amber-fragment','amber',41,'เสียงสะท้อนในอำพัน','ขุดผลึกอำพันเพื่อตามหาเสียงที่สะท้อนมาจากยอดผา',[gather('amber',4),boss('amber')],'tala'),
 chapter('mist-fragment','mist',51,'โคมเหนือบึงหมอก','จุดโคมไล่หมอกแล้วโค่นอสูรบึง ก่อนกลับไปเล่าให้ทาลาฟัง',[event('mist'),boss('mist')],'tala'),
 chapter('camp-snow-arrive','camp-snow',59,'คืนที่พายุเข้า','บยอร์นขอให้ช่วยเฝ้าเกวียนเสบียงจนพายุผ่าน',[talk('bjorn'),event('camp-snow')]),
 chapter('snow-fragment','snow',61,'หนทางกลับจากพายุ','พานักสำรวจกลับสู่ทางหลักแล้วท้าทายอัศวินพายุหิมะ',[escort('snow'),boss('snow')]),
 chapter('glacier-fragment','glacier',71,'สิ่งที่ธารน้ำแข็งซ่อนไว้','ขุดผลึกจากธารแล้วเผชิญมังกรน้ำแข็ง',[gather('glacier',4),boss('glacier')]),
 chapter('thunder-fragment','thunder',81,'ประกายเหนือวงหิน','ชาร์จเสาล่อฟ้าแล้วเผชิญพญาวิหคอัสนี',[event('thunder'),boss('thunder')],'bjorn'),
 chapter('camp-cinder-arrive','camp-cinder',89,'ไฟที่ยังไม่ดับ','อัคนีบันทึกทางที่ไฟกำลังลามไว้ในค่าย',[talk('agni'),mark('camp-cinder-discovery-0','อ่านสมุดเดินทาง')]),
 chapter('cinder-fragment','cinder',91,'ต้นไม้ต้นสุดท้าย','ดับไฟป่าให้ทัน แล้วปราบผู้พิทักษ์แห่งเถ้าถ่าน',[event('cinder'),boss('cinder')]),
 chapter('magma-fragment','magma',101,'เหล็กที่ทนเปลวไฟ','เก็บแร่ทนไฟเพื่อให้โบลต์ตีที่บรรจุเศษผลึก',[gather('magma',5),boss('magma'),{type:'deliver',npc:'forge',item:'fireore',count:5,label:'ส่งแร่ให้โบลต์'}],'forge'),
 chapter('ruins-fragment','ruins',111,'คำเตือนของจักรพรรดิ','อ่านจารึกทั้งสามแล้วขึ้นไปเผชิญจักรพรรดิแห่งนครร้าง',[...trail('ruins'),boss('ruins')],'agni'),
 chapter('camp-lotus-arrive','camp-lotus',119,'แสงจันทร์นำทาง','จันทร์เพ็ญรู้ว่าผลึกอยู่ที่ใด อ่านบันทึกการเดินทางของนาง',[talk('chanphen'),mark('camp-lotus-discovery-0','อ่านสมุดเดินทาง')]),
 chapter('lotus-fragment','lotus',121,'เงาจันทร์ในสายน้ำ','รวบรวมกลีบบัวจากภูตแล้วปกป้องพิธีจันทร์เต็มดวง',[collect('lotus',1,4,'กลีบบัวจากภูต'),event('lotus'),boss('lotus')]),
 chapter('prism-fragment','prism',131,'เลนส์แห่งดวงดาว','ปรับเลนส์ผลึกทั้งสามจุด เส้นแสงจะชี้ไปสู่ยอดฟ้า',[...trail('prism'),boss('prism')],'chanphen'),
 chapter('crown-finale','crown',141,'นำแสงกลับบ้าน','ขึ้นระเบียงทั้งสามชั้น สู้กับมังกรยอดฟ้า แล้วนำผลึกกลับลูมินา',[...trail('crown').map((g,i)=>({...g,type:'reach',region:'crown',label:`ขึ้นระเบียงชั้น ${i+1}`})),boss('crown')],'guard',
 {title:'ผู้นำแสงกลับบ้าน',ending:['ผลึกหัวใจกลับส่องแสงเหนือกำแพงลูมินาอีกครั้ง','นายเฝ้าประตูวางแผนที่ฉบับเดิมลงเบื้องหน้าเจ้า คราวนี้ทางทุกสายมีแสงนำทางแล้ว']}),
];
const main=[...LEGACY_QUESTS.slice(0,3),chapters[0],LEGACY_QUESTS[3],chapters[1],LEGACY_QUESTS[4],...chapters.slice(2)];
export const MAIN_QUESTS=main.map((q,i)=>({...q,requires:i?[main[i-1].id]:[]}));

const sides={
 meadow:[['meadow-herbs','potions','สมุนไพรให้ร้านยา',gather('meadow',5)],['meadow-lost-bird','pets','ลูกนกหลงฝูง',escort('meadow')]],
 forest:[['forest-lanterns','inn','ตะเกียงหาย',FOREST_LANTERNS.map((p,i)=>mark(p.id,`จุดตะเกียง ${i+1}`))],['forest-bat-hide','arms','หนังค้างคาวทำเกราะ',collect('forest',0,5,'หนังค้างคาว')]],
 valley:[['valley-smelting','forge','แร่ให้เตาหลอม',gather('valley',6)],['valley-vulture-teeth','market','ของสะสมจากหุบเขา',{type:'collect',from:'valley-vultures',item:'vultureTeeth',chance:.65,count:4,label:'ฟันแร้ง'}]],
 fern:[['fern-sap-cure','tala','ยางเฟิร์นรักษาไข้',gather('fern',5)],['fern-honey','potions','น้ำผึ้งเฟิร์น',collect('fern',1,5,'น้ำผึ้งเฟิร์น')]],
 amber:[['amber-sword-grip','forge','อำพันสำหรับด้ามดาบ',gather('amber',6)],['amber-hawk-egg','tala','ไข่เหยี่ยวผา',escort('amber')]],
 mist:[['mist-bottles','inn','จดหมายในขวด',trail('mist')],['mist-fireflies','pets','แมลงปอเรืองแสง',collect('mist',1,5,'ปีกแมลงปอ')]],
 snow:[['snow-rescue','bjorn','นักสำรวจหลงทาง',escort('snow')],['snow-wolf-fur','arms','ขนหมาป่าบุเสื้อ',collect('snow',0,5,'ขนหมาป่า')]],
 glacier:[['glacier-observatory','bjorn','ทำความสะอาดหอสังเกต',trail('glacier')],['glacier-ancient-ice','potions','น้ำแข็งพันปี',gather('glacier',5)]],
 thunder:[['thunder-core','forge','แกนสายฟ้า',collect('thunder',1,5,'แกนสายฟ้า')],['thunder-rods','bjorn','ซ่อมเสาล่อฟ้า',trail('thunder')]],
 cinder:[['cinder-seed','agni','เมล็ดพันธุ์ใหม่',escort('cinder')],['cinder-ash','potions','ผงเถ้ารักษาแผล',gather('cinder',5)]],
 magma:[['magma-ancient-forge','forge','เตาหลอมโบราณ',[mark('magma-discovery-1','สำรวจเตาหลอม'),{type:'deliver',npc:'forge',item:'fireore',count:5,label:'แร่ทนไฟ'}]],['magma-egg','agni','ไข่ตะกวด',collect('magma',0,4,'ไข่ตะกวด')]],
 ruins:[['ruins-tale','inn','นิทานจากนครร้าง',trail('ruins')],['ruins-coins','market','เหรียญโบราณ',collect('ruins',0,5,'เหรียญโบราณ')]],
 lotus:[['lotus-lanterns','chanphen','โคมลอย',[...trail('lotus'),mark('lotus-discovery-2','ปล่อยโคมที่ศาลา')]],['lotus-froglet','pets','ลูกกบบัว',escort('lotus')]],
 prism:[['prism-lenses','chanphen','ปรับเลนส์',trail('prism')],['prism-weapon','forge','ผลึกดาราสำหรับอาวุธ',gather('prism',6)]],
 crown:[['crown-letter','guard','จดหมายถึงบ้าน',mark('crown-discovery-2','ชมหน้าต่างลูมินา')],['crown-light','guard','แสงที่ยังหลงเหลือ',event('crown')]],
};
for(const [region,keeper] of Object.entries(CAMP_KEEPERS)){
 sides[region]=[[`${region}-supplies`,keeper.id,'เสบียงสำหรับคนเฝ้าค่าย',event(region)]];
}
export const SIDE_QUESTS=Object.entries(sides).flatMap(([region,rows])=>rows.map(([id,giver,title,goal])=>{
 const level=outdoorRegion(region).level??outdoorRegion(region).stage;
 const goals=[goal].flat();
 const voices={
  arms:'ขอลุยด้วยได้ไหม? ไม่ได้สินะ เอาของกลับมา ข้าจะตีเกราะให้แข็งกว่าหัวเจ้า!',
  potions:'ใส่ตะกร้ามาด้วยนะ คราวก่อนมีคนยัดสมุนไพรไว้ในรองเท้า ข้าต้มไปครึ่งหม้อแล้ว',
  forge:'ถ้ามันเงาวับ เอามาให้ข้า ถ้ามันไม่เงา ข้าจะตีจนมันเงา!',
  inn:'ไปดูหน่อยเถอะ คนเมาที่โต๊ะสามเล่าเรื่องนี้มาสามคืนแล้ว ข้าอยากรู้ตอนจบเสียที',
  pets:'ค่อย ๆ เข้าไปนะ อย่าขู่มัน ถ้าเจ้าถูกขู่ตอนกินข้าว เจ้าก็หนีเหมือนกัน',
  market:'ข้าเช็กราคามาแล้ว เหลืออย่างเดียวคือต้องหาของให้ได้ก่อน',
  tala:'คนที่ค่ายรอของอยู่ ข้าเตรียมถุงไว้แล้ว คราวนี้ขอถุงที่ไม่กัดกลับนะ',
  bjorn:'จำทางกลับให้แม่น หิมะลบรอยเท้าเร็วกว่าเจ้าพูดคำว่าหนาว',
  agni:'ถ้าร้อนจนปิ้งขนมปังได้ แปลว่าเดินใกล้เกินไปแล้ว',
  chanphen:'รอให้แสงจันทร์ชี้ทาง ถ้ารอไม่ไหวก็จุดโคม ข้าไม่ถือ',
 };
 const text=voices[giver]??'ถ้าเห็นแสงจากลูมินา ฝากโบกมือให้ข้าด้วย';
 return {id,kind:'side',region,level,giver,turnIn:giver,title,text,dialogue:[text],goals,requires:id==='crown-light'?['crown-finale']:[],rewards:pay(level,1)};
}));
export const QUESTS=[...MAIN_QUESTS,...SIDE_QUESTS];

export function dailyPool(level,visited,finished){
 return OUTDOOR_REGIONS.filter(r=>visited.includes(r.id)).flatMap(region=>{
  const {id,habitats,camp,name}=region;
  const content=FIELD_CONTENT[id];
  const goals=[
   ['event','ชนะเหตุการณ์',event(id)],
   ['gather','เก็บวัตถุดิบ',gather(id,4)],
   ...habitats.map(h=>[h.id,`ล่า${h.name}`,{...kill(id,6),habitat:h.id,label:h.name}]),
   ...(!camp?[['elite','ปราบมอนสเตอร์หายาก',{type:'elite',region:id,label:content.elite}],['boss','ท้าบอส',boss(id)]]:[]),
   ...(id==='crown'&&finished?[['afterglow','แสงที่ยังหลงเหลือ',event(id)]]:[]),
  ];
  return goals.map(([token,title,goal])=>({id:`daily-${id}-${token}`,kind:'daily',region:id,level,giver:'board',turnIn:'auto',requires:[],title:`${title} · ${name}`,text:goal.label,goals:[goal],rewards:pay(level,.85)}));
 });
}

export const QUEST_UI_TEXT={
 fieldReached:'มีเรื่องให้สำรวจแล้ว ลองมองหาหมุดทอง',
 goblinSeen:'ก็อบลินขโมยทอง! ตามรอยเหรียญไป!',
 goblinEscaped:'เจ้าก็อบลินหนีไปแล้ว ทองที่ทำหล่นยังเก็บได้',
 gatherCancel:'หยุดเก็บวัตถุดิบแล้ว',
 escortStart:'เดินใกล้ผู้ร่วมทางและปราบศัตรูที่ขวางทาง',
 escortFailed:'ผู้ร่วมทางขอกลับไปตั้งหลัก',
 escortWon:'คุ้มกันถึงจุดหมายแล้ว',
 eventFailed:'เหตุการณ์จบลง ลองใหม่ได้เมื่อพื้นที่สงบ',
};
