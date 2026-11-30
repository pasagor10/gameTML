export const VALLEY_NAME='หุบเขากระดูก';
export const VALLEY_LEVEL=21;
export const VALLEY_HUNT_TARGET=10;
export const FOREST_VALLEY_GATE={x:865,y:-690};
export const FOREST_VALLEY_RETURN={x:755,y:-535};
export const VALLEY_FOREST_GATE={x:-910,y:975};

export const VALLEY={
  id:'valley',name:VALLEY_NAME,levels:'21–30',stage:21,entry:{x:-810,y:800},
  habitats:[
    {id:'valley-scouts',name:'ทหารโครงกระดูก',levels:'21–23',type:'runner',x:-550,y:525,count:8,spread:100,aggro:205},
    {id:'valley-vultures',name:'ฝูงแร้งผาหิน',levels:'23–25',type:'emberbat',x:-870,y:60,count:7,spread:110,aggro:220},
    {id:'valley-scorpions',name:'แมงป่องทราย',levels:'24–27',type:'spitter',x:65,y:295,count:8,spread:115,aggro:245},
    {id:'valley-boars',name:'ฝูงหมูป่าเขี้ยวศิลา',levels:'26–28',type:'runner',x:580,y:30,count:8,spread:128,aggro:255},
    {id:'valley-constructs',name:'โกเลมผลึกอำพัน',levels:'28–30',type:'brute',x:510,y:-540,count:7,spread:118,aggro:275},
  ],
};
