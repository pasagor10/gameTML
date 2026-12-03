// Draw from the roots so the tree can be depth-sorted with nearby characters.
export function drawWoodlandFir(c,x,y,w,h,variant=0,sway=0) {
 const palettes=[
  ['#264b43','#38674c','#5c895b'],
  ['#244452','#355e65','#609088'],
  ['#263e58','#405c79','#718fac'],
 ];
 const [shade,mid,light]=palettes[variant];
 c.save();c.translate(x,y);c.scale(w/100,h/150);
 c.fillStyle='#142b4045';
 c.beginPath();c.ellipse(6,3,42,10,0,0,Math.PI*2);c.fill();
 c.fillStyle='#513a36';
 c.beginPath();c.moveTo(-13,1);c.quadraticCurveTo(-5,-13,-5,-44);
 c.lineTo(7,-45);c.quadraticCurveTo(6,-13,15,1);
 c.lineTo(3,-3);c.lineTo(-4,2);c.closePath();c.fill();
 c.strokeStyle='#977155';c.lineWidth=2;
 c.beginPath();c.moveTo(-3,-3);c.quadraticCurveTo(1,-11,0,-25);c.stroke();
 c.translate(0,-23);c.rotate(sway);c.translate(0,23);
 for(let tier=0;tier<5;tier++){
  const reach=47-tier*8,base=-19-tier*22,tip=base-41;
  const lean=Math.sin(tier*1.8+variant)*6;
  c.fillStyle=tier%2?mid:shade;
  c.beginPath();c.moveTo(lean,tip);
  c.bezierCurveTo(lean-7,tip+18,-reach*.62,base-8,-reach,base-1);
  c.quadraticCurveTo(-reach*.63,base+3,-reach*.56,base-2);
  c.quadraticCurveTo(-reach*.35,base+8,2,base+4);
  c.quadraticCurveTo(reach*.55,base+7,reach,base-3);
  c.bezierCurveTo(reach*.52,base-7,lean+4,tip+16,lean,tip);
  c.closePath();c.fill();
  c.fillStyle=light;
  c.beginPath();c.moveTo(lean,tip+6);
  c.quadraticCurveTo(lean-7,tip+22,-reach*.76,base-3);
  c.quadraticCurveTo(-reach*.28,base-5,lean,tip+6);c.fill();
  for(const side of [-1,1]){
   for(let needle=1;needle<=4;needle++){
    const x=reach*side*needle*.173,y=base-4-needle*.55;
    c.beginPath();c.moveTo(x*.48,y-8);c.quadraticCurveTo(x*.8,y-3,x,y);
    c.strokeStyle=side<0?light+'85':shade+'ad';c.lineWidth=1.05;c.stroke();
   }
  }
  c.strokeStyle=mid;c.lineWidth=1.6;
  c.beginPath();c.moveTo(lean+3,tip+13);
  c.quadraticCurveTo(reach*.35,base-12,reach*.8,base-5);c.stroke();
 }
 c.restore();
}
