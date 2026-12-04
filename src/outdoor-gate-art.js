import {oval,poly,rr,line,glow,text} from './town-art.js';

export function drawOutdoorGate(ctx,gate,time,locked=false,showSign=true) {
  const accent=gate.to==='valley'?'#f2a862':gate.to==='forest'?'#ab98f4':gate.to==='town'?'#8ff2ff':'#f4d17a';
  const dark=gate.to==='valley'?'#78543f':gate.to==='forest'?'#403963':'#344766';
  ctx.save();ctx.translate(gate.x,gate.y);
  oval(ctx,0,22,172,42,'#18263844');
  for(let i=0;i<3;i++)rr(ctx,-144+i*12,6-i*10,288-i*24,26,6,'#778499','#43526a',3);
  ctx.save();ctx.beginPath();ctx.moveTo(-70,6);ctx.lineTo(-70,-98);
  ctx.arc(0,-98,70,Math.PI,0);ctx.lineTo(70,6);ctx.closePath();ctx.clip();
  const portal=ctx.createLinearGradient(0,-165,0,10);
  portal.addColorStop(0,'#172541');portal.addColorStop(1,locked?'#3c4054':accent);
  ctx.fillStyle=portal;ctx.fillRect(-72,-170,144,179);
  if(!locked){
    for(let i=0;i<6;i++){
      const p=(time*.48+i/6)%1;
      ctx.globalAlpha=(1-p)*.46;
      ctx.beginPath();ctx.ellipse(0,1-p*144,10+p*59,4+p*16,0,0,Math.PI*2);
      ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.stroke();
    }
  }
  ctx.restore();
  for(const side of [-1,1]){
    const x=side*103;
    rr(ctx,x-29,-146,58,158,8,'#8c9cac','#45536c',3);
    rr(ctx,x-35,-155,70,18,5,'#cad4dc','#586781',3);
    rr(ctx,x-34,-10,68,23,5,'#afbdc6','#586781',3);
    for(let y=-124;y<-20;y+=26)line(ctx,x-27,y,x+27,y,'#5b6d84',2);
    poly(ctx,[[x-34,-158],[x,-215],[x+34,-158]],dark,'#35415c',3);
    poly(ctx,[[x-12,-205],[x,-235],[x+12,-205],[x,-187]],accent,dark,3);
    if(!locked)glow(ctx,x,-205,42,`${accent}90`);
    poly(ctx,[[x-15,-108],[x+15,-108],[x+15,-54],[x,-64],[x-15,-54]],dark,accent,2);
  }
  ctx.beginPath();ctx.moveTo(-70,-92);ctx.arc(0,-98,70,Math.PI,0);
  ctx.strokeStyle='#44556e';ctx.lineWidth=24;ctx.stroke();
  ctx.strokeStyle='#b8c6d5';ctx.lineWidth=16;ctx.stroke();
  poly(ctx,[[-27,-173],[0,-208],[27,-173],[0,-145]],dark,accent,3);
  poly(ctx,[[-8,-174],[0,-189],[8,-174],[0,-161]],accent,'#f3effc',2);
  if(showSign){
    rr(ctx,-130,-264,260,57,10,'#21314bee','#ead49a',3);
    text(ctx,gate.label,0,-245,20,'#fff0ba');
    text(ctx,typeof locked==='string'?locked:locked?`ต้องการเลเวล ${gate.level}`:'เดินผ่านประตูเพื่อเดินทาง',0,-222,13,'#d5e5ec');
  }
  if(!locked){
    const bob=Math.sin(time*3)*6+(showSign?0:45);
    poly(ctx,[[-10,-284+bob],[10,-284+bob],[0,-270+bob]],accent,'#302b55',2);
  }
  ctx.restore();
}
