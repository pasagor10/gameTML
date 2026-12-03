// Canvas artwork palettes keyed by the live atlas IDs.
const palettes = {
 town: ['#203847','#587987','#c0ac83','#b7efe6','#66849a'],
 meadow: ['#305c46','#65975c','#d7bd80','#e3ed91','#8caa59'],
 forest: ['#163443','#3a6256','#aa9771','#9affe5','#6473a1'],
 valley: ['#44353c','#9c7059','#ba956b','#ead4a3','#9b7e6f'],
 'camp-fern': ['#193e44','#4f775a','#b69e6e','#e7b57d','#7dbf7b'],
 fern: ['#143d3f','#347556','#9f966b','#b4e686','#62a86c'],
 amber: ['#5a3a41','#956748','#d7a478','#ffce76','#c9844e'],
 mist: ['#263943','#507270','#a7a38c','#b9eee4','#78938e'],
 'camp-snow': ['#2f4963','#879faa','#d6d9c6','#ffbb80','#658ba0'],
 snow: ['#31455d','#8b9eae','#d9e4df','#bff1ff','#6692ad'],
 glacier: ['#304d69','#668da8','#c2e1e5','#84f4ff','#4aaebe'],
 thunder: ['#34405e','#5d687a','#b2a781','#e7da8d','#8a84b9'],
 'camp-cinder': ['#33343a','#666b5a','#a99a7e','#fdab71','#757c71'],
 cinder: ['#282a36','#585057','#a29284','#f89c67','#756169'],
 magma: ['#352934','#765045','#b28b75','#ffe099','#ef713c'],
 ruins: ['#382e3d','#715b60','#b49782','#ffd6a1','#8b787b'],
 'camp-lotus': ['#262b54','#4f5779','#b1a096','#d8c4ff','#8f7da9'],
 lotus: ['#252944','#576683','#aba0aa','#f5bce9','#9a7cb8'],
 prism: ['#242f55','#556692','#aca6c4','#b9eaff','#9988db'],
 crown: ['#202c55','#6279a5','#ccc6d5','#f2e1ff','#91bcef'],
};

export function regionPalette(id) {
 return palettes[id];
}

function ellipse(c,x,y,rx,ry,fill) {
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 c.fillStyle=fill;c.fill();
}

// Called while building the existing ground cache, behind routes and world props.
export function paintRegionSurface(c,id) {
 const [shadow,light,,accent,feature]=regionPalette(id);
 const wash=c.createLinearGradient(-1100,-1150,1050,1280);
 wash.addColorStop(0,shadow);
 wash.addColorStop(.55,light);
 wash.addColorStop(1,shadow);
 c.fillStyle=wash;
 c.fillRect(-2200,-1750,4400,3500);
 let seed=137+id.length*73+id.charCodeAt(0);
 const random=()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
 };
 for(let i=0;i<42;i++){
  const x=(random()-.5)*3550,y=(random()-.5)*2850,r=55+random()*170;
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,feature+'55');
  light.addColorStop(1,feature+'00');
  ellipse(c,x,y,r,r,light);
 }
 for(let i=0;i<2300;i++){
  const x=(random()-.5)*4150,y=(random()-.5)*3350,r=2+random()*11;
  ellipse(c,x,y,r,1+r*.26,i%5===0?accent+'45':i%2===0?feature+'63':'#07162237');
 }
}
