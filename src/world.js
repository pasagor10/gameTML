import {monsterElement} from './elements.js';
import {TOWN_RIM,TOWN_SPAWN,TOWN_GATE,GATE_RETURN} from './safe-town.js';

// Outdoor world proposal. Coordinates exposed by this module are world units.
// The outlines, routes and encounter bands belong to places, independent of combat progression.
export const WORLD_REGIONS = [
  {id:'lumina', name:'ลุ่มฟ้าลูมินา', levels:[1,30], hub:'town', fields:['meadow','forest','valley']},
  {id:'fern-ridge', name:'แนวผาเฟิร์นอำพัน', levels:[30,60], hub:'camp-fern', fields:['fern','amber','mist']},
  {id:'frost-range', name:'เทือกเขาเหมันต์', levels:[61,90], hub:'camp-snow', fields:['snow','glacier','thunder']},
  {id:'ash-marches', name:'ชายแดนเถ้าแดง', levels:[91,120], hub:'camp-cinder', fields:['cinder','magma','ruins']},
  {id:'star-reaches', name:'หมู่เกาะจันทราดารา', levels:[121,150], hub:'camp-lotus', fields:['lotus','prism','crown']},
];

// Each field specifies its own envelope, trunk road and portal bearings. Chart coordinates
// are percentages of the corresponding half-axis. A farm's final number is its road junction.
const fields = [
  {
    id:'meadow', name:'ทุ่งหญ้าเขียว', levels:[1,10], size:[7600,5400],
    outline:[[-92,-55],[-64,-88],[-7,-100],[59,-84],[94,-48],[100,10],[77,66],[30,89],[-42,96],[-86,71],[-100,18]],
    concept:'เกาะกว้างริมธาร ชั้นทุ่งดอกไม้เปิดเข้าหากังหัน แปลงนา และซากซุ้มรูน',
    effects:['stream','waterfall','windmill','butterflies'],
    trunk:[[-53,57],[-42,18],[-7,8],[23,-23],[53,-37]],
    bearings:{entry:[-78,76],exit:[82,-68]},
    roadForks:[
      {id:'meadow-north-fork',junction:2,at:[-21,-28],branches:['meadow-north-watch','north-bramble']},
      {id:'meadow-east-fork',junction:3,at:[40,-8],branches:['boar','meadow-east-stream']},
    ],
    rest:'ลานคาราวานทุ่งหญ้า', landmarks:[['กังหันลมลานนา','windmill',-42,18,1],['ซุ้มรูนหินมอส','ruin',30,-33,3],['ศิลาริมธารสายฟ้า','spring',73,14,4],['สวนสมุนไพรริมผา','garden',-70,3,1],['หอเฝ้าลม','tower',-44,-57,2]],
    landmarkIds:[null,null,'meadow-east-stream','meadow-west-garden','meadow-north-watch'],
    boss:['ผู้พิทักษ์ซุ้มทุ่งหญ้า',62,-58,4], secret:['กล่องเมล็ดพันธุ์หลังตลิ่ง',-78,-28,1],
    // 40 residents (was 65), matching MEADOW_HABITATS: sparser spots so AUTO waits on respawns.
    spots:[
      ['slime','สระสไลม์เบอร์รี','slime',1,2,-35,62,5,210,0],
      ['runner','ทุ่งกระต่ายดอกไม้','runner',2,4,-33,-10,5,235,1],
      ['bramble','ดงภูตทานตะวัน','bramble',4,6,8,39,5,250,2],
      ['north-bramble','ดงภูตระฆังม่วง','bramble',4,6,-17,-54,4,225,2],
      ['boar','ลาดหมูป่าขนหนาม','runner',6,8,45,10,4,235,3],
      ['brute','ลานโกเลมหินมอส','brute',8,10,48,-60,4,240,4],
    ],
    secondary:{
      slime:[['west-slime','สไลม์มอส','slime',4]],
      runner:[['orchid-mantis','ตั๊กแตนกล้วยไม้','runner',3]],
      'north-bramble':[['kite-moth','ผีเสื้อโคมลม','emberbat',3,'wind']],
      brute:[['storm-crab','ปูเปลือกสายฟ้า','spitter',3,'wind']],
    },
  },
  {
    id:'forest', name:'ป่าไม้สนธยา', levels:[11,20], size:[5400,6900],
    outline:[[-65,-89],[-10,-100],[54,-80],[89,-37],[99,24],[71,75],[16,100],[-50,88],[-88,43],[-98,-22]],
    concept:'ป่าแนวยาวเหนือ–ใต้ มีทางโคมเลียบสนทึบ บ่อน้ำจันทรา และวิหารใต้รากไม้',
    effects:['spring-ripples','ground-mist','fireflies','lanterns'],
    trunk:[[-40,66],[-31,39],[17,12],[-12,-21],[28,-57]],
    bearings:{entry:[-40,100],exit:[51,-90]},
    rest:'ศาลาพักริมบ่อน้ำจันทรา', landmarks:[['บ่อน้ำจันทรา','spring',-31,39,1],['วิหารรากไม้','temple',28,-57,4],['แถวสนเสาระฆัง','pine',-42,-39,3]],
    landmarkIds:['forest-spring','forest-ruins'],
    boss:['ผู้เฝ้าวิหารรากไม้',61,-57,4], secret:['หีบใต้รากสนล้ม',-67,-3,2],
    spots:[
      ['forest-bats','โพรงค้างคาวสนธยา','emberbat',11,13,-65,50,4,220,0,'dark'],
      ['forest-thorns','ดงหนามเงา','bramble',12,15,-57,17,5,230,1],
      ['forest-runners','ลานเขี้ยวราตรี','runner',14,16,50,25,5,260,2,'wind'],
      ['forest-spitters','เนินเห็ดสปอร์ม่วง','spitter',16,18,-26,-45,4,255,3],
      ['forest-guards','หุบโกเลมหินรูน','brute',18,20,53,-45,4,265,4],
    ],
  },
  {
    id:'valley', name:'หุบเขากระดูก', levels:[21,30], size:[8650,4400],
    outline:[[-100,-15],[-80,-61],[-39,-90],[24,-97],[68,-79],[96,-41],[100,13],[73,61],[30,91],[-27,95],[-75,62]],
    concept:'แนวชั้นหินกว้างตะวันตก–ตะวันออก โอบหุบทรายกลางเกาะด้วยซี่โครงยักษ์และเสาทดลองสี่ต้น',
    effects:['dust','campfire','trial-lights','portal-glow'],
    trunk:[[-66,36],[-39,20],[-7,37],[25,18],[52,-25]],
    bearings:{entry:[-99,32],exit:[96,-38],loop:[53,72]},
    rest:'เพิงพักกองคาราวาน', landmarks:[['อุโมงค์ซี่โครงยักษ์','bone',-39,20,1],['เสาทดลองสันเขา','trial',25,18,3],['ซุ้มกะโหลกคู่','skull',46,-54,4],['เสาผากระดูก','trial',-62,18,0],['เสาหุบทราย','trial',-15,16,2],['เสาผลึกอำพัน','trial',60,-10,4]],
    landmarkIds:[null,'valley-tower-ridge',null,'valley-tower-west','valley-tower-river','valley-tower-amber'],
    boss:['ผู้เฝ้าผากระดูก',75,-34,4], secret:['โกเลมอำพันหลับใหล',0,-41,2], secretId:'valley-amber-event',
    spots:[
      ['valley-scouts','แอ่งทหารโครงกระดูก','runner',21,23,-73,-10,4,240,0,'dark'],
      ['valley-vultures','ช่องแร้งผาหิน','emberbat',23,25,-45,-42,4,280,1,'wind'],
      ['valley-scorpions','ลานแมงป่องทราย','spitter',24,27,-15,59,4,265,2],
      ['valley-boars','คอหุบหมูป่าเขี้ยวศิลา','runner',26,28,25,53,4,255,3],
      ['valley-ridge','ชะง่อนแร้งสันเขา','emberbat',27,29,25,-33,4,240,3,'wind'],
      ['valley-constructs','ปลายผาโกเลมอำพัน','brute',28,30,68,11,4,295,4],
    ],
    secondary:{'valley-constructs':[['valley-amber-pass','โกเลมทางผ่านอำพัน','brute',4]]},
  },
  {
    id:'fern', name:'พงเฟิร์นโบราณ', levels:[30,40], size:[6600,5100],
    outline:[[-93,-43],[-50,-88],[13,-98],[66,-69],[96,-23],[95,34],[60,78],[7,100],[-55,91],[-96,50]],
    concept:'พัดใบเฟิร์นยักษ์ ทางคู่แยกตามแนวรากไม้ มีเรือนเพาะร้างกับหย่อมใบที่รับแสง',
    effects:['fern-sway','spores','dripping-water','portal-glow'],
    trunk:[[-57,47],[-43,5],[-12,-16],[25,2],[59,-34]],
    bearings:{entry:[-96,63],exit:[99,-32]},
    roadForks:[{id:'fern-clearing-fork',junction:3,at:[30,12],branches:['fern-2','fern-deep']}],
    rest:'ศาลาพักร่มเฟิร์น', landmarks:[['เฟิร์นยักษ์สามยอด','fern',-43,5,1],['เรือนเพาะสมุนไพรร้าง','ruin',20,-51,3]],
    boss:['ราชันรากไม้โบราณ',69,-2,4], secret:['ถุงสปอร์ในโพรงราก',-31,63,0],
    spots:[
      ['fern-0','ลานภูตรากไม้','runner',30,33,-69,18,3,255,0],
      ['fern-1','เนินผึ้งเฟิร์น','emberbat',33,36,-34,-46,4,265,1],
      ['fern-spores','แอ่งภูตสปอร์','bramble',34,37,-3,48,3,245,2],
      ['fern-2','แดดลอดลานกิ้งก่าหยก','brute',37,39,36,-30,4,270,3],
      ['fern-deep','โพรงอารักษ์รากไม้','brute',39,40,56,37,4,280,4],
    ],
  },
  {
    id:'amber', name:'ผาอำพัน', levels:[41,50], size:[7850,4000],
    outline:[[-100,2],[-80,-50],[-45,-74],[17,-88],[63,-80],[96,-46],[100,9],[78,58],[22,93],[-31,97],[-78,62]],
    concept:'ชั้นเหมืองลาดยาวพร้อมหน้าผาสีส้ม เส้นทางสลับไต่ขั้น ระบุสันผาด้วยก้อนอำพันเรืองแสง',
    effects:['dust','furnace-glow','banner','portal-glow'],
    trunk:[[-59,47],[-27,53],[-23,8],[15,-14],[57,-38]],
    bearings:{entry:[-95,52],exit:[66,-85]},
    roadForks:[{id:'amber-mining-fork',junction:2,at:[-1,10],branches:['amber-miners','amber-2']}],
    rest:'สถานีเหมืองรางเก่า', landmarks:[['ขั้นบันไดเหมืองอำพัน','quarry',-27,53,1],['แท่งอำพันผ่าซีก','geode',57,-38,4]],
    boss:['นายช่างโกเลมอำพัน',77,-22,4], secret:['รางตกรางหลังลานขนแร่',-50,-36,2],
    spots:[
      ['amber-0','โพรงตัวตุ่นอำพัน','runner',41,43,-55,11,3,250,0],
      ['amber-1','สันเหยี่ยวผา','emberbat',43,46,-34,-33,4,255,2],
      ['amber-miners','ลานภูตเฝ้าราง','spitter',44,47,8,51,3,230,2],
      ['amber-2','แอ่งโกเลมอำพัน','brute',47,49,30,-50,4,285,3],
      ['amber-deep','หน้าผาหินอำพันสีฟ้า','brute',49,50,73,26,4,280,4],
    ],
  },
  {
    id:'mist', name:'บึงหมอกเงิน', levels:[51,60], size:[6300,5550],
    outline:[[-100,-19],[-68,-64],[-17,-87],[28,-95],[71,-66],[96,-21],[100,27],[72,67],[17,94],[-41,92],[-87,63]],
    concept:'แอ่งบึงกว้างรูปหยดน้ำ ทางไม้ยกพื้นล้อมแอ่งกก มีหอระฆังนำทางเหนือทะเลหมอก',
    effects:['mist','reeds','water-ripples','lanterns'],
    trunk:[[-58,-9],[-36,31],[0,44],[30,11],[49,-43]],
    bearings:{entry:[-100,-13],exit:[66,-81],loop:[21,95]},
    roadForks:[{id:'mist-marsh-fork',junction:2,at:[12,38],branches:['mist-1','mist-2']}],
    rest:'ศาลาท่าเรือหมอก', landmarks:[['ทางไม้โค้งครึ่งวง','boardwalk',-36,31,1],['หอระฆังเหนือหมอก','tower',49,-43,4]],
    boss:['จ้าวบึงหมอกเงิน',71,-20,4], secret:['ห่อจดหมายใต้ท่าไม้',-21,-44,1],
    spots:[
      ['mist-0','ตลิ่งกบหมอก','runner',51,53,-59,28,3,205,0],
      ['mist-reeds','รังภูตกกเงิน','bramble',52,54,-25,64,4,225,1],
      ['mist-1','ลานแมลงปอเงิน','emberbat',54,56,12,63,3,230,2],
      ['mist-2','แอ่งปีศาจบึง','brute',56,59,52,31,4,265,3],
      ['mist-deep','บ่อน้ำวนใต้ระฆัง','spitter',59,60,49,-67,4,235,4],
    ],
  },
  {
    id:'snow', name:'ช่องเขาเกล็ดหิมะ', levels:[61,70], size:[4880,7670],
    outline:[[-84,-63],[-48,-94],[5,-100],[62,-73],[94,-36],[99,22],[77,68],[32,97],[-26,100],[-70,71],[-97,22]],
    concept:'ช่องเขาแคบแนวตั้ง ถนนซิกแซกขึ้นแนวสนหิมะ มีซุ้มเขี้ยวน้ำแข็งกับกระท่อมหลังคาสูง',
    effects:['snowfall','snowdrift','banner','portal-glow'],
    trunk:[[-24,72],[-47,42],[15,13],[-18,-19],[31,-59]],
    bearings:{entry:[-34,100],exit:[39,-92]},
    rest:'กระท่อมหลบลมช่องเขา', landmarks:[['ซุ้มเขี้ยวน้ำแข็ง','ice-arch',-47,42,1],['ประภาคารสนหิมะ','tower',31,-59,4]],
    boss:['ยักษ์เฝ้าช่องเขา',47,-70,4], secret:['ถุงเสบียงใต้กองหิมะ',-59,-13,3],
    spots:[
      ['snow-0','รอยเท้าฝูงหมาป่าหิมะ','runner',61,63,9,57,3,255,0],
      ['snow-1','หน้าผาผีเสื้อน้ำแข็ง','emberbat',64,66,-63,18,4,225,1],
      ['snow-pines','ต้นสนภูตผลึก','bramble',65,67,47,10,3,270,2],
      ['snow-2','แอ่งยักษ์หิมะ','brute',67,69,-28,-48,4,260,3],
      ['snow-deep','โถงหิมะเหนือแนวเมฆ','brute',69,70,50,-38,4,285,4],
    ],
  },
  {
    id:'glacier', name:'ธารน้ำแข็งคราม', levels:[71,80], size:[6850,4750],
    outline:[[-100,12],[-80,-32],[-43,-72],[1,-96],[53,-89],[90,-55],[100,-5],[77,43],[33,80],[-18,98],[-66,78]],
    concept:'ลิ้นธารน้ำแข็งตัดทแยง เดินขนานรอยแยกคราม มีสะพานหินเหนือชั้นน้ำแข็งและลานฟอสซิล',
    effects:['ice-dust','water-under-ice','crystal-glint','portal-glow'],
    trunk:[[-55,49],[-31,24],[3,4],[32,-8],[55,-44]],
    bearings:{entry:[-87,75],exit:[89,-69]},
    rest:'เพิงชั่งน้ำแข็ง', landmarks:[['สะพานเหนือรอยแยกคราม','ice-bridge',-31,24,1],['เสาฟอสซิลฝังธาร','fossil',29,-56,3]],
    boss:['ผู้เฝ้ารอยแยกคราม',73,-20,4], secret:['หินจารึกใต้ฟองอากาศ',-12,53,2],
    spots:[
      ['glacier-0','พื้นแมลงเกล็ดน้ำแข็ง','runner',71,73,-61,19,3,240,0],
      ['glacier-1','ขอบธารวิหคคราม','emberbat',74,76,-28,-37,4,280,1],
      ['glacier-cracks','รอยแยกสปอร์เย็น','spitter',75,77,17,46,3,255,2],
      ['glacier-2','บ่าธารผู้เฝ้าน้ำแข็ง','brute',77,79,44,14,4,265,3],
      ['glacier-deep','โถงศิลาจมใต้ธาร','brute',79,80,57,-67,4,260,4],
    ],
  },
  {
    id:'thunder', name:'ที่ราบอัสนี', levels:[81,90], size:[7500,4200],
    outline:[[-96,-55],[-49,-85],[16,-94],[71,-72],[99,-26],[92,29],[57,74],[-5,94],[-66,84],[-100,36]],
    concept:'โต๊ะหินแบนกว้าง มีถนนรูปซี่ฟันพายุเชื่อมเสาล่อฟ้าและสถานีหลบฝน',
    effects:['lightning','rain','weather-flags','portal-glow'],
    trunk:[[-60,-22],[-33,21],[-5,-14],[24,19],[63,9]],
    bearings:{entry:[-100,-54],exit:[100,25],loop:[8,-96]},
    rest:'สถานีหลบพายุหิน', landmarks:[['เสาล่อฟ้าสามง่าม','coil',-33,21,1],['วงอักขระฟ้าร้อง','sigil',24,19,3]],
    boss:['จ้าวพายุเหนือรอยแยก',74,-40,4], secret:['หีบสายล่อฟ้าที่ขาด',-29,-52,2],
    spots:[
      ['thunder-0','เลนเขี้ยวพายุ','runner',81,83,-59,31,3,270,0],
      ['thunder-1','แนวภูตสายฟ้า','emberbat',84,86,-3,43,4,255,1],
      ['thunder-coil','พงผลึกคายประจุ','spitter',85,87,12,-42,3,230,2],
      ['thunder-2','เสาศิลามีชีวิต','brute',87,89,36,49,4,285,3],
      ['thunder-deep','ปลายแนวล่อฟ้าทอง','brute',89,90,64,36,4,250,4],
    ],
  },
  {
    id:'cinder', name:'ป่าเถ้าถ่าน', levels:[91,100], size:[6250,5350],
    outline:[[-99,-28],[-62,-79],[-15,-97],[39,-80],[80,-48],[100,2],[95,49],[54,82],[-6,98],[-60,84],[-97,39]],
    concept:'ป่าต้นดำทรงกลมรอบลานไหม้กลางเกาะ ถนนอ้อมแอ่งเถ้า จดทิศด้วยสนคู่และกองคาราวาน',
    effects:['ash','embers','smoke','portal-glow'],
    trunk:[[-57,42],[-41,-2],[-14,-35],[28,-29],[62,15]],
    bearings:{entry:[-80,80],exit:[98,21]},
    rest:'ฐานคาราวานใต้สนดำ', landmarks:[['สนไหม้คู่','charred-tree',-41,-2,1],['เสาเกวียนถ่าน','caravan',28,-29,3]],
    boss:['ภูตเถ้าใต้สนดำ',61,-31,4], secret:['ตะเกียงฝังเถ้า',-26,48,0],
    spots:[
      ['cinder-0','คอกหมาป่าถ่าน','runner',91,93,-66,12,3,245,0],
      ['cinder-1','รุกขชาติมอดเพลิง','emberbat',94,96,-35,-58,4,250,1],
      ['cinder-ash','แอ่งเถ้าพ่นควัน','spitter',95,97,6,-64,3,275,2],
      ['cinder-2','ดงภูตไม้ไหม้','brute',97,99,25,27,4,290,3],
      ['cinder-deep','โพรงถ่านคุแดง','brute',99,100,67,43,4,265,4],
    ],
  },
  {
    id:'magma', name:'ผาลาวาแดง', levels:[101,110], size:[8410,4050],
    outline:[[-100,-8],[-83,-57],[-42,-80],[14,-87],[67,-73],[95,-38],[100,16],[72,61],[22,89],[-35,98],[-77,58]],
    concept:'สองชั้นหินบะซอลต์ขนานสายลาวา ทางเดินหักเหลี่ยมสลับข้ามคอผา มองเห็นน้ำตกลาวาจากขอบใต้',
    effects:['lava-flow','lava-fall','steam','embers'],
    trunk:[[-62,29],[-23,46],[-6,3],[32,-20],[59,-38]],
    bearings:{entry:[-95,47],exit:[82,-66]},
    rest:'เพิงตีเหล็กริมบะซอลต์', landmarks:[['แท่นบะซอลต์หกเหลี่ยม','basalt',-23,46,1],['สะพานดำเหนือสายลาวา','lava-bridge',32,-20,3]],
    boss:['โกเลมแกนแมกมา',74,-17,4], secret:['แผ่นแม่พิมพ์หลังเตาลาวา',-32,-43,2],
    spots:[
      ['magma-0','ชายฝั่งตะกวดลาวา','runner',101,103,-54,-11,3,280,0],
      ['magma-1','ฝูงค้างคาวเพลิง','emberbat',104,106,-13,61,4,235,1],
      ['magma-vents','ลานปากปล่องภูตไฟ','spitter',105,107,5,-37,3,265,2],
      ['magma-2','ชั้นหล่อโกเลมแมกมา','brute',107,109,39,22,4,280,3],
      ['magma-deep','คอลาวาเพลิงขาว','brute',109,110,52,-62,4,230,4],
    ],
  },
  {
    id:'ruins', name:'นครเถ้าร้าง', levels:[111,120], size:[6200,5400],
    outline:[[-96,-45],[-63,-79],[-9,-98],[57,-84],[93,-51],[100,-1],[95,50],[63,80],[5,91],[-62,81],[-100,41]],
    concept:'ฐานนครทรงตัดมุม ถนนหักมุมตามกริดเก่า ซุ้มคู่แยกย่านกำแพงกับสวนรูปปั้น',
    effects:['ash','torn-banners','crystal-glint','portal-glow'],
    trunk:[[-53,53],[-50,15],[-12,15],[-12,-35],[50,-35]],
    bearings:{entry:[-82,75],exit:[90,-62],loop:[69,65]},
    rest:'จัตุรัสบ่อน้ำร้าง', landmarks:[['ประตูแฝดนครเก่า','ruin-gate',-50,15,1],['หอประติมากรรมแตก','statue',50,-35,4]],
    boss:['ผู้เฝ้าซากนครเถ้า',65,-61,4], secret:['ตราเมืองใต้พื้นลายดาว',-53,-54,3],
    spots:[
      ['ruins-0','ตรอกนักรบเถ้า','runner',111,113,-68,30,3,245,0],
      ['ruins-1','อาเขตวิญญาณลอย','emberbat',114,116,-43,-29,4,275,1],
      ['ruins-courtyard','ลานกองทหารหิน','spitter',115,117,14,51,3,250,2],
      ['ruins-2','กำแพงผู้เฝ้าซากนคร','brute',117,119,21,-54,4,270,3],
      ['ruins-deep','สวนรูปปั้นหลังวัง','brute',119,120,60,9,4,285,4],
    ],
  },
  {
    id:'lotus', name:'บึงบัวจันทรา', levels:[121,130], size:[5970,5960],
    outline:[[-98,-31],[-64,-72],[-15,-90],[39,-99],[77,-71],[98,-31],[99,22],[77,67],[28,91],[-31,94],[-79,62],[-100,13]],
    concept:'แอ่งรูปใบจันทร์ มีคลองสีครามและแพบัวสีชมพู ทางเดินเลียบขอบบึงสลับสะพานโค้ง',
    effects:['lotus-petals','water-ripples','fireflies','mist'],
    trunk:[[-54,47],[-24,54],[10,30],[37,-5],[53,-53]],
    bearings:{entry:[-74,81],exit:[65,-87]},
    rest:'ท่าน้ำศาลาจันทร์', landmarks:[['ลานบัวสามชั้น','lotus',-24,54,1],['สะพานเสี้ยวจันทร์','moon-bridge',37,-5,3]],
    boss:['จ้าวบึงจันทรา',66,-38,4], secret:['ตลับไข่มุกใต้พุ่มบัว',-38,-29,2],
    spots:[
      ['lotus-0','ทุ่งกบบัวริมตลิ่ง','runner',121,123,-55,12,3,240,0],
      ['lotus-1','ลานภูตกลีบบัว','emberbat',124,126,-11,68,4,235,1],
      ['lotus-shoal','แอ่งเห็ดน้ำจันทร์','spitter',125,127,4,-19,3,262,2],
      ['lotus-2','วงเฝ้าจ้าวบึงจันทรา','brute',127,129,53,27,4,285,3],
      ['lotus-deep','บ่อบัวใต้แสงเต็มดวง','brute',129,130,35,-61,4,260,4],
    ],
  },
  {
    id:'prism', name:'ทุ่งผลึกดารา', levels:[131,140], size:[7080,4480],
    outline:[[-100,20],[-70,-37],[-22,-71],[40,-95],[81,-86],[100,-45],[90,5],[53,56],[-4,95],[-63,90],[-94,59]],
    concept:'เกาะทแยงทรงเศษผลึก มีถนนมุมเฉียงสลับแนวแท่งแก้วและลานเลนส์สะท้อนดาว',
    effects:['refraction','stardust','crystal-glint','portal-glow'],
    trunk:[[-60,43],[-34,12],[-2,24],[30,-9],[61,-43]],
    bearings:{entry:[-100,51],exit:[92,-53]},
    rest:'เพิงนักทำแผนที่ดาว', landmarks:[['ปริซึมคู่สะท้อนดาว','prism',-34,12,1],['เลนส์วงแหวนคาดฟ้า','lens',30,-9,3]],
    boss:['โกเลมปริซึมดารา',73,-27,4], secret:['ชิ้นเลนส์ใต้เงาปริซึม',-19,-38,2],
    spots:[
      ['prism-0','ลานหมาป่าดารา','runner',131,133,-68,13,3,240,0],
      ['prism-1','กรวดสะเก็ดดาว','emberbat',134,136,-37,-31,4,260,1],
      ['prism-shards','แอ่งหนามแก้ว','spitter',135,137,8,52,3,245,2],
      ['prism-2','แนวโกเลมปริซึม','brute',137,139,39,17,4,280,3],
      ['prism-deep','ลานประกายดาวหักเห','brute',139,140,44,-59,4,270,4],
    ],
  },
  {
    id:'crown', name:'ยอดฟ้าคริสตัล', levels:[141,150], size:[5680,6250],
    outline:[[-98,32],[-85,-26],[-58,-66],[-11,-99],[46,-82],[82,-49],[99,-5],[97,47],[62,82],[7,98],[-53,88]],
    concept:'เกาะทรงยอดพีระมิดกลับหัว เดินตามระเบียงสามระดับไปถึงยอดคริสตัลและประตูกลับเมืองจันทรา',
    effects:['high-clouds','crystal-glint','waterfall','portal-glow'],
    trunk:[[-53,62],[-29,44],[11,15],[-9,-23],[25,-56]],
    bearings:{entry:[-68,79],loop:[79,-51]},
    rest:'ระเบียงพักยอดฟ้า', landmarks:[['บันไดระเบียงหินขาว','terrace',-29,44,1],['หอผลึกหัวใจ','crown-crystal',25,-56,4]],
    boss:['มังกรยอดฟ้า',8,-73,4], secret:['สะเก็ดทองหลังเสาขาว',-49,-19,3],
    spots:[
      ['crown-0','ระเบียงอสูรยอดฟ้า','runner',141,143,-58,32,3,255,0],
      ['crown-1','สันวิหคทอง','emberbat',144,146,-22,62,4,265,1],
      ['crown-terrace','ระเบียงผลึกลอย','spitter',145,147,45,25,3,230,2],
      ['crown-2','ช่องอัศวินคริสตัล','brute',147,149,-39,-44,4,270,3],
      ['crown-deep','ชานยอดมงกุฎทอง','brute',149,150,36,-40,4,245,4],
    ],
  },
];

