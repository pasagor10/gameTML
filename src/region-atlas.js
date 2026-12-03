import {mapCompletion} from './quest-engine.js';
import {OUTDOOR_REGIONS} from './twilight.js';

const places=[
 ['town','ต้นทางของแสง','คริสตัลกลางลูมินาเคยส่องนำทางถึงชายแดน คืนหนึ่งแสงจากหอคอยดับลง เหลือเพียงประกายที่ลอยผ่านประตูเหนือ นายเฝ้าประตูยังรอข่าวจากผู้ที่ออกตามมัน'],
 ['meadow','ประกายเหนือทุ่ง','รอยแสงแรกทอดผ่านทุ่งที่ชาวเมืองเคยใช้เดินทาง ระหว่างทางไปป่าสนธยา ฝูงมอนสเตอร์เริ่มรวมตัวใกล้ซุ้มประตูเก่า'],
 ['forest','เสียงใต้รากไม้','แสงลอดเข้าไปในป่าสนธยาและสะท้อนขึ้นจากบ่อน้ำจันทรา ใกล้วิหารรากไม้มีผู้เฝ้าที่ยังจำเสียงของระฆังเมืองได้'],
 ['valley','รอยขีดบนกระดูก','กองคาราวานทิ้งรอยลูกศรไว้ตามซากกระดูกยักษ์ รอยสุดท้ายชี้ไปทางค่ายป่าเฟิร์น ที่ซึ่งมีคนเห็นประกายแสงอีกครั้ง'],
 ['camp-fern','บันทึกกองคาราวาน','คนเฝ้าค่ายเก็บเศษผลึกที่พบจากรากเฟิร์นไว้ข้างกองไฟ แวะซื้อยาและเสบียงก่อนออกค้นหาต้นทางของมัน'],
 ['fern','แสงที่จำทางได้','เฟิร์นโบราณทุกต้นเอนไปทางเดียวกันเมื่อผลึกส่องแสง ทางที่เปิดระหว่างรากไม้พาขึ้นไปยังผาอำพัน'],
 ['amber','รอยแตกสีอำพัน','ผลึกบนผาขังแสงเก่าไว้ภายใน เมื่อแตกร้าว แสงไหลลงสู่บึงด้านล่างและหมอกก็เริ่มก่อตัว'],
 ['mist','หมอกกลืนเส้นทาง','หมอกเงินทำให้เห็นรอยเท้าได้เพียงชั่วครู่ รอยรองเท้าของคนจากค่ายสนหิมะมุ่งขึ้นเหนือผ่านขอบบึง'],
 ['camp-snow','ไฟที่ไม่ยอมดับ','คนเดินทางก่อไฟบนหินที่เก็บมาจากผาอำพัน กองไฟอยู่ได้แม้ลมหิมะแรงขึ้น ที่นี่เป็นจุดเติมเสบียงก่อนข้ามเขา'],
 ['snow','รอยเท้าเหนือหิมะ','มีใครบางคนปีนข้ามเขาไปก่อนแล้ว แต่รอยเท้าหายไปตรงริมธารน้ำแข็ง เหลือแสงครามอยู่ใต้ผิวธาร'],
 ['glacier','เงาใต้ธาร','ใต้ธารน้ำแข็งมีเสาศิลาจมอยู่ ปลายเสาสะท้อนแสงไปยังที่ราบซึ่งเกิดพายุแม้ท้องฟ้าเปิด'],
 ['thunder','เสาที่รับสายฟ้า','เสาเก่ารับสายฟ้าทีละต้นตามแนวชายแดน เสาต้นสุดท้ายหันไปทางป่าเถ้าถ่าน ที่ซึ่งพายุเงียบลงกะทันหัน'],
 ['camp-cinder','ที่พักใต้สนดำ','คนเฝ้าค่ายแขวนกระดิ่งไว้ตามต้นสนเพื่อฟังทิศลม กลิ่นควันจากผาลาวามาไกลถึงที่นี่ แวะเติมยาก่อนออกเดินทาง'],
 ['cinder','เถ้าถ่านยังอุ่น','ใต้เปลือกไม้ไหม้ยังมีผลึกอุ่นอยู่ แสงบนพื้นเผยทางคาราวานเก่าที่มุ่งไปตามขอบลาวา'],
 ['magma','แม่น้ำเพลิง','ลาวาเผยฐานสะพานเมื่อระดับไฟลดลง ฝั่งตรงข้ามมีแนวกำแพงเมืองร้างซ่อนอยู่หลังควัน'],
 ['ruins','เมืองที่หายจากบันทึก','บนกำแพงนครเถ้าร้างมีสัญลักษณ์เดียวกับหอคอยลูมินา แผ่นศิลาที่แตกหักระบุทางไปบึงบัวจันทรา'],
 ['camp-lotus','ค่ายริมน้ำเงียบ','คนเฝ้าค่ายเก็บเสบียงไว้บนพื้นยกสูง เมื่อถึงกลางคืนดอกบัวบนผิวน้ำจะชี้ทางออกไปอีกฝั่ง'],
 ['lotus','บัวที่บานตามดวงจันทร์','กลีบบัวสะท้อนประกายจากทุ่งผลึกดารา ระยะทางสั้นกว่าที่เห็นเพราะแสงคดไปตามผิวน้ำ'],
 ['prism','แสงแตกเป็นดวงดาว','ผลึกแต่ละก้อนสะท้อนเศษแสงจากยอดฟ้า เมื่อมองจากทางเดิน รอยสะท้อนทั้งหมดมาบรรจบที่ยอดเขาเดียวกัน'],
 ['crown','ปลายทางของแสง','ที่ยอดฟ้าคริสตัล แสงสุดท้ายรวมตัวอยู่เหนือแนวสันเขา ชั้นผลึกพาแสงกลับลงไปไกลถึงลูมินา'],
];
const islands=[
 {x:217,y:500,rx:188,ry:86,ink:'#367b71',rim:'#83d7b7'},
 {x:678,y:482,rx:229,ry:95,ink:'#826343',rim:'#e2b17a'},
 {x:761,y:217,rx:192,ry:105,ink:'#496991',rim:'#a0dcf4'},
 {x:257,y:245,rx:195,ry:94,ink:'#874d62',rim:'#ef9a81'},
 {x:483,y:83,rx:189,ry:60,ink:'#63538b',rim:'#dbb6f3'},
];
const positions=[[8,83],[18,70],[26,87],[37,74],[49,85],[59,70],[70,87],[86,75],[92,49],[84,32],
 [74,45],[67,22],[58,37],[44,44],[30,54],[20,33],[11,43],[23,16],[44,20],[60,10]];
