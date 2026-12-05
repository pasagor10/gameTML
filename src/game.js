import {renderJournal,trackerText,npcQuestBadge,drawQuestBadge} from './quest-ui.js';
import {claimDailyChest,canAccept,journalQuests,trackedQuest,trackQuest} from './quest-engine.js';
import {updateFieldHud,drawFieldProp,drawQuestCelebration,showQuestBanner,openFieldChest,rareImpact,hitStopped,shakeCamera} from './quest-feel.js';
import {FIELD_CONTENT,FIELD_TEXT,CAMP_KEEPERS} from './field-content.js';
import {FIELD_POINTS} from './field-points.js';
import {fieldMarks,EVENT_RADIUS} from './field-events.js';
import {MATERIALS,RECIPES,elementChangeCost} from './materials.js';
import {QUEST_UI_TEXT} from './quest-data.js';
import {MEADOW_DISCOVERIES,MEADOW_NAME} from './meadow.js';
import {caravanObjective,caravanPoint,drawCaravanMark} from './meadow-caravan.js';
import {canBackgroundFarm,pendingFarmCheckpoint,stepBackgroundFarm} from './background-auto.js';
import {VALLEY_TOWERS,VALLEY_TORCHES,VALLEY_AMBER_EVENT} from './bone-valley.js';
import {renderRegionAtlas} from './region-atlas.js';
import {openMarket,pendingMarketTransfer} from './market-ui.js';
import {drawCamp,drawFrontier,drawFrontierProp,frontierProps} from './frontier-art.js';
import {frontierVendor} from './frontier.js';
import {drawValleyTrial} from './bone-valley-art.js';
import {drawLuminaField,luminaFieldProps,drawLuminaFieldProp} from './lumina-field-art.js';
import {WORLD_MAPS,outdoorLayout} from './world.js';
import {fieldRoadDestinations,fieldWaypoints} from './lumina-field-scenes.js';
import {luminaFieldCamera} from './lumina-field-camera.js';
import {placeFieldSigns} from './field-sign-layout.js';
import {onLuminaWater} from './lumina-terrain.js';
import {drawValleyMonster} from './valley-monster-art.js';
import {drawOutdoorGate} from './outdoor-gate-art.js';
import {drawMeadowMonster} from './meadow-monster-art.js';
import {drawForestMonster} from './forest-monster-art.js';
import {drawMinimap} from './minimap.js';
import{FOREST_LANDMARKS,nearbyOutdoorGate,outdoorGates,outdoorRegion,outdoorRegionForStage}from'./twilight.js';
import {openDuelArena} from './duel-ui.js';
import{installPlayInsights,reportClientIssue}from'./play-insights.js';
import{openFeedback}from'./feedback.js';
import{TOWN_NPCS,TOWN_SPAWN,GATE_RETURN,atTownGate,nearestTownNPC,townCamera,townNPCAt}from'./safe-town.js';
import{GUARD_DIALOGUE,MAIN_QUEST_TITLE,QUEST_STEPS}from'./quests.js';
import{drawSafeTown,drawTownResidents,sprite}from'./town-art.js';
import{mountTownUI}from'./town-ui.js';
import {drawDamageNumbers} from './damage-numbers.js';
import {openTopupPanel} from './topup-panel.js';
import {openGoldPacks} from './gold-packs.js';
import {mergeGoldGrants} from './gold-grants.js';
import {track} from './analytics.js';
import {mountSocial} from './social-ui.js';
import {PartyLink} from './party.js';
import {leaderboard} from './rivals.js';
import {createCharacterStore,CHARACTER_LIMIT,CURRENT_ROSTER} from './characters.js?v=novice1';
import {paintHeroPortrait,animateLobby} from './lobby-art.js';
import {openHeroCreator} from './hero-creator.js?v=ranger-preview2';
import {starterLook} from './hero-look.js';
import {whenCutoutReady} from './cutout.js';
import {whenPaintedKnightReady} from './painted-knight.js';
import {createFrameMeter} from './perf/meter.js';
import {loadSceneArt,drawForest,drawSlime,sceneStatus} from './scene-art.js';
import {cameraPosition,explorationZoom,isInArena,ARENA_HALF} from './arena.js';
import {cameraZoom} from './sprite-layout.js';
import {loadSprites,spriteStatus,prewarmJob} from './sprites.js';
import {ELEMENTS,elementColor,elementLabel,elementMultiplier,normalizeElement} from './elements.js';
import {SKILL_TARGETING} from './skill-targeting.js';
import {Run,ATTACK_RANGE,SKILLS,CLASSES,RIFT_TIME,RIFT_RULES,FIELD_MARKS,AUTO_BUILDS,maxLevel,activeSlots,respecCost,SKILL_CD,randomHeroName,cleanHeroName,MAGNET_COOLDOWN,stageInfo,WORLD_NAMES,STAGES_PER_WORLD,LAST_STAGE,FARM_RETRY,BERSERK_AT,MAGNET_LIMIT_FROM,MAGNET_GRANT,PARTY_XP_BONUS,PARTY_DROP_BONUS} from './model.js';
import {SUPPLIES,BUFFS,ENHANCE_RATE,DROP_FROM,supplyPrice,refreshPrice} from './shop.js';
import {ARMOR,SLOTS,SLOT_NAMES,SLOT_ICONS,MAX_PLUS,itemName,itemStats,statText,canEquip,sellPrice,enhanceCost} from './loot.js';
import {drawItemIcon} from './item-art.js';
import {TIERS,REQ_LEVEL,TIER_PERKS,WEAPON_NAMES,weaponName,drawWeaponIcon,loadWeaponArt} from './weapons.js';
import {drawShot,drawZone,drawDrone,drawSkillEffect} from './skill-fx.js';
import {loadMonsters,drawMonster,skinFor,BOSS_NAMES} from './monsters.js';
import {sfx,music,setSound,setMusic,soundOn,unlockAudio,prepareMusic} from './sound.js';
import {skillArt} from './skill-art.js';
import {applyIcons,setIcon,iconSvg} from './ui-icons.js';
const coin=()=>`<span class="coin-i">${iconSvg('coin')}</span>`;
const ico=name=>`<span class="coin-i">${iconSvg(name)}</span>`;
import {drawHero,drawFire,drawEffect,glow,setArtStyle,artStyle} from './art.js';
import {drawToonMonster,drawToonArena,drawToonPet,themeFor} from './toon.js';
import {RAID_BOSS_NAME,raidBossFor,RAID_TIME,raidOpen,raidOpensIn,raidClosesIn,raidWindow,raidGearChance} from './raid.js';
import {PETS,petDef,petStats,petPerks,MAX_PET_LV,PET_PRICE,EGG_RATES,eggPrice} from './pets.js';
// ?art=painted switches back to the generated sprites and painted forest (remembered per device).
{const asked=new URLSearchParams(location.search).get('art');let style=asked;try{if(asked)localStorage.setItem('tilmo-art',asked);else style=localStorage.getItem('tilmo-art');}catch{}setArtStyle(style||'toon');}
// Open the new roster, carrying over character names on the first visit.
let characterStore;
try{characterStore=createCharacterStore(localStorage,{index:CURRENT_ROSTER});}catch(error){
  const warning=document.createElement('p');warning.className='save-error';warning.textContent='เปิดเซฟตัวละครไม่ได้ กรุณาอนุญาตพื้นที่เก็บข้อมูลแล้วโหลดใหม่ · '+error.message;document.body.append(warning);throw error;
}
let profile=null;try{profile=JSON.parse(characterStore.getItem('tilmo-profile')||'null');}catch{}
const frameMeter=createFrameMeter();
let appearanceDraft='a';
// Camera is locked at 60%; the forest backdrop extends to fill any screen shape.
const cameraScale=.6;
// AUTO starts on: an idle new hero cannot clear stage 1-1 alone. A player's own toggle is kept.
let autoPlay=false;try{const saved=localStorage.getItem('tilmo-auto');if(saved!==null)autoPlay=saved==='1';}catch{}
let nameDraft='';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false});let w=0,h=0,dpr=1,zoom=1,run=new Run(),started=false,last=0,seen=0,uiState='',keys=new Set(),pointer=null,move={x:0,y:0},toastUntil=0,saved=false,needsRender=true,lastHudAt=-1000;const renderEnemies=[];let history=[];try{history=JSON.parse(characterStore.getItem('tilmo-runs')||'[]');if(!Array.isArray(history))history=[];}catch{}
function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,h<=500&&w>h&&matchMedia("(pointer: coarse)").matches?1.5:2);const pixelWidth=Math.round(w*dpr),pixelHeight=Math.round(h*dpr);if(canvas.width!==pixelWidth||canvas.height!==pixelHeight){canvas.width=pixelWidth;canvas.height=pixelHeight;}needsRender=true;zoom=cameraZoom(w,h)*cameraScale;}addEventListener('resize',resize);resize();
function beep(name='click',arg){sfx(name,arg);}
function toast(text){$('toast').innerHTML=String(text).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replaceAll('🪙',coin());toastUntil=performance.now()+2400;}
function stageName(){const i=stageInfo(run.stage);return `${run.hard?'ยาก ':''}${i.label}`;}
function objectiveText(){if(run.mode==='meadow'&&!run.inTown){
 const region=outdoorRegion(run.outdoorRegion),next=outdoorGates(region.id).find(g=>g.level);
 const guardian=run.enemies.find(e=>e.outdoorBoss&&e.hp>0);
 if(guardian)return `โค่น${guardian.bossName} · พลังชีวิต ${Math.ceil(guardian.hp/guardian.max*100)}%`;
 if(region.id==='meadow'&&caravanObjective(run))return caravanObjective(run);
 const bossMark=run.outdoorBossMarker();
 if(bossMark?.status==='ready')return `หมุดแดงบนมินิแมป · กด F เพื่อท้า${bossMark.name}`;
 if(region.id==='valley'&&!run.visitedOutdoor.includes('camp-fern'))return `เปิดหอพลัง ${run.valleyTowersLit()}/4 · ประตูค่ายต้อง Lv.30`;
 if(region.camp)return outdoorLayout(region.id)?'ไปที่ตลาดแล้วกด E เพื่อซื้อเสบียง':'เดินไปที่เต็นท์แล้วกด E เพื่อซื้อเสบียง';
 return next?`ตามทางหลักไป${next.label} · เลเวล ${next.level}`:'เขตล่าปลายทาง · ประตูกลับอยู่ตะวันตกเฉียงใต้';
}if(run.rift)return RIFT_RULES[run.rift.rule];if(run.inTown)return'หมู่บ้าน · พื้นที่ปลอดภัย';if(run.raid?.key&&!run.raid.room)return 'กำลังเชื่อมต่อห้องบอสโลก';if(run.raid?.fell)return 'คุณล้มแล้ว · รอผลพร้อมผู้เล่นในห้อง';if(run.mode==='raid')return `ศึกบอสโลก • ติด 1–5 ลุ้นของสีรุ้ง • โอกาสได้ของ ${Math.round(raidGearChance(run.raidBoard().length)*100)}% (ครบ 5 คนได้แน่นอน)`;if(run.job==='novice'&&run.level<10&&run.stage===1&&run.t<8)return 'เดินเข้าหามอนเพื่อโจมตี · พุ่งหลบเมื่อโดนล้อม';const g=run.enemies.find(e=>e.guardian&&e.hp>0);
  if(g?.openingGuardian)return g.exposedUntil>run.t?'เสียหลัก · สวนตอนนี้!':'หลบเส้นพุ่งสีแดงแล้วสวน';
  if(g)return `โค่นผู้พิทักษ์ด่าน ${stageName()} • หลบวงเตือนสีแดง`;
  if(run.mode==='farm')return '';
  return '';}
function weaponHud(){const worn=run.gearItem('weapon'),weapon=run.job==='novice'?'⚔ ดาบฝึกหัด':`${TIERS[run.weaponTier].label} · ${worn?itemName(worn):weaponName(run.job,run.weaponTier)}`,locked=run.lockedUpgrade();return `${weapon} | 🛡 ${ARMOR[run.armorTier].name}${locked?` · ${itemName(locked)} รอ Lv.${REQ_LEVEL[locked.tier]}`:''}`;}
function setScreen(name){needsRender=true;document.body.dataset.screen=name;$('overlay').dataset.screen=name;}
function start(){track('start');try{characterStore.removeItem(SAVE_KEY);}catch{}setScreen('playing');run=new Run(Math.random,profile);try{run.loadStash(JSON.parse(characterStore.getItem('tilmo-stash')||'null'));}catch{}mergeGoldGrants(run,characterStore.active,localStorage);seen=0;uiState='';saved=false;started=true;keys.clear();move={x:0,y:0};$('overlay').hidden=true;run.returnToVillageOnDefeat=true;run.enterTown(TOWN_SPAWN);saveRun();toast('ถึงเมืองริมน้ำแล้ว · ไปพบนายเฝ้าประตู');beep();}
const introMarkup=$('overlay').innerHTML;function resume(save){track('start');setScreen('playing');run=Run.restore(save.run);run.questSlot=characterStore.active;run.returnToVillageOnDefeat=true;mergeGoldGrants(run,characterStore.active,localStorage);seen=run.events.length;uiState='';saved=false;started=true;keys.clear();move={x:0,y:0};$('overlay').hidden=true;beep();
  if(run.inTown&&pendingMarketTransfer(characterStore)){run.state='market';return;}
  const away=save.auto&&canBackgroundFarm(run,autoPlay)?Math.min(MAX_BACKLOG,(Date.now()-save.at)/1000):0;
  if(away>=1){run.holdPicks=true;awayFrom={kills:run.kills,level:run.level,stage:run.stage,xp:run.xpEarned,gold:run.goldEarned,t:run.t};addAwayTime(away);toast('กำลังเก็บผลฟาร์มขณะปิดเกม…');}else{toast(run.inTown?'ยินดีต้อนรับกลับหมู่บ้าน':`เล่นต่อ · ${run.mode==='meadow'?outdoorRegion(run.outdoorRegion).name:`ด่าน ${run.stage}`} · Lv.${run.level}`);run.openPending();}saveRun();maybeOpenGoldPacks();}