const settlements = [
  {
    id:'camp-fern', name:'เมืองป่าเฟิร์น', theme:'camp-fern', size:[3620,2700],
    outline:[[-100,-11],[-73,-68],[-15,-98],[46,-81],[91,-42],[98,18],[61,73],[8,96],[-55,80],[-90,47]],
    concept:'เมืองเก็บสมุนไพร บ้านไม้ตามแนวรากใหญ่ มีลานเพาะชำกับตลาดใต้เรือนยอด',
    effects:['fern-sway','chimney-smoke','market-flags','portal-glow'],
    trunk:[[-35,14],[-5,8],[23,-18]],
    bearings:{entry:[-79,70],exit:[95,-32],loop:[45,86]},
    rest:'ลานพักคนเก็บสมุนไพร', landmarks:[['ตลาดเถาเฟิร์น','market',-5,8,1],['เรือนเพาะชำเหนือราก','greenhouse',-28,-42,1]],
    secret:['ป้ายช่างสวนใต้ราก',50,24,2],
  },
  {
    id:'camp-snow', name:'เมืองสนหิมะ', theme:'camp-snow', size:[2770,3690],
    outline:[[-91,-42],[-49,-87],[9,-98],[67,-77],[96,-31],[99,29],[68,70],[22,96],[-37,91],[-83,53],[-99,6]],
    concept:'เมืองเรียงตามแนวเขา มีเรือนหลังคาชันกับโรงตีเหล็กอุ่นใต้หอระฆัง',
    effects:['snowfall','chimney-smoke','weather-flags','portal-glow'],
    trunk:[[-29,36],[17,8],[-7,-35]],
    bearings:{entry:[-58,92],exit:[33,-92],loop:[96,24]},
    rest:'ลานเตาไฟเมืองสนหิมะ', landmarks:[['โรงตีเหล็กหน้าหิมะ','forge',17,8,1],['หอระฆังยอดหิมะ','tower',-28,-52,2]],
    secret:['บันทึกเฝ้าหอระฆัง',40,-27,2],
  },
  {
    id:'camp-cinder', name:'เมืองสนเถ้า', theme:'camp-cinder', size:[3870,2470],
    outline:[[-100,7],[-78,-62],[-34,-84],[24,-93],[74,-68],[98,-24],[96,38],[45,83],[-12,97],[-64,75]],
    concept:'เมืองคาราวานแนวนอน รั้วหินเตี้ย โกดังอิฐ และหอแขวนกระดิ่งกันหมอกเถ้า',
    effects:['ash','chimney-smoke','market-flags','portal-glow'],
    trunk:[[-36,16],[-2,5],[38,-9]],
    bearings:{entry:[-99,27],exit:[95,-22],loop:[55,76]},
    rest:'ลานเสบียงสนเถ้า', landmarks:[['หอกระดิ่งคาราวาน','tower',-2,5,1],['โกดังอิฐเคลือบ','warehouse',28,40,2]],
    secret:['เครื่องหมายกองเกวียนเก่า',-43,-32,0],
  },
  {
    id:'camp-lotus', name:'เมืองจันทรา', theme:'camp-lotus', size:[3380,3100],
    outline:[[-96,-16],[-62,-64],[-13,-93],[44,-95],[84,-59],[100,-12],[87,38],[50,78],[-3,98],[-56,80],[-92,43]],
    concept:'เมืองท่าน้ำรูปพัด เรือนยกพื้นล้อมตลาดโคมบัวกับชานชมดาวชายเกาะ',
    effects:['lanterns','lotus-petals','water-ripples','portal-glow'],
    trunk:[[-32,30],[4,8],[40,-20]],
    bearings:{entry:[-77,70],exit:[76,-73],loop:[80,49]},
    rest:'ตลาดโคมบัวจันทรา', landmarks:[['ท่าน้ำโคมบัว','pier',4,8,1],['ชานชมดาว','observatory',-25,-50,1]],
    secret:['ตลับจดหมายหลังร้านโคม',36,38,2],
  },
];

