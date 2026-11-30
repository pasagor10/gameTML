import{TOWN_BUILDINGS,TOWN_NPCS,TOWN_FOUNTAIN,TOWN_SOUTH_WALL}from'./safe-town.js';
const TAU=Math.PI*2;let backdrop;
function oval(c,x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function path(c,pts,fill,stroke='#384f43',width=3){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function round(c,x,y,w,h,r,fill,stroke){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke();}}
function tree(c,x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);oval(c,0,16,58,20,'#173f393b');round(c,-9,-42,18,58,5,'#82654e','#3b4b39');for(const[dx,dy,r,col]of[[-26,-61,36,'#3f7358'],[25,-70,37,'#4e8662'],[0,-100,43,'#638f65']]){oval(c,dx,dy,r,r*.78,col);c.strokeStyle='#345c46';c.lineWidth=3;c.stroke();}oval(c,-15,-113,20,9,'#a3b97755');c.restore();}
function lamp(c,x,y){oval(c,x,y+6,12,5,'#294d4340');round(c,x-3,y-62,6,68,3,'#61513e');const halo=c.createRadialGradient(x,y-60,2,x,y-60,65);halo.addColorStop(0,'#ffdc8b30');halo.addColorStop(1,'#ffdc8b00');c.fillStyle=halo;c.fillRect(x-65,y-125,130,130);round(c,x-12,y-73,24,27,5,'#f4cc71','#665034');path(c,[[x-17,y-74],[x,y-85],[x+17,y-74]],'#54716b');oval(c,x-3,y-61,5,9,'#fff0ba');}
function shop(c,x,y,w,h,roof,title,emblem){
 oval(c,x+w/2,y+h+15,w*.63,32,'#254b4040');round(c,x,y,w,h,12,'#e8d5ad','#746a51');
 for(let i=0;i<5;i++){c.strokeStyle='#bdab8544';c.lineWidth=2;c.beginPath();c.moveTo(x+12,y+28+i*26);c.lineTo(x+w-12,y+28+i*26);c.stroke();}
 round(c,x+w*.42,y+h-80,w*.16,80,8,'#735944','#4d4638');round(c,x+w*.45,y+h-69,w*.10,58,5,'#402f2b');
 for(const side of [.18,.75]){round(c,x+w*side-16,y+h*.3,38,43,5,'#f5cb77','#786747');c.strokeStyle='#8b7551';c.lineWidth=3;c.beginPath();c.moveTo(x+w*side+3,y+h*.3);c.lineTo(x+w*side+3,y+h*.3+43);c.stroke();}
 path(c,[[x-24,y+12],[x+w*.5,y-85],[x+w+24,y+12],[x+w+13,y+38],[x-15,y+38]],roof,'#40524b',4);
 // Tile courses follow the pitched roof rather than a flat slab.
 c.save();c.beginPath();c.moveTo(x-24,y+12);c.lineTo(x+w*.5,y-85);c.lineTo(x+w+24,y+12);c.lineTo(x+w+13,y+38);c.lineTo(x-15,y+38);c.closePath();c.clip();
 for(let row=0;row<7;row++){const yy=y-76+row*18;c.strokeStyle='#203f4933';c.lineWidth=2;c.beginPath();c.moveTo(x-24,yy);c.lineTo(x+w+24,yy);c.stroke();for(let col=0;col<w/34+2;col++){const xx=x+col*34+(row%2)*17;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx-5,yy+18);c.stroke();}}c.restore();
 for(let i=1;i<5;i++){c.strokeStyle='#ffffff24';c.lineWidth=5;c.beginPath();c.moveTo(x+8,y+14+i*4);c.lineTo(x+w-8,y+14+i*4);c.stroke();}
 round(c,x+w*.5-95,y+45,190,34,6,'#584c3c','#c5b17e');c.fillStyle='#fff0c2';c.font='bold 17px "Chakra Petch",sans-serif';c.textAlign='center';c.fillText(title,x+w*.5,y+68);
 oval(c,x+w*.5,y-25,24,24,'#e7d59c');c.fillStyle='#3d514b';c.font='bold 27px serif';c.fillText(emblem,x+w*.5,y-15);
}
const BUILDING_ART=[
 ['#37689a','ร้านอาวุธ','⚔'],
 ['#aa5141','ร้านยา','✚'],
 ['#4b667d','โรงตีเหล็ก','⚒'],
 ['#876447','ร้านสัตว์เลี้ยง','♧'],
 ['#a2604d','บ้านของคุณ','⌂'],
];
function staticMap(c){
 const grass=c.createLinearGradient(0,-900,0,900);grass.addColorStop(0,'#294f46');grass.addColorStop(.5,'#52795a');grass.addColorStop(1,'#355d4b');c.fillStyle=grass;c.fillRect(-1500,-1100,3000,2200);
 for(let i=0;i<90;i++){const x=(i*389%2200)-1100,y=(i*233%1600)-800;oval(c,x,y,30+i%4*10,10+i%3*4,i%2?'#638d6644':'#34634e33');}
 // The river wraps the city walls, with a road across the south bridge.
 c.lineWidth=116;c.strokeStyle='#306d73';c.lineCap='round';c.beginPath();
 c.moveTo(-1040,-630);c.bezierCurveTo(-820,-230,-1010,340,-770,555);
 c.bezierCurveTo(-480,725,480,705,785,535);c.bezierCurveTo(1010,365,825,-260,1040,-630);
 c.stroke();c.lineWidth=78;c.strokeStyle='#51a5ae';c.stroke();
 for(let i=0;i<22;i++){const x=-700+i*67,y=606+53*Math.cos(x/460);oval(c,x,y,15,2,'#a6e1dba0');}
 // Low stone wall, open at the southern gate.
 round(c,-785,-550,1570,1080,65,'#617c65','#3a604e');round(c,-750,-515,1500,1015,48,'#7fa070','#465e50');
 round(c,-710,-475,1420,920,36,'#8b9e6b');
 const wall=TOWN_SOUTH_WALL.y,opening=TOWN_SOUTH_WALL.opening;
 for(const [start,end] of [[-739,-opening],[opening,739]]){
  round(c,start,wall,end-start,54,5,'#b5a991','#6c756a');
  for(let x=start+8;x<end-28;x+=40)round(c,x,wall-12,25,23,3,'#ded0ad','#7f8070');
  for(let row=0;row<2;row++){
   const y=wall+20+row*18;
   c.strokeStyle='#887d6c';c.lineWidth=1;c.beginPath();c.moveTo(start,y);c.lineTo(end,y);c.stroke();
   for(let x=start+22+row*20;x<end-5;x+=40){c.beginPath();c.moveTo(x,y-16);c.lineTo(x,y);c.stroke();}
  }
 }
 for(const x of [-748,699]){
  round(c,x,wall-30,49,98,4,'#ccb897','#756f62');
  path(c,[[x-8,wall-28],[x+24,wall-78],[x+57,wall-28]],'#406c9b','#33516f',4);
 }
 round(c,-58,458,116,230,7,'#b39c75','#787c69');
 for(let y=480;y<680;y+=21){c.fillStyle='#d2bb93';c.fillRect(-53,y,106,3);}
 // Garden borders and a softly textured meadow, cached with the scenery.
 for(let i=0;i<420;i++){const x=-700+(i*197%1400),y=-460+(i*113%890);oval(c,x,y,1+i%3,1,i%2?'#c5cb8638':'#436b4a24');}
 for(const x of [-725,725])for(let y=-460;y<420;y+=48){round(c,x-8,y,16,34,4,'#b6b28b55');}
 // Warm roads meet at the circular communal hearth.
 c.strokeStyle='#a28d6c';c.lineWidth=112;c.lineCap='round';c.beginPath();
 c.moveTo(0,475);c.lineTo(0,-20);
 c.moveTo(0,-20);c.quadraticCurveTo(-175,-34,-280,-162);
 c.moveTo(0,-20);c.quadraticCurveTo(186,-34,305,-162);
 c.moveTo(-510,135);c.quadraticCurveTo(-455,290,-225,276);c.lineTo(0,235);
 c.moveTo(0,170);c.quadraticCurveTo(325,214,510,135);c.stroke();
 c.strokeStyle='#d9c79c';c.lineWidth=96;c.stroke();oval(c,0,-56,170,127,'#c8b58e');
 for(let i=0;i<56;i++){const a=i*2.4,d=35+(i%7)*23;oval(c,Math.cos(a)*d,65+Math.sin(a)*d*.65,9,4,i%2?'#e2d3ac':'#ad9b79');}
 for(let y=82;y<450;y+=16){
  for(let x=-45+(y%32===18?12:0);x<35;x+=25){
   round(c,x,y,21,11,3,y%32===18?'#d5c09a':'#dec9a3');
  }
 }
 for(let i=0;i<38;i++){const x=-680+(i*173%1360),y=-450+(i*257%870);if(Math.abs(x)<100||Math.hypot(x,y-70)<240)continue;c.fillStyle='#cbe29a';c.fillRect(x,y,3,9);c.fillRect(x+5,y+2,3,7);if(i%4===0){oval(c,x,y-3,4,4,'#edc68d');oval(c,x+8,y-5,3,3,'#e6afc5');}}
 TOWN_BUILDINGS.forEach(({x,y,w,h},index)=>shop(c,x,y,w,h,...BUILDING_ART[index]));
 // Crates, tools, benches and the social gathering place.
 for(const[x,y]of[[-620,-190],[-565,-187],[585,-190],[-570,290],[585,295]]){round(c,x,y,40,31,4,'#aa8050','#685337');c.strokeStyle='#d1ae70';c.lineWidth=3;c.strokeRect(x+4,y+4,32,23);}
 for(const x of [-155,110]){round(c,x,15,55,14,4,'#946a46','#67553a');round(c,x+4,28,8,15,2,'#796147');round(c,x+43,28,8,15,2,'#796147');}
 const {x:fx,y:fy,radius}=TOWN_FOUNTAIN;
 oval(c,fx,fy,radius,radius,'#969584');oval(c,fx,fy-6,66,64,'#285f75');
 oval(c,fx,fy-9,58,51,'#55adbb');oval(c,fx,fy-13,43,34,'#82d5d5');
 path(c,[[fx,fy-104],[fx+25,fy-57],[fx+16,fy-25],[fx,fy-12],[fx-17,fy-29],[fx-23,fy-55]],'#398ab4','#256582',3);
 path(c,[[fx,fy-104],[fx+3,fy-41],[fx-17,fy-29],[fx-23,fy-55]],'#a4f6ed',null);
 path(c,[[fx,fy-104],[fx+25,fy-57],[fx+3,fy-41]],'#7edee7',null);
 // Keep the fountain clear of the market roads.
 for(const[x,y]of[[-240,-190],[240,-190],[-230,270],[230,270],[-80,430],[80,430]])lamp(c,x,y);
 // The gate opens at the same break in the wall as the walking corridor.
 for(const x of [-opening-20,opening]){
  round(c,x,wall-10,20,87,4,'#b7a790','#6b7164');
  round(c,x-4,wall-18,28,18,3,'#dbcaa7','#7e7867');
 }
 path(c,[[-opening-27,wall-18],[0,wall-68],[opening+27,wall-18],
  [opening+17,wall-8],[-opening-17,wall-8]],'#3e6890','#304d5d',4);
 round(c,-78,wall-14,156,24,4,'#554731','#d2c69a');
 c.font='bold 15px "Chakra Petch",sans-serif';c.textAlign='center';
 c.fillStyle='#f4e6bb';c.fillText('ประตูเมืองลานนา',0,wall+3);
 for(let i=0;i<26;i++){const x=-950+(i*311%1900),y=i%2?-610:650;if(Math.abs(x)>120||y<0)tree(c,x,y,.8+(i%3)*.15);}
 for(let i=0;i<16;i++){tree(c,i%2?-940:920,-480+i*68,.85+(i%3)*.12);}
}
export function drawSafeTown(c,time){
 if(!backdrop&&typeof document!=='undefined'){backdrop=document.createElement('canvas');backdrop.width=2400;backdrop.height=1800;const b=backdrop.getContext('2d');b.translate(1200,900);staticMap(b);}
 if(backdrop)c.drawImage(backdrop,-1200,-900);else staticMap(c);
 const ripple=32+(time%2)*14;
 c.save();c.globalAlpha=.55*(1-(time%2)/2);c.strokeStyle='#dbffff';c.lineWidth=2;
 c.beginPath();c.ellipse(TOWN_FOUNTAIN.x,TOWN_FOUNTAIN.y-6,ripple,ripple*.7,0,0,TAU);c.stroke();c.restore();
}
export function drawTownResidents(c,time,drawHero,peers,self){
 const actors=TOWN_NPCS.filter(n=>n.service!=='exit').map(n=>({x:n.x,y:n.y,npc:n}));
 for(const p of peers)actors.push({x:p.x,y:p.y,peer:p});actors.push({x:self.p.x,y:self.p.y,self:true});actors.sort((a,b)=>a.y-b.y);
 for(const a of actors){
  let name,color;
  c.save();c.translate(a.x,a.y);c.scale(.72,.72);c.translate(-a.x,-a.y);
  if(a.npc){const n=a.npc;drawHero(c,n.x,n.y,{job:n.job,appearance:n.id==='potions'||n.id==='pets'?'b':'a',tier:n.tier,armor:1,helmet:-1,time});name=n.name;color='#fff0bb';}
  else if(a.peer){const p=a.peer,s=p.s;drawHero(c,p.x,p.y,{job:s.job,appearance:s.app,look:s.look,tier:s.tier,plus:s.plus,armor:s.armor,helmet:s.helmet,time,moving:s.mv,direction:s.dir,facing:s.face});name=`${s.name} · Lv.${s.lv}`;color='#c6f6e1';}
  else{drawHero(c,self.p.x,self.p.y,{job:self.job,appearance:self.appearance,look:self.look,tier:self.weaponTier,plus:self.weaponPlus,armor:self.armorLook,helmet:self.helmetLook,time,moving:self.moving,direction:self.direction,facing:self.facing});name=self.name;color='#fff6cd';}
  c.restore();
  c.save();c.textAlign='center';c.font='bold 16px "Chakra Petch",sans-serif';c.lineWidth=4;c.strokeStyle='#29493de8';c.strokeText(name,a.x,a.y-82);c.fillStyle=color;c.fillText(name,a.x,a.y-82);c.restore();
 }
}
