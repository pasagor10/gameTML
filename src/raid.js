// World boss opens every ten minutes. Each shared encounter is resolved by the relay.
import {levelTier, rollRaidCrit} from './loot.js';
export const RAID_EVERY = 600000, RAID_OPEN = 180000, RAID_TIME = 60, RAID_EGGS = 10, RAID_STONES = {luck: 3, guard: 2};
export const RAID_ROOM_HP = 95000, RAID_ROOM_MIN_DAMAGE = 500;
export const RAID_BOSS_NAME = 'จอมมารแห่งรอยแยก';
export const RAID_BOSSES=[
  {id:'rift',name:RAID_BOSS_NAME,artStage:121,hp:RAID_ROOM_HP,moves:['nova','summon','dash']},
  {id:'inferno',name:'ไททันเพลิงโลกา',artStage:11,hp:110000,moves:['slam','meteor']},
  {id:'frost',name:'ราชันเหมันต์นิรันดร์',artStage:21,hp:105000,moves:['dash','nova']},
  {id:'star',name:'มังกรกลืนดวงดาว',artStage:141,hp:125000,moves:['meteor','summon','nova']},
];
export const raidBossFor=win=>RAID_BOSSES[((win%RAID_BOSSES.length)+RAID_BOSSES.length)%RAID_BOSSES.length];

export const raidWindow = now => Math.floor(now / RAID_EVERY);
export const raidOpen = now => now % RAID_EVERY < RAID_OPEN;
export const raidOpensIn = now => RAID_EVERY - now % RAID_EVERY;
export const raidClosesIn = now => Math.max(0, RAID_OPEN - now % RAID_EVERY);
// Gear is only certain in a full raid: with fewer real players the top-5 prize is a chance of players/RAID_FULL,
// and a hero must deal at least RAID_MIN_SHARE of a recommended hero's 60-second damage (no join-and-idle).
export const RAID_FULL = 5, RAID_MIN_SHARE = .2;
export const raidGearChance = players => Math.min(1, Math.max(1, players) / RAID_FULL);
// Top-5 prizes: one random gear piece matched to the hero's level — the best tier they can wear,
// with a rank-based chance (falling with rank) of the top tier, otherwise one tier below.
// World boss pieces always roll a crit bonus higher than normal drops (rollRaidCrit).
export const RANK_TOP = [.75, .6, .5, .4, .35];
export function rollRankGear(rng, rank, job, level = 1) {
  const kinds = ['weapon', 'armor', 'helmet', 'ring'], kind = kinds[Math.floor(rng() * kinds.length)];
  const best = levelTier(level), tier = rng() < (RANK_TOP[rank - 1] ?? .35) ? best : Math.max(0, best - 1);
  return {kind, tier, job: kind === 'weapon' ? job : null, crit: rollRaidCrit(kind, tier, rng), raid: true};
}