const routes = WORLD_REGIONS.flatMap((region,index)=>{
  const [first,middle,last] = region.fields;
  const previous = WORLD_REGIONS[index-1]?.fields[2];
  return [
    ...(previous?[[previous,'exit',region.hub,'entry','skybridge']]:[]),
    [region.hub,'exit',first,'entry','skybridge'],
    [first,'exit',middle,'entry','skybridge'],
    [middle,'exit',last,'entry','crystal'],
    [region.hub,'loop',last,'loop','crystal','discovered-both'],
  ];
});

const point = ([x,y])=>({x,y});
const boundsOf = polygon=>({
  left:Math.min(...polygon.map(p=>p.x)), right:Math.max(...polygon.map(p=>p.x)),
  top:Math.min(...polygon.map(p=>p.y)), bottom:Math.max(...polygon.map(p=>p.y)),
});
const road = (id,kind,points)=>({id,kind,width:kind==='main'?122:74,points});
const range = ([min,max])=>({min,max});
const feature = (mapId,kind,row,project)=>{
  const [name,x,y,junction] = row;
  return {id:`${mapId}-${kind}`,name,position:project([x,y]),junction};
};

function buildMap(definition,region,kind){
  const {id,name,size:[width,height],outline,concept,effects} = definition;
  const project = ([x,y])=>({x:Math.round(x*width/200),y:Math.round(y*height/200)});
  const polygon = outline.map(project);
  const bounds = boundsOf(polygon);
  const spine = definition.trunk.map(project);
  const safeZone = {id:`${id}-rest`,name:definition.rest,position:spine[0],radius:kind==='hunt'?280:235};
  const landmarks = definition.landmarks.map(([name,silhouette,x,y,junction],i)=>({
    id:definition.landmarkIds?.[i]??`${id}-landmark-${i+1}`,name,silhouette,position:project([x,y]),junction,
  }));
  const spots = (definition.spots??[]).map(([spotId,name,type,min,max,x,y,count,radius,junction,element])=>{
    const packs = (definition.secondary?.[spotId]??[]).map(([id,name,type,count,element])=>({id,name,type,count,element:element??monsterElement(type)}));
    return {
      id:spotId,name,position:project([x,y]),levels:{min,max},radius,junction,
      encounters:[{id:spotId,name,type,count,element:element??monsterElement(type)},...packs],
    };
  });
  const boss = definition.boss?{...feature(id,'boss',definition.boss,project),radius:190}:null;
  const secret = feature(id,'secret',definition.secret,project);
  if(definition.secretId)secret.id=definition.secretId;
  const forks=(definition.roadForks??[]).map(fork=>({...fork,position:project(fork.at)}));
  const branch = (f,kind)=>{
    const fork=forks.find(item=>item.branches.includes(f.id));
    const lane=road(f.id,kind,[fork?.position??spine[f.junction],f.position]);
    if(fork)lane.width=57;
    return lane;
  };
  const roads = [
    road('spine','main',spine),
    ...forks.map(fork=>({...road(fork.id,'fork',[spine[fork.junction],fork.position]),width:86,branches:fork.branches})),
    ...landmarks.filter(f=>f.position.x!==spine[f.junction].x||f.position.y!==spine[f.junction].y).map(f=>branch(f,'landmark')),
    ...spots.map(f=>branch(f,'farm')),
    ...(boss?[branch(boss,'boss')]:[]),
  ];
  return {id,name,regionId:region.id,kind,theme:definition.theme??id,concept,effects,
    levels:range(definition.levels??region.levels),bounds,
    size:{width:bounds.right-bounds.left,height:bounds.bottom-bounds.top},
    polygon,spawn:safeZone.position,safeZone,landmarks,spots,boss,secret,roads,portals:[]};
}

