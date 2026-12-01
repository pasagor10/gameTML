export const VALLEY_NAME='หุบเขากระดูก';
export const VALLEY_LEVEL=21;
export const VALLEY_HUNT_TARGET=10;
export const FOREST_VALLEY_GATE={x:865,y:-690};
export const FOREST_VALLEY_RETURN={x:755,y:-535};
export const VALLEY_FOREST_GATE={x:-910,y:975};

export const VALLEY={
  id:'valley',name:VALLEY_NAME,levels:'21–30',stage:21,respawnSeconds:4,xpMultiplier:5,entry:{x:-810,y:800},
  habitats:[
    {id:'valley-scouts',name:'ทหารโครงกระดูก',levels:'21–23',type:'runner',x:-550,y:525,count:12,spread:122,aggro:205},
    {id:'valley-vultures',name:'ฝูงแร้งผาหิน',levels:'23–25',type:'emberbat',x:-870,y:60,count:10,spread:132,aggro:220},
    {id:'valley-scorpions',name:'แมงป่องทราย',levels:'24–27',type:'spitter',x:65,y:295,count:12,spread:138,aggro:245},
    {id:'valley-boars',name:'ฝูงหมูป่าเขี้ยวศิลา',levels:'26–28',type:'runner',x:580,y:30,count:13,spread:150,aggro:255,xpMultiplier:6},
    {id:'valley-constructs',name:'โกเลมผลึกอำพัน',levels:'28–30',type:'brute',x:510,y:-540,count:15,spread:155,aggro:275,xpMultiplier:7},
    {id:'valley-ridge',name:'ฝูงแร้งสันเขา',levels:'27–29',type:'emberbat',x:20,y:-230,count:11,spread:135,aggro:245,xpMultiplier:6},
    {id:'valley-amber-pass',name:'โกเลมทางผ่านอำพัน',levels:'28–30',type:'brute',x:805,y:-330,count:11,spread:110,aggro:245,xpMultiplier:7},
  ],
};
