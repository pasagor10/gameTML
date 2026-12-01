import {OUTDOOR_REGIONS} from './twilight.js';

const places=[
 ['town', 8,78,'ต้นทางของแสง','คริสตัลกลางลูมินาเคยส่องนำทางถึงชายแดน คืนหนึ่งแสงจากหอคอยดับลง เหลือเพียงประกายที่ลอยผ่านประตูใต้ นายเฝ้าประตูยังรอข่าวจากผู้ที่ออกตามมัน'],
 ['meadow',20,75,'ประกายเหนือทุ่ง','รอยแสงแรกทอดผ่านทุ่งที่ชาวเมืองเคยใช้เดินทาง ระหว่างทางไปป่าสนธยา ฝูงมอนสเตอร์เริ่มรวมตัวใกล้ซุ้มประตูเก่า'],
 ['forest',32,84,'เสียงใต้รากไม้','แสงลอดเข้าไปในป่าสนธยาและสะท้อนขึ้นจากบ่อน้ำจันทรา ใกล้วิหารรากไม้มีผู้เฝ้าที่ยังจำเสียงของระฆังเมืองได้'],
 ['valley',44,75,'รอยขีดบนกระดูก','กองคาราวานทิ้งรอยลูกศรไว้ตามซากกระดูกยักษ์ รอยสุดท้ายชี้ไปทางค่ายป่าเฟิร์น ที่ซึ่งมีคนเห็นประกายแสงอีกครั้ง'],
 ['camp-fern',56,86,'บันทึกกองคาราวาน','คนเฝ้าค่ายเก็บเศษผลึกที่พบจากรากเฟิร์นไว้ข้างกองไฟ แวะซื้อยาและเสบียงก่อนออกค้นหาต้นทางของมัน'],
 ['fern',68,75,'แสงที่จำทางได้','เฟิร์นโบราณทุกต้นเอนไปทางเดียวกันเมื่อผลึกส่องแสง ทางที่เปิดระหว่างรากไม้พาขึ้นไปยังผาอำพัน'],
 ['amber',82,85,'รอยแตกสีอำพัน','ผลึกบนผาขังแสงเก่าไว้ภายใน เมื่อแตกร้าว แสงไหลลงสู่บึงด้านล่างและหมอกก็เริ่มก่อตัว'],
 ['mist',92,70,'หมอกกลืนเส้นทาง','หมอกเงินทำให้เห็นรอยเท้าได้เพียงชั่วครู่ รอยรองเท้าของคนจากค่ายสนหิมะมุ่งขึ้นเหนือผ่านขอบบึง'],
 ['camp-snow',84,54,'ไฟที่ไม่ยอมดับ','คนเดินทางก่อไฟบนหินที่เก็บมาจากผาอำพัน กองไฟอยู่ได้แม้ลมหิมะแรงขึ้น ที่นี่เป็นจุดเติมเสบียงก่อนข้ามเขา'],
 ['snow',72,51,'รอยเท้าเหนือหิมะ','มีใครบางคนปีนข้ามเขาไปก่อนแล้ว แต่รอยเท้าหายไปตรงริมธารน้ำแข็ง เหลือแสงครามอยู่ใต้ผิวธาร'],
 ['glacier',59,56,'เงาใต้ธาร','ใต้ธารน้ำแข็งมีเสาศิลาจมอยู่ ปลายเสาสะท้อนแสงไปยังที่ราบซึ่งเกิดพายุแม้ท้องฟ้าเปิด'],
 ['thunder',47,48,'เสาที่รับสายฟ้า','เสาเก่ารับสายฟ้าทีละต้นตามแนวชายแดน เสาต้นสุดท้ายหันไปทางป่าเถ้าถ่าน ที่ซึ่งพายุเงียบลงกะทันหัน'],
 ['camp-cinder',34,55,'ที่พักใต้สนดำ','คนเฝ้าค่ายแขวนกระดิ่งไว้ตามต้นสนเพื่อฟังทิศลม กลิ่นควันจากผาลาวามาไกลถึงที่นี่ แวะเติมยาก่อนออกเดินทาง'],
 ['cinder',21,49,'เถ้าถ่านยังอุ่น','ใต้เปลือกไม้ไหม้ยังมีผลึกอุ่นอยู่ แสงบนพื้นเผยทางคาราวานเก่าที่มุ่งไปตามขอบลาวา'],
 ['magma',9,40,'แม่น้ำเพลิง','ลาวาเผยฐานสะพานเมื่อระดับไฟลดลง ฝั่งตรงข้ามมีแนวกำแพงเมืองร้างซ่อนอยู่หลังควัน'],
 ['ruins',20,24,'เมืองที่หายจากบันทึก','บนกำแพงนครเถ้าร้างมีสัญลักษณ์เดียวกับหอคอยลูมินา แผ่นศิลาที่แตกหักระบุทางไปบึงบัวจันทรา'],
 ['camp-lotus',35,32,'ค่ายริมน้ำเงียบ','คนเฝ้าค่ายเก็บเสบียงไว้บนพื้นยกสูง เมื่อถึงกลางคืนดอกบัวบนผิวน้ำจะชี้ทางออกไปอีกฝั่ง'],
 ['lotus',49,21,'บัวที่บานตามดวงจันทร์','กลีบบัวสะท้อนประกายจากทุ่งผลึกดารา ระยะทางสั้นกว่าที่เห็นเพราะแสงคดไปตามผิวน้ำ'],
 ['prism',65,29,'แสงแตกเป็นดวงดาว','ผลึกแต่ละก้อนสะท้อนเศษแสงจากยอดฟ้า เมื่อมองจากทางเดิน รอยสะท้อนทั้งหมดมาบรรจบที่ยอดเขาเดียวกัน'],
 ['crown',82,20,'ปลายทางของแสง','ที่ยอดฟ้าคริสตัล แสงสุดท้ายรวมตัวอยู่เหนือแนวสันเขา ชั้นผลึกพาแสงกลับลงไปไกลถึงลูมินา'],
];
const inks=['#658266','#5c8996','#a77a53','#887591'];
const atlas=places.map(([id,x,y,headline,story],i)=>{
 const region=OUTDOOR_REGIONS.find(place=>place.id===id);
 return {id,x,y,headline,story,region,name:region?.name??'นครคริสตัลลูมินา',
  color:inks[Math.min(3,Math.floor(i/5))],icon:id==='town'?'♜':region.camp?'⌂':'◆'};
});