const luminaSpine = [[318,170],[408,134],[489,96],[476,-68],[447,-176],[464,-340]].map(point);
const lumina = {
  id:'town',name:'เมืองริมน้ำลูมินา',regionId:'lumina',kind:'city',theme:'riverside',levels:range([1,30]),
  concept:'ผังเมืองริมน้ำที่อนุมัติแล้ว เพิ่มจุดเชื่อมกลับจากหุบเขาที่ชานผาตะวันออกเฉียงเหนือในแบบเสนอ',
  effects:['river','waterfall','forge-smoke','cherry-petals'],
  polygon:TOWN_RIM,bounds:boundsOf(TOWN_RIM),size:{width:2126,height:1298},
  spawn:TOWN_SPAWN,safeZone:{id:'town-rest',name:'ลานน้ำพุลูมินา',position:TOWN_SPAWN,radius:67},
  landmarks:[
    {id:'town-market',name:'ลานน้ำพุและตลาด',position:{x:359,y:35},silhouette:'fountain'},
    {id:'town-bridge',name:'สะพานหินโค้ง',position:{x:-145,y:-195},silhouette:'stone-bridge'},
  ],
  spots:[],boss:null,secret:{id:'town-secret',name:'จดหมายที่ชานชมวิว',position:{x:638,y:518}},
  roads:[road('spine','main',luminaSpine),road('market-bridge','landmark',[[-145,-195],[-28,-195],[45,-174],[78,-152],[86,-88],[150,-53],[202,15],[224,93],[268,126],[318,170]].map(point))],
  portals:[],
};