const terrainIcons={grove:'♣',marsh:'≈',rock:'▲',ice:'❄',spire:'✦'};
const atlas=places.map(([id,headline,story],i)=>{
 const region=OUTDOOR_REGIONS.find(place=>place.id===id);
 const [x,y]=positions[i];
 return {id,x,y,headline,story,region,name:region?.name??'เมืองริมน้ำลูมินา',
  color:region?.ground??'#357571',icon:id==='town'?'♜':region?.camp?'⌂':terrainIcons[region?.terrain]??'◆'};
});

function paintAtlas(canvas,visited){
 const c=canvas.getContext('2d'),w=1000,h=630;
 c.scale(canvas.width/w,canvas.height/h);
 const sky=c.createLinearGradient(0,0,840,h);
 sky.addColorStop(0,'#1d1833');sky.addColorStop(.53,'#132b43');sky.addColorStop(1,'#111b2c');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let i=0;i<160;i++){
  const x=(i*233.41)%w,y=(i*157.27)%h;
  c.fillStyle=i%11?'#9cced055':'#efdcaa';
  c.fillRect(x,y,i%11?1.3:2.7,i%11?1.3:2.7);
 }
 for(const {x,y,rx,ry,ink,rim} of islands){
  const contour=Array.from({length:16},(_,i)=>{
   const a=Math.PI*i/8,r=1+(Math.sin(i*2.1)*.10);
   return [x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r];
  });
  for(const [depth,color] of [[26,'#1e2941'],[13,'#3a4663'],[0,ink]]){
   c.beginPath();contour.forEach(([px,py],i)=>i?c.lineTo(px,py+depth):c.moveTo(px,py+depth));c.closePath();
   c.fillStyle=color;c.fill();c.lineWidth=depth?1:2;c.strokeStyle=depth?'#121a31':rim;c.stroke();
  }
  c.strokeStyle=rim+'75';c.lineWidth=1.3;
  for(let i=0;i<6;i++){
   const start=x-rx*.66+i*rx*.23,v=y+Math.sin(i*2)*ry*.36;
   c.beginPath();c.moveTo(start-11,v+12);c.lineTo(start,v-10);
   c.lineTo(start+10,v+4);c.lineTo(start+18,v-5);c.lineTo(start+29,v+11);c.stroke();
  }
 }
 c.lineCap='round';
 for(let i=1;i<atlas.length;i++){
  const prev=atlas[i-1],next=atlas[i],known=visited.includes(next.id);
  const x=prev.x*w/100,y=prev.y*h/100,xx=next.x*w/100,yy=next.y*h/100;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+xx)/2,(y+yy)/2-19,xx,yy);
  c.setLineDash([]);c.strokeStyle='#142334b0';c.lineWidth=9;c.stroke();
  c.setLineDash(known?[]:[3,7]);c.strokeStyle=known?'#a2f0d5':'#d3b990';c.lineWidth=2.5;c.stroke();
 }
}

