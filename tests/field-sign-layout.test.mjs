import test from 'node:test';
import assert from 'node:assert/strict';
import {placeFieldSigns,rectsOverlap} from '../src/field-sign-layout.js';
import {luminaFieldCamera} from '../src/lumina-field-camera.js';
import {LUMINA_FIELDS,luminaPortal} from '../src/world.js';
import {fieldScenes} from '../src/lumina-field-scenes.js';
import {isInArena} from '../src/arena.js';

for(const viewport of [{width:375,height:812},{width:1440,height:900}]){
  test(`field signs clear each other, actors and the HUD at ${viewport.width}px`,()=>{
    const {width,height}=viewport;
    const blockers=[
      {x:8,y:10,w:153,h:127}, // player and quest bars
      {x:width-91,y:38,w:84,h:198}, // social and pause controls
      {x:8,y:height-179,w:102,h:85}, // minimap
      {x:width-201,y:height-169,w:194,h:64}, // manual skills
      {x:0,y:height-79,w:width,h:79}, // bottom dock
      {x:width/2-24,y:height/2-21,w:48,h:71}, // hero
      {x:width/2+55,y:height/2-25,w:47,h:56}, // creature
    ];
    const labels=[
      {id:'gate',x:width-45,y:height-126,w:176,h:38,priority:4},
      {id:'start-farm',x:width/2,y:height/2-28,w:169,h:38,priority:3},
      {id:'farm-1',x:width/2+14,y:height/2+8,w:155,h:38,priority:2},
      {id:'landmark',x:width/2-25,y:height/2+35,w:142,h:38,priority:1},
    ];
    const placed=placeFieldSigns(labels,viewport,blockers);
    assert.ok(placed.some(({id,box})=>id==='gate'&&box.y+box.h<height-176),'gate moved up out of the skill buttons');
    assert.ok(placed.some(({id})=>id==='start-farm'),'first farm direction is retained');
    for(const [i,{box}] of placed.entries()){
      assert.ok(box.x>=0&&box.y>=0&&box.x+box.w<=width&&box.y+box.h<=height);
      assert.ok(!blockers.some(region=>rectsOverlap(box,region)));
      assert.ok(!placed.slice(0,i).some(other=>rectsOverlap(box,other.box)));
    }
  });
}

test('mobile camera keeps the destination gate above the action controls on approach',()=>{
  const width=375,height=812;
  for(const map of LUMINA_FIELDS)for(const portal of map.portals){
    const {landing,position}=portal;
    const camera=luminaFieldCamera(map,landing,width,height,.60);
    const y=(position.y-camera.y)*camera.z+camera.cy;
    assert.ok(y>90&&y<height-190,`${portal.id}: ${y}`);
  }
});

test('meadow arrival shows the western rim on desktop and the first-farm approach on mobile',()=>{
  const meadow=LUMINA_FIELDS[0],portal=luminaPortal('meadow','town');
  const wide=luminaFieldCamera(meadow,meadow.spawn,1440,900,.88);
  const left=wide.x-720/wide.z;
  assert.ok(left<portal.rim.x-50);
  const phone=luminaFieldCamera(meadow,meadow.spawn,375,812,.60);
  assert.ok(phone.x>meadow.spawn.x);
  assert.ok(phone.cy>250&&phone.cy<550);
});

test('desktop views along the route and across the field have a composed landmark nearby',()=>{
  for(const map of LUMINA_FIELDS){
    const scenes=fieldScenes(map),{bounds}=map;
    for(let y=bounds.top+190;y<bounds.bottom;y+=185)for(let x=bounds.left+190;x<bounds.right;x+=235){
      if(!isInArena({x,y},80,map.polygon))continue;
      const camera=luminaFieldCamera(map,{x,y},1440,900,.88);
      assert.ok(scenes.some(scene=>Math.abs(scene.x-camera.x)<940&&Math.abs(scene.y-camera.y)<585),
        `${map.id}: no scene near ${x},${y}`);
    }
  }
});