const maps = [lumina,...WORLD_REGIONS.flatMap(region=>[
  ...(region.hub==='town'?[]:[buildMap(settlements.find(d=>d.id===region.hub),region,'city')]),
  ...region.fields.map(id=>buildMap(fields.find(d=>d.id===id),region,'hunt')),
])];
export const WORLD_MAPS = Object.fromEntries(maps.map(map=>[map.id,map]));
export const LUMINA_FIELDS = WORLD_REGIONS[0].fields.map(id=>WORLD_MAPS[id]);
export const luminaField = id=>Object.hasOwn(WORLD_MAPS,id)?WORLD_MAPS[id]:undefined;
// Frontier layouts are adopted one region at a time for in-game review.
const playableRegions=new Set(['lumina','fern-ridge','frost-range','ash-marches','star-reaches']);
export const outdoorLayout=id=>{
  const map=luminaField(id);
  return map&&id!=='town'&&playableRegions.has(map.regionId)?map:undefined;
};
export const luminaPortal = (id,to)=>luminaField(id)?.portals.find(portal=>portal.to.mapId===to);
export const luminaLandmark = (id,key)=>luminaField(id)?.landmarks.find(mark=>mark.id===key)?.position;

const definitions = new Map([...settlements,...fields].map(definition=>[definition.id,definition]));
const cross = (ax,ay,bx,by)=>ax*by-ay*bx;
function edgeAlong(polygon,dx,dy){
  let distance = Infinity;
  for(let i=0;i<polygon.length;i++){
    const a=polygon[i],b=polygon[(i+1)%polygon.length];
    const ex=b.x-a.x,ey=b.y-a.y,denominator=cross(dx,dy,ex,ey);
    if(Math.abs(denominator)<1e-8)continue;
    const t=cross(a.x,a.y,ex,ey)/denominator,u=cross(a.x,a.y,dx,dy)/denominator;
    if(t>0&&u>=0&&u<=1)distance=Math.min(distance,t);
  }
  if(!Number.isFinite(distance))throw new Error('Portal bearing missed the island');
  return {x:distance*dx,y:distance*dy};
}