function escapeText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function readCharacter(key,id,fallback=null){try{return JSON.parse(characterStore.getItem(key,id))??fallback;}catch{return fallback;}}
function showDuel(){
  const wasPlaying=started;
  if(wasPlaying){
    if(run.state!=='ranking')return;
    run.state='duel';uiState='duel';
  }
  const hero=wasPlaying?{job:run.job,appearance:run.appearance,look:run.look,name:run.name,tier:run.weaponTier}
    :loadSave()?.run||profile||{name:'นักผจญภัย'};
  clearInput();setScreen('duel');$('overlay').hidden=false;
  openDuelArena($('overlay'),{hero,store:characterStore,onClose:()=>{
    if(wasPlaying){run.state='ranking';uiState='';}
    else{$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();}
  }});
}
function bindIntro(){
 const save=loadSave();$('start').onclick=save?()=>dailyOpening(()=>resume(save)):profile?.look?startWithPrologue:renderFirstHero;
 const reset=$('resetProgress');
 reset.onclick=()=>{
   if(!confirm('เริ่มใหม่ทุกตัวละครในเบราว์เซอร์นี้? เลเวล ด่าน ทอง อุปกรณ์ และสัตว์เลี้ยงจะเริ่มใหม่ รวมถึงทองที่แลกจากเพชรในตัวละครเดิม ยอดเพชรในบัญชียังอยู่'))return;
   try{characterStore.reset();}catch{toast('เริ่มใหม่ไม่ได้ กรุณาตรวจสอบพื้นที่เก็บข้อมูล');return;}
   loadCharacterProfile();renderFirstHero();
 };
 $('readPrologue').onclick=()=>showPrologue();
 $('lobbyDuel').onclick=showDuel;
 $('start').innerHTML=save?`เล่นต่อ · ด่าน ${save.run.stage} · Lv.${save.run.level} <span>↗</span>`:'เริ่มผจญภัย <span>↗</span>';
 const slots=characterStore.list(),root=$('characterSlots');root.innerHTML=slots.map((slot,i)=>{
 const saved=readCharacter('tilmo-save',slot.id)?.run,p=readCharacter('tilmo-profile',slot.id,{job:'novice',appearance:'a',name:'นักผจญภัย'}),hero=saved||p,job=CLASSES.find(c=>c.id===hero.job);
 return `<button class="hero-slot" data-character="${slot.id}" aria-pressed="${slot.id===characterStore.active}"><canvas width="160" height="160" aria-hidden="true"></canvas><span><small>ตัวละคร ${i+1} · ${job?.name||'ฝึกหัด'}</small><b>${escapeText(hero.name||'นักผจญภัย')}</b><em>${saved?`Lv.${saved.level} · ด่าน ${saved.stage}`:'พร้อมเริ่มที่ Lv.1'}</em></span><i>${slot.id===characterStore.active?'เลือกอยู่':'เลือก'}</i></button>`;
 }).join('');
 root.querySelectorAll('[data-character]').forEach(b=>{const id=b.dataset.character,p=readCharacter('tilmo-save',id)?.run||readCharacter('tilmo-profile',id,{});paintHeroPortrait(b.querySelector('canvas'),p);b.onclick=()=>{try{characterStore.select(id);loadCharacterProfile();bindIntro();}catch{toast('เปลี่ยนตัวละครไม่ได้ · พื้นที่เก็บข้อมูลไม่พร้อม');}};});
 $('createCharacter').disabled=slots.length>=CHARACTER_LIMIT;$('createCharacter').textContent=slots.length>=CHARACTER_LIMIT?'ครบ 6 ตัวละครแล้ว':'+ สร้างตัวละครใหม่';$('createCharacter').onclick=()=>renderCharacterCreation();
 if(!$('editLook'))$('createCharacter').insertAdjacentHTML('afterend','<button id="editLook" class="create-character">✎ แต่งหน้าตาตัวละครนี้</button>');$('editLook').onclick=renderLookEditor;
 $('selectedHero').textContent=profile?.name||save?.run?.name||'นักผจญภัย';
 if($('lobbyTopup'))$('lobbyTopup').onclick=showTopup; $('preview').onclick=()=>renderAwakening(true);if($('lobbyContact'))$('lobbyContact').onclick=contactDev;$('armory').onclick=renderArmory;
 // First visit (no saved run on any slot): a single big "play free" button, no roster or top-up yet.
 const newcomer=!slots.some(slot=>readCharacter('tilmo-save',slot.id)?.run),lobby=$('overlay').querySelector('.survivor-lobby');
 lobby?.classList.toggle('lobby-new',newcomer);if(newcomer)$('start').innerHTML='เริ่มเล่นฟรี <span>↗</span>';
 lobby?.querySelectorAll('.lobby-menu .intro-links button').forEach(b=>b.addEventListener('click',()=>b.closest('details').open=false));
 stopLobby();stopLobby=animateLobby($('lobbyArt'),save?.run||profile||{});showLobbyOnline();
 const pageSlots=()=>paginate(root,'slots',root.querySelector('[aria-pressed=true]'));pageSlots();requestAnimationFrame(pageSlots);
}
let stopLobby=()=>{};
// Live player count on the lobby scene; hidden when the server cannot be reached or nobody is on.
async function showLobbyOnline(){const pill=$('lobbyOnline');if(!pill)return;try{const r=await fetch('/api/ranking',{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json(),n=Array.isArray(d.online)?d.online.length:0;if(!pill.isConnected||n<1)return;pill.querySelector('b').textContent=`ออนไลน์ตอนนี้ ${n.toLocaleString()} คน`;pill.hidden=false;}catch{}}
// Message to the dev team, with coarse context so reports can be checked (no save contents).
function contactDev(){clearInput();openFeedback(()=>{const r=started?run:null;return {name:r?.name||profile?.name||'',job:r?.job||'',level:r?.level||0,stage:r?.stage||0,hard:!!r?.hard,area:!started?'lobby':r.inTown?'town':r.state==='paused'?'menu':'battle',version:[...document.scripts].map(x=>x.src).find(x=>x.includes('game.js'))?.split('v=')[1]||'dev'};});}
function loadCharacterProfile(){profile=readCharacter('tilmo-profile',characterStore.active);history=readCharacter('tilmo-runs',characterStore.active,[]);appearanceDraft=profile?.appearance||'a';nameDraft='';}
function showCharacterLobby(){townUI.hide();
 if(saveRun()===false){toast('บันทึกไม่ได้ · กรุณาเพิ่มพื้นที่ว่างก่อนเปลี่ยนตัวละคร');return;}started=false;party.leave();social.update();keys.clear();clearInput();awaySummary='';backlog=0;backlogTotal=0;awaySince=0;awayFrom=null;extrapolate=0;run=new Run();uiState='';
 loadCharacterProfile();$('overlay').innerHTML=introMarkup;$('overlay').hidden=false;setScreen('intro');bindIntro();
}
function renderCharacterCreation(draft={appearance:'a',name:''}){
 setScreen('characters');
 openHeroCreator($('overlay'),{title:'สร้างผู้กล้าคนใหม่',confirmLabel:'เริ่มผจญภัย ▷',appearance:draft.appearance,look:starterLook(draft.appearance),name:draft.name,randomName:randomHeroName,
  onCancel:()=>{$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();},
  onConfirm:({appearance,look,name})=>{try{name=cleanHeroName(name);if(!name)return 'กรุณาตั้งชื่อตัวละครก่อน';characterStore.create({appearance,look,name});track('character');loadCharacterProfile();$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();}catch(error){return 'สร้างไม่สำเร็จ · '+error.message;}}});
}
// First visit (no save, no look yet): make the hero before the first run starts.
function renderFirstHero(){
 setScreen('characters');$('overlay').hidden=false;
 openHeroCreator($('overlay'),{title:'สร้างตัวละครของคุณ',confirmLabel:'เริ่มผจญภัย ▷',cancelLabel:profile?.name?'กลับ':'ข้าม',appearance:profile?.appearance,look:starterLook(profile?.appearance),name:profile?.name||'',randomName:randomHeroName,
  onCancel:profile?.name?()=>{$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();}:startWithPrologue,
  onConfirm:({appearance,look,name})=>{name=cleanHeroName(name);if(!name)return 'กรุณาตั้งชื่อตัวละครก่อน';profile={...(profile||{job:'novice'}),appearance,look,name};try{characterStore.setItem('tilmo-profile',JSON.stringify(profile));}catch{}startWithPrologue();}});
}
// Restyle the hero in play from the pause menu; closing goes back to the pause panel.
function renderLookInGame(){
 clearInput();setScreen('characters');
 openHeroCreator($('overlay'),{title:'แต่งตัวละคร',confirmLabel:'บันทึก',appearance:run.appearance,look:run.look,name:run.name,randomName:randomHeroName,
  onCancel:()=>{uiState='';},
  onConfirm:({appearance,look,name})=>{name=cleanHeroName(name);if(!name)return 'กรุณาตั้งชื่อตัวละครก่อน';Object.assign(run,{appearance,look,name});profile={...(profile||{}),job:run.job,appearance,look,name};try{characterStore.setItem('tilmo-profile',JSON.stringify(profile));}catch{}saveRun();portraitKey='';uiState='';toast('บันทึกหน้าตาใหม่แล้ว');}});
}
// Restyle the selected hero: the look (and name) go into its profile and, if it has one, its save.
function renderLookEditor(){
 const save=loadSave(),hero=save?.run||profile||{};
 setScreen('characters');
 openHeroCreator($('overlay'),{title:'แต่งตัวละคร',confirmLabel:'บันทึก',appearance:hero.appearance,look:hero.look,name:hero.name||'',randomName:randomHeroName,
  onCancel:()=>{$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();},
  onConfirm:({appearance,look,name})=>{try{name=cleanHeroName(name);if(!name)return 'กรุณาตั้งชื่อตัวละครก่อน';
   profile={...(profile||{job:hero.job||'novice'}),appearance,look,name};characterStore.setItem('tilmo-profile',JSON.stringify(profile));
   if(save){Object.assign(save.run,{appearance,look,name});characterStore.setItem(SAVE_KEY,JSON.stringify(save));}
   $('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();toast('บันทึกหน้าตาใหม่แล้ว');}catch{return 'บันทึกไม่ได้ · พื้นที่เก็บข้อมูลไม่พร้อม';}}});
}

let armoryJob=null;
function renderArmory(){setScreen('armory');const overlay=$('overlay');if(!CLASSES.some(c=>c.id===armoryJob))armoryJob=CLASSES[0].id;overlay.innerHTML=`<div class="panel armory"><div class="eyebrow">CLASS WEAPON COLLECTION</div><h2>อาวุธประจำอาชีพ</h2><p class="awakening-note">อาวุธและชุดดรอปจากมอนสเตอร์ · Elite มีโอกาสดรอป · บอสให้ของระดับสูงกว่า · ต้องถึงเลเวลที่กำหนดจึงสวมใส่ได้</p><div class="bag-tabs armory-tabs">${CLASSES.map(c=>`<button data-armory="${c.id}" aria-pressed="${c.id===armoryJob}">${c.icon} ${c.name}</button>`).join('')}</div><div class="armory-rows">${CLASSES.filter(c=>c.id===armoryJob).map(c=>`<section class="armory-row"><header><b>${c.icon} ${c.name}</b><small>${c.en}</small></header><div class="armory-tiers">${TIERS.map((t,i)=>`<figure class="tier-${t.id}"><canvas width="72" height="72" data-job="${c.id}" data-tier="${i}" aria-label="${WEAPON_NAMES[c.id][i]}"></canvas><figcaption><b>${WEAPON_NAMES[c.id][i]}</b><span style="color:${t.color}">${t.label} · ใส่ได้ Lv.${REQ_LEVEL[i]}</span><small>${TIER_PERKS[c.id][i]}</small></figcaption></figure>`).join('')}</div></section>`).join('')}</div><button id="backIntro" class="primary">กลับ ↗</button></div>`;overlay.querySelectorAll('canvas[data-job]').forEach(cv=>drawWeaponIcon(cv.getContext('2d'),cv.dataset.job,Number(cv.dataset.tier),1.2,72));$('backIntro').onclick=()=>{$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();};overlay.querySelectorAll('[data-armory]').forEach(t=>t.onclick=()=>{armoryJob=t.dataset.armory;renderArmory();});paginate(overlay.querySelector('.armory-tiers'),'armory-'+armoryJob);}
// ---- Bag: gold, four gear slots and the item grid. The game waits while it is open.
let bagFilter='all',bagPick=null,sellMode=false,sellPick=new Set(),useLuck=false,useGuard=true,charView='char';
let elementPick=null;
// Forge: change a weapon's element for gold and one element stone (town only).
function elementForge(item){
 if(item.kind!=='weapon')return '';
 const current=normalizeElement(item.element),stones=run.materials.elementStone??0;
 if(!run.inTown)return `<small class="element-forge-hint">${ELEMENTS.neutral.icon} เปลี่ยนธาตุอาวุธได้ที่ช่างตีบวกในเมือง · หินธาตุ ${stones}</small>`;
 if(elementPick===current||!ELEMENTS[elementPick])elementPick=null;
 const cost=elementChangeCost(item),ready=elementPick&&stones>=1&&run.gold>=cost;
 const chips=Object.entries(ELEMENTS).map(([id,e])=>`<button type="button" class="element-chip" data-element-pick="${id}" aria-pressed="${id===elementPick}" ${id===current?'disabled':''} style="--el:${e.color}" title="${e.name}">${e.icon}<small>${e.name}</small></button>`).join('');
 return `<div class="forge element-forge"><div class="forge-line"><span>เปลี่ยนธาตุ · ตอนนี้ ${elementLabel(current)}</span></div><div class="element-chips">${chips}</div>
  <div class="forge-line"><small>${coin()} ${cost.toLocaleString()} + หินธาตุ 1 <span class="${stones>=1?'good':'warn'}">(มี ${stones})</span></small>
  <button class="primary-btn" data-element-change="${item.id}" ${ready?'':'disabled'}>${elementPick?`เปลี่ยนเป็น ${elementLabel(elementPick)}`:'เลือกธาตุ'}</button></div></div>`;
}
// Screens never scroll: a list that does not fit its panel is split into pages that do.
const pagerPages={};
function paginate(list,key,focus){
  if(!list)return;list.dataset.pkey=key;
  let pager=list.nextElementSibling?.classList.contains('pager')?list.nextElementSibling:null;
  if(!pager){pager=document.createElement('div');pager.className='pager';pager.innerHTML='<button type="button" data-pg="-1" aria-label="หน้าก่อน">‹</button><span></span><button type="button" data-pg="1" aria-label="หน้าถัดไป">›</button>';list.after(pager);}
  pager.hidden=false;let kids=[...list.children];kids.forEach(k=>k.style.display='');
  if(list.scrollHeight<=list.clientHeight+1){pager.hidden=true;return;}
  list.querySelectorAll(':scope>.blank').forEach(k=>k.remove());kids=[...list.children];
  const fit=s=>{kids.forEach((k,i)=>k.style.display=i<s?'none':'');const r=list.getBoundingClientRect(),limit=r.bottom-parseFloat(getComputedStyle(list).paddingBottom)+1;let n=0;for(let i=s;i<kids.length&&kids[i].getBoundingClientRect().bottom<=limit;i++)n++;return Math.max(1,n);};
  const starts=[0];for(let s=0;;){let n=fit(s);kids.forEach((k,i)=>k.style.display=i>=s&&i<s+n?'':'none');while(n>1&&list.scrollHeight>list.clientHeight+1){n--;kids[s+n].style.display='none';}while(n>1&&s+n<kids.length&&kids[s+n-1].tagName==='H3'){n--;kids[s+n].style.display='none';}if(s+n>=kids.length)break;s+=n;starts.push(s);}
  const show=p=>{p=Math.max(0,Math.min(starts.length-1,p));pagerPages[key]=p;pager.hidden=starts.length<2;const a=starts[p],b=starts[p+1]??kids.length;kids.forEach((k,i)=>k.style.display=i>=a&&i<b?'':'none');pager.querySelector('span').textContent=`${p+1} / ${starts.length}`;pager.querySelector('[data-pg="-1"]').disabled=p===0;pager.querySelector('[data-pg="1"]').disabled=p===starts.length-1;};
  pager.onclick=e=>{const d=e.target.closest('[data-pg]');if(d)show((pagerPages[key]||0)+Number(d.dataset.pg));};
  const fi=focus?kids.indexOf(focus):-1;show(fi>=0?starts.findLastIndex(x=>x<=fi):pagerPages[key]||0);
}
addEventListener('resize',()=>document.querySelectorAll('#overlay [data-pkey]').forEach(l=>paginate(l,l.dataset.pkey)));
function openBag(){if(!started||run.state!=='playing')return;run.state='inventory';uiState='';beep('open');}
function closeBag(){if(run.state!=='inventory')return;run.state='playing';uiState='';bagPick=null;sellMode=false;sellPick.clear();}
function itemIcon(item,size=56){const cv=document.createElement('canvas');cv.width=cv.height=size*2;drawItemIcon(cv.getContext('2d'),item,size*2);return cv;}
// Each stat a piece can give, for the detail card and the ▲▼ comparison with what is worn.
const STAT_ROWS=[['crit','โอกาสคริ (CRI)',v=>`+${Math.round(v*100)}%`],['power','พลังอาวุธ',v=>`×${v.toFixed(2)}`],['hp','HP',v=>`+${Math.round(v)}`],['guard','ลดดาเมจ',v=>`${Math.round(v*100)}%`],['dmg','ดาเมจ',v=>`+${Math.round(v*100)}%`]];
function statRows(item,against){const a=itemStats(item),b=against?itemStats(against):null;return STAT_ROWS.filter(([k])=>a[k]!==undefined||b?.[k]!==undefined).map(([k,label,fmt])=>{const v=a[k]||0,d=b?v-(b[k]||0):0,delta=b&&Math.abs(d)>1e-6?`<em class="${d>0?'up':'down'}">${d>0?'▲':'▼'} ${k==='power'?Math.abs(d).toFixed(2):k==='hp'?Math.round(Math.abs(d)):Math.round(Math.abs(d)*100)+'%'}</em>`:'';return `<li><span>${label}</span><b>${fmt(v)}</b>${delta}</li>`;}).join('');}
// Character screen: hero in the middle with the four gear slots around, totals underneath,
// and the bag as an icon grid with a detail card for the picked piece.
function renderBag(){
  if(charView==='materials'){
   const root=$('overlay');
   const rows=Object.entries(MATERIALS).filter(([id])=>run.materials[id]>0);
   root.innerHTML=`<div class="panel char-panel village-quest-log"><h2>วัตถุดิบ</h2><div class="quest-pages">${rows.map(([id,m])=>`<article><b>${m.name}</b> · ${run.materials[id]}</article>`).join('')||'<p>ยังไม่มีวัตถุดิบ</p>'}</div><button type="button" class="secondary" data-back>กลับกระเป๋า</button><button type="button" class="primary" data-close>ปิด</button></div>`;
   root.querySelector('[data-back]').onclick=()=>{charView='bag';renderBag();};
   root.querySelector('[data-close]').onclick=closeBag;
   return;
  }
  const overlay=$('overlay'),worn=new Set(Object.values(run.equipped)),items=run.bag.filter(i=>(bagFilter==='all'||i.kind===bagFilter)&&!worn.has(i.id));
  if(bagPick&&!run.bag.some(i=>i.id===bagPick))bagPick=null;const pick=run.bag.find(i=>i.id===bagPick);
  const slot=k=>{const it=run.gearItem(k);return `<button class="eq-slot eq-${k} ${it?'filled':''}" data-slot="${k}" aria-pressed="${!!it&&it.id===bagPick}" style="${it?`--rar:${TIERS[it.tier].color}`:''}" aria-label="${SLOT_NAMES[k]}${it?` · ${itemName(it)}`:''}">${it?'':`<span class="eq-ghost">${SLOT_ICONS[k]}</span>`}<small>${SLOT_NAMES[k]}${it?.plus?` <b class="eq-plus${it.plus>=7?' hi':''}">+${it.plus}</b>`:''}</small></button>`;};
  const job=CLASSES.find(c=>c.id===run.job);
  const totals=`<ul class="char-stats"><li><span>⚔ พลังโจมตี</span><b>${Math.round(run.power()*100)}</b></li><li><span>♥ HP สูงสุด</span><b>${Math.round(run.maxHp)}</b></li><li><span>⛨ ลดดาเมจ</span><b>${Math.round(run.guard*100)}%</b></li><li><span>◍ ดาเมจเพิ่ม</span><b>+${Math.round(run.ringBonus*100)}%</b></li><li><span>✦ โอกาสคริ (CRI)</span><b>${Math.round(run.critChance()*100)}%</b></li><li><span>คริติคอลดาเมจ</span><b>×2</b></li></ul>`;
  let detail;
  for(const id of [...sellPick])if(!run.bag.some(i=>i.id===id)||worn.has(id))sellPick.delete(id);
  if(sellMode){const chosen=run.bag.filter(i=>sellPick.has(i.id)),total=chosen.reduce((a,i)=>a+sellPrice(i),0),rare=chosen.filter(i=>i.tier>=3).length;
    detail=`<div class="item-card sell-card"><div class="forge-line"><span>เลือกขาย <b>${chosen.length}</b> ชิ้น</span><b class="gold-txt">${coin()} ${total.toLocaleString()}</b></div>${rare?`<small class="warn">⚠ มีของระดับ ${TIERS[3].label} ขึ้นไป ${rare} ชิ้น</small>`:'<small>แตะของในกระเป๋าเพื่อเลือก / ยกเลิก</small>'}<div class="row sell-quick"><button data-pick="junk" title="อาวุธอาชีพอื่นและของที่ไม่ดีกว่าที่ใส่อยู่">เลือกของด้อย</button><button data-pick="page">เลือกทั้งหน้า</button><button data-pick="none">ล้าง</button></div><div class="row"><button class="gold-btn" id="sellMany" ${chosen.length?'':'disabled'}>ขาย ${chosen.length} ชิ้น ${coin()}${total.toLocaleString()}</button><button id="sellDone">เสร็จ</button></div></div>`;}
  else if(!pick)detail=`<div class="item-card empty"><p>แตะช่องอุปกรณ์หรือของในกระเป๋า</p><small>ของที่ใส่อยู่ → ตีบวก / ถอด<br>ของในกระเป๋า → ใส่ / ขาย พร้อมเทียบค่าพลัง</small></div>`;
  else{const isWorn=worn.has(pick.id),cur=run.gearItem(pick.kind),ok=canEquip(pick,run.level,run.job),t=TIERS[pick.tier];
    const why=!ok?(pick.kind==='weapon'&&pick.job!==run.job?'ไม่ใช่อาวุธของอาชีพนี้':`ต้องถึง Lv.${REQ_LEVEL[pick.tier]}`):'';
    let actions;
    if(isWorn){const ore=run.inTown?run.forgeMaterial():null,cost=Math.ceil(enhanceCost(pick)*(ore ? .7 : 1)),maxed=pick.plus>=MAX_PLUS,chance=Math.round(run.enhanceChance(pick.kind,useLuck)*100),risky=!maxed&&pick.plus>=DROP_FROM;
      actions=maxed?`<p class="good">ตีบวกถึงขั้นสูงสุดแล้ว</p><div class="row"><button data-unequip="${pick.kind}">ถอด</button></div>`:`<div class="forge"><div class="forge-line"><span>ตีบวก +${pick.plus} → +${pick.plus+1}</span><b class="${chance<100?'warn':'good'}">${chance}%</b></div>${risky?`<small class="${useGuard&&run.supplies.guard?'good':'warn'}">${useGuard&&run.supplies.guard?`${ico('guard')} หินคุ้มครองกันลดขั้น`:'⚠ ถ้าพลาดจะลดขั้น'}</small>`:''}<label><input type="checkbox" id="useLuck" ${useLuck?'checked':''} ${run.supplies.luck?'':'disabled'}> ${ico('luck')} หินนำโชค +25% (มี ${run.supplies.luck})</label><label><input type="checkbox" id="useGuard" ${useGuard?'checked':''} ${run.supplies.guard?'':'disabled'}> ${ico('guard')} หินคุ้มครอง (มี ${run.supplies.guard})</label></div><div class="row"><button class="gold-btn" data-enhance="${pick.kind}" ${run.gold<cost?'disabled':''}>ตีบวก ${coin()}${cost.toLocaleString()}${ore?` · ${MATERIALS[ore].name} ×3`:''}</button><button data-unequip="${pick.kind}">ถอด</button></div>`;}
    else actions=`${why?`<p class="warn">${why}</p>`:''}<div class="row"><button class="primary-btn" data-equip="${pick.id}" ${ok?'':'disabled'}>${cur?'เปลี่ยนใส่':'ใส่'}</button><button class="gold-btn" data-sell="${pick.id}">ขาย ${coin()}${sellPrice(pick).toLocaleString()}</button></div>`;
    detail=`<div class="item-card" style="--rar:${t.color}"><div class="item-card-head"><span class="item-card-icon" data-icon="${pick.id}"></span><div><b>${itemName(pick)}</b><small>${t.label} · ${SLOT_NAMES[pick.kind]} · Lv.${REQ_LEVEL[pick.tier]}${isWorn?' · <span class="good">ใส่อยู่</span>':''}</small></div></div><ul class="item-stats">${statRows(pick,!isWorn&&cur?cur:null)}</ul>${!isWorn&&cur?`<small class="vs">เทียบกับ ${cur.kind==='weapon'?ELEMENTS[normalizeElement(cur.element)].icon+' ':''}${itemName(cur)}</small>`:''}${actions}${elementForge(pick)}</div>`;}
  overlay.innerHTML=`<div class="panel char-panel" data-cv="${charView}"><header class="char-head"><h2>ตัวละคร</h2><div class="char-views"><button data-view="char" aria-pressed="${charView==='char'}">ตัวละคร</button><button data-view="bag" aria-pressed="${charView==='bag'}">กระเป๋า</button><button data-view="materials">วัตถุดิบ</button></div><span class="bag-gold">${coin()} ${run.gold.toLocaleString()}</span><button class="close-x" id="closeBag" aria-label="ปิด">✕</button></header>
  <div class="char-body"><section class="char-left"><div class="char-name"><b>${run.name}</b><small>${job?`${job.icon} ${job.name}`:'นักผจญภัยฝึกหัด'} · Lv.${run.level}</small></div>
  <label class="helmet-display"><span>แสดงหมวก</span><select id="helmetDisplay">
    <option value="equipped" ${run.showEquippedHelmet===false?'':'selected'}>หมวกที่สวม</option>
    <option value="cosmetic" ${run.showEquippedHelmet===false?'selected':''}>หมวกตอนแต่งตัวละคร</option>
  </select></label>
  <div class="paperdoll">${slot('helmet')}${slot('weapon')}<canvas class="doll" width="240" height="300" aria-hidden="true"></canvas>${slot('armor')}${slot('ring')}</div>${totals}${potionSetting()}</section>
  <section class="char-right"><div class="bag-tabs">${[['all','ทั้งหมด'],...SLOTS.map(k=>[k,SLOT_NAMES[k]])].map(([k,l])=>`<button data-filter="${k}" aria-pressed="${bagFilter===k}">${l}</button>`).join('')}<small class="bag-count">${run.bag.length}/60</small><button class="sell-toggle" id="sellMode" aria-pressed="${sellMode}">${sellMode?'✓ กำลังเลือกขาย':`${coin()} ขายหลายชิ้น`}</button></div>
  <div class="inv-grid">${items.map(i=>`<button class="inv-cell ${canEquip(i,run.level,run.job)?'':'locked'} ${sellMode&&sellPick.has(i.id)?'picked':''}" data-item="${i.id}" aria-pressed="${sellMode?sellPick.has(i.id):i.id===bagPick}" aria-label="${itemName(i)}${i.crit?` · CRI +${Math.round(i.crit*100)}%`:''}">${i.crit?`<span class="item-crit-badge">CRI +${Math.round(i.crit*100)}%</span>`:''}${run.gearItem(i.kind)&&canEquip(i,run.level,run.job)&&i.tier*100+i.plus>run.gearItem(i.kind).tier*100+run.gearItem(i.kind).plus?'<span class="better">▲</span>':''}</button>`).join('')}${Array.from({length:Math.max(0,24-items.length)},()=>'<span class="inv-cell blank"></span>').join('')}</div>
  ${detail}</section></div></div>`;
  bindPotionSetting(overlay);
  $('helmetDisplay').onchange=e=>{
    run.showEquippedHelmet=e.target.value==='equipped';
    saveRun();
    renderBag();
    $('helmetDisplay').focus();
  };
  const doll=overlay.querySelector('.doll').getContext('2d');doll.translate(120,268);doll.scale(1.65,1.65);drawHero(doll,0,0,{job:run.job,appearance:run.appearance,look:run.look,tier:run.weaponTier,plus:run.weaponPlus,armor:run.armorLook??-1,helmet:run.helmetLook,time:1.2,direction:'se'});
  overlay.querySelectorAll('[data-slot]').forEach(b=>{const it=run.gearItem(b.dataset.slot);if(it)b.prepend(itemIcon(it,40));b.onclick=()=>{bagPick=it?it.id:null;charView='bag';if(!it){bagFilter=b.dataset.slot;}renderBag();};});
  overlay.querySelectorAll('.char-views [data-view]').forEach(b=>b.onclick=e=>{e.stopPropagation();charView=b.dataset.view;renderBag();});
  overlay.querySelectorAll('[data-item]').forEach(b=>{b.prepend(itemIcon(run.bag.find(i=>i.id===Number(b.dataset.item)),36));b.onclick=()=>{const id=Number(b.dataset.item);if(sellMode){if(sellPick.has(id))sellPick.delete(id);else sellPick.add(id);}else bagPick=id;renderBag();};});
  $('sellMode').onclick=()=>{sellMode=!sellMode;sellPick.clear();bagPick=null;renderBag();};
  if(sellMode){overlay.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const k=b.dataset.pick;if(k==='none')sellPick.clear();else for(const id of k==='junk'?run.junkIds().filter(id=>items.some(i=>i.id===id)):items.map(i=>i.id))sellPick.add(id);renderBag();});
    $('sellMany').onclick=()=>{const n=sellPick.size,price=run.sellItems([...sellPick]);if(price){flushCues();toast(`ขาย ${n} ชิ้น ได้ 🪙${price.toLocaleString()}`);}sellPick.clear();renderBag();};$('sellDone').onclick=()=>{sellMode=false;sellPick.clear();renderBag();};}
  overlay.querySelectorAll('[data-icon]').forEach(el=>el.append(itemIcon(pick,32)));
  overlay.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{bagFilter=b.dataset.filter;renderBag();});
  overlay.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{if(run.equipItem(Number(b.dataset.equip))){flushCues();toast(`ใส่ ${itemName(pick)} แล้ว`);}renderBag();});
  overlay.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{const price=run.sellItem(Number(b.dataset.sell));if(price){flushCues();toast(`ขายได้ 🪙${price}`);bagPick=null;}renderBag();});
  overlay.querySelectorAll('[data-enhance]').forEach(b=>b.onclick=()=>{const slot=b.dataset.enhance,result=run.enhance(slot,{luck:useLuck,guard:useGuard,material:true});flushCues();const name=itemName(run.gearItem(slot));if(result==='success')toast(`ตีบวกสำเร็จ! ${name}`);else if(result==='drop')toast(`ตีบวกล้มเหลว… ลดขั้นเป็น ${name}`);else if(result==='fail')toast(`ตีบวกล้มเหลว · ${name} ยังอยู่ขั้นเดิม`);renderBag();});
  if($('useLuck'))$('useLuck').onchange=e=>{useLuck=e.target.checked;renderBag();};if($('useGuard'))$('useGuard').onchange=e=>{useGuard=e.target.checked;renderBag();};
  overlay.querySelectorAll('[data-element-pick]').forEach(b=>b.onclick=()=>{elementPick=b.dataset.elementPick;renderBag();});
  overlay.querySelectorAll('[data-element-change]').forEach(b=>b.onclick=()=>{const id=Number(b.dataset.elementChange);if(run.changeElement(id,elementPick)){flushCues();saveRun();toast(`เปลี่ยนธาตุสำเร็จ · ${itemName(run.bag.find(i=>i.id===id))}`);elementPick=null;}renderBag();});
  overlay.querySelectorAll('[data-unequip]').forEach(b=>b.onclick=()=>{run.unequip(b.dataset.unequip);bagPick=null;renderBag();});
  $('closeBag').onclick=closeBag;
  paginate(overlay.querySelector('.inv-grid'),'bag-'+bagFilter,overlay.querySelector('.inv-cell[aria-pressed=true]'));
}
// ---- Town shop: class gear, potions/buffs and enhancement stones for gold. The field waits while it is open.
let shopTab='gear',lastEggs=null;
// A speckled egg for the hatch card.
function drawEgg(c,S,t){const g=c.createLinearGradient(0,0,S,S);g.addColorStop(0,'#fff4e0');g.addColorStop(1,'#ffc0e8');c.save();c.translate(S/2,S*.56);
  const glow=c.createRadialGradient(0,0,0,0,0,S*.5);glow.addColorStop(0,'#ffe39a88');glow.addColorStop(1,'#ffe39a00');c.fillStyle=glow;c.fillRect(-S/2,-S*.56,S,S);
  c.beginPath();c.ellipse(0,0,S*.26,S*.33,0,0,Math.PI*2);c.fillStyle=g;c.fill();c.lineWidth=S*.03;c.strokeStyle='#1e1a2e';c.stroke();
  for(const [x,y,r,col] of [[-.1,-.12,.05,'#8a5aff'],[.1,.02,.06,'#4fb6ff'],[-.06,.16,.045,'#ff8ae0'],[.12,-.2,.035,'#ffb52e']]){c.beginPath();c.arc(x*S,y*S,r*S,0,7);c.fillStyle=col;c.fill();}
  c.beginPath();c.ellipse(-S*.09,-S*.17,S*.05,S*.08,-.5,0,7);c.fillStyle='#ffffffaa';c.fill();c.restore();}
const villageGate=TOWN_NPCS.find(n=>n.service==='exit');
function walkToGate(){
 if(!run.inTown||run.state!=='playing')return;
 clearInput();
 walkGoal=null;
 run.townGoal={x:villageGate.x,y:villageGate.y};
}
function toggleTown(){
 if(!started||run.state!=='playing')return;
 if(run.inTown){walkToGate();return;}
 if(!run.enterTown(GATE_RETURN)){toast('จบกิจกรรมในสนามก่อนกลับหมู่บ้าน');return;}
 clearInput();walkGoal=null;uiState='';needsRender=true;saveRun();
 toast('กลับถึงเมืองริมน้ำลูมินาแล้ว');
}
function crossCityGate(){
 clearInput();walkGoal=null;run.townGoal=null;
 if(run.questStep===0){
  Object.assign(run.p,GATE_RETURN);run.townPosition={...GATE_RETURN};
  toast('คุยกับนายเฝ้าประตูก่อนออกเดินทาง');return;
 }
 if(run.enterMeadow()){
  lastOutdoorGate=null;uiState='';saveRun();needsRender=true;
  toast(`${MEADOW_NAME} · ระดับแนะนำ 1–10`);
 }
}
let lastOutdoorGate=null;
function travelOutdoor(){
 const gate=nearbyOutdoorGate(run.outdoorRegion,run.p);
 if(!gate){lastOutdoorGate=null;return;}
 if(lastOutdoorGate===gate.to)return;
 lastOutdoorGate=gate.to;
 const destination=run.crossOutdoorGate();
 if(destination==='towers'){toast(`ต้องเปิดหอพลังทั้ง 4 เสา · เปิดแล้ว ${run.valleyTowersLit()}/4`);return;}
 if(destination==='stage-boss'){toast('ปราบบอสประจำพื้นที่ก่อนเปิดประตู');return;}
 if(destination==='undiscovered'){toast('สำรวจปลายทางก่อนเปิดทางลัด');return;}
 if(destination==='locked'){toast(`ต้องเลเวล ${gate.level} จึงเดินเข้า${gate.label}ได้`);return;}
 if(!destination)return;
 clearInput();walkGoal=null;uiState='';needsRender=true;saveRun();
 toast(destination==='town'?'กลับถึงเมืองแล้ว':outdoorRegion(destination).name);
}
let marketPanel=null,questLogReturn='paused',questTab='main',questNpc=null,npcService=null,storyLines=null;
function openJournal(tab='main',npc=null,returnTo='playing'){
 questTab=tab;questNpc=npc;questLogReturn=returnTo;
 run.refreshQuestDay(characterStore.active);
 if(run.state==='paused'){run.state='questLog';uiState='';beep('open');}
 else openPanel('questLog');
}
function npcHasQuests(id){
 return journalQuests(run.quests).some(q=>q.giver===id&&q.kind==='side'&&run.visitedOutdoor.includes(q.region)&&canAccept(run.quests,q));
}
function questNpcTalk(npc,service=null){
 npcService=service;
 run.questTalk(npc.id);saveRun();
 openJournal('side',npc.id);
}

function townInteract(n=nearestTownNPC(run.p),serviceOnly=false){
 if(!run.inTown||run.state!=='playing'||!n)return;
 clearInput();walkGoal=null;run.townGoal=null;
 if(n.service==='exit'){walkToGate();return;}
 if(!serviceOnly&&n.service!=='quest'&&n.service!=='quest-board'&&(npcHasQuests(n.id)||npcQuestBadge(run,n.id))){
  questNpcTalk(n,()=>townInteract(n,true));return;
 }
 if(n.service==='quest'){openPanel('guardDialogue');return;}
 if(n.service==='forge'){openBag();return;}
 if(n.service==='market'){openPanel('market');return;}
 if(n.service==='quest-board'){openJournal('daily','board');return;}
 if(n.service==='inn'){
  if(run.p.hp>=run.maxHp){toast('พลังชีวิตเต็มแล้ว · โรงเตี๊ยมเปิดให้พักเสมอ');return;}
  run.p.hp=run.maxHp;run.cue('equip');saveRun();toast('พักที่โรงเตี๊ยม · ฟื้นพลังชีวิตเต็มแล้ว');return;
 }
 shopTab=n.service==='gear'?'gear':n.service==='pet'?'pet':'potion';openShop();
}
function renderGuardDialogue(){
 const overlay=$('overlay'),guard=TOWN_NPCS.find(n=>n.id==='guard');
 const first=run.questStep===0;
 const report=QUEST_STEPS[run.questStep]?.id==='report-guard';
 const story=storyLines;storyLines=null;
 const lines=story?.lines??(first?GUARD_DIALOGUE:report?['ถนนปลอดภัยขึ้นแล้ว ขอบใจที่กลับมาบอกข้า','เรื่องแสงที่เห็น ข้าจะเฝ้าดูจากกำแพงเมืองให้']: [
  QUEST_STEPS[run.questStep]?.text||'เจ้าตามแสงไปจนสุดทางแล้ว',
  'ประตูหมู่บ้านเปิดรอเจ้าเสมอ',
 ]);
 overlay.innerHTML=`<div class="panel village-dialogue"><div class="vd-portrait"><canvas aria-label="${story?.name??guard.name}"></canvas></div><div class="vd-body"><h2>${story?.name??guard.name}</h2><h3>${story?.title??MAIN_QUEST_TITLE}</h3><p aria-live="polite"></p><button type="button" class="primary"></button></div></div>`;
 {const cv=overlay.querySelector('canvas'),size=Math.round(140*Math.min(3,devicePixelRatio||1));cv.width=cv.height=size;paintHeroPortrait(cv,{job:guard.job,appearance:'a',tier:guard.tier,armor:1});}
 const line=overlay.querySelector('p'),button=overlay.querySelector('button');
 let index=0;
 const showLine=()=>{
  line.textContent=lines[index];
  button.textContent=index<lines.length-1?'ถัดไป':story?'กลับ':first?'รับแผนที่':report?'รายงานผล':'กลับ';
 };
 button.onclick=()=>{
  if(++index<lines.length){showLine();return;}
  if(!story)run.questTalk(guard.id);
  saveRun();closePanel();
  if(!story&&npcHasQuests(guard.id))openJournal('side',guard.id);
 };
 showLine();
 button.focus();
}
function renderQuestLog(){
 const overlay=$('overlay');
 renderJournal(overlay,run,{
  tab:questTab,npc:questNpc,save:saveRun,close:closePanel,
  select:tab=>{questTab=tab;renderQuestLog();overlay.querySelector(`[data-tab="${tab}"]`)?.focus();},
  accept:id=>{
   const quest=journalQuests(run.quests).find(q=>q.id===id);
   if(!quest||!run.acceptQuest(id,questNpc))return;
   trackQuest(run.quests,id);saveRun();beep('portal');
   toast(`รับภารกิจ · ${quest.title}`);renderQuestLog();
  },
  chest:()=>{
   const reward=claimDailyChest(run.quests,run.level,run.outdoorRegion,run.rng);
   if(!reward)return;
   run.applyQuestReward({title:'กล่องสมบัติรายวัน',level:run.level},reward);
   saveRun();renderQuestLog();
  },
 });
 if(npcService){
  const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent='ใช้บริการร้าน';
  button.onclick=()=>{const service=npcService;closePanel();service();};
  overlay.querySelector('[data-close]').before(button);
 }
}
$('mainQuestHud').onclick=()=>{if(started&&run.state==='playing'){
 const kind=trackedQuest(run.quests)?.kind;
 openJournal(kind==='side'?'side':kind==='daily'?'daily':'main');
}};
function openShop(){if(!started||run.state!=='playing')return;run.ensureShop();run.state='shop';uiState='';beep('open');}
function closeShop(){if(run.state!=='shop')return;run.state='playing';uiState='';}
function buffLeft(sec){return sec>0?`${Math.floor(sec/60)}:${String(Math.floor(sec%60)).padStart(2,'0')}`:'';}
// Auto-potion threshold slider (character screen).
const potionNote=pct=>pct?`ดื่มเองเมื่อ HP ต่ำกว่า ${pct}% · มียา ${run.supplies.potion} ขวด`:'ปิดอยู่ · ดื่มเองด้วยปุ่มยาหรือกด Q';
function potionSetting(){const pct=Math.round(run.potionAt*100);return `<div class="potion-setting"><span class="ps-ico">${iconSvg('potion')}</span><div class="ps-text"><b>ดื่มยาอัตโนมัติ</b><small id="potionAtNote">${potionNote(pct)}</small></div><input type="range" id="potionAt" min="0" max="90" step="5" value="${pct}" aria-label="ดื่มยาอัตโนมัติเมื่อ HP ต่ำกว่า"><output id="potionAtVal">${pct?pct+'%':'ปิด'}</output></div>`;}
function bindPotionSetting(root){const pa=root.querySelector('#potionAt');if(!pa)return;pa.oninput=()=>{const pct=Math.round(run.setPotionAt(pa.value/100)*100);root.querySelector('#potionAtVal').textContent=pct?pct+'%':'ปิด';root.querySelector('#potionAtNote').textContent=potionNote(pct);saveRun();};}
function renderShop(){
  const camp=!run.inTown&&run.mode==='meadow'&&outdoorRegion(run.outdoorRegion).camp;
  const shopTitle={gear:'ร้านชุดเกราะ',potion:'ร้านยา',stone:'ร้านหินตีบวก',pet:'ร้านสัตว์เลี้ยง'}[shopTab];
  const overlay=$('overlay'),stock=run.ensureShop(),refresh=refreshPrice(run.stage),free=Math.ceil(run.shopClock/60);
  const card=(icon,title,desc,price,attr,extra='',disabled=false)=>`<article class="shop-card"><div class="shop-icon">${iconSvg(icon)}</div><div class="shop-text"><b>${title}</b><small>${desc}</small>${extra}</div><button class="gold-btn" ${attr} ${disabled||run.gold<price?'disabled':''}>${coin()}${price.toLocaleString()}</button></article>`;
  let body='';
  if(shopTab==='gear'){body=`<div class="shop-grid">${stock.map((o,i)=>{if(o.kind==='weapon')return '';const cur=run.gearItem(o.kind),better=!cur||o.tier>cur.tier,lock=run.level<REQ_LEVEL[o.tier];return `<article class="shop-card ${o.sold?'sold':''}"><div class="shop-icon" data-gear="${i}" style="border-color:${TIERS[o.tier].color}"></div><div class="shop-text"><b style="color:${TIERS[o.tier].color}">${itemName(o)}</b><small>${TIERS[o.tier].label} · ${SLOT_NAMES[o.kind]} · ${statText(o)}</small><small class="${lock?'warn':better?'good':''}">${o.sold?'ขายแล้ว':lock?`ใส่ได้ Lv.${REQ_LEVEL[o.tier]}`:better?'▲ ดีกว่าที่ใส่อยู่':cur?`ที่ใส่อยู่: ${itemName(cur)}`:''}</small></div><button class="gold-btn" data-buy="${i}" ${o.sold||run.gold<o.price||run.bag.length>=60?'disabled':''}>${o.sold?'—':`${coin()}${o.price.toLocaleString()}`}</button></article>`;}).join('')}</div><div class="shop-foot"><small>สินค้าใหม่ฟรีในอีก ${free} นาที (เวลาในสนาม)</small><button class="secondary" id="reroll" ${run.gold<refresh?'disabled':''}>สุ่มสินค้าใหม่ ${coin()}${refresh}</button></div>`;}
  else if(shopTab==='potion'){body=`<div class="shop-grid">${[1,10,25,50,100].map(n=>card(SUPPLIES.potion.ico,`${SUPPLIES.potion.name} ×${n}`,n===1?`${SUPPLIES.potion.desc} · มี ${run.supplies.potion} ขวด`:`ซื้อ ${n} ขวด`,supplyPrice('potion',run.stage)*n,`data-supply="potion" data-count="${n}"`)).join('')}${Object.entries(BUFFS).map(([id,b])=>card(b.ico,b.name,b.desc,supplyPrice(id,run.stage),`data-supply="${id}"`,run.buffs[id]>0?`<small class="good">ทำงานอยู่ · เหลือ ${buffLeft(run.buffs[id])} (ซื้อเพิ่มต่อเวลา)</small>`:'')).join('')}</div>`;}
  else if(shopTab==='pet'){
    const current=run.pet(),egg=eggPrice(run.stage),featured=current??PETS[0];
    const roster=PETS.map(p=>{
      const own=run.pets.includes(p.id),active=own&&run.petId===p.id;
      return `<button type="button" class="sanctuary-pet" data-pet="${p.id}" aria-pressed="${active}" ${own?'':'disabled'} style="--rar:${TIERS[p.tier].color}">
       <canvas width="210" height="156" data-petart="${p.id}" ${own?'':'data-shadow="1"'} aria-hidden="true"></canvas>
       <b>${own?p.name:'ยังไม่พบ'}</b><small>${TIERS[p.tier].label}${own?` · Lv.${run.petLevel(p.id)}`:''}</small>
      </button>`;
    }).join('');
    const reveal=lastEggs?.length?`<section class="sanctuary-results" aria-label="ผลการฟักไข่"><h3>ผลการฟักไข่</h3><ul>${lastEggs.map(o=>`<li style="--rar:${TIERS[o.tier].color}">
      <canvas width="164" height="120" data-petart="${o.id}" aria-hidden="true"></canvas><b>${petDef(o.id).name}</b>
      <small>${o.fresh?'คู่หูตัวใหม่':o.lv?`อัปเป็น Lv.${o.lv}`:`คืนทอง ${o.refund.toLocaleString()}`}</small>
     </li>`).join('')}</ul></section>`:'';
    body=`<div class="sanctuary-layout">
     <section class="sanctuary-feature" aria-label="คู่หู" style="--rar:${TIERS[featured.tier].color}">
      <div class="sanctuary-stage"><canvas width="448" height="288" data-petart="${featured.id}" aria-hidden="true"></canvas></div>
      <div class="sanctuary-spec"><small>${current?'คู่หูที่ใช้งาน':run.pets.includes('chick')?'คู่หูเริ่มต้น':'คู่หูตัวแรก'}</small>
       <h3>${featured.name}</h3><p>${TIERS[featured.tier].label}${current?` · Lv.${run.petLevel(current.id)}`:''}</p>
       <p>${petPerks(current??petStats(featured,1))}</p>
       ${run.pets.includes('chick')?'':`<button type="button" class="gold-btn" data-buypet ${run.gold<PET_PRICE?'disabled':''}>ซื้อ${PETS[0].name} ${coin()}${PET_PRICE.toLocaleString()}</button>`}
      </div>
     </section>
     <section class="sanctuary-egg" aria-labelledby="sanctuary-egg-title">
      <div class="sanctuary-egg-art"><canvas width="168" height="168" data-egg aria-hidden="true"></canvas></div>
      <div><h3 id="sanctuary-egg-title">ไข่สัตว์เลี้ยงปริศนา</h3><p>การันตี Legendary ขึ้นไปในอีก <strong>${run.petsLeftToPity()} ฟอง</strong></p></div>
      <div class="sanctuary-buy">
       ${run.supplies.egg?`<button type="button" class="gold-btn" data-free-n="${Math.min(10,run.supplies.egg)}">ฟักฟรี ×${Math.min(10,run.supplies.egg)} · มี ${run.supplies.egg} ฟอง</button>`:''}
       ${[1,10].map(n=>`<button type="button" class="gold-btn" data-egg-n="${n}" ${run.gold<egg*n?'disabled':''}>ฟัก ×${n} <span>${coin()}${(egg*n).toLocaleString()}</span></button>`).join('')}
      </div>
      <details><summary>อัตราฟักและกติกา</summary><p>ตัวซ้ำเพิ่ม 1 เลเวล ถ้าเลเวลเต็มจะคืนทอง</p>
       <ul>${EGG_RATES.map((r,i)=>`<li><span style="color:${TIERS[i].color}">${TIERS[i].label}</span><b>${+(r*100).toFixed(1)}%</b></li>`).join('')}</ul>
      </details>
     </section>
    </div>${reveal}
    <section class="sanctuary-collection" aria-labelledby="sanctuary-collection-title"><h3 id="sanctuary-collection-title">คู่หูที่พบ <small>${run.pets.length}/${PETS.length}</small></h3><div class="sanctuary-roster">${roster}</div></section>`;
  }
  else{body=`<div class="shop-grid">${['luck','guard'].map(id=>card(SUPPLIES[id].ico,`${SUPPLIES[id].name} · มี ${run.supplies[id]}`,SUPPLIES[id].desc,supplyPrice(id,run.stage),`data-supply="${id}"`)).join('')}</div><p class="shop-note">โอกาสตีบวก: +1 ถึง +3 สำเร็จเสมอ · +4 ${ENHANCE_RATE[3]*100}% · +6 ${ENHANCE_RATE[5]*100}% · +8 ${ENHANCE_RATE[7]*100}% · +10 ${ENHANCE_RATE[9]*100}%<br>ตั้งแต่ +${DROP_FROM} ขึ้นไป ถ้าพลาดจะลดขั้น 1 ขั้น · ตีบวกได้ที่หน้ากระเป๋า</p>`;}
  if(run.inTown&&['potion','pet'].includes(shopTab)){
   const ids=shopTab==='pet'?['pet']:['potions','strong'];
   body+=`<div class="row shop-actions">${ids.map(id=>{const r=RECIPES[id];return `<button type="button" class="secondary" data-craft="${id}">${r.title} · ${r.item?`${MATERIALS[r.item].name} ×${r.count} + ${r.gold} ทอง`:'วัตถุดิบชั้นดี ×1'}</button>`;}).join('')}</div>`;
  }
  const sanctuary=shopTab==='pet';
  const previous=overlay.querySelector('.pet-sanctuary'),scroll=previous?.scrollTop??0;
  overlay.innerHTML=`<div class="panel shop-panel${sanctuary?' pet-sanctuary':''}">${sanctuary?'':'<canvas class="town-banner" width="920" height="150" aria-hidden="true"></canvas>'}<div class="bag-head"><h2>${shopTitle}</h2><span class="bag-gold">${coin()} ${run.gold.toLocaleString()}</span><small class="supply-count">${ico('potion')} ${run.supplies.potion} · ${ico('luck')} ${run.supplies.luck} · ${ico('guard')} ${run.supplies.guard}</small></div><div class="bag-tabs">${(camp?[['potion','ยาและบัฟ'],['stone','หินตีบวก']]:[['gear','ชุดเกราะ'],['potion','ยาและบัฟ'],['stone','หินตีบวก'],['pet','สัตว์เลี้ยง']]).map(([k,l])=>`<button data-tab="${k}" aria-pressed="${shopTab===k}">${l}</button>`).join('')}</div>${body}<div class="row shop-actions"><button class="secondary" id="shopBag">ตัวละคร / กระเป๋า</button><button class="primary" id="closeShop">${run.inTown?'กลับไปเดินในเมือง':'กลับเข้าสนาม'} ↗</button></div></div>`;
  if(!sanctuary)drawTownBanner(overlay.querySelector('.town-banner'));
  else overlay.querySelector('.pet-sanctuary').scrollTop=scroll;
  overlay.querySelectorAll('[data-gear]').forEach(el=>el.append(itemIcon(stock[Number(el.dataset.gear)],44)));
  overlay.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{shopTab=b.dataset.tab;lastEggs=null;renderShop();});
  petArt(overlay);
  overlay.querySelectorAll('canvas[data-egg]').forEach(cv=>drawEgg(cv.getContext('2d'),cv.width,run.t));
  overlay.querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{if(run.setPet(b.dataset.pet)){saveRun();toast(`${petDef(b.dataset.pet).name} ออกไปเก็บของแล้ว`);beep();}renderShop();overlay.querySelector(`[data-pet="${b.dataset.pet}"]`)?.focus({preventScroll:true});});
  overlay.querySelectorAll('[data-buypet]').forEach(b=>b.onclick=()=>{if(run.buyPet()){saveRun();flushCues();toast(`ได้${PETS[0].name}แล้ว! มันจะวิ่งไปเก็บของให้`);}renderShop();});
  overlay.querySelectorAll('[data-free-n], [data-egg-n]').forEach(b=>b.onclick=()=>{
    const free=b.hasAttribute('data-free-n'),out=run.hatchEggs(Number(free?b.dataset.freeN:b.dataset.eggN),{free});
    if(out){
      flushCues();lastEggs=[...out].sort((a,b)=>b.tier-a.tier);
      const best=lastEggs[0],raised=out.filter(o=>o.lv).length;
      toast(`ฟักได้ ${petDef(best.id).name}${best.fresh?' ใหม่!':best.lv?' · Lv.'+best.lv:''}${raised?' · อัปเลเวล '+raised+' ครั้ง':''}`);
      saveRun();
    }
    renderShop();
    if(out)overlay.querySelector('.sanctuary-results')?.scrollIntoView({block:'nearest'});
  });
  overlay.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const item=run.buyGear(Number(b.dataset.buy));flushCues();if(item){run.equipBest();flushCues();toast(`ซื้อ ${itemName(item)} แล้ว${canEquip(item,run.level,run.job)?'':' (เก็บในกระเป๋า)'}`);}renderShop();});
  overlay.querySelectorAll('[data-supply]').forEach(b=>b.onclick=()=>{const id=b.dataset.supply,n=Number(b.dataset.count||1);if(run.buySupply(id,n)){saveRun();flushCues();toast(`ซื้อ ${(SUPPLIES[id]||BUFFS[id]).name}${n>1?` ×${n}`:''} แล้ว`);}renderShop();});
  overlay.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>{
   const id=b.dataset.craft;
   if(run.craftMaterial(id)){saveRun();flushCues();toast(RECIPES[id].title);renderShop();}
   else toast('วัตถุดิบหรือทองไม่พอ หรือต้องเลือกสัตว์เลี้ยงก่อน');
  });
  if($('reroll'))$('reroll').onclick=()=>{if(run.refreshShop()){flushCues();toast('สุ่มสินค้าใหม่แล้ว');}renderShop();};
  $('shopBag').onclick=()=>{run.state='inventory';uiState='';};$('closeShop').onclick=closeShop;
  overlay.querySelectorAll('.shop-panel .egg-reveal,.shop-panel .pet-grid,.shop-panel>.shop-grid:not(.pet-grid~.shop-grid)').forEach((l,i)=>paginate(l,`shop-${shopTab}-${i}`));
}
// A little painted street for the shop header: rooftops, a striped awning and lanterns.
function drawTownBanner(cv){const c=cv.getContext('2d'),W=cv.width,H=cv.height,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffcf8a');g.addColorStop(.55,'#ffb0a0');g.addColorStop(1,'#7a5aa8');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='#fff3c8';c.beginPath();c.arc(W*.8,46,26,0,7);c.fill();
  const house=(x,w,h,wall,roof)=>{c.fillStyle=wall;c.fillRect(x,H-h,w,h);c.fillStyle=roof;c.beginPath();c.moveTo(x-10,H-h);c.lineTo(x+w/2,H-h-w*.45);c.lineTo(x+w+10,H-h);c.closePath();c.fill();c.fillStyle='#ffe9a8';for(let i=0;i<Math.floor(w/34);i++)c.fillRect(x+12+i*34,H-h+18,14,16);};
  [[20,90,70,'#e8d2b0','#c0563a'],[130,70,92,'#d8c4e8','#5a4a9a'],[640,80,80,'#cfe6d0','#3f7a5a'],[740,110,64,'#f0dcc0','#b0602a'],[860,70,96,'#e0d0f0','#7a3a6a']].forEach(a=>house(...a));
  // Shop stall in the middle.
  const sx=280,sw=320;c.fillStyle='#8a5a34';c.fillRect(sx,H-70,sw,70);c.fillStyle='#5a3a20';c.fillRect(sx+10,H-32,sw-20,8);
  for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff4e0':'#e8463a';c.beginPath();c.moveTo(sx-14+i*(sw+28)/8,H-96);c.lineTo(sx-14+(i+1)*(sw+28)/8,H-96);c.lineTo(sx-14+(i+1)*(sw+28)/8,H-74);c.arc(sx-14+(i+.5)*(sw+28)/8,H-74,(sw+28)/16,0,Math.PI);c.closePath();c.fill();}
  c.font='bold 22px "Chakra Petch",sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#5a2a3a';c.strokeText('TILMO SHOP',sx+sw/2,30);c.fillStyle='#fff3c8';c.fillText('TILMO SHOP',sx+sw/2,30);
  const goods=[['#ff6a8a',0],['#6ad0ff',1],['#ffd56a',2],['#9aff8a',0],['#c48aff',1]];goods.forEach(([col,k],i)=>{const x=sx+40+i*60,y=H-44;c.fillStyle=col;if(k===0){c.beginPath();c.arc(x,y,11,0,7);c.fill();c.fillRect(x-4,y-20,8,10);}else if(k===1){c.beginPath();c.moveTo(x,y-18);c.lineTo(x+11,y);c.lineTo(x,y+10);c.lineTo(x-11,y);c.closePath();c.fill();}else{c.beginPath();c.arc(x,y,12,0,7);c.fill();c.fillStyle='#b8891a';c.beginPath();c.arc(x,y,7,0,7);c.fill();}});
  for(const x of [250,630]){c.strokeStyle='#5a3a20';c.lineWidth=3;c.beginPath();c.moveTo(x,H);c.lineTo(x,H-120);c.stroke();c.fillStyle='#ffb03a';c.beginPath();c.ellipse(x,H-112,9,12,0,0,7);c.fill();c.fillStyle='#ffe9a855';c.beginPath();c.arc(x,H-112,22,0,7);c.fill();}}