export function renderRegionAtlas({overlay,run,close,warp,challenge=''}){
 const location=run.inTown?'town':run.mode==='meadow'?run.outdoorRegion:null;
 overlay.innerHTML=`<section class="panel region-atlas" aria-labelledby="atlas-title">
  <header class="atlas-head"><h2 id="atlas-title">แผนที่ชายแดนคริสตัล</h2><button type="button" class="close-x" aria-label="ปิดแผนที่">✕</button></header>
  <div class="atlas-layout"><div class="atlas-scroll" tabindex="0" aria-label="เส้นทางเดินทาง เลื่อนเพื่อดูทั้งแผนที่">
   <div class="atlas-paper" role="group" aria-label="จุดหมายบนแผนที่">
    <canvas width="1000" height="630" aria-hidden="true"></canvas><span class="atlas-compass" aria-hidden="true">✧<sup>น</sup></span>
    ${atlas.map(({id,x,y,name,icon,color})=>`<button class="atlas-pin" type="button" data-region="${id}" data-discovered="${id==='town'||run.visitedOutdoor.includes(id)}" style="--x:${x}%;--y:${y}%;--pin:${color};--explored:${id==='town'?0:mapCompletion(run,id)}%" aria-pressed="false"${id===location?' aria-current="location"':''}><span class="atlas-completion-ring" aria-hidden="true">${icon}</span><b>${name}</b></button>`).join('')}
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
   ${region?`<p class="atlas-level">${region.camp?region.levels:`ระดับแนะนำ ${region.levels}`} · สำรวจ ${mapCompletion(run,id)}%</p>`:''}
   <h4>${headline}</h4><p class="atlas-story">${story}</p>
   ${run.canWarpOutdoor(id)?'<button type="button" class="primary atlas-warp">วาร์ปไปพื้นที่นี้ <span aria-hidden="true">↗</span></button>':''}`;
  const button=detail.querySelector('.atlas-warp');if(button)button.onclick=()=>warp(id);
 };
 pins.forEach(pin=>pin.onclick=()=>select(pin.dataset.region));
 const closeButton=overlay.querySelector('.close-x');
 closeButton.onclick=close;
 paintAtlas(overlay.querySelector('.atlas-paper canvas'),run.visitedOutdoor);
 const initial=atlas.some(place=>place.id===location)?location:'town';
 select(initial);
 const scroller=overlay.querySelector('.atlas-scroll'),pin=pins.find(p=>p.dataset.region===initial);
 scroller.scrollLeft=pin.offsetLeft-scroller.clientWidth/2;
 scroller.scrollTop=pin.offsetTop-scroller.clientHeight/2;
 closeButton.focus({preventScroll:true});
}
