// Compact pink normal hits; larger gold-orange critical hits with an impact sparkle.
// Layout stays in screen pixels so camera zoom never turns hits into tiny text.
export function layoutDamageNumbers(effects,zoom=1){
 const groups=new Map(),visible=[];
 for(const f of effects){
  if(f.kind!=='number'||!Number.isFinite(f.value)||f.value<2||f.life<=0)continue;
  const key=f.targetId??`${Math.round(f.x/30)}:${Math.round(f.y/30)}`;
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(f);
 }
 const unit=1/Math.max(.15,zoom),placed=[];
 for(const group of groups.values()){
  const hits=group.slice(-5),anchor=hits.at(-1);
  // Enemies packed together would stack their columns into one unreadable pile:
  // nudge each column sideways until it clears the columns already placed.
  let ax=anchor.x;
  for(let tries=0;tries<6&&placed.some(p=>Math.abs(p.x-ax)<44*unit&&Math.abs(p.y-anchor.y)<70*unit);tries++)ax=anchor.x+(tries%2?-1:1)*Math.ceil((tries+1)/2)*48*unit;
  placed.push({x:ax,y:anchor.y});
  for(let i=0;i<hits.length;i++){
   const f=hits[i],age=Math.max(0,Math.min(1,1-f.life/f.max)),row=hits.length-1-i;
   const pop=age<.16?1+Math.sin(age/.16*Math.PI)*.14:1;
   visible.push({f,x:ax+((row%2)*3-1.5)*unit,y:anchor.y-(row*(hits.some(hit=>hit.matchup!==undefined&&hit.matchup!==1)?33:22)+age*17+10)*unit,alpha:Math.min(1,(1-age)/.3)*(1-row*.07),pop,unit});
  }
 }
 return visible.slice(-40);
}
function impactStar(c,x,y){
 c.save();c.translate(x,y);c.fillStyle='#ffdc58';c.strokeStyle='#fff9ce';c.lineWidth=1.4;c.beginPath();
 for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?4:10;i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.stroke();c.restore();
}
export function drawDamageNumbers(c,effects,zoom){
 for(const hit of layoutDamageNumbers(effects,zoom)){
  const {f,x,y,alpha,pop,unit}=hit,size=f.crit?25:17,label=String(Math.round(f.value));
  c.save();c.translate(x,y);c.scale(unit*pop,unit*pop);c.globalAlpha=alpha;
  c.font=`900 ${size}px "Arial Black", "Chakra Petch", sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.miterLimit=2;
  const width=c.measureText(label).width,limit=f.crit?166:120;if(width>limit)c.scale(limit/width,1);
  if(f.matchup<1||f.matchup>1){
   const strong=f.matchup>1;
   c.strokeStyle='#242023';c.lineWidth=4;c.strokeText(label,0,0);
   c.fillStyle=strong?'#ffbc55':'#c6ccd1';c.fillText(label,0,0);
   c.font='700 11px "Noto Sans Thai", sans-serif';
   const note=strong?'ได้เปรียบ!':'ต้านทาน';
   c.lineWidth=3;c.strokeText(note,0,-size*.77);c.fillText(note,0,-size*.77);
   c.restore();continue;
  }
  if(f.crit)impactStar(c,-Math.min(width,166)/2-8,-2);
  c.strokeStyle=f.crit?'#653016':'#3e142d';c.lineWidth=f.crit?6:4;c.strokeText(label,0,1);
  c.strokeStyle='#fff9ed';c.lineWidth=f.crit?4:2.6;c.strokeText(label,0,0);
  c.strokeStyle=f.crit?'#b75212':'#85204f';c.lineWidth=f.crit?1.4:1;c.strokeText(label,0,0);
  const fill=c.createLinearGradient(0,-size*.48,0,size*.5);
  fill.addColorStop(0,f.crit?'#fff9cc':'#ffc4df');fill.addColorStop(.25,f.crit?'#ffe985':'#ff80bd');fill.addColorStop(.55,f.crit?'#ffbd35':'#ff3198');fill.addColorStop(1,f.crit?'#f07916':'#d81477');
  c.fillStyle=fill;c.fillText(label,0,0);c.restore();
 }
}