function flushCues(){for(const cue of run.cues)sfx(cue.name,cue.arg);run.cues.length=0;}
function pause(){if(run.state==='market'){marketPanel?.close();return;}if(run.state==='raidResult'){run.state='playing';uiState='';return;}if(run.state==='inventory'){closeBag();return;}if(run.state==='shop'){closeShop();return;}if(['skills','pets','guardDialogue','questLog','regionMap'].includes(run.state)){closePanel();return;}if(!started||!['playing','paused'].includes(run.state))return;if(run.state==='playing'){run.state='paused';run.emit('pause');}else{run.state='playing';run.emit('resume');}uiState='';}
applyIcons();
function syncAuto(){$('auto').setAttribute('aria-pressed',String(autoPlay));setIcon($('auto').querySelector('.bi'),autoPlay?'hold':'play');}syncAuto();
$('auto').onclick=()=>{autoPlay=!autoPlay;if(!autoPlay)run.clearAutoCombat();run.reviveOnDefeat=autoPlay;try{localStorage.setItem('tilmo-auto',autoPlay?'1':'0');}catch{}syncAuto();beep();toast(autoPlay?'AUTO เปิด • พับจอได้ ตัวละครเล่นต่อเอง':'AUTO ปิด • ควบคุมเอง');};
function summon(){if(run.summonBoss()){flushCues();toast(`เรียกผู้พิทักษ์ด่าน ${stageName()}!`);}}
$('summonBtn').onclick=summon;
function dodge(){
 if(!started)return;
 const x=move.x+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const y=move.y+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 if(run.dodge({x,y}))flushCues();
}
$('dodgeBtn').onclick=dodge;
function syncDodge(){
 const btn=$('dodgeBtn');
 btn.hidden=!started||run.state!=='playing'||run.inTown;
 const left=run.dodgeLeft();
 btn.disabled=!run.canDodge();
 btn.lastElementChild.textContent=left>0?left.toFixed(1)+'s':'พุ่งหลบ';
 btn.classList.toggle('counter',run.counterUntil>run.t);
}
$('riftBtn').onclick=()=>{
  if(run.rift){
    run.finishRift();
  }else if(run.enterRift()){
    toast(`รอยแยกคริสตัล · ${RIFT_RULES[run.rift.rule]}`);
  }else return;
  clearInput();flushCues();saveRun();
};
$('townBtn').title='กลับเมือง (T)';$('townBtn').setAttribute('aria-label','กลับเมือง (T)');$('townBtn').querySelector('.bl').textContent='กลับเมือง';$('bagBtn').onclick=openBag;$('skillBtn').onclick=()=>openPanel('skills');$('mapBtn').onclick=()=>openPanel('regionMap');$('townBtn').onclick=()=>{if(!townUI.toggleShortcuts())toggleTown();};$('potionBtn').onclick=()=>{if(started&&run.usePotion()){flushCues();toast('ดื่มยาฟื้นพลัง!');}};
$('magnet').onclick=()=>{if(started&&run.magnet())toast('ดูด EXP ทั้งสนาม!');};
// Pet button: a live portrait of the pet that is out, with its level.
let petFaceKey='';
function syncPetBtn(){const pet=run.pet(),key=pet?`${pet.id}:${pet.lv}`:'none';if(key===petFaceKey)return;petFaceKey=key;const cv=$('petBtn').querySelector('canvas'),c=cv.getContext('2d');c.clearRect(0,0,64,64);
  if(pet){c.save();c.translate(32,54);c.scale(.73,.73);drawToonPet(c,pet.id,1.1,false,1);c.restore();}else{c.font='34px sans-serif';c.textAlign='center';c.fillText('🥚',32,46);}
  $('petLv').hidden=!pet;$('petLv').textContent=pet?`${pet.lv}`:'';$('petBtn').style.setProperty('--rar',pet?TIERS[pet.tier].color:'#79d6fa');}
$('petBtn').onclick=()=>{if(run.state==='pets')closePanel();else openPanel('pets');};
// Party: friends with the same code see each other in the same world and help hit monsters.
const party=new PartyLink();const social=mountSocial({party,getRun:()=>run,clearInput});const townUI=mountTownUI({getRun:()=>run,onInteract:townInteract,onLeave:walkToGate,onChat:()=>social.openTown(),menuButton:$('townBtn'),minimap:$('minimap')});let socialClock=0;let partyRefresh=0,partyKey='';
const PARTY_ERR={expired:'คำเชิญหมดเวลาแล้ว',notfound:'ไม่พบปาร์ตี้นี้ (โค้ดผิดหรือปาร์ตี้ปิดไปแล้ว)',full:'ปาร์ตี้เต็มแล้ว (สูงสุด 4 คน)',badcode:'ใส่โค้ดให้ครบ 6 ตัว',nosocket:'อุปกรณ์นี้ไม่รองรับการเล่นออนไลน์'};
party.onchange=()=>{syncPartyBtn();if(run.state==='party'){const f=document.activeElement?.id==='pWho'?document.activeElement:null,at=f?f.selectionStart:0;renderParty();if(f&&$('pWho')){$('pWho').focus();$('pWho').setSelectionRange(at,at);}}};
// Invites from other players: a small card with accept / decline that waits up to a minute.
const inviteCard=document.createElement('section');inviteCard.id='inviteCard';inviteCard.hidden=true;inviteCard.setAttribute('role','alertdialog');inviteCard.setAttribute('aria-label','คำเชิญเข้าปาร์ตี้');document.body.append(inviteCard);
for(const ev of ['keydown','keyup','pointerdown','pointerup'])inviteCard.addEventListener(ev,e=>e.stopPropagation());
function drawInvite(){const inv=party.pendingInvites()[0];inviteCard.hidden=!inv||!started;if(!inv||!started)return;const job=CLASSES.find(c=>c.id===inv.job)?.name||'นักผจญภัย',key=inv.from+'|'+inv.until;if(inviteCard.dataset.key===key)return;inviteCard.dataset.key=key;
  inviteCard.innerHTML=`<b>📨 ${escapeText(inv.name)} <span>Lv.${inv.lv|0} · ${escapeText(job)}</span></b><small>ชวนคุณเข้าปาร์ตี้ (${inv.size|0}/4 คน) ไปลุยด้วยกัน</small><div class="row"><button class="secondary" data-inv="no">ไม่ตอนนี้</button><button class="primary" data-inv="yes">เข้าร่วม</button></div>`;
  inviteCard.querySelector('[data-inv=yes]').onclick=()=>{party.answer(inv.from,true);beep();inviteCard.dataset.key='';drawInvite();};
  inviteCard.querySelector('[data-inv=no]').onclick=()=>{party.answer(inv.from,false);inviteCard.dataset.key='';drawInvite();};}
