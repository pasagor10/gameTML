import {luminaField,luminaLandmark,luminaPortal} from './world.js';

export const VALLEY_NAME='หุบเขากระดูก';
export const VALLEY_LEVEL=21;
export const VALLEY_HUNT_TARGET=10;
export const FOREST_VALLEY_GATE=luminaPortal('forest','valley').position;
export const FOREST_VALLEY_RETURN=luminaPortal('forest','valley').landing;
export const VALLEY_FOREST_GATE=luminaPortal('valley','forest').position;

export const VALLEY={
  id:'valley',name:VALLEY_NAME,levels:'21–30',stage:21,respawnSeconds:12,xpMultiplier:5,dropScale:3,entry:luminaField('valley').spawn,
  habitats:[
    {id:'valley-scouts',name:'ทหารโครงกระดูก',levels:'21–23',type:'runner',x:-550,y:525,count:4,spread:122,aggro:205},
    {id:'valley-vultures',name:'ฝูงแร้งผาหิน',levels:'23–25',type:'emberbat',x:-870,y:60,count:4,spread:132,aggro:220},
    {id:'valley-scorpions',name:'แมงป่องทราย',levels:'24–27',type:'spitter',x:65,y:295,count:4,spread:138,aggro:245,drop:{kind:'helmet',tier:2,chance:.12}},
    {id:'valley-boars',name:'ฝูงหมูป่าเขี้ยวศิลา',levels:'26–28',type:'runner',x:580,y:30,count:4,spread:150,aggro:255,xpMultiplier:6},
    {id:'valley-constructs',name:'โกเลมผลึกอำพัน',levels:'28–30',type:'brute',x:510,y:-540,count:4,spread:155,aggro:275,xpMultiplier:10,drop:{kind:'armor',tier:2,chance:.10}},
    {id:'valley-ridge',name:'ฝูงแร้งสันเขา',levels:'27–29',type:'emberbat',x:20,y:-230,count:4,spread:135,aggro:245,xpMultiplier:6},
    {id:'valley-amber-pass',name:'โกเลมทางผ่านอำพัน',levels:'28–30',type:'brute',x:805,y:-330,count:4,spread:110,aggro:245,xpMultiplier:10,drop:{kind:'armor',tier:2,chance:.10}},
  ],
};

export const VALLEY_TOWERS=[
  {id:'valley-tower-west',name:'เสาผากระดูก',...luminaLandmark('valley','valley-tower-west'),level:23,guards:['runner','runner','emberbat']},
  {id:'valley-tower-river',name:'เสาหุบทราย',...luminaLandmark('valley','valley-tower-river'),level:25,guards:['spitter','spitter','runner']},
  {id:'valley-tower-ridge',name:'เสาสันเขา',...luminaLandmark('valley','valley-tower-ridge'),level:27,guards:['emberbat','emberbat','brute']},
  {id:'valley-tower-amber',name:'เสาผลึกอำพัน',...luminaLandmark('valley','valley-tower-amber'),level:29,guards:['brute','brute','spitter']},
];
export const VALLEY_TORCHES=[
  {id:'valley-torch-west',name:'คบเพลิงซี่โครง',x:-430,y:70},
  {id:'valley-torch-center',name:'คบเพลิงคาราวาน',x:-240,y:-115},
  {id:'valley-torch-east',name:'คบเพลิงกะโหลก',x:20,y:55},
];
export const VALLEY_AMBER_EVENT={id:'valley-amber-event',name:'โกเลมอำพันหลับใหล',...luminaField('valley').secret.position,level:28,guards:['brute']};