function paintAtlas(canvas){
 const c=canvas.getContext('2d'),w=1000,h=630;
 c.scale(canvas.width/w,canvas.height/h);
 for(const [color,vertices] of [
  ['#afbf96',[[0,315],[310,260],[580,400],[510,630],[0,630]]],
  ['#adc3b9',[[310,260],[500,135],[1000,235],[1000,630],[510,630],[580,400]]],
  ['#c4a083',[[0,0],[310,0],[500,135],[310,260],[0,315]]],
  ['#b5a8bc',[[310,0],[1000,0],[1000,235],[500,135]]],
 ]){
  c.beginPath();vertices.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  c.fillStyle=color;c.fill();c.strokeStyle='#67584275';c.lineWidth=2;c.stroke();
 }
 c.strokeStyle='#53909780';c.lineWidth=7;c.beginPath();c.moveTo(586,0);
 c.bezierCurveTo(551,215,779,240,630,360);c.bezierCurveTo(565,418,634,480,583,630);c.stroke();
 c.fillStyle='#423c3f3f';c.strokeStyle='#423c3f60';c.lineWidth=2;
 for(const [x,y] of [[76,115],[286,67],[678,62],[788,274],[921,124],[403,413],[344,591],[76,553],[518,200]]){
  for(let i=0;i<3;i++){
   const dx=i*23,dy=(i%2)*9;c.beginPath();c.moveTo(x+dx-15,y+dy+12);
   c.lineTo(x+dx,y+dy-12);c.lineTo(x+dx+15,y+dy+12);c.stroke();
  }
 }
 c.strokeStyle='#67513e';c.lineWidth=3;c.setLineDash([3,8]);c.lineCap='round';
 c.beginPath();atlas.forEach(({x,y},i)=>i?c.lineTo(x*w/100,y*h/100):c.moveTo(x*w/100,y*h/100));c.stroke();
}