party.oninvite=m=>{if(m){beep('open');toast(`${m.name} ชวนคุณเข้าปาร์ตี้`);}inviteCard.dataset.key='';drawInvite();};
setInterval(drawInvite,1000);
party.onjoin=code=>{toast(`เข้าปาร์ตี้ ${code} แล้ว · เพื่อนที่อยู่โลกเดียวกันจะมาช่วยตี`);beep();};
function allyHere(m){return !run.inTown&&!m.s.town&&!m.stale&&!run.raid&&!m.s.raid&&m.s.hard===run.hard&&!!m.s.meadow===(run.mode==='meadow')&&(run.mode==='meadow'?m.s.stage===run.stage:stageInfo(m.s.stage).world===stageInfo(run.stage).world);}
function syncPartyBtn(){const n=party.members.size,here=party.list().filter(allyHere).length;$('partyBtn').classList.toggle('on',!!party.code);$('partyInfo').textContent=party.code?(n?(here&&run.mode==='meadow'&&!run.inTown?`${n+1} คน · EXP +${Math.round(PARTY_XP_BONUS*100*Math.min(3,here))}%`:`${n+1} คน · ช่วยอยู่ ${here}`):`โค้ด ${party.code}`):party.status==='connecting'?'กำลังเชื่อม…':'เล่นกับเพื่อน';}
$('topupBtn').onclick=showTopup;
$('goldPacksBtn').onclick=()=>{if(run.state==='goldPacks')closePanel();else if(started&&run.state==='playing'){run.state='goldPacks';uiState='';}};
$('partyBtn').onclick=()=>{if(run.state==='party')closePanel();else openPanel('party');};
// Leaderboard and online list from real player data.
const ranks={online:null,top:[],at:Date.now()-55000,tab:'rank'};
// The viewer is online too, even before their first presence update reaches the server.
function onlineNow(){if(!ranks.online)return null;const list=[...ranks.online];if(!list.some(p=>p.name===run.name&&p.job===run.job))list.push({name:run.name,job:run.job,level:run.level,stage:run.stage,hard:run.hard});return list;}
async function pollRanking(force=false){if(!force&&Date.now()-ranks.at<60000)return;ranks.at=Date.now();try{const r=await fetch('/api/ranking',{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();ranks.online=d.online||[];ranks.top=d.top||[];}catch{ranks.online=null;}syncRankBtn();if(run.state==='ranking')renderRanking();}
function myRank(){const me={name:run.name,job:run.job,level:run.level,cleared:run.cleared.normal|0,cp:Math.round(run.combatPower())};return leaderboard(ranks.top,me).find(r=>r.you);}
function syncRankBtn(){if(!started)return;const me=myRank();$('rankInfo').textContent=ranks.online?`ออนไลน์ ${onlineNow().length} คน`:me?`คุณอันดับ ${me.rank}`:'ดูอันดับ';}
$('rankBtn').onclick=()=>{if(run.state==='ranking')closePanel();else{openPanel('ranking');pollRanking(true);}};
function renderRanking(){
  const overlay=$('overlay'),job=id=>CLASSES.find(c=>c.id===id)?.name||'นักผจญภัย',me={name:run.name,job:run.job,level:run.level,cleared:run.cleared.normal|0,cp:Math.round(run.combatPower())};
  const stageOf=n=>n?stageInfo(Math.min(LAST_STAGE,n)).label:'—';
  const rows=leaderboard(ranks.top,me),mine=rows.find(r=>r.you),shown=rows.slice(0,30);if(mine&&!shown.includes(mine))shown.push(mine);
  const rankRow=r=>`<li class="rank-row${r.you?' you':''}"><span class="rk${r.rank<=3?' top'+r.rank:''}">${r.rank<=3?['🥇','🥈','🥉'][r.rank-1]:r.rank}</span><b>${escapeText(r.name)} ${r.online?'<i class="on-dot" title="ออนไลน์"></i>':''}</b><small>${job(r.job)} · ผ่านด่าน ${stageOf(r.cleared)} · พลัง ${r.cp.toLocaleString()}</small><em>Lv.${r.level}</em></li>`;
  const live=onlineNow();
  const onlineBody=live===null?'<p class="party-note">เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง</p>'
    :`<ul class="party-list online-list"><li class="rank-h">ผู้เล่นออนไลน์ตอนนี้ · ${live.length} คน</li>${live.length?live.map(p=>`<li class="party-row"><b>${escapeText(p.name)} <span>Lv.${p.level}</span></b><small>${job(p.job)} · ด่าน ${stageInfo(Math.min(LAST_STAGE,p.stage)).label}${p.hard?' (ยาก)':''}</small><em class="ok">ออนไลน์</em></li>`).join(''):'<li class="party-row"><small>ยังไม่มีผู้เล่นคนอื่นออนไลน์ ชวนเพื่อนมาเล่นด้วยกันได้ที่ปุ่มปาร์ตี้</small></li>'}</ul>`;
  overlay.innerHTML=`<div class="panel party-panel rank-panel"><header class="char-head"><h2>🏆 อันดับนักผจญภัย</h2><button class="close-x" id="closeRank" aria-label="ปิด">✕</button></header>
  <div class="rank-tabs"><button data-tab="rank" aria-pressed="${ranks.tab==='rank'}">อันดับ</button><button data-tab="online" aria-pressed="${ranks.tab==='online'}">ออนไลน์${live?` (${live.length})`:''}</button></div>
  ${ranks.tab==='rank'?`<p class="awakening-note">เรียงตามเลเวล แล้วด่านที่ผ่าน · ผู้เล่นที่ออนไลน์ใน 30 วันล่าสุด${mine?` · คุณอยู่อันดับ <b>${mine.rank}</b>`:''}</p><ol class="rank-list">${shown.map(rankRow).join('')}</ol>`:onlineBody}
  <div class="row shop-actions"><button type="button" id="rankDuel" class="secondary">⚔ ประลองกับบอท</button><button class="primary" id="rankBack">กลับเข้าสนาม ↗</button></div></div>`;
  $('closeRank').onclick=$('rankBack').onclick=closePanel;
  $('rankDuel').onclick=showDuel;
  overlay.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ranks.tab=b.dataset.tab;renderRanking();});
  paginate(overlay.querySelector('.rank-list,.online-list'),'rank-'+ranks.tab);
}
function renderParty(){
  const overlay=$('overlay'),job=id=>CLASSES.find(c=>c.id===id)?.name||'นักผจญภัย',err=party.error?`<p class="party-err">${PARTY_ERR[party.error]||'เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้ง'}</p>`:'';
  const status=party.status==='connecting'?'<p class="party-note">กำลังเชื่อมต่อเซิร์ฟเวอร์…</p>':party.status==='offline'&&party.want?'<p class="party-note">หลุดการเชื่อมต่อ · กำลังลองเชื่อมใหม่</p>':'';
  const place=p=>p.raid?'อยู่บอสโลก':p.town?'เมืองริมน้ำลูมินา':p.meadow?outdoorRegionForStage(p.stage).name:'พื้นที่อื่น';
  const me=`<li class="party-row you"><b>${escapeText(run.name)} <span>Lv.${run.level}</span></b><small>${job(run.job)} · ${place(run.partyState())}</small><em>คุณ</em></li>`;
  const row=m=>{const s=m.s;
    const region=s.meadow&&!s.raid?outdoorRegionForStage(s.stage):null,canGo=region&&run.visitedOutdoor.includes(region.id)&&!run.raid&&run.mode!=='rift';
    const act=m.stale?'<em class="dim">ออฟไลน์</em>':allyHere(m)?'<em class="ok">พื้นที่เดียวกัน</em>':region?(canGo?`<button class="gold-btn" data-go-friend="${m.id|0}">ไปหาเพื่อน</button>`:'<em class="dim">ยังไปไม่ถึง</em>'):'';
    return `<li class="party-row"><b>${escapeText(s.name)} <span>Lv.${s.lv}</span></b><small>${job(s.job)} · ${place(s)} · พลัง ${Math.round(s.cp).toLocaleString()}</small>${act}</li>`;};
  const body=party.code?`<div class="party-code"><small>โค้ดปาร์ตี้ (ส่งให้เพื่อน)</small><b>${party.code}</b><button class="secondary" id="pCopy">คัดลอก</button></div><ul class="party-list">${me}${party.list().map(row).join('')}</ul>${party.members.size?'':'<p class="party-note">ยังไม่มีเพื่อนในปาร์ตี้ · ส่งโค้ดให้เพื่อนกดเข้าร่วม</p>'}`
    :`<div class="party-join"><button class="primary" id="pCreate">สร้างปาร์ตี้ใหม่</button><div class="party-code-in"><input id="pCode" maxlength="6" placeholder="โค้ด 6 ตัว" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="secondary" id="pJoin">เข้าร่วม</button></div></div>`;
  const others=party.online,full=party.code&&party.members.size+1>=4;
  const who=`<div class="party-who"><h3 class="rank-h">ชวนผู้เล่นที่ออนไลน์${others?` · ${others.length} คน`:''}</h3><form class="party-search" id="pWhoForm"><input id="pWho" maxlength="16" placeholder="ค้นหาชื่อผู้เล่น…" autocomplete="off" spellcheck="false" aria-label="ค้นหาชื่อผู้เล่น" value="${escapeText(party.whoQuery)}"><button class="secondary" type="submit">ค้นหา</button></form>${party.inviteNote?`<p class="party-note" role="status">${escapeText(party.inviteNote)}</p>`:''}
  <ul class="party-list who-list">${others===null?'<li class="party-row"><small>กำลังโหลดรายชื่อ…</small></li>':others.length?others.map(p=>`<li class="party-row"><b>${escapeText(p.name)} <span>Lv.${p.lv|0}</span></b><small>${job(p.job)} · ${place(p)}</small>${p.mate||party.members.has(p.id)?'<em class="ok">ในปาร์ตี้</em>':p.full?'<em class="dim">ปาร์ตี้เต็ม</em>':`<button class="gold-btn" data-invite="${p.id|0}" ${full?'disabled':''}>เชิญ</button>`}</li>`).join(''):`<li class="party-row"><small>${party.whoQuery?'ไม่พบผู้เล่นชื่อนี้ที่ออนไลน์อยู่':'ยังไม่มีผู้เล่นคนอื่นออนไลน์ตอนนี้'}</small></li>`}</ul></div>`;
  overlay.innerHTML=`<div class="panel party-panel"><header class="char-head"><h2>ปาร์ตี้</h2><button class="close-x" id="closeParty" aria-label="ปิด">✕</button></header>
  <p class="awakening-note">เล่นด้วยกันได้สูงสุด 4 คน · ล่าในแผนที่เดียวกันได้ EXP +${Math.round(PARTY_XP_BONUS*100)}% และดรอป +${Math.round(PARTY_DROP_BONUS*100)}% ต่อเพื่อน 1 คน · เพื่อนจะช่วยตีมอนที่คุณเลือก</p>
  ${err}${status}${body}${who}<div class="row shop-actions">${party.code?'<button class="secondary" id="pLeave">ออกจากปาร์ตี้</button>':''}<button class="primary" id="pBack">กลับเข้าสนาม ↗</button></div></div>`;
  $('closeParty').onclick=$('pBack').onclick=closePanel;
  if($('pCreate')){$('pCreate').onclick=()=>{party.create();beep();};const go=()=>{party.join($('pCode').value);};$('pJoin').onclick=go;$('pCode').onkeydown=e=>{if(e.key==='Enter')go();};$('pCode').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'');};}
  overlay.querySelectorAll('[data-go-friend]').forEach(b=>b.onclick=()=>{const m=party.members.get(Number(b.dataset.goFriend));if(!m?.s?.meadow)return;const region=outdoorRegionForStage(m.s.stage);
    if(!run.joinFriendField(region.id,{x:m.s.x,y:m.s.y})){toast('ไปหาเพื่อนตอนนี้ไม่ได้');return;}
    clearInput();walkGoal=null;lastOutdoorGate=null;uiState='';needsRender=true;saveRun();beep('portal');toast(`ไปหา ${m.s.name} ที่${region.name}แล้ว`);});
  if($('pLeave'))$('pLeave').onclick=()=>{party.leave();toast('ออกจากปาร์ตี้แล้ว');};
  $('pWhoForm').onsubmit=e=>{e.preventDefault();party.inviteNote='';party.who($('pWho').value);};
  let whoTimer=0;$('pWho').oninput=()=>{clearTimeout(whoTimer);whoTimer=setTimeout(()=>{if($('pWho'))party.who($('pWho').value);},1100);};
  for(const ev of ['keydown','keyup'])$('pWho').addEventListener(ev,e=>{if(e.key!=='Escape')e.stopPropagation();});
  overlay.querySelectorAll('[data-invite]').forEach(b=>b.onclick=()=>{if(party.invite(Number(b.dataset.invite))){b.disabled=true;b.textContent='ส่งแล้ว';beep();}});
  if($('pCopy'))$('pCopy').onclick=()=>{navigator.clipboard?.writeText(party.code).then(()=>toast('คัดลอกโค้ดแล้ว'),()=>{});};
}
party.resume();

function petArt(root){root.querySelectorAll('canvas[data-petart]').forEach(cv=>{const c=cv.getContext('2d'),s=Math.min(cv.height/64,cv.width/90);c.translate(cv.width/2,cv.height*.85);c.scale(s,s);if(cv.dataset.shadow)c.filter='brightness(0) opacity(.55)';drawToonPet(c,cv.dataset.petart,1.1,false,1);});}
// Pet panel: the pet that is out, and every pet with switch / level-up buttons.
function renderPets(){
  const overlay=$('overlay'),cur=run.pet();
  const row=p=>{const own=run.pets.includes(p.id),lv=run.petLevel(p.id),st=petStats(p,lv),on=own&&run.petId===p.id,max=lv>=MAX_PET_LV,cost=run.petUpgradePrice(p.id),next=max?null:petStats(p,lv+1);
    return `<article class="pet-row ${own?'':'locked'} ${on?'on':''}" style="--rar:${TIERS[p.tier].color}"><canvas width="104" height="84" data-petart="${p.id}" ${own?'':'data-shadow="1"'}></canvas>
    <div class="pet-info"><b>${own?p.name:'???'} ${own?`<span class="pet-lv">Lv.${lv}${max?' MAX':''}</span>`:''}</b><small class="rar">${TIERS[p.tier].label}</small><small>${own?petPerks(st):'ยังไม่มี · ฟักได้จากไข่ในร้านค้า'}</small>${own&&!max?`<small class="good">Lv.${lv+1}: โจมตี ${Math.round(next.atk*100)}% · เร็ว ${next.speed} · ระยะ ${next.range}</small>`:''}</div>
    ${own?`<div class="pet-btns"><button class="${on?'':'primary-btn'}" data-use="${p.id}" ${on?'disabled':''}>${on?'ออกอยู่':'ใช้ตัวนี้'}</button><button class="gold-btn" data-up="${p.id}" ${max||run.gold<cost?'disabled':''}>${max?'เต็มแล้ว':`อัพ Lv ${coin()}${cost.toLocaleString()}`}</button></div>`:''}</article>`;};
  overlay.innerHTML=`<div class="panel pet-panel"><header class="char-head"><h2>สัตว์เลี้ยง</h2><span class="bag-gold">${coin()} ${run.gold.toLocaleString()}</span><button class="close-x" id="closePets" aria-label="ปิด">✕</button></header>
  <p class="awakening-note">${cur?`<b>${cur.name}</b> Lv.${cur.lv} กำลังช่วยตีมอนและเก็บของ`:`ยังไม่มีสัตว์เลี้ยง · ซื้อ${PETS[0].name}หรือฟักไข่ได้ที่ร้านค้า`} · สัตว์เลี้ยงจะวิ่งเก็บ EXP/เงินก่อน กัดมอนที่ขวางทาง ว่างแล้วค่อยไล่ล่ามอน</p>
  <div class="pet-list">${PETS.map(row).join('')}</div><div class="row shop-actions"><button class="secondary" id="petShop">${run.supplies.egg?`ฟักไข่ฟรี (มี ${run.supplies.egg} ใบ)`:'ไปฟักไข่ที่ร้านค้า'}</button><button class="primary" id="petBack">กลับเข้าสนาม ↗</button></div></div>`;
  petArt(overlay);
  overlay.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{if(run.setPet(b.dataset.use)){toast(`${petDef(b.dataset.use).name} ออกไปช่วยแล้ว`);beep();}renderPets();});
  overlay.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{if(run.upgradePet(b.dataset.up)){flushCues();toast(`${petDef(b.dataset.up).name} เลเวลอัปเป็น Lv.${run.petLevel(b.dataset.up)}!`);}renderPets();});
  $('closePets').onclick=closePanel;$('petBack').onclick=closePanel;$('petShop').onclick=()=>{shopTab='pet';run.state='shop';uiState='';};
  paginate(overlay.querySelector('.pet-list'),'pets');
}
// ---- World boss raid: HUD chip with the schedule, live board, result screen.
const short=n=>n>=1e9?`${(n/1e9).toFixed(1)}B`:n>=1e6?`${(n/1e6).toFixed(1)}M`:n>=1e3?`${(n/1e3).toFixed(1)}K`:`${Math.round(n)}`;
const mmss=ms=>{const s=Math.ceil(ms/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
let raidToastWin=-1;
function syncRaid(){
  const now=Date.now(),open=raidOpen(now),btn=$('raidBtn'),inRaid=run.mode==='raid';btn.hidden=inRaid;
  const closed=party.raidRoom?.win===raidWindow(now)&&(party.raidRoom.why==='closed'||party.raidRoom.result);
  const boss=raidBossFor(raidWindow(now)),nextBoss=raidBossFor(raidWindow(now)+1);
  const joined=run.raidJoined===raidWindow(now),available=open&&!joined&&!closed;
  btn.classList.toggle('open',available);btn.disabled=!available||party.status!=='online'||!run.canJoinRaid(now);
  if(available){if(raidToastWin!==raidWindow(now)){raidToastWin=raidWindow(now);toast(`👹 บอสโลก ${boss.name} ปรากฏ! เข้าร่วมตีพร้อมผู้เล่นคนอื่นได้เลย`);beep('portal');}
    $('raidTitle').textContent=boss.name;$('raidTime').textContent=`ปิดใน ${mmss(raidClosesIn(now))}`;}
  else{$('raidTitle').textContent=nextBoss.name;$('raidTime').textContent=`${closed&&open?'จบรอบแล้ว · ':joined&&open?'เข้าแล้ว · ':''}รอบถัดไปใน ${mmss(raidOpensIn(now))}`;}
  const board=$('raidBoard');board.hidden=!inRaid||!run.raid;if(board.hidden)return;
  const list=run.raidBoard(),me=list.findIndex(x=>x.you),rows=list.slice(0,5).map((x,i)=>[x,i]);if(me>=5)rows.push([list[me],me]);
  board.innerHTML=`<b>🏆 อันดับดาเมจ · ${list.length} คน</b>${rows.map(([x,i])=>`<div class="rb-row ${x.you?'me':''}"><span class="rb-rank r${i+1}">${i+1}</span><span class="rb-name">${x.you?`${escapeText(x.name)} (คุณ)`:escapeText(x.name)}</span><span class="rb-dmg">${short(x.dmg)}</span></div>`).join('')}`;
}
$('raidBtn').onclick=()=>{
  if(party.status!=='online'||!run.joinRaid(Date.now(),crypto.randomUUID()))return;
  party.raidRoom=null;
  run.raid.joinedAt=Date.now();
  clearInput();walkGoal=null;
  flushCues();toast('กำลังเข้าห้องบอสโลก');
};
function renderRaidResult(){
  const res=run.lastRaid,overlay=$('overlay');if(!res){run.state='playing';return;}
  const g=res.rewards.gear,top=res.board.slice(0,10),me=res.board.findIndex(x=>x.you);
  overlay.innerHTML=`<div class="panel raid-result"><div class="eyebrow">บอสโลก · ${res.bossName??RAID_BOSS_NAME}</div><h2>${res.rank<=5?`🏆 อันดับ ${res.rank}!`:`อันดับ ${res.rank} จาก ${res.total}`}</h2><p class="awakening-note">${res.result==='defeated'?'ผู้เล่นในห้องโค่นบอสสำเร็จ':res.result==='timeout'?'หมดเวลา · บอสยังไม่ล้ม':'ศึกจบแล้ว'}${res.fell?' · ดาเมจก่อนล้มยังนับ':''} · ดาเมจของคุณ ${short(res.board[me].dmg)}</p>
  <ol class="raid-table">${top.map((x,i)=>`<li class="${x.you?'me':''}"><span class="rb-rank r${i+1}">${i+1}</span><span class="rb-name">${escapeText(x.name)}${x.you?' (คุณ)':''}</span><small>Lv.${x.lv}</small><span class="rb-dmg">${short(x.dmg)}</span></li>`).join('')}${me>=10?`<li class="me"><span class="rb-rank">${me+1}</span><span class="rb-name">${escapeText(res.board[me].name)} (คุณ)</span><small>Lv.${res.board[me].lv}</small><span class="rb-dmg">${short(res.board[me].dmg)}</span></li>`:''}</ol>
  <div class="raid-rewards"><b>รางวัลของคุณ</b><div class="rr-list">${g?`<div class="rr gear" style="--rar:${TIERS[g.tier].color}"><span data-rgear></span><small>${itemName(g)}<br><span style="color:${TIERS[g.tier].color}">${TIERS[g.tier].label}${g.tier===5?' 🌈':''}</span><br><span class="rr-stat">${statText(g)}</span>${g.raid?'<br><b class="rr-crit">⭐ ของบอสโลก · CRI สูงพิเศษ</b>':''}<br><span class="rr-req">ใส่ได้ Lv.${REQ_LEVEL[g.tier]}+</span></small></div>`:`<div class="rr miss"><small>${{damage:'ดาเมจน้อยเกินไป ต้องตีบอสต่อเนื่องถึงจะลุ้นของ',luck:`ไม่ได้ของรอบนี้ (ผู้เล่น ${res.total} คน · โอกาส ${Math.round(res.rewards.chance*100)}%)<br>ชวนเพื่อนมาครบ 5 คน ได้ของแน่นอน`}[res.rewards.miss]||'ติดอันดับ 1–5 เพื่อลุ้นชุด/อาวุธสีรุ้ง'}</small></div>`}<div class="rr"><canvas width="88" height="88" data-egg></canvas><small>ไข่สัตว์เลี้ยง ×${res.rewards.eggs}</small></div><div class="rr"><span class="rr-ico">${ico('luck')}</span><small>หินนำโชค ×${res.rewards.stones.luck}</small></div><div class="rr"><span class="rr-ico">${ico('guard')}</span><small>หินคุ้มครอง ×${res.rewards.stones.guard}</small></div></div></div>
  <div class="row shop-actions"><button class="secondary" id="raidHatch">ไปฟักไข่</button><button class="primary" id="raidOk">รับรางวัล ↗</button></div></div>`;
  if(g)overlay.querySelector('[data-rgear]').append(itemIcon(g,56));overlay.querySelectorAll('canvas[data-egg]').forEach(cv=>drawEgg(cv.getContext('2d'),cv.width,run.t));
  $('raidOk').onclick=()=>{run.equipBest();flushCues();run.state='playing';uiState='';};$('raidHatch').onclick=()=>{run.equipBest();shopTab='pet';run.state='shop';uiState='';};
}
function handleQuestEvent(ev){
 const notices={outdoor_boss_replay_won:`โค่น${ev.name??''}แล้วอีกครั้ง!`,field_ready:`${ev.name??''} พร้อมให้ท้าทายอีกครั้ง`,gather_cancel:QUEST_UI_TEXT.gatherCancel,goblin_seen:QUEST_UI_TEXT.goblinSeen,
  goblin_escaped:QUEST_UI_TEXT.goblinEscaped,escort_start:QUEST_UI_TEXT.escortStart,
  escort_failed:QUEST_UI_TEXT.escortFailed,escort_won:QUEST_UI_TEXT.escortWon,field_failed:QUEST_UI_TEXT.eventFailed};
 if(notices[ev.type]){toast(notices[ev.type]);return true;}
 switch(ev.type){
 case 'quest_complete':
  saveRun();showQuestBanner(ev.title,ev.gold?`ภารกิจสำเร็จ · +${ev.gold.toLocaleString()} ทอง`:'ภารกิจสำเร็จ',ev.gold,run.p);
  if(ev.ending){storyLines={title:MAIN_QUEST_TITLE,lines:ev.ending};openPanel('guardDialogue');}
  return true;
 case 'quest_ready':{
  const name=TOWN_NPCS.find(n=>n.id===ev.npc)?.name??Object.values(CAMP_KEEPERS).find(n=>n.id===ev.npc)?.name??'ผู้มอบภารกิจ';
  saveRun();toast(`${ev.title} · กลับไปส่งภารกิจกับ${name}`);return true;
 }
 case 'field_announce':toast(`${ev.name} · ${FIELD_TEXT.instructions[FIELD_CONTENT[run.outdoorRegion].kind]}`);return true;
 case 'field_won':
  saveRun();openFieldChest(run.p);showQuestBanner(ev.name,`คว้าชัย! · +${ev.gold.toLocaleString()} ทอง`,ev.gold,run.p);sfx('questClear');return true;
 case 'named_elite_seen':toast(`⚠ ${ev.name} ปรากฏที่${ev.region}`);return true;
 case 'element_stone':toast(`ได้หินธาตุ ×${ev.count} · ใช้เปลี่ยนธาตุอาวุธที่ช่างตีบวก`);return true;
 case 'named_elite_down':rareImpact();saveRun();toast(`โค่น${ev.name}แล้ว · วัตถุดิบชั้นดี!`);return true;
 case 'goblin_caught':saveRun();showQuestBanner('จับก็อบลินได้!',`คืนถุงทอง · +${ev.gold.toLocaleString()} ทอง`,ev.gold,run.p);sfx('questClear');return true;
 case 'gather_won':saveRun();toast(`เก็บ${ev.name} ×${ev.amount}`);return true;
 default:return false;
 }
}
function showDiscovery(mark,lines){
 storyLines={name:mark.name,title:`ค้นพบ · +${mark.gold} ทอง · ยา ${mark.potions} ขวด`,lines};
 openPanel('guardDialogue');
}
function exploreField(){
  const mark=run.nearFieldMark();
  if(mark?.kind==='keeper'){questNpcTalk({id:mark.npc});return;}
  if(mark?.kind==='board'){openJournal('daily','board');return;}
  if(mark?.id==='camp-supply'){shopTab='potion';openShop();return;}
  const result=run.interactField();
  if(!result)return;
  flushCues();saveRun();
  if(result.id==='field-activity'){
   const {mark}=result;
   if(mark.kind==='discovery')showDiscovery(mark,[mark.lore]);
   if(mark.kind==='campfire')toast('พักที่กองไฟ · ฟื้นพลังชีวิตเต็มแล้ว');
   return;
  }
  if(result.id==='meadow-discovered'){
   const {mark}=result;
   showDiscovery(mark,[FIELD_TEXT.meadowLore[mark.id]]);
   return;
  }
  const {count,level}=result;
  const forestText={
   'valley-level':`ต้องเลเวล ${level} จึงเริ่มได้`,
   'valley-guard-start':`ผู้เฝ้าหอ Lv.${level} ตื่นแล้ว · ปราบให้ครบแล้วกลับมาเปิดหอ`,
   'valley-tower-lit':count===4?'เปิดครบสี่เสาแล้ว · ไปประตูค่ายป่าเฟิร์น':`เปิดหอพลังแล้ว ${count}/4`,
   'outdoor-boss-revisit':'บอสประจำแผนที่ตื่นแล้ว!',
   'outdoor-boss-crown':'มังกรยอดฟ้าคริสตัลตื่นแล้ว!',
   'caravan-start':'รับภารกิจเปิดทางกองเกวียน · ไปซ่อมสะพาน',
   'caravan-bridge':'ซ่อมสะพานแล้ว · ไปเคลียร์ทางแยก',
   'caravan-ambush':'ฝูงมอนบุกทางแยก!',
   'caravan-fighting':'กำจัดมอนที่ขวางทางให้หมด',
   'caravan-road':'ทางปลอดภัยแล้ว · เดินใกล้เกวียนเพื่อพาไปส่งที่ซุ้มประตู',
   'caravan-done':'ส่งเกวียนสำเร็จ · ได้ 180 ทองและยา 4 ขวด',
   'valley-torch':count===3?'จุดคบไฟครบแล้ว · ไปยังลานโกเลมอำพัน':'จุดคบเพลิงแล้ว '+count+'/3',
   'valley-amber-start':'โกเลมอำพันตื่นแล้ว · ปราบเพื่อรับ EXP และยาฟื้นพลัง',
   'forest-spring':'บ่อน้ำจันทราฟื้นพลังชีวิตเต็มแล้ว',
   'forest-spring-full':'พลังชีวิตเต็มอยู่แล้ว',
   'forest-spring-cooldown':`บ่อน้ำจะพร้อมใช้ในอีก ${result.remaining} วินาที`,
   'forest-ruins':'ผู้เฝ้าวิหารตื่นแล้ว · ชนะเพื่อรับหินนำโชค',
  };
  toast(forestText[result.id]??(result.id==='chest'?`เปิดหีบซ่อน · ได้ ${result.gold} ทองและยาฟื้นพลัง 1 ขวด`:'ปลุกเสารูนแล้ว · ปราบผู้เฝ้ารูนเพื่อรับหินนำโชค'));
}
$('exploreBtn').onclick=exploreField;
function renderRiftResult(){
  const item=run.riftReward;
  if(!item)return;
  const overlay=$('overlay');
  overlay.innerHTML=`<section class="panel rift-result" aria-labelledby="riftTitle">
    <h2 id="riftTitle">พิชิตรอยแยกสำเร็จ</h2><p>เลือกรางวัล 1 อย่างก่อนกลับไปฟาร์ม</p>
    <div class="rift-choices">
      <button type="button" data-rift-reward="egg"><canvas width="68" height="68" data-egg aria-hidden="true"></canvas><b>ไข่สัตว์เลี้ยง</b><small>1 ใบ</small></button>
      <button type="button" data-rift-reward="stones"><span class="rift-stones" aria-hidden="true">${ico('luck')}${ico('guard')}</span><b>หินตีบวก</b><small>หินนำโชคและหินคุ้มครอง อย่างละ 1</small></button>
      <button type="button" data-rift-reward="gear"><span data-rift-item aria-hidden="true"></span><b>${itemName(item)}</b><small>${TIERS[item.tier].label} · ใส่ได้ Lv.${REQ_LEVEL[item.tier]}</small></button>
    </div></section>`;
  const egg=overlay.querySelector('[data-egg]');drawEgg(egg.getContext('2d'),egg.width,run.t);
  overlay.querySelector('[data-rift-item]').append(itemIcon(item,38));
  overlay.querySelectorAll('[data-rift-reward]').forEach(b=>b.onclick=()=>{
    if(!run.claimRiftReward(b.dataset.riftReward))return;
    flushCues();saveRun();uiState='';toast('รับรางวัลแล้ว · กลับมาฟาร์มต่อ');
  });
  overlay.querySelector('[data-rift-reward]').focus();
}
function syncMagnet(){const left=Math.ceil(run.magnetClock),limited=run.magnetLimited(),ready=started&&run.state==='playing'&&left<=0&&(!limited||run.magnetCharges>0);$('magnet').disabled=!ready;$('magnet').querySelector('.bl').textContent=left>0?`${left}s`:limited?`ดูด ×${run.magnetCharges}`:'ดูด EXP';$('magnet').classList.toggle('cooling',left>0);}
$('pause').onclick=pause;$('sound').onclick=()=>{const on=!soundOn();setSound(on);setMusic(on);unlockAudio();syncSoundButton();beep();};function syncSoundButton(){setIcon($('sound'),soundOn()?'sound':'mute');$('sound').setAttribute('aria-label',soundOn()?'ปิดเสียง':'เปิดเสียง');}syncSoundButton();
addEventListener('keydown',e=>{if(document.body.dataset.screen==='duel'){if(e.key==='Escape')document.querySelector('.duel-close')?.click();return;}if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||document.querySelector('.tilmo-dialog[open]'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)||(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)))e.preventDefault();keys.add(e.key.toLowerCase());if(started&&run.state==='playing'&&!run.inTown){
 if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  e.preventDefault();if(!e.repeat)run.cycleTarget();return;
 }
 if(e.key==='Escape'&&run.currentTarget()){run.clearTarget();return;}
}if(e.repeat)return;if(!autoPlay&&started&&run.state==='playing'&&!run.inTown){
 if(e.code==='KeyJ'){attackPending=true;return;}
 if(/^Digit[1-8]$/.test(e.code)){castManualSlot(Number(e.code.at(-1))-1);return;}
}if(e.code==='Space'&&started&&!(e.target instanceof HTMLButtonElement)){dodge();return;}if(e.key==='Escape')pause();if(e.key.toLowerCase()==='b'){if(run.state==='inventory')closeBag();else openBag();}if(e.key.toLowerCase()==='t'){if(run.state==='shop')closeShop();else toggleTown();}if(e.key.toLowerCase()==='e'){if(run.inTown)townInteract();else if(run.nearFieldMark()?.id==='camp-supply')exploreField();}if(e.key.toLowerCase()==='q'&&started&&run.usePotion())flushCues();if(e.key.toLowerCase()==='g'&&started){summon();}if(e.key.toLowerCase()==='f'&&started)exploreField();if(e.key.toLowerCase()==='k'){if(run.state==='skills')closePanel();else openPanel('skills');}if(e.key.toLowerCase()==='p'){if(run.state==='pets')closePanel();else openPanel('pets');}if(e.key.toLowerCase()==='m'){if(run.state==='regionMap')closePanel();else openPanel('regionMap');}});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let attackPending=false;
function clearInput(){attackPending=false;keys.clear();pointer=null;move={x:0,y:0};$('stick').style.transform='';}
// Click or tap the ground to walk there; a drag or a key press takes over.
let walkGoal=null;
function fieldView(){
 const map=run.mode==='meadow'?outdoorLayout(run.outdoorRegion):null;
 if(map)return luminaFieldCamera(map,run.p,w,h,zoom);
 const z=run.mode==='meadow'?explorationZoom(w,h,2040,1350,zoom*.86):zoom;
 return {...cameraPosition(run.p,w,h,z,35,ARENA_HALF),z,cy:h/2+35};
}
function screenToWorld(sx,sy){
 if(run.inTown){
  const v=townCamera(run.p,w,h);
  return {x:(sx-w/2)/v.z+v.x,y:(sy-v.cy)/v.z+v.y};
 }
 const camera=fieldView();
 return {x:(sx-w/2)/camera.z+camera.x,y:(sy-camera.cy)/camera.z+camera.y};
}
function walkTo(sx,sy){
 run.chase=false;run.queuedSkill=null;
 const g=screenToWorld(sx,sy);
 if(sx<0||sy<0||sx>w||sy>h||(!run.inTown&&(!isInArena(g,0,run.fieldPolygon())||(run.mode==='meadow'&&onLuminaWater(run.outdoorRegion,g))))){walkGoal=null;return;}
 const now=performance.now();if(run.inTown){
  // Clicking a person walks over and talks to them on arrival (no need to press E).
  const n=townNPCAt(g);if(n){run.townGoal={x:n.x,y:n.y+45};run.townTalk=n.id;walkGoal={...run.townGoal,town:true};return;}
  run.townTalk=null;run.townGoal=g;walkGoal={...g,town:true};}else walkGoal={...g,until:now+Math.hypot(g.x-run.p.x,g.y-run.p.y)/120*1000+800};}