function endpoint(map,slot){
  if(map.id==='town'){
    if(slot==='exit')return {rim:edgeAlong(map.polygon,465,-663),position:{x:TOWN_GATE.x,y:TOWN_GATE.y},landing:GATE_RETURN,
      approach:luminaSpine.slice(-1)};
    return {rim:edgeAlong(map.polygon,1055,-110),position:{x:1005,y:-110},landing:{x:884,y:-154},
      approach:[luminaSpine.at(-1),point([472,-274]),point([514,-197]),point([607,-154]),point([848,-154])]};
  }
  const {bearings,size:[width,height]}=definitions.get(map.id);
  const [x,y]=bearings[slot],dx=x*width,dy=y*height,length=Math.hypot(dx,dy);
  const unit={x:dx/length,y:dy/length};
  const rim=edgeAlong(map.polygon,unit.x,unit.y);
  const inward=distance=>({x:Math.round(rim.x-distance*unit.x),y:Math.round(rim.y-distance*unit.y)});
  const spine=map.roads[0].points;
  return {rim,position:inward(112),landing:inward(340),
    approach:[slot==='entry'?spine[0]:slot==='loop'?spine[Math.floor(spine.length/2)]:spine.at(-1)]};
}

export const WORLD_LINKS = routes.map(([from,fromSlot,to,toSlot,kind,unlock='open'])=>{
  const a=WORLD_MAPS[from],b=WORLD_MAPS[to];
  const first=endpoint(a,fromSlot),second=endpoint(b,toSlot);
  const id=`${from}-${to}`;
  for(const [map,local,remote,destination,slot] of [
    [a,first,second,b,fromSlot],[b,second,first,a,toSlot],
  ]){
    const portalId=`${map.id}-${slot}`;
    const peerSlot=map===a?toSlot:fromSlot;
    map.portals.push({id:portalId,linkId:id,kind,unlock,
      rim:local.rim,position:local.position,landing:local.landing,radius:55,
      to:{mapId:destination.id,portalId:`${destination.id}-${peerSlot}`,position:remote.landing},
    });
    map.roads.push(road(portalId,'main',[...local.approach,local.landing,local.position]));
  }
  return {id,from,to,kind,unlock};
});
