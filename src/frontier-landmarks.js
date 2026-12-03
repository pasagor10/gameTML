import {glow,line,oval,poly,rnd,rr} from './town-art.js';
import {isInArena} from './arena.js';
import {FRONTIER_BACK,FRONTIER_FORWARD,FRONTIER_VENDOR} from './frontier.js';

// Hand-placed detail groups give each route its own silhouette and points of reference.
const accents={
 'camp-fern': [['cargo',-280,80],['bloom',200,325],['cargo',305,-95]],
 fern: [['bloom',-686,196],['cargo',-540,-288],['bloom',294,-646]],
 amber: [['cargo',-455,-120],['geode',-654,-363],['geode',650,345]],
 mist: [['boardwalk',-485,-76],['bloom',622,206],['boardwalk',-165,619]],
 'camp-snow': [['cargo',-211,163],['geode',255,375],['cargo',372,-325]],
 snow: [['geode',-711,43],['cargo',-470,294],['geode',480,-164]],
 glacier: [['geode',-715,-360],['geode',349,198],['marker',-382,-506]],
 thunder: [['marker',-687,-264],['marker',401,364],['geode',642,-289]],
 'camp-cinder': [['cargo',-246,195],['marker',218,373],['cargo',439,-12]],
 cinder: [['log',-518,547],['log',331,-425],['bloom',690,387]],
 magma: [['geode',-685,-340],['marker',450,434],['geode',651,-335]],
 ruins: [['marker',-733,-148],['cargo',279,380],['marker',678,-216]],
 'camp-lotus': [['boardwalk',-212,167],['bloom',242,380],['cargo',416,152]],
 lotus: [['boardwalk',-445,-112],['bloom',401,420],['bloom',672,-253]],
 prism: [['geode',-468,-130],['marker',330,402],['geode',670,-293]],
 crown: [['marker',-702,139],['geode',342,-635],['marker',658,-212]],
};

const dimensions={cargo:[118,86],bloom:[117,82],geode:[128,130],boardwalk:[140,53],marker:[84,165],log:[143,70]};

export function frontierLandmarks(region){
 return (accents[region.id]??[]).flatMap(([detail,x,y],index)=>{
  const [w,h]=dimensions[detail],point={x,y};
  const blockers=[FRONTIER_BACK,FRONTIER_FORWARD,...(region.camp?[FRONTIER_VENDOR]:[])];
  if(!isInArena(point,w*.5)||blockers.some(p=>Math.hypot(x-p.x,y-p.y)<w*.5+82))return [];
  return [{...point,w,h,kind:'regional-detail',detail,seed:region.stage+index*19}];
 });
}

function cargo(c,color,t){
 for(const [x,y,w,h] of [[-34,1,46,33],[13,5,36,27],[-18,-24,30,22]]){
  poly(c,[[x,y],[x+w,y],[x+w,y-h],[x,y-h]],'#825b47','#493842',2);
  poly(c,[[x,y-h],[x+7,y-h-6],[x+w+8,y-h-6],[x+w,y-h]],'#b18b64');
  poly(c,[[x+w,y-h],[x+w+8,y-h-6],[x+w+8,y-5],[x+w,y]],'#654738');
  line(c,x+4,y-5,x+w-4,y-h+4,'#bd966e',2.6);
 }
 line(c,-47,5,-47,-57,'#62493d',4);
 poly(c,[[-46,-54],[-18+Math.sin(t*3)*3,-48],[-24,-33],[-46,-36]],color,'#59434b',1);
}

function bloom(c,color,t,seed){
 for(let i=0;i<9;i++){
  const x=(rnd(seed+i*3)-.5)*96,y=2+rnd(seed+i*3+1)*9;
  const height=12+rnd(seed+i*3+2)*40,tip=x+Math.sin(t*2+i)*height*.1;
  line(c,x,y,tip,y-height,'#557957',2.1);
  for(const side of [-1,1])poly(c,[[x,y-6],[x+side*8,y-19],[x+side*5,y-7]],'#94a75f');
  if(i%2===0){
   for(let j=0;j<5;j++){
    const a=j*Math.PI*2/5;
    oval(c,tip+Math.cos(a)*4,y-height+Math.sin(a)*3,3.2,2.5,color);
   }
   oval(c,tip,y-height,2,1.6,'#ffeac1');
  }
 }
}

function geode(c,color,t){
 for(const [x,y,h,w] of [[-30,4,47,12],[4,1,79,15],[33,7,40,10]]){
  poly(c,[[x-w,y],[x-w,y-h*.63],[x+2,y-h],[x+w,y-h*.63],[x+w,y]],color,'#435173',1.8);
  poly(c,[[x+2,y-h],[x+w,y-h*.63],[x+w,y],[x+1,y]],'#303a665e');
  line(c,x+1,y-h+6,x-w*.72,y-h*.61,'#f1faff',1.5);
  const mote=(t*.6+h)%1;
  oval(c,x+Math.sin(mote*6)*12,y-h-3-mote*19,2,1.6,'#e5eafa');
 }
}

function boardwalk(c,t){
 for(let i=0;i<8;i++){
  const x=-58+i*16,y=(i%2)*2;
  rr(c,x,y-21,15,27,2,i%2?'#8e715b':'#a48769','#4d4547',1);
  line(c,x+4,y-17,x+4,y+1,'#d2ad823d',1);
 }
 for(const x of [-55,58]){
  line(c,x,6,x,-35,'#63564b',5);
  oval(c,x,-35,3,2,'#be9a70');
 }
 c.beginPath();c.moveTo(-55,-30);c.quadraticCurveTo(0,-17+Math.sin(t)*2,58,-30);
 c.strokeStyle='#c5a982';c.lineWidth=2;c.stroke();
}

function marker(c,color,t){
 poly(c,[[-24,6],[-20,-13],[19,-13],[25,6]],'#7d737e','#37384c',2);
 poly(c,[[-14,-11],[-12,-90],[0,-107],[13,-88],[14,-11]],'#6e647b','#3e3a54',2);
 poly(c,[[0,-107],[13,-88],[14,-11],[3,-11]],'#49465f');
 for(let i=0;i<4;i++)line(c,-7,-27-i*12,1,-31-i*12,'#adb1ae80',1.35);
 const y=-114+Math.sin(t*2)*4;
 glow(c,0,y,29,'rgba(152,198,242,.28)');
 poly(c,[[0,y-9],[6,y],[0,y+8],[-6,y]],color,'#eee5cf',1.2);
}

function fallenLog(c,t,seed){
 poly(c,[[-66,-15],[-57,-32],[45,-7],[55,4],[36,15],[-53,-10]],'#654845','#42343e',2);
 for(let i=0;i<5;i++)line(c,-58,-27+i*3,41,-5+i*3,i%2?'#8f6248':'#ad7952',1.7);
 oval(c,40,3,16,12,'#a57b5b');oval(c,41,3,10,8,'#765543');oval(c,42,2,5,4,'#604234');
 c.save();c.translate(-36,-20);c.scale(.45,.45);bloom(c,'#dc855d',t,seed);c.restore();
}

export function drawFrontierLandmark(c,prop,t){
 const {detail,region,seed,w}=prop;
 const color=region.id==='amber'?'#82cffa':region.accent;
 oval(c,0,6,w*.48,12,'#18233750');
 if(detail==='cargo')cargo(c,color,t);
 else if(detail==='bloom')bloom(c,color,t,seed);
 else if(detail==='geode')geode(c,color,t);
 else if(detail==='boardwalk')boardwalk(c,t);
 else if(detail==='marker')marker(c,color,t);
 else fallenLog(c,t,seed);
}