function walkInput(){if(!walkGoal)return null;if(walkGoal.town){if(!run.inTown||!run.townGoal)walkGoal=null;return null;}
 const dx=walkGoal.x-run.p.x,dy=walkGoal.y-run.p.y,d=Math.hypot(dx,dy);
 // Stop on arrival, or when a wall or the arena edge keeps the hero from getting there.
 if(run.inTown||d<14||performance.now()>walkGoal.until){walkGoal=null;return null;}return {x:dx/d,y:dy/d};}
// A hand cursor over people in town shows they can be clicked to talk.
canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||pointer)return;const on=started&&run.inTown&&run.state==='playing'&&townNPCAt(screenToWorld(e.clientX-canvas.getBoundingClientRect().left,e.clientY-canvas.getBoundingClientRect().top));canvas.style.cursor=on?'pointer':'';});
// While the left mouse button is held the goal follows the cursor every frame.
function townTalkStep(){const id=run.townTalk;if(!id)return;if(!run.inTown||run.state!=='playing'){run.townTalk=null;return;}
 const n=TOWN_NPCS.find(n=>n.id===id),d=n?Math.hypot(run.p.x-n.x,run.p.y-n.y):Infinity;
 if(d<100){if(!pointer){run.townTalk=null;townInteract(n);}}else if(!run.townGoal)run.townTalk=null;}
function holdWalk(){if(!pointer?.mouse||!pointer.dragged||run.state!=='playing')return;const r=canvas.getBoundingClientRect();walkTo(pointer.cx-r.left,pointer.cy-r.top);if(walkGoal&&!walkGoal.town)walkGoal.until=Infinity;}
function drawWalkGoal(){if(!walkGoal)return;const t=performance.now()/1000,r=24+4*Math.sin(t*9);ctx.save();ctx.translate(walkGoal.x,walkGoal.y);ctx.scale(1,.55);ctx.lineWidth=9;ctx.strokeStyle='rgba(20,45,40,.45)';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#ffe7a0';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffe7a0';ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();ctx.restore();}
addEventListener('blur',clearInput);
// While hidden, eligible play temporarily uses AUTO. The saved AUTO setting controls closed-game farming:
// a slow timer feeds the simulation in fixed steps, time away is replayed when the player is back,
// and level-ups are banked for the player to pick.
let awaySummary='',backlog=0,backlogTotal=0,awaySince=0,awayFrom=null,extrapolate=0;const STEP=.05,MAX_BACKLOG=8*3600,FULL_SIM=20*60;
function goAway(){
 if(!started||!canBackgroundFarm(run,autoPlay))return;
 run.holdPicks=true;
 awaySince=Date.now();
 awayFrom??={kills:run.kills,level:run.level,stage:run.stage,xp:run.xpEarned,gold:run.goldEarned,t:run.t};
}
function accrueBackgroundTime(){
 if(!awaySince)return;
 const now=Date.now();
 if(canBackgroundFarm(run,autoPlay))addAwayTime(Math.max(0,now-awaySince)/1000);
 awaySince=now;
}
// Up to 20 minutes away is replayed in full; beyond that, EXP and kills accrue at the rate the
// replay achieved, so even a whole night away resolves in a moment.
function addAwayTime(seconds){const total=Math.min(MAX_BACKLOG,backlog+extrapolate+seconds);backlog=Math.min(FULL_SIM,total);extrapolate=total-backlog;backlogTotal=Math.max(backlogTotal,total);}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  clearInput();
  goAway();
  saveRun();
 }else if(awaySince){accrueBackgroundTime();awaySince=0;}
});
function autoStep(){if(!canBackgroundFarm(run,autoPlay))return false;stepBackgroundFarm(run,STEP);return true;}
function drain(budgetMs){const until=performance.now()+budgetMs;while(backlog>=STEP&&performance.now()<until){if(!autoStep()){backlog=0;break;}backlog-=STEP;run.cues.length=0;}}
function finishAway(){if(!awayFrom)return;if(extrapolate>0&&run.t>awayFrom.t+30){const span=run.t-awayFrom.t,xp=Math.round((run.xpEarned-awayFrom.xp)/span*extrapolate),kills=Math.round((run.kills-awayFrom.kills)/span*extrapolate);const gold=Math.round((run.goldEarned-awayFrom.gold)/span*extrapolate);run.xp+=xp;run.xpEarned+=xp;run.kills+=kills;run.gold+=gold;run.goldEarned+=gold;run.checkLevel();}extrapolate=0;const picks=run.skillPoints,away=Math.round(backlogTotal/60);awaySummary=(`ฟาร์มระหว่างไม่อยู่${away?` ${away} นาที`:''}: กำจัด +${run.kills-awayFrom.kills} · Lv.${awayFrom.level}→${run.level} · 🪙+${(run.goldEarned-awayFrom.gold).toLocaleString()}${run.stage!==awayFrom.stage?` · อยู่ด่าน ${stageName()}`:''}${picks?` · แต้มสกิลรอลง ${picks}`:''}`);toast(awaySummary);awayFrom=null;backlogTotal=0;run.holdPicks=false;run.openPending();uiState='';saveRun();}
setInterval(()=>{
 if(!document.hidden||!awaySince)return;
 accrueBackgroundTime();
 drain(50);
},1000);
// The run is saved every few seconds and when the page hides, so a refresh resumes it.
const SAVE_KEY='tilmo-save';
function saveRun(){
 if(!started)return;
 try{
  const existing=JSON.parse(characterStore.getItem(SAVE_KEY)||'null')?.run;
  if(Array.isArray(existing?.marketApplied)&&existing.marketApplied.some(id=>!run.marketApplied.includes(id)))return false;
  mergeGoldGrants(run,characterStore.active,localStorage);
  characterStore.setItem('tilmo-stash',JSON.stringify(run.stash()));
  if(run.state==='ended')characterStore.removeItem(SAVE_KEY);
  else{
   const auto=canBackgroundFarm(run,autoPlay);
   if(document.hidden)accrueBackgroundTime();
   const at=pendingFarmCheckpoint(Date.now(),auto?backlog+extrapolate:0);
   characterStore.setItem(SAVE_KEY,JSON.stringify({at,auto,run:run.serialize()}));
  }
  return true;
 }catch{return false;}
}
// Restore codes give back level and stage lost to the v0.30.0 save bug (see server/restore.mjs).
function loadSave(){try{const save=JSON.parse(characterStore.getItem(SAVE_KEY)||'null');return [4,5,6,7].includes(save?.run?.v)?save:null;}catch{return null;}}
setInterval(saveRun,5000);addEventListener('pagehide',saveRun);
canvas.addEventListener('pointerdown',e=>{if(run.state!=='playing'||!started)return;
const view=canvas.getBoundingClientRect();
if(!run.inTown&&!isInArena(screenToWorld(e.clientX-view.left,e.clientY-view.top),0,run.fieldPolygon()))return;
pointer={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),mouse:e.pointerType==='mouse',cx:e.clientX,cy:e.clientY,dragged:false};if(pointer.mouse&&e.button!==0){pointer=null;return;}canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;if(pointer.mouse){pointer.cx=e.clientX;pointer.cy=e.clientY;pointer.dragged ||= Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>=8;return;}const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,l=Math.hypot(dx,dy);pointer.dragged ||= l>=14;if(!pointer.dragged)return;run.chase=false;run.queuedSkill=null;walkGoal=null;move={x:dx/Math.max(42,l),y:dy/Math.max(42,l)};$('stick').style.transform=`translate(${move.x*30}px,${move.y*30}px)`;});canvas.addEventListener('pointerup',e=>{const p=pointer&&e.pointerId===pointer.id?pointer:null,tap=p&&!p.mouse&&!p.dragged&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<14&&performance.now()-p.at<450;clearInput();
 // Letting go of the mouse keeps walking to where the cursor was, like a click.
 if((p?.mouse||tap)&&run.state==='playing'){
  const r=canvas.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
  const target=!p.dragged&&!run.inTown&&targetAt(screenToWorld(sx,sy),p.mouse?18:28);
  if(target){
   const engage=run.targetId===target.id||(p.mouse&&clickAttacks);
   walkGoal=null;
   if(run.selectTarget(target.id))run.chase=engage;
  }else walkTo(sx,sy);
 }});canvas.addEventListener('pointercancel',clearInput);