export function renderRegionAtlas({overlay,run,close,warp,challenge=''}){
 const location=run.inTown?'town':run.mode==='meadow'?run.outdoorRegion:null;
 overlay.innerHTML=`<section class="panel region-atlas" aria-labelledby="atlas-title">
  <header class="atlas-head"><h2 id="atlas-title">แผนที่ชายแดนคริสตัล</h2><button type="button" class="close-x" aria-label="ปิดแผนที่">✕</button></header>
  <div class="atlas-layout"><div class="atlas-scroll" tabindex="0" aria-label="เส้นทางเดินทาง เลื่อนเพื่อดูทั้งแผนที่">
   <div class="atlas-paper" role="group" aria-label="จุดหมายบนแผนที่">
    <canvas width="1000" height="630" aria-hidden="true"></canvas><span class="atlas-compass" aria-hidden="true">✧<sup>น</sup></span>
    ${atlas.map(({id,x,y,name,icon,color})=>`<button class="atlas-pin" type="button" data-region="${id}" style="--x:${x}%;--y:${y}%;--pin:${color}" aria-pressed="false"${id===location?' aria-current="location"':''}><span aria-hidden="true">${icon}</span><b>${name}</b></button>`).join('')}
   </div></div>
   <aside class="atlas-entry"><div class="atlas-detail"></div>${challenge}</aside>
  </div></section>`;
 const detail=overlay.querySelector('.atlas-detail');
 const pins=[...overlay.querySelectorAll('[data-region]')];
 const select=id=>{
  const place=atlas.find(entry=>entry.id===id);
  const {name,headline,story,region,icon}=place;
  const here=id===location;
  const status=here?'ตำแหน่งปัจจุบัน':!region?'เมืองเริ่มต้น':run.visitedOutdoor.includes(id)?'เคยสำรวจแล้ว':region.level>run.level?`เปิดทางเมื่อเลเวล ${region.level}`:'เดินผ่านประตูเพื่อค้นพบ';
  pins.forEach(pin=>pin.setAttribute('aria-pressed',String(pin.dataset.region===id)));
  detail.innerHTML=`<div class="atlas-place"><span aria-hidden="true">${icon}</span><div><h3>${name}</h3><small>${status}</small></div></div>
   ${region?`<p class="atlas-level">${region.camp?region.levels:`ระดับแนะนำ ${region.levels}`}</p>`:''}
   <h4>${headline}</h4><p class="atlas-story">${story}</p>
   ${run.canWarpOutdoor(id)?'<button type="button" class="primary atlas-warp">วาร์ปไปพื้นที่นี้ <span aria-hidden="true">↗</span></button>':''}`;
  const button=detail.querySelector('.atlas-warp');if(button)button.onclick=()=>warp(id);
 };
 pins.forEach(pin=>pin.onclick=()=>select(pin.dataset.region));
 const closeButton=overlay.querySelector('.close-x');
 closeButton.onclick=close;
 paintAtlas(overlay.querySelector('.atlas-paper canvas'));
 const initial=atlas.some(place=>place.id===location)?location:'town';
 select(initial);
 const scroller=overlay.querySelector('.atlas-scroll'),pin=pins.find(p=>p.dataset.region===initial);
 scroller.scrollLeft=pin.offsetLeft-scroller.clientWidth/2;
 scroller.scrollTop=pin.offsetTop-scroller.clientHeight/2;
 closeButton.focus({preventScroll:true});
}