// padding is in screen pixels, so monsters stay as easy to click when the camera zooms out.
// A monster is drawn standing above its ground point, so its body counts too.
function targetAt(point,padding){
 const reach=padding/fieldView().z;
 let target=null,distance=Infinity;
 for(const enemy of run.enemies){
  if(enemy.hp<=0)continue;
  const body=enemy.y-enemy.r*1.3;
  const d=Math.min(Math.hypot(enemy.x-point.x,enemy.y-point.y),Math.hypot(enemy.x-point.x,body-point.y));
  if(d<enemy.r+reach&&d<distance){target=enemy;distance=d;}
 }
 return target;
}
const CLICK_ATTACK_KEY='tilmo-click-attacks';
let clickAttacks=true;
try{clickAttacks=localStorage.getItem(CLICK_ATTACK_KEY)!=='false';}catch{}
const TARGET_NAMES={slime:'สไลม์',runner:'หมาป่า',bramble:'อสูรหนาม',emberbat:'ค้างคาวเพลิง',spitter:'เห็ดพ่นพิษ',brute:'โกเลม',archer:'นักธนู',frostmite:'ไรน้ำแข็ง',elite:'มอนสเตอร์ชั้นยอด',boss:'ผู้พิทักษ์',bomber:'ตัวระเบิด',imp:'อิมพ์'};
const targetFrameObstacles=document.querySelectorAll('#stagePlate,#fieldQuestHud,.hero-card,.top-right .res,.top-right .sys,#partyBtn,#rankBtn,#raidBtn');
const dockTargetFrame=matchMedia('(max-width: 600px) and (orientation: portrait)');
function targetHud(){
 const target=run.state==='playing'?run.currentTarget():null;
 const frame=$('targetFrame');frame.hidden=!target;
 if(!target)return;
 const habitat=target.habitat&&outdoorRegion(run.outdoorRegion).habitats.find(spot=>spot.id===target.habitat);
 $('targetName').textContent=target.bossName||habitat?.monster||habitat?.name||TARGET_NAMES[target.type]||'มอนสเตอร์';
 $('targetElement').textContent=elementLabel(target.element);
 const matchup=elementMultiplier(run.attackElement(),target.element);
 const advantage=$('targetAdvantage');
 advantage.textContent=matchup===1.5?'ได้เปรียบ ×1.5':matchup===.7?'เสียเปรียบ ×0.7':matchup===.75?'ธาตุเดียวกัน ×0.75':'';
 advantage.dataset.matchup=matchup>1?'strong':matchup<1?'weak':'';
 $('targetLevel').textContent='Lv.'+(target.level??(parseInt(habitat?.levels,10)||target.stage||run.stage));
 $('targetHp').value=Math.max(0,Math.min(1,target.hp/(target.max||target.hp)));
 frame.classList.toggle('target-boss',target.type==='boss');
 // Portrait phones: the top of the screen is full, so the frame docks bottom-right above the
 // combat buttons instead of hanging over the field next to the hero.
 const docked=dockTargetFrame.matches;frame.classList.toggle('target-docked',docked);
 const bounds=frame.getBoundingClientRect();
 if(docked){const hud=$('skillHud').getBoundingClientRect();frame.style.top=Math.round(hud.top-bounds.height-8)+'px';return;}
 let top=parseFloat(getComputedStyle(frame).getPropertyValue('--target-start'))||12;
 const obstacles=Array.from(targetFrameObstacles,element=>element.getBoundingClientRect())
  .filter(rect=>rect.height>0&&rect.right>bounds.left-6&&rect.left<bounds.right+6)
  .sort((a,b)=>a.top-b.top);
 for(const rect of obstacles)if(rect.bottom+8>top&&rect.top-8<top+bounds.height)top=rect.bottom+8;
 frame.style.top=top+'px';
}
$('targetClear').onclick=()=>run.clearTarget();
const cycleButton=$('targetCycle');
let targetHold=null,heldTarget=false;
cycleButton.onpointerdown=e=>{
 heldTarget=false;
 cycleButton.setPointerCapture(e.pointerId);
 targetHold=setTimeout(()=>{heldTarget=true;run.clearTarget();},500);
};
cycleButton.onpointerup=cycleButton.onpointercancel=()=>{clearTimeout(targetHold);targetHold=null;};
cycleButton.onclick=e=>{if(!heldTarget||e.detail===0)run.cycleTarget();heldTarget=false;};
// ---- Skills and world map panels; the field waits while they are open.
function openPanel(name){if(!started||run.state!=='playing')return;run.state=name;uiState='';beep('open');}
function closePanel(){npcService=null;if(!['skills','pets','party','ranking','goldPacks','topup','guardDialogue','questLog','regionMap'].includes(run.state))return;run.state=run.state==='questLog'?questLogReturn:'playing';uiState='';}
let skillPick=null;
// Bottom skill bar: one tile per slotted skill with a cooldown sweep, seconds left and a flash on cast.
let skillHudKey='';
// Top HUD extras: HP numbers, combat power, stage quota bar and the hero portrait.
let portraitKey='';
function hudExtras(){
  const element=run.attackElement(),attackBadge=$('attackElement');
  if(attackBadge.dataset.element!==element){attackBadge.dataset.element=element;attackBadge.textContent=ELEMENTS[element].icon;attackBadge.title='ธาตุโจมตี · '+elementLabel(element);attackBadge.setAttribute('aria-label',attackBadge.title);}
  $('hpText').textContent=`${Math.ceil(run.p.hp).toLocaleString()}/${run.maxHp.toLocaleString()}`;$('hp').closest('.meter').classList.toggle('low',run.p.hp/run.maxHp<.3);const mpMax=run.maxMp(),mp=Math.min(mpMax,run.mp??mpMax);$('mp').style.width=`${mp/mpMax*100}%`;$('mpText').textContent=`${Math.floor(mp).toLocaleString()}/${mpMax.toLocaleString()}`;$('mp').closest('.meter').classList.toggle('low',!!run.manaShort);
  $('powerVal').textContent=run.combatPower().toLocaleString();
  const g=run.enemies.find(e=>e.guardian&&e.hp>0),mode=run.mode==='meadow'?'meadow':run.rift?'rift':run.mode==='raid'?'boss':run.mode==='farm'?'farm':g?'boss':'kill';$('stagePlate').dataset.mode=mode;$('summonBtn').hidden=!run.canSummon();$('summonBtn').lastChild.textContent=mode==='farm'?'ท้าบอสด่านถัดไป':'เรียกบอส';$('stageMode').dataset.mode=mode;
  const riftBtn=$('riftBtn');riftBtn.hidden=run.state!=='playing'||(!run.rift&&!run.canEnterRift());
  const mark=run.nearFieldMark(),field=$('exploreBtn');
  field.hidden=!mark;
  if(mark)field.textContent=mark.label;
  riftBtn.title=RIFT_RULES[run.rift?.rule||run.riftOffer?.rule]||'';
  riftBtn.textContent=run.rift?'ออกจากรอยแยก':`เข้ารอยแยก · ${Math.ceil(run.riftOffer?.left||0)} วิ`;
  $('stageMode').textContent=run.rift?'รอยแยก':run.mode==='raid'?'บอสโลก':mode==='farm'?'ฟาร์ม':mode==='boss'?'บอส!':run.hard?'ท้า · ยาก':'ท้าด่าน';$('quotaGoal').textContent=mode==='farm'?'⚔️':'👑';
  if(run.mode==='meadow'){
    $('stageMode').textContent=outdoorRegion(run.outdoorRegion).camp?'ค่ายพัก':'พื้นที่ล่า';
    $('quotaGoal').textContent='⚔';
    $('quotaFill').style.width=g?.outdoorBoss?`${Math.max(0,g.hp/g.max*100)}%`:'0%';
    $('quotaText').textContent=g?.outdoorBoss?`${Math.ceil(g.hp).toLocaleString()} / ${g.max.toLocaleString()} HP`:'';

    $('quotaText').classList.remove('fury');
  }else if(run.rift){
    const {wave,left}=run.rift;
    $('quotaFill').style.width=`${Math.max(0,left/RIFT_TIME*100)}%`;
    $('quotaText').textContent=`${wave===4?'มินิบอส':`ระลอก ${Math.max(1,wave)}/3`} · ${Math.ceil(left)} วิ`;
    $('quotaText').classList.toggle('fury',left<12);
  }else if(run.mode==='raid'&&run.raid){const board=run.raidBoard(),rank=board.findIndex(x=>x.you)+1;$('quotaFill').style.width=`${Math.max(0,run.raid.t/RAID_TIME*100)}%`;$('quotaText').textContent=`ดาเมจคุณ ${short(run.raid.room?.damage??run.raid.dmg)} · อันดับ ${rank}/${board.length} · เหลือ ${Math.ceil(Math.max(0,run.raid.t))} วิ`;$('quotaText').classList.toggle('fury',run.raid.t<10);}
  else if(mode==='farm'){$('quotaFill').style.width=`${Math.min(100,run.farmClock/FARM_RETRY*100)}%`;$('quotaText').textContent=run.canChallenge()?(run.autoChallenge?`ท้าด่านใหม่ใน ${Math.max(0,Math.ceil(FARM_RETRY-run.farmClock))} วิ`:'เปิดแผนที่เพื่อท้าด่าน'):'เก็บเลเวลและไอเทม';}
  else if(g){$('quotaFill').style.width=`${g.hp/g.max*100}%`;const fury=g.type==='boss'&&!g.mini?(g.berserk?' · คลั่งเต็มที่!':` · คลั่งใน ${Math.max(0,Math.ceil((g.berserkAt??BERSERK_AT)-(run.t-g.born)))} วิ`):'';$('quotaText').textContent=`${$('bossName').textContent.split(' · ')[0]} · HP ${Math.ceil(g.hp/g.max*100)}%${fury}`;$('quotaText').classList.toggle('fury',!!g.berserk||(g.type==='boss'&&!g.mini&&(g.berserkAt??BERSERK_AT)-(run.t-g.born)<10));}
  else{$('quotaFill').style.width=`${Math.min(100,run.stageKills/run.quota*100)}%`;$('quotaText').textContent=`ล้มศัตรู ${Math.min(run.stageKills,run.quota)} / ${run.quota}`;}
  const key=[run.job,run.appearance,run.look,run.weaponTier,run.armorLook,run.helmetLook].join();if(key===portraitKey)return;portraitKey=key;
  const c=$('portraitArt').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,112,112);c.translate(56,178);c.scale(1.45,1.45);
  drawHero(c,0,0,{job:run.job,appearance:run.appearance,look:run.look,tier:run.weaponTier,plus:run.weaponPlus,armor:run.armorLook??-1,helmet:run.helmetLook,time:1.2,direction:'se'});
}
function castManualSlot(index){
 const id=run.slots.filter(id=>run.skills[id])[index];
 if(id){walkGoal=null;if(run.castEquipped(id,undefined,true))flushCues();}
}
$('manualAttack').onclick=()=>{attackPending=true;};
let shownSkillRange=null;
const SKILL_TARGET_LABEL={enemy:'ต้องเลือกเป้าหมาย',self:'ใช้กับตัวเอง',ground:'พื้นที่'};
function skillHud(){
  const box=$('skillSlots'),slots=run.slots.filter(id=>run.skills[id]),key=slots.map(id=>id+run.skills[id]).join()+'|'+activeSlots(run.job,run.level);
  if(key!==skillHudKey){skillHudKey=key;box.replaceChildren();
    for(let i=0;i<activeSlots(run.job,run.level);i++){const id=slots[i],s=id&&SKILLS.find(k=>k.id===id),b=document.createElement('button');b.className='skill-slot';
      if(s){const mc=run.manaCost(id);b.dataset.id=id;b.title=mc?`${s.name} · ใช้ MP ${mc}`:s.name;b.setAttribute('aria-label',b.title);b.innerHTML=`${skillArt(s.id,'ic')}<i class="cd"></i><em></em><small>${run.skills[id]}</small>`;}else{b.classList.add('empty');b.textContent='+';b.title='ช่องว่าง · กด K เพื่อใส่สกิล';}
      if(s){
       let held=false,timer=null;
       b.onpointerenter=e=>{if(e.pointerType==='mouse')shownSkillRange=id;};
       b.onpointerleave=()=>{if(shownSkillRange===id)shownSkillRange=null;};
       b.onpointerdown=e=>{held=false;if(e.pointerType!=='mouse'){b.setPointerCapture(e.pointerId);timer=setTimeout(()=>{held=true;shownSkillRange=id;},330);}};
       b.onpointerup=b.onpointercancel=e=>{clearTimeout(timer);if(e.pointerType!=='mouse')shownSkillRange=null;};
       b.onclick=()=>{if(!held){if(!autoPlay)castManualSlot(i);else openPanel('skills');}held=false;};
      }else b.onclick=()=>openPanel('skills');
      box.append(b);}}
  let lead=null,glow=0;
  const target=run.currentTarget();
  for(const b of box.children){const id=b.dataset.id;if(!id)continue;
    const total=SKILL_CD[id]?run.skillCooldown(id):autoPlay?0:10,left=total?Math.max(0,run.cooldowns[id]??0):0,frac=total?Math.min(1,left/total):0;
    b.querySelector('.cd').style.background=frac>0?`conic-gradient(#04101f99 ${frac*360}deg,transparent 0)`:'none';
    b.querySelector('em').textContent=!total?'∞':left>=.95?Math.ceil(left):'';
    const g=run.castGlow[id]||0;b.classList.toggle('casting',g>0);const short=!!SKILL_CD[id]&&frac===0&&(run.mp??0)<run.manaCost(id);const block=run.skillBlock(id,target);b.classList.toggle('notarget',block==='need_target');b.classList.toggle('outofrange',block==='out_of_range');b.classList.toggle('ready',!!total&&frac===0&&!short&&!block);b.classList.toggle('nomana',short);b.classList.toggle('always',!total);
    if(g>glow){glow=g;lead=id;}}
  const cast=$('skillCast');if(lead){cast.textContent=`✦ ${SKILLS.find(k=>k.id===lead).name}`;cast.classList.add('on');}else cast.classList.remove('on');
  $('manualAttack').hidden=autoPlay;
  box.hidden=!slots.length&&run.level<2;
}
function showAutoBuild(){
 const dialog=$('autoBuildDialog');
 dialog.innerHTML=`<h2 id="autoBuildTitle">เลือกสายอัปสกิล</h2>
 <p>ใช้แต้มที่เหลือตอนนี้และแต้มจากเลเวลถัดไปตามสายที่เลือก</p>
 <div class="build-choices">${AUTO_BUILDS.map(build=>`<button type="button" data-build="${build.id}" aria-pressed="${run.autoBuild===build.id}"><b>${build.name}</b><small>${build.detail}</small></button>`).join('')}</div>
 <div class="dialog-actions"><button type="button" class="secondary" data-build="">ปิดการอัปอัตโนมัติ</button><form method="dialog"><button class="secondary">กลับ</button></form></div>`;
 dialog.querySelectorAll('[data-build]').forEach(button=>{button.onclick=()=>{
   run.autoBuild=button.dataset.build||null;
   if(run.autoBuild)run.autoLearn();
   saveRun();flushCues();dialog.close();renderSkills();$('autoLearn').focus();
 };});
 dialog.showModal();
}
function renderSkills(){
  const overlay=$('overlay'),own=SKILLS.filter(s=>!s.job||s.job===run.job),max=activeSlots(run.job,run.level),cost=respecCost(run.level);
  const groups=[['สกิลขั้นเทพ · Lv.70 / 75 / 80',own.filter(s=>s.job&&s.kind==='active'&&s.req>=70),'god'],['ทักษะอาชีพ',own.filter(s=>s.job&&s.kind==='active'&&s.req<70),'active'],['ทักษะติดตัวอาชีพ',own.filter(s=>s.job&&s.kind==='passive'),'passive'],['ทักษะทั่วไป',own.filter(s=>!s.job&&s.kind==='active'),'active'],['ทักษะติดตัวทั่วไป',own.filter(s=>!s.job&&s.kind==='passive'),'passive']].filter(g=>g[1].length);
  const tier=s=>s.kind==='passive'?'passive':s.job&&s.req>=70?'god':'active';
  const pips=(lv,max)=>`<span class="sk-pips${max>5?' ten':''}">${Array.from({length:max},(_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</span>`;
  const tile=s=>{const lv=run.skills[s.id]||0,locked=run.level<s.req,slotted=run.slots.includes(s.id),maxed=lv>=s.max;return `<button class="sk-tile tier-${tier(s)} ${locked?'locked':''} ${lv?'learnt':''} ${maxed?'maxed':''} ${slotted?'slotted':''}" data-sk="${s.id}" aria-pressed="${skillPick===s.id}" aria-label="${s.name} ${locked?`ปลดล็อก Lv.${s.req}`:`Lv.${lv}/${s.max}`}${slotted?' ใช้อยู่':''}"><span class="sk-art">${skillArt(s.id)}${locked?`<i class="sk-lock"><small>Lv.${s.req}</small></i>`:''}${slotted?'<i class="sk-badge">ใช้อยู่</i>':''}</span><b>${s.name}</b>${locked?'':maxed?'<small class="sk-max">MAX</small>':pips(lv,s.max)}${run.canLearn(s.id)?'<i class="sk-plus" aria-hidden="true">+</i>':''}</button>`;};
  const combo=`<p class="frost-combo${run.frostChainReady()?' active':''}"><b>✦ สายฟ้าเหมันต์</b> · ${run.frostChainReady()?'พร้อมใช้':'อัปหอกเหมันต์และสายฟ้าลูกโซ่ถึง Lv.3 แล้วใส่ทั้งคู่'}</p>`;
  const pick=skillPick&&SKILLS.find(s=>s.id===skillPick);let detail=`<div class="item-card empty sk-hint"><span class="sk-hint-ic" aria-hidden="true">✦</span><div><p>แตะสกิลเพื่อดูรายละเอียดและลงแต้ม</p><small>ทุกเลเวลได้ 1 แต้ม · ใส่สกิลโจมตีได้ ${max} ช่อง (สูงสุด 6) · สกิลใช้ MP · ช่องแรกร่ายก่อน · สกิลติดตัวทำงานตลอด</small></div></div>`;
  if(pick){const lv=run.skills[pick.id]||0,slotted=run.slots.includes(pick.id);detail=`<div class="item-card sk-card tier-${tier(pick)}"><div class="item-card-head">${skillArt(pick.id,'sk-icon big')}<div><b>${pick.name}</b><small>${pick.kind==='active'?'สกิลโจมตี':'สกิลติดตัว'} · ต้องการ Lv.${pick.req}</small><span class="sk-card-lv">${lv>=pick.max?'<small class="sk-max">MAX</small>':pips(lv,pick.max)}<em>Lv.${lv}/${pick.max}</em></span></div></div><p>${pick.desc}</p><small class="vs">${pick.tag}${pick.kind==='active'?` · ${SKILL_TARGET_LABEL[SKILL_TARGETING[pick.id].targeting]} · ระยะ ${Math.round(run.skillRange(pick.id))}`:''}${run.manaCost(pick.id)?` · ใช้ MP ${run.manaCost(pick.id)} · คูลดาวน์ ${run.skillCooldown(pick.id).toFixed(1)} วิ`:''}</small><div class="row"><button class="primary-btn" data-learn="${pick.id}" ${run.canLearn(pick.id)?'':'disabled'}>${lv?'อัปเลเวล':'เรียนรู้'} (1 แต้ม)</button>${pick.kind==='active'&&lv?`<button data-slot-toggle="${pick.id}" ${!slotted&&run.slots.length>=max?'disabled':''}>${slotted?'ถอดออกจากช่อง':'ใส่ช่องสกิล'}</button>`:''}</div></div>`;}
  overlay.innerHTML=`<div class="panel char-panel skills-panel"><header class="char-head"><h2>สกิล</h2><span class="sp-badge">แต้มสกิล <b>${run.skillPoints}</b></span><button class="close-x" id="closeSkills" aria-label="ปิด">✕</button></header>
  <div class="slot-bar" style="--n:${Math.max(max,6)}">${Array.from({length:max},(_,i)=>{const id=run.slots[i],s=id&&SKILLS.find(k=>k.id===id);return s?`<button class="sk-slot filled tier-${tier(s)}" data-sk="${s.id}" aria-pressed="${skillPick===s.id}" aria-label="ช่อง ${i+1}: ${s.name} Lv.${run.skills[s.id]}"><span class="sk-art">${skillArt(s.id)}<i class="sk-slot-lv">${run.skills[s.id]}</i></span><small>${s.name}</small></button>`:`<div class="sk-slot empty" aria-label="ช่อง ${i+1} ว่าง"><span class="sk-art"><i>${i+1}</i></span><small>ว่าง</small></div>`;}).join('')}</div>
  ${combo}
  <div class="char-body sk-body"><section class="sk-groups">${groups.map(([t,list,k])=>`<h3 class="sk-h tier-${k}"><span>${t}</span></h3>${list.map(tile).join('')}`).join('')}</section><section class="char-right">${detail}
  <div class="sk-actions"><button class="secondary" id="autoLearn">อัปอัตโนมัติ${run.autoBuild ? ' · '+AUTO_BUILDS.find(b=>b.id===run.autoBuild).name : ''}</button><button class="gold-btn" id="respec" ${run.spentPoints()&&run.gold>=cost?'':'disabled'}>รีสกิล ${coin()}${cost.toLocaleString()}</button></div><small class="vs">รีสกิล: คืนแต้มทั้งหมดเพื่อลงใหม่</small></section></div></div>`;
  overlay.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{skillPick=b.dataset.sk;renderSkills();});
  overlay.querySelectorAll('[data-learn]').forEach(b=>b.onclick=()=>{if(run.learn(b.dataset.learn)){flushCues();}renderSkills();});
  overlay.querySelectorAll('[data-slot-toggle]').forEach(b=>b.onclick=()=>{const id=b.dataset.slotToggle;if(run.slots.includes(id))run.unequipSkill(id);else run.equipSkill(id);renderSkills();});
  $('autoLearn').onclick=showAutoBuild;
  $('respec').onclick=()=>{if(confirm(`รีสกิลด้วยเงิน ${cost.toLocaleString()} ทอง? แต้มทั้งหมดจะคืนให้ลงใหม่`)&&run.respec()){flushCues();toast('รีสกิลแล้ว • ลงแต้มใหม่ได้เลย');skillPick=null;}renderSkills();};
  $('closeSkills').onclick=closePanel;
  paginate(overlay.querySelector('.sk-groups'),'skills',overlay.querySelector('.sk-tile[aria-pressed=true]'));
}
function renderRegionMap(){
 const overlay=$('overlay');
 const canLeave = run.questStep > 0 && run.mode !== 'raid' && run.mode !== 'rift';
 const challengeTrack = (hard) => {
   const cleared = run.cleared[hard ? 'hard' : 'normal'];
   const next = Math.min(LAST_STAGE, cleared + 1);
   const info = stageInfo(next);
   const allowed = canLeave && run.canChallenge(next, hard);
   const name = hard ? 'ระดับยาก' : 'ระดับปกติ';
   return `<li><b>${name} · ผ่าน ${cleared}/${LAST_STAGE} ด่าน</b>
   <small>${hard && !run.hardUnlocked() ? 'ปลดล็อกเมื่อผ่านระดับปกติครบ' : `${info.label} · ${WORLD_NAMES[info.world-1]}`}</small>
   <button type="button" class="secondary" data-challenge="${next}" data-hard="${hard}" ${allowed?'':'disabled'}>${next <= cleared ? 'เล่นซ้ำ' : 'ท้าด่าน'} ${info.label}</button></li>`;
 };
 renderRegionAtlas({overlay,run,close:closePanel,challenge:`<details class="atlas-challenges"><summary>ท้าด่าน</summary><ol>${challengeTrack(false)}${challengeTrack(true)}</ol></details>`,warp:id=>{
  if(!run.warpOutdoor(id))return;
  clearInput();walkGoal=null;lastOutdoorGate=null;uiState='';needsRender=true;
  saveRun();beep('portal');toast(`วาร์ปถึง${outdoorRegion(run.outdoorRegion).name}แล้ว`);
 }});
 overlay.querySelectorAll('[data-challenge]').forEach(button => button.onclick = () => {
   if (button.disabled || !run.startChallenge(Number(button.dataset.challenge),button.dataset.hard==='true')) return;
   run.state='playing';
   clearInput();walkGoal=null;uiState='';needsRender=true;
   saveRun();flushCues();toast(`เข้าสู่ด่าน ${stageName()}`);
 });
}
function ui(){if(!started)return;townUI.update();const hudNow=performance.now();if(run.state===uiState&&hudNow-lastHudAt<100)return;lastHudAt=hudNow;targetHud();drawMinimap($('minimap'),run);$('time').textContent=`${String(Math.floor(run.t/60)).padStart(2,'0')}:${String(Math.floor(run.t%60)).padStart(2,'0')}`;$('level').textContent=`Lv.${run.level}`;hudExtras();$('heroLabel').textContent=run.name;syncMagnet();syncDodge();syncPetBtn();syncRaid();$('classLabel').textContent=CLASSES.find(c=>c.id===run.job)?.name||'ฝึกหัด';$('hp').style.width=`${run.p.hp/run.maxHp*100}%`;$('kills').textContent=run.kills;$('gold').textContent=run.gold.toLocaleString();$('potionCount').textContent=run.supplies.potion+(run.supplies.strong??0);$('potionBtn').disabled=!(run.supplies.potion+(run.supplies.strong??0))||run.potionClock>0;$('buffs').innerHTML=[run.buffs.xp>0?`${ico('scroll')} EXP×2 ${buffLeft(run.buffs.xp)}`:'',run.buffs.gold>0?`${ico('clover')} เงิน×2 ${buffLeft(run.buffs.gold)}`:''].filter(Boolean).join(' · ');$('exp').style.width=`${Math.min(100,run.xp/run.need*100)}%`;$('xpText').textContent=`${Math.floor(run.xp/run.need*100)}%`;$('next').textContent=run.skillPoints?`✨ มีแต้มสกิล ${run.skillPoints} แต้ม · กด K เพื่ออัปสกิล`:'';skillHud();$('skillBtn').dataset.points=run.skillPoints||'';$('worldName').textContent=run.mode==='meadow'?(outdoorRegion(run.outdoorRegion).camp?outdoorRegion(run.outdoorRegion).levels:`ระดับแนะนำ ${outdoorRegion(run.outdoorRegion).levels}`):WORLD_NAMES[stageInfo(run.stage).world-1];$('objective').textContent=objectiveText();const tracker=trackerText(run);if($('mainQuestHud').textContent!==tracker)$('mainQuestHud').textContent=tracker;
 $('mainQuestHud').hidden=!tracker;updateFieldHud(run);$('stageLabel').textContent=run.mode==='meadow'?outdoorRegion(run.outdoorRegion).name:`ด่าน ${stageName()}`;$('weapon').textContent=weaponHud();const boss=run.enemies.find(e=>e.guardian&&e.hp>0);$('bossbar').hidden=!boss;if(boss){$('bossHp').style.width=`${boss.hp/boss.max*100}%`;$('bossName').textContent=`${boss.bossName??(boss.type==='boss'&&!boss.mini?themeFor(boss.stage).bossName:boss.mini?'ผู้พิทักษ์ย่อย':'อัศวินผู้พิทักษ์')} · ด่าน ${stageName()}`;}
while(seen<run.events.length){const ev=run.events[seen++];if(awayFrom)continue;if(handleQuestEvent(ev))continue;if(ev.type==='need_target'||ev.type==='out_of_range'){toast(ev.type==='need_target'?'เลือกเป้าหมายก่อน':'อยู่นอกระยะ');continue;}if(ev.type==='no_mana'){toast(`MP ไม่พอ · ต้องใช้ ${ev.cost} MP`);continue;}if(ev.type==='outdoor_boss_won'){lastOutdoorGate=null;saveRun();toast(`โค่น${ev.name}แล้ว${ev.region==='crown'?' · ผ่านด่านสุดท้าย':' · ประตูเปิดแล้ว'} · ${ev.stored?'ได้รับ':'ขายอัตโนมัติ'} ${ev.reward}`);}else if(ev.type==='magnet_charges'){toast(`ได้ตัวดูดเพิ่ม +${ev.added} ครั้ง (มี ${ev.total}) · ใช้ไม่หมดทบไปด่านต่อไป`);}else if(ev.type==='perfect_dodge')toast('หลบพอดี! · ดาเมจสวน +35%');if(ev.type==='guardian_exposed')toast('ผู้พิทักษ์เสียหลัก · สวนได้!');if(ev.type==='valley_guard_won'){saveRun();toast('ปราบผู้เฝ้าครบแล้ว · กลับไปเปิดหอพลัง');}if(ev.type==='valley_amber_won'){saveRun();toast(`ปราบโกเลมอำพัน · ได้ ${ev.xp.toLocaleString()} EXP และยา 10 ขวด`);}if(ev.type==='forest_guardian_won'){saveRun();toast('ปราบผู้เฝ้าวิหารสำเร็จ · ได้หินนำโชค 1 ก้อน');}if(ev.type==='field_rune_won'){saveRun();toast('ปราบผู้เฝ้ารูนสำเร็จ · ได้หินนำโชค 1 ก้อน');}if(ev.type==='rift_open'){toast(`รอยแยกคริสตัลเปิด · ${RIFT_RULES[ev.rule]}`);beep('portal');}if(ev.type==='rift_wave'&&ev.wave===4)toast('มินิบอสปรากฏ!');if(ev.type==='rift_end'){if(ev.result==='won')saveRun();else toast(ev.result==='time'?'หมดเวลา · กลับมาฟาร์มต่อ':ev.result==='fell'?'พ่ายในรอยแยก · กลับมาฟาร์มต่อ':'กลับมาฟาร์มต่อ');}if(ev.type==='boss_rage'){toast('บอสเลือดครึ่ง! เรียกองครักษ์ และโจมตีถี่ขึ้น');}else if(ev.type==='boss_berserk'){toast('บอสคลั่งเต็มที่! ดาเมจที่รับ ×2 • ถ้าไม่ไหวให้กลับไปฟาร์มเพิ่มพลัง');}else if(ev.type==='crystal_burst'){toast('คริสตัลปรากฏ! เดินเข้าใกล้เพื่อรับพลัง');beep('loot');}if(ev.type==='evolution_unlocked'){toast('EVOLUTION! พลังเปลี่ยนร่างแล้ว');beep('portal');}if(ev.type==='elite_start')toast('ศัตรูพิเศษปรากฏ!');if(ev.type==='boss_start')toast(ev.kind==='boss'?`บอสโลก ${themeFor(ev.stage).bossName} ปรากฏ! ล้มให้ได้ใน ${BERSERK_AT} วิ ก่อนมันคลั่ง`:ev.kind==='mini'?'บอสย่อยปรากฏ! หลบวงเตือนสีแดง':'ผู้พิทักษ์ด่านปรากฏ!');if(ev.type==='level_up'&&run.job!=='novice')toast(`เลเวล ${ev.level}! ได้แต้มสกิล (กด K)`);if(ev.type==='hard_unlocked')toast(`ผ่านครบ ${LAST_STAGE} ด่าน! ปลดล็อกโหมดยาก`);if(ev.type==='stage_start')toast(`ด่าน ${stageName()} เริ่ม!`);if(ev.type==='weapon_up'){toast(`สวมอาวุธใหม่! ${ev.name} · ${TIERS[ev.tier].label}`);}if(ev.type==='armor_up'){toast(`สวมของใหม่! ${ev.name} · ${TIERS[ev.tier].label}`);}if(ev.type==='loot_pickup'&&!run.events.slice(seen).some(x=>x.type==='weapon_up'||x.type==='armor_up')){toast(`ได้ ${ev.name} · ${TIERS[ev.tier].label}${run.level<REQ_LEVEL[ev.tier]?` (ใส่ได้ Lv.${REQ_LEVEL[ev.tier]})`:''}`);}if(ev.type==='enhanced'||ev.type==='enhance_failed'||ev.type==='item_sold'||ev.type==='gear_changed'||ev.type==='bought'||ev.type==='potion')continue;if(ev.type==='gold_gem'){toast(`✦ คริสตัล EXP ทองคำ! +${ev.value} EXP`);}if(ev.type==='auto_sold'){toast(`กระเป๋าเต็ม • ขาย ${ev.name} อัตโนมัติ`);}if(ev.type==='stage_failed'){clearInput();walkGoal=null;saveRun();toast(ev.meadow?'พ่ายในทุ่งหญ้า · กลับมาที่ลานนาแล้ว':`พ่ายในด่าน ${stageInfo(ev.stage).label} · กลับมาที่เมืองแล้ว`);}if(ev.type==='stage_clear'){toast(`ผ่านด่าน ${ev.label}! ${'★'.repeat(ev.stars)}${'☆'.repeat(3-ev.stars)}${ev.first?' • โบนัสผ่านครั้งแรก':''}`);}}
if(run.state===uiState)return;uiState=run.state;const overlay=$('overlay');setScreen(run.state);overlay.hidden=run.state==='playing';if(run.state==='awakening'){clearInput();renderAwakening();return;}if(run.state==='inventory'){clearInput();renderBag();return;}if(run.state==='shop'){clearInput();renderShop();return;}
if(run.state==='market'){
 clearInput();marketPanel?.cleanup();
 marketPanel=openMarket({root:overlay,run,store:characterStore,save:saveRun,
 onClose:()=>{marketPanel=null;run.state='playing';uiState='';}});
 return;
}if(run.state==='skills'){clearInput();renderSkills();return;}if(run.state==='regionMap'){clearInput();renderRegionMap();return;}if(run.state==='guardDialogue'){renderGuardDialogue();return;}if(run.state==='questLog'){renderQuestLog();return;}if(run.state==='pets'){clearInput();renderPets();return;}if(run.state==='topup'){clearInput();renderTopupInGame();return;}if(run.state==='goldPacks'){clearInput();openGoldPacks({root:overlay,getRun:()=>run,getCharacter:()=>characterStore.active,save:saveRun,onClose:closePanel,onTopup:showTopup});return;}if(run.state==='party'){clearInput();renderParty();return;}if(run.state==='ranking'){clearInput();renderRanking();return;}if(run.state==='riftResult'){clearInput();renderRiftResult();return;}if(run.state==='raidResult'){clearInput();renderRaidResult();return;}
if(run.state==='paused'){overlay.innerHTML='<div class="panel"><h2>พักการผจญภัย</h2><label class="click-attack-setting"><input type="checkbox" id="clickAttackSetting"> คลิกมอนสเตอร์เพื่อวิ่งเข้าโจมตีทันที</label><button class="primary" id="resume">กลับเข้าสนาม ↗</button><button class="secondary" id="questLogPause">บันทึกภารกิจ</button><button class="secondary" id="editLookPause">✎ แต่งหน้าตา</button><button class="secondary" id="switchCharacter">เลือกตัวละครอื่น</button><button class="secondary" id="contactDev">✉ ติดต่อทีมพัฒนา</button></div>';const clickSetting=$('clickAttackSetting');clickSetting.checked=clickAttacks;
clickSetting.onchange=()=>{clickAttacks=clickSetting.checked;try{localStorage.setItem(CLICK_ATTACK_KEY,String(clickAttacks));}catch{}};
$('resume').onclick=pause;$('questLogPause').onclick=()=>openJournal('main',null,'paused');$('editLookPause').onclick=renderLookInGame;$('switchCharacter').onclick=showCharacterLobby;$('contactDev').onclick=contactDev;$('resume').focus();}
if(run.state==='ended'){if(!saved){saved=true;try{characterStore.removeItem(SAVE_KEY);characterStore.setItem('tilmo-stash',JSON.stringify(run.stash()));}catch{}history.push({at:new Date().toISOString(),reason:run.result,kills:run.kills,level:run.level,stage:run.stage,weaponTier:run.weaponTier,job:run.job,events:run.events});history=history.slice(-20);try{characterStore.setItem('tilmo-runs',JSON.stringify(history));}catch{}}const cleared=run.bossesDefeated;overlay.innerHTML=`<div class="panel intro"><div class="eyebrow">${cleared?`${cleared} GUARDIAN${cleared>1?'S':''} DOWN`:'ANOTHER BUILD. ANOTHER CHANCE.'}</div><h2>${cleared?`ไปได้ถึงด่าน ${run.stage}!`:'การผจญภัยยังไม่จบ'}</h2><p>${run.result==='boss'?'ผู้พิทักษ์โจมตีคุณล้ม ลองหลบวงเตือนสีแดง':'ฝูงศัตรูล้อมคุณได้ ลองเก็บระยะและอัปเกรดอาวุธ'}<br>ด่าน ${run.stage} · Lv.${run.level} · กำจัด ${run.kills} ตัว · ${Math.floor(run.t/60)}:${String(Math.floor(run.t%60)).padStart(2,'0')}</p><p style="font-size:12px">${run.job==='novice'?'ดาบฝึกหัด':`${weaponName(run.job,run.weaponTier)} · ${TIERS[run.weaponTier].label}`}<br>${SKILLS.filter(s=>run.skills[s.id]).map(s=>`${s.name} ${run.skills[s.id]}`).join(' · ')||'ยังไม่มีสกิล'}</p><button class="primary" id="again">ลอง Build ใหม่ ↗</button><button class="secondary" id="switchCharacter">เลือกตัวละครอื่น</button><button class="secondary" id="export">ดาวน์โหลดผลทดสอบ</button><small>สถิติ ${history.length} รอบเก็บเฉพาะเครื่องนี้</small></div>`;$('again').onclick=start;$('switchCharacter').onclick=showCharacterLobby;$('again').focus();$('export').onclick=()=>{const blob=new Blob([JSON.stringify(history,null,2)],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='tilmo-playtest.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};}}
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function line(x,y,tx,ty,color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();}
function poly(points,fill,stroke){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
// EXP crystal: size grows with value (log scale); colour steps cyan → green → violet; gold is a large sparkling crystal.
const GEM_COLORS=[['#91f5ed','#e1fff3','#5ca88b55'],['#8cf59a','#eaffe0','#5ca86b55'],['#c79bff','#f3e6ff','#7a5ca855'],['#ffd84a','#fff7c8','#b8891a66']];
function drawGem(g){const k=g.gold?2.1:Math.min(2,1+.3*Math.log2(g.value)),[fill,rim,shade]=GEM_COLORS[g.gold?3:g.value>=8?2:g.value>=2?1:0],t=run.t,bob=Math.sin(t*4+g.x*.05)*2*k,h=9*k,w=6*k,y=g.y-bob;
ellipse(g.x,g.y+5*k,9*k,4*k,shade);
if(g.gold||g.value>=8){ctx.save();ctx.globalAlpha=.35+.2*Math.sin(t*6+g.x);ellipse(g.x,y,w*2.2,h*1.6,g.gold?'#ffe680':'#d9b8ff');ctx.restore();}
poly([[g.x,y-h],[g.x+w,y],[g.x,y+h*.9],[g.x-w,y]],fill,rim);poly([[g.x,y-h],[g.x+w*.45,y-h*.1],[g.x,y+h*.2]],'#ffffff88');
if(g.gold){for(let i=0;i<3;i++){const a=t*3+i*2.1,r=w*2;ctx.save();ctx.globalAlpha=.6+.4*Math.sin(t*8+i);ellipse(g.x+Math.cos(a)*r,y+Math.sin(a)*r*.6,2.2,2.2,'#fffbe0');ctx.restore();}}}
function gateDetail(gate,lock){
 if(lock==='towers')return `เปิดหอพลัง ${run.valleyTowersLit()}/4`;
 if(lock==='stage-boss')return 'ปราบผู้เฝ้าประตู';
 if(lock==='undiscovered')return 'สำรวจปลายทางก่อนเปิดทางลัด';
 if(lock==='locked')return `ต้องการเลเวล ${gate.level}`;
 return 'เดินผ่านประตูเพื่อเดินทาง';
}
const fieldSignsHud=document.querySelectorAll('#minimap,.hero-card,#stagePlate,#partyBtn,#rankBtn,#raidBtn,#skillSlots,#skillHud,#manualAttack,#dodgeBtn,#targetFrame,#skillCast,.play-actions,#gameChat,#joystick,#exploreBtn,#riftBtn,#fieldQuestHud,#bossbar,#toast');
let lastFieldHud=0,fieldHudRects=[];
const fieldSignWidths=new Map();
function drawFieldSigns(candidates){
 const now=performance.now();
 if(now-lastFieldHud>=85){
  lastFieldHud=now;
  fieldHudRects=[...fieldSignsHud].flatMap(element=>{
   const style=getComputedStyle(element);
   if(element.hidden||style.display==='none'||style.visibility==='hidden'||Number(style.opacity)<.12)return [];
   const {x,y,width,height}=element.getBoundingClientRect();
   return width&&height?[{x,y,w:width,h:height}]:[];
  });
 }
 const matrix=ctx.getTransform();
 const point=(x,y)=>({x:(matrix.a*x+matrix.c*y+matrix.e)/dpr,y:(matrix.b*x+matrix.d*y+matrix.f)/dpr});
 const blockers=[...fieldHudRects];
 const player=point(run.p.x,run.p.y);
 blockers.push({x:player.x-19,y:player.y-54,w:38,h:57});
 for(const enemy of renderEnemies){
  const p=point(enemy.x,enemy.y),half=Math.max(14,enemy.r*matrix.a/dpr);
  blockers.push({x:p.x-half,y:p.y-half*2.3,w:half*2,h:half*2.7});
 }
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
 const titleFont='700 13px "Noto Sans Thai", sans-serif',detailFont='11px "Noto Sans Thai", sans-serif';
 const signs=candidates.flatMap(candidate=>{
  const p=point(candidate.x,candidate.y);
  if(p.x<-86||p.x>w+86||p.y<-68||p.y>h+60)return [];
  const key=candidate.name+'|'+candidate.detail;
  let width=fieldSignWidths.get(key);
  if(width===undefined){
   ctx.font=titleFont;const title=ctx.measureText(candidate.name).width;
   ctx.font=detailFont;const detail=ctx.measureText(candidate.detail).width;
   width=Math.min(268,Math.ceil(Math.max(title,detail))+24);
   fieldSignWidths.set(key,width);
  }
  return [{...candidate,x:p.x,y:p.y,w:width,h:38}];
 });
 for(const item of placeFieldSigns(signs,{width:w,height:h},blockers)){
  const {x,y,w:sw,h:sh}=item.box,anchorX=Math.max(x+8,Math.min(x+sw-8,item.x));
  if(Math.abs(item.y-y-sh)>14||Math.abs(item.x-anchorX)>15){
   ctx.strokeStyle='#deb787a8';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.moveTo(anchorX,item.y<y?y:y+sh);ctx.lineTo(item.x,item.y);ctx.stroke();
  }
  ctx.beginPath();ctx.roundRect(x+1,y+3,sw,sh,7);ctx.fillStyle='#31344577';ctx.fill();
  ctx.beginPath();ctx.roundRect(x,y,sw,sh,7);
  ctx.fillStyle=item.priority>=3?'#f5e4bd':'#3b393de8';ctx.fill();
  ctx.strokeStyle=item.priority>=3?'#9b765b':'#e4bf8c';ctx.lineWidth=1.5;ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=item.priority>=3?'#493a42':'#fff0c9';ctx.font=titleFont;
  ctx.fillText(item.name,x+sw/2,y+11,sw-12);
  ctx.font=detailFont;ctx.fillStyle=item.priority>=3?'#665248':'#e5d4ad';
  ctx.fillText(item.detail,x+sw/2,y+26,sw-12);
 }
 ctx.restore();
}
const landmarkSigns=new Map();
const fieldArrows=['→','↘','↓','↙','←','↖','↑','↗'];
function fieldDirection(from,to){
 const angle=Math.atan2(to.y-from.y,to.x-from.x);
 return fieldArrows[(Math.round(angle/(Math.PI/4))+8)%8];
}
function drawOutdoorLandmarks({left,right,top,bottom},localField){
 const candidates=[];
 ctx.save();
 const sign=(x,y,name,detail,priority=1)=>{
  if(localField){candidates.push({x,y,name,detail,priority});return;}
  if(x<left-175||x>right+175||y<top-70||y>bottom+70)return;
  const key=`${name}|${detail}`;
  let art=landmarkSigns.get(key);
  if(!art){
   ctx.font='bold 18px "Chakra Petch",sans-serif';
   const nameWidth=ctx.measureText(name).width;
   ctx.font='14px "Noto Sans Thai",sans-serif';
   const width=Math.ceil(Math.max(150,nameWidth+32,ctx.measureText(detail).width+24));
   art=sprite(width+6,57,(width+6)/2,45,c=>{
    c.fillStyle='#1c2c4a33';c.beginPath();c.ellipse(0,4,width*.45,8,0,0,Math.PI*2);c.fill();
    c.beginPath();c.roundRect(-width/2,-42,width,42,9);
    c.fillStyle='#36281dee';c.fill();c.strokeStyle='#f1cb7a';c.lineWidth=2;c.stroke();
    c.fillStyle='#fff4cf';c.textAlign='center';c.font='bold 18px "Chakra Petch",sans-serif';c.fillText(name,0,-24);
    c.font='14px "Noto Sans Thai",sans-serif';c.fillText(detail,0,-8);
   });
   landmarkSigns.set(key,art);
  }
  art.draw(ctx,x,y);
 };
 if(localField){
  const habitats=outdoorRegion(localField.id).habitats;
  const farmBand=spot=>{
   const groups=spot.encounters.map(group=>habitats.find(habitat=>habitat.id===group.id));
   const levels=groups.flatMap(group=>(group?.levels?.match(/\d+/g)??[]).map(Number));
   const elements=[...new Set(groups.filter(Boolean).map(group=>group.element))];
   const gear=groups.find(group=>group?.drop)?.drop;
   const drop=localField.regionId!=='lumina'&&gear?` · ${itemName(gear)} ${+(gear.chance*100).toFixed(1)}%`:'';
   return `ระดับ ${Math.min(spot.levels.min,...levels)}–${Math.max(spot.levels.max,...levels)} · ${elements.map(elementLabel).join(' / ')}${drop}`;
  };
  const atEntry=Math.hypot(run.p.x-localField.spawn.x,run.p.y-localField.spawn.y)<455;
  for(const [i,spot] of localField.spots.entries()){
   if(i!==0||!atEntry)sign(spot.position.x,spot.position.y+135,spot.name,farmBand(spot),2);
  }
  for(const gate of outdoorGates(localField.id)){
   if(gate.x<left-150||gate.x>right+150||gate.y<top-70||gate.y>bottom+70)continue;
   const lock=run.outdoorGateLock(gate);
   sign(gate.x,gate.y-248,gate.label,gateDetail(gate,lock),4);
  }
  for(const destination of fieldRoadDestinations(localField)){
   if(localField.regionId!=='lumina'&&destination.kind==='landmark'){
    const detail=localField.kind==='city'&&frontierVendor(localField.id)===destination.position?'เสบียง · กด E':'';
    sign(destination.position.x,destination.position.y+37,destination.name,detail,3);
   }
   if(destination.kind==='lookout'&&!outdoorGates(localField.id).some(gate=>gate.x===destination.position.x&&gate.y===destination.position.y))sign(destination.position.x,destination.position.y-38,destination.name,'ชานไม้เหนือทะเลเมฆ',2);
   if(destination.kind==='fork'){
    const {position,approach}=destination;
    const first=Math.hypot(run.p.x-approach.x,run.p.y-approach.y)<Math.hypot(run.p.x-position.x,run.p.y-position.y);
    const p=first?approach:position;
    const heading=first?fieldDirection(approach,position):
     destination.branches.map(branch=>`${fieldDirection(position,branch.position)} ${branch.name}`).join('   ');
    sign(p.x-(first?48:0),p.y-62,destination.name,first?`${heading} ทางร่วมก่อนแยก`:heading,3);
   }
  }
  const waypoints=fieldWaypoints(localField);
  const arrowDistance=waypoint=>Math.hypot(waypoint.position.x-run.p.x,waypoint.position.y-run.p.y);
  const route=waypoints.slice(1).sort((a,b)=>arrowDistance(a)-arrowDistance(b))[0];
  const guides=atEntry?waypoints.slice(0,1):route&&arrowDistance(route)<620?[route]:[];
  for(const waypoint of guides){
   const {position,target,mapId,name}=waypoint;
   sign(position.x,position.y-23,`${fieldDirection(position,target)} ${name??WORLD_MAPS[mapId].name}`,
    waypoint.id==='field-first-farm'?`จุดฟาร์มแรก · ${farmBand(localField.spots[0])}`:'ตามทางหลัก',3);
  }
 }else for(const mark of outdoorRegion(run.outdoorRegion).habitats){
  sign(mark.x,mark.y+112,mark.name,`ระดับ ${mark.levels} · ${elementLabel(mark.element)}${mark.drop?` · ${itemName(mark.drop)} ${+(mark.drop.chance*100).toFixed(1)}%`: ''}`);
 }
 if(run.outdoorRegion==='valley'){
  const allTorches=VALLEY_TORCHES.every(mark=>run.fieldClaims[mark.id]);
  for(const mark of [...VALLEY_TOWERS,...VALLEY_TORCHES,...(allTorches?[VALLEY_AMBER_EVENT]:[])]){
   const torch=VALLEY_TORCHES.includes(mark),status=run.valleyMarkStatus(mark);
   sign(mark.x,mark.y+40,mark.name,status==='lit'?'สำเร็จแล้ว':status==='fighting'?'กำลังต่อสู้':
    status==='ready'?'เปิดหอพลัง · F':torch?'จุดไฟ · Lv.28':'ผู้เฝ้า Lv.'+mark.level+' · F');
  }
 }
 if(run.outdoorRegion==='meadow')for(const mark of MEADOW_DISCOVERIES)sign(mark.x,mark.y+58,mark.name,run.fieldClaims[mark.id]?'สำรวจแล้ว':'เข้าใกล้แล้วกด F');
 const bossMark=run.outdoorBossMarker();
 if(bossMark){
  const labels={ready:'เข้าใกล้แล้วกด F เพื่อท้าบอส',fighting:'บอสออกมาแล้ว',defeated:'ปราบแล้ว',replay:'ภารกิจรายวัน · กด F ท้าอีกครั้ง',towers:'เปิดหอพลังครบ 4 เสาก่อน'};
  sign(bossMark.x,bossMark.y+25,`บอส · ${bossMark.name}`,labels[bossMark.status]);
  const bob=Math.sin(run.t*3)*4,y=bossMark.y-39+bob;
  poly([[bossMark.x,y-8],[bossMark.x+7,y],[bossMark.x,y+8],[bossMark.x-7,y]],bossMark.status==='defeated'?'#91bc9d':'#ff8580','#fff2d7');
 }
 if(run.outdoorRegion==='forest'){
  for(const mark of FOREST_LANDMARKS){
   const used=mark.id==='forest-ruins'&&run.fieldClaims[mark.id];
   sign(mark.x,mark.y+48,mark.name,used?'ปราบผู้เฝ้าแล้ว':'เข้าใกล้แล้วกด F');
  }
 }
 if(localField)drawFieldSigns(candidates);
 ctx.restore();
}
function ground(bounds){if(run.mode==='meadow'){const field=outdoorLayout(run.outdoorRegion);if(field)drawLuminaField(ctx,field,run.t);else drawFrontier(ctx,outdoorRegion(run.outdoorRegion),bounds,run.t);return;}if(run.rift||artStyle==='toon'){drawToonArena(ctx,run.t,run.rift?51:run.stage);return;}if(drawForest(ctx,run.t))return;ctx.fillStyle='#779d68';ctx.fillRect(-1100,-1100,2200,2200);for(let y=-1000;y<=1000;y+=64)for(let x=-1000;x<=1000;x+=90){const n=Math.sin(x*12.4+y*7.8)*.5+.5;ellipse(x+n*35,y,40,20,n>.5?'#7da36b':'#739962');if(Math.abs(x+Math.sin(y*.006)*180)<165){poly([[x-41,y],[x,y-20],[x+41,y],[x,y+20]],n>.5?'#a8b58a':'#b3bd94','#98a67c');}else{line(x,y,x+3,y-9,'#a2c77b',2);if(n>.87){ellipse(x,y-10,3,3,'#f9d8a4');ellipse(x+5,y-8,2,2,'#fff1c4');}}}
// A real world boundary, with layered stonework and woodland outside it.
ctx.strokeStyle='#486b56';ctx.lineWidth=18;ctx.strokeRect(-820,-820,1640,1640);
for(let i=0;i<55;i++){const a=i*2.399,x=Math.cos(a)*(590+(i%4)*100),y=Math.sin(a)*(570+(i%3)*110);if(Math.abs(x)<190)continue;ellipse(x,y+22,47,17,'#264d4038');poly([[x-30,y-28],[x+7,y-40],[x+36,y-20],[x+29,y+22],[x-28,y+16]],'#7e9485','#526e63');poly([[x-30,y-28],[x+7,y-40],[x+36,y-20],[x,y-10]],'#a4b5a0');ellipse(x-10,y-26,23,7,'#709661');}
}
function tree(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(5,10,70,25,'#153f3e35');poly([[-12,4],[-9,-85],[9,-85],[17,4]],'#6e6b48');ellipse(0,-100,67,48,'#315f4f');ellipse(-28,-117,43,33,'#427c57');ellipse(24,-129,50,37,'#55925e');ellipse(6,-146,40,24,'#79a66a');ellipse(-35,-126,22,15,'#74a067');ctx.restore();}
function hero(x,y){ctx.save();if(run.mode==='meadow'){ctx.translate(x,y);ctx.scale(.83,.83);ctx.translate(-x,-y);}drawHero(ctx,x,y,{time:run.t,moving:run.moving,direction:run.direction,distance:run.motionDistance,job:run.job,appearance:run.appearance,look:run.look,inv:run.p.inv,facing:run.facing,attacking:run.swing>0,swing:run.swing,tier:run.weaponTier,plus:run.weaponPlus,element:run.attackElement(),pose:run.pose,armor:run.armorLook??-1,helmet:run.helmetLook});ctx.restore();}
const MOD_COLORS={swift:'#7ff0ff',shield:'#ffd25a',burst:'#ff5a4a',giant:'#c48aff'};
function monster(e){
 if(e.namedElite||e.goldGoblin||e.fieldTarget){
  const color=e.namedElite?'#d39aff':'#ffdb78';
  glow(ctx,e.x,e.y-12,49,`${color}66`);
  ctx.save();ctx.fillStyle=color;ctx.strokeStyle='#241925';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='bold 15px "Noto Sans Thai",sans-serif';
  const label=e.bossName??e.fieldTarget??'ก็อบลินขโมยทอง';
  ctx.strokeText(label,e.x,e.y-65);ctx.fillText(label,e.x,e.y-65);ctx.restore();
 }

 if(e.forestGuardian){
  ctx.save();ctx.strokeStyle='#d7a7f0';ctx.lineWidth=3;ctx.beginPath();
  ctx.ellipse(e.x,e.y,e.r*1.55,e.r*.66,0,0,Math.PI*2);ctx.stroke();
  ctx.font='bold 15px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.strokeStyle='#24273a';ctx.lineWidth=4;
  ctx.strokeText('ผู้เฝ้าวิหาร',e.x,e.y-64);ctx.fillStyle='#f4dbff';ctx.fillText('ผู้เฝ้าวิหาร',e.x,e.y-64);ctx.restore();
 }
 if(e.mod||e.fieldRune||e.guardian&&e.type==='elite'){ctx.save();ctx.globalAlpha=.6+.25*Math.sin(run.t*6+e.id);ctx.strokeStyle=e.fieldRune?'#78ffe5':e.guardian?'#ffe08a':MOD_COLORS[e.mod];ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.x,e.y+4,e.r*1.25,e.r*.55,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  if(e.mini||e.mod==='giant'){const k=e.mini?.72:1.35;ctx.save();ctx.translate(e.x,e.y);ctx.scale(k,k);ctx.translate(-e.x,-e.y);monsterArt(e);ctx.restore();}else monsterArt(e);
  if(e.guardian&&e.type==='elite'){ctx.save();ctx.translate(e.x,e.y-e.r*2.6);ctx.fillStyle='#ffd25a';ctx.strokeStyle='#5a3a10';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-10,4);ctx.lineTo(-10,-4);ctx.lineTo(-5,0);ctx.lineTo(0,-7);ctx.lineTo(5,0);ctx.lineTo(10,-4);ctx.lineTo(10,4);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}}
// A hit no longer repaints the monster: every art keeps its own colours and the hit shows as a short squash.
function monsterArt(e){const hit=e.flash;if(!(hit>0)){monsterArtRaw(e);return;}const k=Math.min(1,hit/.12)*.09;e.flash=0;ctx.save();ctx.translate(e.x,e.y);ctx.scale(1+k,1-k);ctx.translate(-e.x,-e.y);try{monsterArtRaw(e);}finally{ctx.restore();e.flash=hit;}}
function monsterArtRaw(e){if(drawForestMonster(ctx,e,run.t)||drawMeadowMonster(ctx,e,run.t)||drawValleyMonster(ctx,e,run.t))return;if(e.artStage||artStyle==='toon'||['bramble','emberbat','frostmite'].includes(e.type)){drawToonMonster(ctx,e,run.t,run.p);return;}if(drawMonster(ctx,e,run.t,run.p))return;if(drawSlime(ctx,e,run.t,run.p))return;const {x,y}=e;ctx.save();ctx.translate(x,y);const scale=e.type==='boss'?2.7:e.type==='elite'?1.8:1;ctx.scale(scale,scale);const bob=Math.sin(run.t*5+e.id)*2;ellipse(0,12,20,7,'#294b484a');ctx.translate(0,bob);if(e.type==='runner'){poly([[-22,-8],[-35,-20],[-25,4],[-12,5]],'#8c79ac','#4c456f');poly([[22,-8],[35,-20],[25,4],[12,5]],'#8c79ac','#4c456f');ellipse(0,-3,16,14,e.flash?'#fff5db':'#7771a8');poly([[-12,-12],[-14,-24],[-3,-14]],'#7771a8');poly([[12,-12],[14,-24],[3,-14]],'#7771a8');}else if(e.type==='archer'){ellipse(0,0,13,15,e.flash?'#fff5db':'#f1d5b0');ellipse(0,-12,24,13,'#cf6c64');ellipse(-10,-17,5,3,'#ffe4be');ellipse(10,-14,6,4,'#ffe4be');line(15,4,26,-9,'#9a7048',3);}else{ellipse(0,0,20,15,e.flash?'#fff8d6':e.type==='boss'?'#91b7c6':'#b7d97b');ellipse(-6,-8,8,3,'#eff9bc80');line(0,-14,2,-25,'#4f8146',3);ellipse(8,-24,8,4,'#80b95b');}ellipse(-7,-2,2.4,3,'#304a50');ellipse(7,-2,2.4,3,'#304a50');line(-3,6,3,6,'#765e5c',1.5);if(e.type==='boss')poly([[-15,-17],[-18,-31],[-6,-25],[0,-35],[7,-25],[19,-31],[15,-17]],'#ffd584','#886840');ctx.restore();if(e.hp<e.max){ctx.fillStyle='#294b46';ctx.fillRect(x-19,y-e.r-20,38,4);ctx.fillStyle='#f2b38a';ctx.fillRect(x-19,y-e.r-20,38*Math.max(0,e.hp/e.max),4);}}
const lootIcons=new Map();function lootIcon(l){const key=`${l.kind}-${l.tier}-${l.job}`;if(!lootIcons.has(key)){const cv=document.createElement('canvas');cv.width=cv.height=64;drawItemIcon(cv.getContext('2d'),{kind:l.kind,tier:l.tier,job:l.job},64);lootIcons.set(key,cv);}return lootIcons.get(key);}
function drawLoot(l){const t=TIERS[l.tier],bob=Math.sin(run.t*4+l.id)*4;ctx.save();ctx.translate(l.x,l.y);if(l.rareBeam){
 const color=['#f8fbfc','#79f5a0','#7dd9ff','#c995ff','#ffda66'][Math.min(4,Math.ceil(l.tier/2))];
 const beam=ctx.createLinearGradient(0,-94,0,-12);beam.addColorStop(0,`${color}00`);beam.addColorStop(1,`${color}ce`);
 poly([[-8,-14],[-20,-94],[20,-94],[8,-14]],beam);
 }ellipse(0,6,16,6,'#12303060');glow(ctx,0,-16+bob,38,`${t.color}66`);ctx.translate(0,-16+bob);ctx.beginPath();ctx.roundRect(-17,-17,34,34,7);ctx.save();ctx.clip();ctx.drawImage(lootIcon(l),-17,-17,34,34);ctx.restore();ctx.strokeStyle=t.color;ctx.lineWidth=2.5;ctx.stroke();ctx.restore();}
function renderTown(){
 const v=townCamera(run.p,w,h);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#274440';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(w/2,v.cy);ctx.scale(v.z,v.z);
 ctx.translate(-v.x,-v.y);
 drawSafeTown(ctx,run.townTime);drawWalkGoal();drawTownResidents(ctx,run.townTime,drawHero,party.townList(),run);drawQuestCelebration(ctx,run.p);ctx.restore();
 townUI.position(v,w,h,run.p);
}
function drawFieldMarks(){
  for(const mark of FIELD_MARKS){
    if(!run.fieldMarkOpen(mark))continue;
    const {x,y}=mark,near=Math.hypot(x-run.p.x,y-run.p.y)<100;
    const c=mark.id==='rune'?'#96ffee':'#ffe19e';
    ctx.save();ctx.translate(x,y);
    ellipse(0,7,25,9,'#152d3270');
    if(mark.id==='chest'){
      poly([[-16,0],[-16,-15],[-11,-22],[11,-22],[16,-15],[16,0]],'#6a463d','#2a2228');
      line(-15,-12,15,-12,'#d9a85a',2.6);
      poly([[-4,-15],[4,-15],[4,-8],[-4,-8]],'#ffe1a3','#673d33');
    }else{
      poly([[-10,3],[-8,-27],[0,-34],[9,-24],[10,3]],'#687a80','#304349');
      poly([[-5,-16],[0,-23],[5,-16],[0,-10]],'#9effe1','#355150');
    }
    const dy=-38+Math.sin(run.t*3)*4;
    glow(ctx,0,dy,near?23:14,`${c}70`);
    poly([[0,dy-5],[4,dy],[0,dy+5],[-4,dy]],c);
    ctx.restore();
  }
}
function drawRiftMarks(){
 const hazard=run.rift?.hazard;
 if(hazard){
   const q=1-Math.max(0,hazard.left)/1.15;
   ellipse(hazard.x,hazard.y,hazard.r,hazard.r,'#e5474860');
   ellipse(hazard.x,hazard.y,hazard.r*q,hazard.r*q,'#fe815f75');
   ctx.strokeStyle='#ffe4aa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(hazard.x,hazard.y,hazard.r,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle='#fff0c9';ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.fillText('!',hazard.x,hazard.y+9);
 }
 if(!run.canEnterRift())return;
 const {x,y}=run.riftOffer,t=run.t;
 ctx.save();ctx.translate(x,y);
 ellipse(0,0,44,15,'#1d1433b5');glow(ctx,0,-26,65,'#a76eff91');
 for(let i=0;i<3;i++){
   const spin=t*(i%2?-1.3:1.6)+i;
   ctx.strokeStyle=['#eed5ff','#c98bff','#83e8ff'][i];ctx.lineWidth=4-i;
   ctx.beginPath();ctx.ellipse(0,-27,24+i*5,37+i*4,.35,spin,spin+4.7);ctx.stroke();
 }
 ctx.restore();
}
function drawFieldPet(pet){
 ctx.save();
 ctx.translate(pet.x,pet.y);
 const scale=run.mode==='meadow'?1.73:2.05;
 ctx.scale(scale,scale);
 drawToonPet(ctx,run.petId,run.t,pet.moving,pet.face);
 if(pet.bite>0){
  ctx.globalAlpha=pet.bite/.15;
  ctx.strokeStyle='#fff6c8';
  ctx.lineWidth=3;
  for(const offset of [-5,0,5]){
   ctx.beginPath();
   ctx.arc(pet.face*22,-14+offset,11,-.9,.9);
   ctx.stroke();
  }
 }
 ctx.restore();
}
function render(){if(run.inTown){renderTown();return;}const camera=fieldView(),{z,cy}=camera;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#325a55';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(w/2,cy);shakeCamera(ctx,performance.now());ctx.scale(z,z);ctx.translate(-camera.x,-camera.y);
const left=camera.x-w/(2*z)-170,right=camera.x+w/(2*z)+170,top=camera.y-cy/z-170,bottom=camera.y+(h-cy)/z+170;
ground({left,right,top,bottom});drawFieldMarks();drawWalkGoal();drawRiftMarks();
const target=run.currentTarget();
function drawReach(range,color){
 ctx.beginPath();ctx.arc(run.p.x,run.p.y,range+16,0,Math.PI*2);
 ctx.strokeStyle=color;ctx.lineWidth=2/z;ctx.stroke();
}
if(target)drawReach(ATTACK_RANGE[run.job],'#ffeac754');
if(shownSkillRange&&run.slots.includes(shownSkillRange)&&run.skillRange(shownSkillRange)>0)
 drawReach(run.skillRange(shownSkillRange),'#bff5ffee');
if(target){
 ctx.save();ctx.beginPath();ctx.ellipse(target.x,target.y+3,target.r+11,(target.r+11)*.55,0,0,Math.PI*2);
 ctx.strokeStyle='#371b24';ctx.lineWidth=6;ctx.stroke();
 ctx.strokeStyle=target.type==='boss'?'#ffd06f':'#ff6460';ctx.lineWidth=3;ctx.stroke();ctx.restore();
}
for(const e of run.enemies)if(e.warn){const q=e.warn;ctx.globalAlpha=.35+Math.sin(run.t*20)*.13;if(q.kind==='dash'){line(q.ox,q.oy,q.x,q.y,'#ff594f',96);ctx.globalAlpha=1;line(q.ox,q.oy,q.x,q.y,'#ffe2ba',3);}else{const pts=q.kind==='meteor'?q.pts:[q],R=q.kind==='shot'||q.kind==='shot3'?30:q.r||95,col=q.kind==='nova'||q.kind==='summon'?'#b45aff':q.kind==='boom'?'#ff8a2a':'#e45f53',fill=1-Math.max(0,q.t)/1.25;
  for(const m of pts){ctx.globalAlpha=.3+Math.sin(run.t*20)*.12;ellipse(m.x,m.y,R,R,col);ctx.globalAlpha=.55;ellipse(m.x,m.y,R*Math.min(1,fill),R*Math.min(1,fill),col);ctx.globalAlpha=1;ctx.strokeStyle='#fff0bd';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,R,0,Math.PI*2);ctx.stroke();ctx.font='bold 28px sans-serif';ctx.fillStyle='#fff1bd';ctx.textAlign='center';ctx.fillText(q.kind==='summon'?'☠':'!',m.x,m.y+8);}}ctx.globalAlpha=1;}
for(const g of run.gems)drawGem(g);
for(const g of run.coins){ellipse(g.x,g.y+4,6,2.5,'#5a4a1a40');ellipse(g.x,g.y-2,6,6,'#e8a92a');ellipse(g.x,g.y-2,4.4,4.4,'#ffd56a');ellipse(g.x-1.4,g.y-3.6,1.4,1.2,'#fff6d0');}
for(const l of run.loot)drawLoot(l);
for(const z of run.zones)drawZone(ctx,z,run.t);
renderEnemies.length=0;

for(const enemy of run.enemies)if(enemy.x>=left&&enemy.x<=right&&enemy.y>=top&&enemy.y<=bottom)renderEnemies.push(enemy);
renderEnemies.sort((a,b)=>a.y-b.y);
// Meadow trees, pillars and the gate sort with the actors; one standing in front of the hero turns see-through.
const localField=run.mode==='meadow'?outdoorLayout(run.outdoorRegion):null;
const isValley=localField?.id==='valley';
const frontier=run.mode==='meadow'&&!localField?outdoorRegion(run.outdoorRegion):null;
const props=localField?luminaFieldProps(localField,left,right,top,bottom):frontier?frontierProps(frontier,left,right,top,bottom):[];
if(frontier?.camp)props.push({...frontierVendor(run.outdoorRegion),camp:true});
if(isValley){
 const amber=VALLEY_TORCHES.every(mark=>run.fieldClaims[mark.id])?[VALLEY_AMBER_EVENT]:[];
 for(const mark of [...VALLEY_TOWERS,...VALLEY_TORCHES,...amber]){
  if(mark.x+80>left&&mark.x-80<right&&mark.y>top&&mark.y-170<bottom)
   props.push({...mark,trial:true,torch:VALLEY_TORCHES.includes(mark)});
 }
}
if(run.mode==='meadow'){
 if(run.outdoorRegion==='meadow'){
  const point=caravanPoint(run);
  const mark=point&&(run.caravanEscort??point);
  if(mark&&mark.x+60>left&&mark.x-60<right&&mark.y>top&&mark.y-90<bottom)props.push({...mark,caravan:mark});
 }
 for(const gate of outdoorGates(run.outdoorRegion)){
  if(gate.x+175>left&&gate.x-175<right&&gate.y>top&&gate.y-300<bottom){
   props.push({...gate,gate:true,w:290,h:280});
  }
 }
 props.sort((a,b)=>a.y-b.y);
}
let pi=0;
const propsTo=y=>{while(pi<props.length&&props[pi].y<=y){const p=props[pi++];if(p.caravan){drawCaravanMark(ctx,p.caravan,run.t);continue;}if(p.camp){drawCamp(ctx,run.t,frontier);continue;}if(p.trial){drawValleyTrial(ctx,p,run.valleyMarkStatus(p),run.t,p.torch);continue;}if(p.gate){
  ctx.save();
  if(p.y>run.p.y&&p.y-run.p.y<235&&Math.abs(p.x-run.p.x)<132)ctx.globalAlpha=.56;
  const lock=run.outdoorGateLock(p);
  drawOutdoorGate(ctx,p,run.t,lock==='locked'?true:lock?gateDetail(p,lock):false,!localField);ctx.restore();continue;
 }if(frontier){drawFrontierProp(ctx,p,run.t,p.y>run.p.y&&run.p.y>p.y-p.h*.9&&Math.abs(p.x-run.p.x)<p.w*.4);continue;}
 if(localField)drawLuminaFieldProp(ctx,localField,p,run.t,run.p);}};
const companions=[{y:run.p.y,draw:()=>hero(run.p.x,run.p.y)}];
const pet=run.petPos;
if(pet&&run.pet()&&pet.x>=left&&pet.x<=right&&pet.y>=top&&pet.y<=bottom){
 companions.push({y:pet.y,draw:()=>drawFieldPet(pet)});
 companions.sort((a,b)=>a.y-b.y);
}
let actorIndex=0;
for(const enemy of renderEnemies){
 while(actorIndex<companions.length&&companions[actorIndex].y<enemy.y){
  const actor=companions[actorIndex++];
  propsTo(actor.y);
  actor.draw();
 }
 propsTo(enemy.y);
 monster(enemy);
}
for(;actorIndex<companions.length;actorIndex++){
 const actor=companions[actorIndex];
 propsTo(actor.y);
 actor.draw();
}
propsTo(Infinity);
if(run.mode==='meadow'){
 drawOutdoorLandmarks({left,right,top,bottom},localField);
 const state=run.fieldActivity;
 if(state?.event.phase==='active'&&FIELD_CONTENT[run.outdoorRegion].kind==='defend'){
  const center=FIELD_POINTS[run.outdoorRegion].find(p=>p.kind==='event');
  ctx.save();ctx.strokeStyle='#ffe0a199';ctx.lineWidth=3;ctx.beginPath();ctx.arc(center.x,center.y,EVENT_RADIUS,0,Math.PI*2);ctx.stroke();ctx.restore();
 }
 for(const mark of fieldMarks(run)){
  if(mark.x<left-70||mark.x>right+70||mark.y<top-70||mark.y>bottom+70)continue;
  drawFieldProp(ctx,mark,run.t);
  if(mark.kind==='keeper'){
   drawHero(ctx,mark.x,mark.y,{job:'knight',appearance:'a',tier:1,armor:1,time:run.t});
   drawQuestBadge(ctx,{x:mark.x,y:mark.y-36},npcQuestBadge(run,mark.npc));
  }
 }
 if(state?.escort)drawFieldProp(ctx,{...state.escort,kind:'escort'},run.t);
}
 drawQuestCelebration(ctx,run.p);
{const rb=run.raid&&run.enemies.find(e=>e.raid);if(rb){const list=run.raid.raiders.filter(x=>x.x!==undefined).slice(0,30);list.forEach((x,i)=>{const px=x.x,py=x.y;drawHero(ctx,px,py,{job:x.job,appearance:x.appearance,look:x.look,tier:x.tier,plus:x.plus|0,armor:x.armor,helmet:x.helmet,time:run.t+i*.7,moving:x.moving,attacking:!!x.atk,facing:x.face,direction:x.direction||'se'});ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#10203a';const tag=`${x.name} Lv.${x.lv}`;ctx.strokeText(tag,px,py-120);ctx.fillStyle='#bff0ff';ctx.fillText(tag,px,py-120);});}}
for(const m of party.list()){if(!allyHere(m))continue;const s=m.s,a=m.ally||{},sw=a.swing>0;drawHero(ctx,m.x,m.y,{job:s.job,appearance:s.app,look:s.look,tier:s.tier,plus:s.plus|0,armor:s.armor,helmet:s.helmet,time:run.t+m.id*.9,moving:s.mv,attacking:s.atk||sw,facing:sw?a.face:s.face,direction:s.dir});const label=`${s.name} Lv.${s.lv}`;ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.lineWidth=3.5;ctx.strokeStyle='#0c2a18';ctx.strokeText(label,m.x,m.y-124);ctx.fillStyle='#8dffb0';ctx.fillText(label,m.x,m.y-124);ctx.fillStyle='#0c2a18';ctx.fillRect(m.x-24,m.y-118,48,6);ctx.fillStyle=s.hp>.35?'#5ce07a':'#ff5a5a';ctx.fillRect(m.x-23,m.y-117,46*s.hp,4);}
for(const d of run.combatSkillActive('drone',autoPlay)?run.dronePositions():[])drawDrone(ctx,d,run.t,run.weaponTier);
if(artStyle==='painted'&&!sceneStatus.ground)for(let i=0;i<20;i++){const a=i*2.399;tree(Math.cos(a)*(720+(i%3)*110),Math.sin(a)*(720+(i%3)*110),1+(i%3)*.2);}
if(run.skills.fire){const n=run.evolved.inferno?6:1+run.skills.fire,r=85*(1+(run.skills.area||0)*.2);for(let i=0;i<n;i++){const a=run.t*2.4+i*Math.PI*2/n,x=run.p.x+Math.cos(a)*r,y=run.p.y+Math.sin(a)*r;drawFire(ctx,x,y,a,run.t,run.evolved.inferno);}}
for(const s of run.shots){if(s.friendly&&s.style==='orb'){
 const color=elementColor(s.element)||'#a7e7ff';
 ctx.save();ctx.translate(s.x,s.y-10);ctx.rotate(Math.atan2(s.vy,s.vx));
 glow(ctx,0,0,35,color+'91');line(-39,0,0,0,color+'cc',7);
 if(s.element==='earth')poly([[13,0],[4,-9],[-8,-7],[-13,3],[-4,9],[8,7]],color,'#f2cdb0');
 else if(s.element==='wind')poly([[16,-3],[0,-8],[-19,4],[-1,1],[7,6]],color,'#f2ffe6');
 else{
  if(s.element==='fire')poly([[7,-7],[-6,-6],[-20,-9],[-16,-1],[-23,4],[-7,6]],color,'#ffc468');
  ellipse(0,0,12,10,color);ellipse(3,-2,5,5,s.element==='dark'?'#473365':'#fff7dd');
 }
 ctx.restore();continue;
 }if(s.friendly&&drawShot(ctx,s,run.t))continue;if(s.friendly){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));glow(ctx,0,0,22,'#8feaff50');line(-30,0,2,0,s.physical?'#c2ffd8':'#8eeaff',5);poly([[12,0],[-3,-7],[-9,0],[-3,7]],'#efffff','#8cd8f5');ctx.restore();}else{ellipse(s.x,s.y,7,7,'#ffad7c');line(s.x-s.vx*.08,s.y-s.vy*.08,s.x,s.y,'#ffe1a3',3);}}
for(const f of run.effects){if(f.kind==='number')continue;ctx.save();ctx.globalAlpha=Math.min(1,f.life/f.max*2);const progress=1-f.life/f.max;if(f.kind==='xpText'){ctx.font='bold 18px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffd84a';ctx.strokeStyle='#5a3d08';ctx.lineWidth=3;const label=`+${f.value} EXP`;ctx.strokeText(label,f.x,f.y-progress*40);ctx.fillText(label,f.x,f.y-progress*40);}else if(!drawSkillEffect(ctx,f,run.t)){drawEffect(ctx,f,run.t);}ctx.restore();}drawDamageNumbers(ctx,run.effects,z);ctx.restore();
}
function frame(now){try{tick(now);}catch(error){console.error('frame error',error);reportClientIssue();}requestAnimationFrame(frame);}
function syncSharedRaid(){
 const raid=run.raid;
 if(!raid?.key)return;
 const packet=party.raidRoom;
 if(packet&&packet.win===run.raidJoined&&packet!==raid.room){
  const joining=!raid.room;
  if(run.applyRaidRoom(packet)){
   if(packet.why)toast(packet.why==='full'?'ห้องบอสโลกเต็มแล้ว':'เข้าห้องบอสโลกรอบนี้ไม่ได้');
   else if(packet.result){clearInput();walkGoal=null;saveRun();flushCues();}
   else if(joining){saveRun();toast('เข้าห้องบอสโลกแล้ว · โจมตีเพื่อลดเลือดบอสร่วมกัน');}
   return;
  }
 }
 const last=raid.room?.receivedAt??raid.joinedAt;
 if(Date.now()-last>(raid.room?20000:6500)){
  run.leaveRaidRoom();
  clearInput();walkGoal=null;saveRun();
  toast('ขาดการเชื่อมต่อห้องบอสโลก');
 }
}
// Real players at the same world boss, positioned around our boss from their offset to theirs.
function syncRaiders(){const R=run.raid,b=R&&run.enemies.find(e=>e.raid);if(!b)return;const old=new Map(R.raiders.map(x=>[x.id,x]));
  R.raiders=party.raidList(run.raidJoined).filter(r=>!R.key||r.s.raidShared).map(r=>{const x=old.get(r.id)||{id:r.id},s=r.s,nx=b.x+r.x,ny=b.y+r.y;
    Object.assign(x,{name:s.name,job:s.job,appearance:s.app,look:s.look,lv:s.lv,tier:s.tier,plus:s.plus|0,armor:s.armor,helmet:s.helmet,dmg:s.dmg,moving:s.mv,atk:s.atk,face:s.face,direction:s.dir,x:nx,y:ny});return x;});}
function partyStep(dt){pollRanking();if(run.state==='party'&&party.status==='online'&&Date.now()-party.whoAt>(party.online?10000:1200)&&document.activeElement?.id!=='pWho')party.who(party.whoQuery);if(party.status==='idle')party.open();if((socialClock-=dt)<=0){socialClock=.25;social.update();}party.tick(dt,()=>({...run.partyState(),away:!atScreen()}));syncSharedRaid();syncRaiders();const list=party.list();run.allies=list.filter(allyHere).map(m=>{m.ally||={id:m.id};Object.assign(m.ally,{x:m.x,y:m.y,job:m.s.job,tier:m.s.tier,hit:m.s.hit});m.ally.swing=Math.max(0,(m.ally.swing||0)-dt);return m.ally;});if((partyRefresh-=dt)<=0){partyRefresh=1;syncPartyBtn();const key=party.code+list.map(m=>[m.id,m.s.lv,m.s.stage,m.s.hard,m.s.raid,m.stale,allyHere(m)].join()).join('|')+run.stage;if(run.state==='party'&&party.code&&key!==partyKey){partyKey=key;renderParty();}}}
function tick(now){const cpuBegin=frameMeter?performance.now():0;const activeFrame=started&&run.state==='playing';let drawn=false;const dt=Math.min(.05,(now-last)/1000||0);last=now;if(document.hidden){frameMeter?.reset();return;}if(started){partyStep(dt);let ix=move.x+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),iy=move.y+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);townTalkStep();holdWalk();let manual=Math.hypot(ix,iy)>.1;if(manual){run.queuedSkill=null;if(walkGoal&&!walkGoal.town)walkGoal=null;}else{const g=walkInput();if(g){ix=g.x;iy=g.y;manual=true;}}if(awayFrom&&!awaySince){drain(14);if(backlog>=STEP)toast(`กำลังเก็บผลฟาร์ม ${Math.round((1-backlog/Math.max(backlogTotal,1))*100)}%`);else finishAway();}else{run.reviveOnDefeat=autoPlay;if(!run.inTown&&autoPlay&&run.state==='playing'&&run.magnetClock<=0&&run.gems.length>=8)run.magnet();if(!hitStopped(now))run.update(dt,!run.inTown&&autoPlay&&!manual?run.autoInput():{x:ix,y:iy,attack:attackPending||keys.has('j')},autoPlay);attackPending=false;if(run.inTown&&run.state==='playing'&&atTownGate(run.p))crossCityGate();else if(run.mode==='meadow'&&!run.inTown&&run.state==='playing')travelOutdoor();}for(const cue of run.cues)sfx(cue.name,cue.arg);run.cues.length=0;ui();}music(openingOn()?null:!started||run.inTown?'town':run.state==='ended'?null:run.bossSpawned?'boss':'field');if(now>toastUntil&&$('toast').textContent)$('toast').textContent='';if((started&&run.state==='playing')||needsRender){render();drawn=true;needsRender=false;}frameMeter?.record(now,performance.now()-cpuBegin,activeFrame,drawn);}requestAnimationFrame(frame);

function renderAwakening(preview=false){setScreen('awakening');const overlay=$('overlay');overlay.innerHTML=`<div class="panel awakening"><div class="eyebrow">${preview?'CLASS PREVIEW · UNLOCK AT LEVEL 10':'LEVEL 10 · YOUR STORY BEGINS'}</div><h2>${preview?'เส้นทางที่รอคุณอยู่':'ถึงเวลาเลือกเส้นทาง'}</h2><p class="awakening-note">รูปลักษณ์ไม่มีผลต่อพลัง • บันทึกไว้ในเครื่องนี้</p><div class="appearance-picker"><button data-look="a" aria-pressed="${appearanceDraft==='a'}">รูปลักษณ์ชาย</button><button data-look="b" aria-pressed="${appearanceDraft==='b'}">รูปลักษณ์หญิง</button></div>${preview?'':`<div class="hero-name"><input id="heroNameInput" maxlength="12" placeholder="ชื่อตัวละคร" aria-label="ชื่อตัวละคร" value="${nameDraft}"><button id="rollName" aria-label="สุ่มชื่อ" title="สุ่มชื่อ">🎲</button></div>`}<div class="cards">${CLASSES.map(c=>`<button class="card class-card" data-job="${c.id}"><canvas width="440" height="400" aria-label="ตัวอย่าง ${c.name}"></canvas><b>${c.name}</b><p>${c.desc}</p><small>${c.tag}</small></button>`).join('')}</div><small>${preview?'ตัวอย่างเท่านั้น • เข้าเล่นก่อน แล้วเลือกจริงที่ Lv.10':'เกมหยุดรอคุณอยู่ • เลือกแล้วอัปเกรดสกิลต่อได้ทันที'}</small>${preview?'<button id="backIntro" class="primary">กลับไปเริ่มผจญภัย ↗</button>':''}</div>`;if(!preview){if(!nameDraft){nameDraft=cleanHeroName(profile?.name)||randomHeroName();$('heroNameInput').value=nameDraft;}$('heroNameInput').oninput=e=>{nameDraft=cleanHeroName(e.target.value);};$('rollName').onclick=()=>{nameDraft=randomHeroName();$('heroNameInput').value=nameDraft;beep();};}overlay.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>{appearanceDraft=b.dataset.look;renderAwakening(preview);});overlay.querySelectorAll('[data-job]').forEach(b=>{const c=b.querySelector('canvas').getContext('2d');c.translate(220,384);c.scale(artStyle==='toon'?2.9:2.3,artStyle==='toon'?2.9:2.3);drawHero(c,0,0,{job:b.dataset.job,appearance:appearanceDraft,look:started?run.look:profile?.look});b.onclick=()=>{if(!preview&&run.awaken(b.dataset.job,appearanceDraft,nameDraft||randomHeroName())){profile={job:run.job,appearance:run.appearance,look:run.look,name:run.name};prewarmJob(run.job,run.appearance);try{characterStore.setItem('tilmo-profile',JSON.stringify(profile));}catch{}uiState='';toast('ปลุกพลังสำเร็จ! เปิดหน้าสกิล (K) เพื่อลงแต้มสกิลอาชีพ');}};});if(preview){$('backIntro').onclick=()=>{$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();};}paginate(overlay.querySelector('.awakening .cards'),'classes');}

prepareMusic();
loadWeaponArt().then(()=>{needsRender=true;});
if(artStyle==='painted')loadMonsters().then(()=>{needsRender=true;});
// ?debug exposes the live run for browser checks of later stages and weapon tiers.
if(new URLSearchParams(location.search).has('debug'))window.tilmoDebug=()=>run;
// The cutout heroes and the painted knight load their part pictures after start: redraw the class cards when they arrive.
for(const loaded of [whenCutoutReady,whenPaintedKnightReady])loaded.then(()=>{needsRender=true;portraitKey='';if(document.querySelector('.awakening'))renderAwakening(!started);else if($('characterSlots')&&$('start'))bindIntro();});
(artStyle==='painted'?loadSprites():Promise.resolve()).then(()=>{needsRender=true;if(spriteStatus.ready&&document.querySelector(".awakening"))renderAwakening(!started);});

(artStyle==='painted'?loadSceneArt():Promise.resolve()).then(()=>{needsRender=true;canvas.dataset.arena=sceneStatus.ground?"forest":"fallback";canvas.dataset.slime=sceneStatus.slime?"painted":"fallback";});
bindIntro();
// Opening the site shows the lobby. A new run plays the opening after a Play click.
function startWithPrologue(){showPrologue(start);}
// Returning heroes see the opening once per day; later entries go straight in.
const OPENING_KEY='tilmo-opening-day';
// Area music stays quiet while the opening clip has the screen.
function openingOn(){return $('prologueDialog')?.open&&$('prologueDialog').classList.contains('opening-scene');}
function openingDay(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;}
function dailyOpening(next){let seen=false;try{seen=localStorage.getItem(OPENING_KEY)===openingDay();}catch{}if(seen)next();else showPrologue(next);}
function showPrologue(next){
 const dialog=$('prologueDialog'),video=$('prologueVideo');
 dialog.classList.toggle('opening-scene',Boolean(next));
 if(next){try{localStorage.setItem(OPENING_KEY,openingDay());}catch{}video.controls=false;video.preload='auto';}else video.controls=true;
 // A missing or broken clip must never hold the player at the door.
 const source=video.querySelector('source');if(source)source.onerror=next?()=>dialog.close():null;
 $('prologueContinue').textContent=next?'ข้าม ⏭':'ปิด';
 video.onended=next?()=>dialog.close():null;
 dialog.addEventListener('close',()=>{
   video.onended=null;
   video.pause();
   if(video.currentTime)video.currentTime=0;
   next?.();
 },{once:true});
 dialog.showModal();
 // The clip is silent on purpose: muted also lets autoplay start everywhere.
 video.muted=true;
 video.play().catch(()=>{if(next&&dialog.open)dialog.close();});
}
const entry=new URLSearchParams(location.search);
const packSave=entry.has('goldPacks')&&!entry.has('lobby')?loadSave():null;
if(packSave)resume(packSave);

setInterval(()=>{if(started&&atScreen()&&run.state==='playing')track('play',30);},30000);

addEventListener('storage',event=>{if(started&&event.key?.startsWith('tilmo-gold-grant:')){mergeGoldGrants(run,characterStore.active,localStorage);saveRun();}});

function maybeOpenGoldPacks(){if(new URLSearchParams(location.search).has('goldPacks')&&run.state==='playing'){window.history.replaceState(null,'',location.pathname);run.state='goldPacks';uiState='';}}

function showTopup(){
 clearInput();if(started){if(!['playing','goldPacks','paused'].includes(run.state))return;run.state='topup';uiState='';}
 else{setScreen('topup');$('overlay').hidden=false;renderTopupInGame();}
}
function renderTopupInGame(){openTopupPanel({root:$('overlay'),onClose:()=>{if(started)closePanel();else{$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();}},onGoldPacks:()=>{if(started){run.state='goldPacks';uiState='';}else{$('overlay').innerHTML=introMarkup;setScreen('intro');bindIntro();toast('เลือกตัวละครและเข้าเกมเพื่อซื้อแพ็กทอง');}}});}

// Away from the screen: tab hidden, window not focused, or (AUTO off / in town) no touch/mouse/key input for 5 minutes.
// Away players are not counted as online, and their time is not counted as playtime.
const AWAY_IDLE_MS=5*60*1000;let lastInputAt=performance.now(),wasAway=false;
for(const type of ['pointerdown','pointermove','keydown','wheel','touchstart'])addEventListener(type,()=>{lastInputAt=performance.now();},{capture:true,passive:true});
// Watching AUTO farm with the game in front counts as present; the input-idle rule only applies without AUTO.
function atScreen(){if(document.hidden||!document.hasFocus())return false;if(autoPlay&&started&&!run.inTown)return true;return performance.now()-lastInputAt<AWAY_IDLE_MS;}
function syncPresence(){const away=!atScreen();if(away===wasAway)return;wasAway=away;if(started)party.send({t:'state',s:{...run.partyState(),away}});}
setInterval(syncPresence,5000);addEventListener('blur',syncPresence);addEventListener('focus',()=>{lastInputAt=performance.now();syncPresence();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)lastInputAt=performance.now();syncPresence();});addEventListener('pagehide',()=>{if(started)party.send({t:'state',s:{...run.partyState(),away:true}});});
installPlayInsights({getRun:()=>run,isStarted:()=>started,isAway:()=>!atScreen()});
