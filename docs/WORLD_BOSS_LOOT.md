# World boss loot (level-matched, high crit)

Top-5 raid prizes (`rollRankGear` in `src/raid.js`) now roll one random slot (weapon/armour/helmet/ring) at the
**best tier the hero can wear** (`levelTier(level)` from `REQ_LEVEL`), or one tier below. Chance of the top tier
falls with rank: 75% / 60% / 50% / 40% / 35%. Weapons use the hero's class (novice → knight, unchanged).
The existing gear-chance rules are unchanged (certain with 5 real players, otherwise players/5; idlers get nothing).

Every world boss piece rolls crit (`rollRaidCrit` in `src/loot.js`) and is tagged `raid: true`:

| Slot | Normal drop (tier-dependent) | World boss |
| --- | --- | --- |
| Ring | 30% chance, up to 10% | always, normal max → +4, cap 15% |
| Weapon | 22% chance, up to 7% | always, normal max → +4, cap 11% |
| Helmet | 15% chance (tier 4+), up to 4% | always, normal max → +4, cap 7% |
| Armour | none | always, 2–4% |

`itemCrit` now caps a single piece at `CRIT_CAP` = 15% (was 10%); normal drops still roll ≤10%, and the combined
crit chance stays capped at 60%. The raid result screen shows the piece, its stats incl. CRI, a
"⭐ ของบอสโลก · CRI สูงพิเศษ" tag and the level needed.

Tests: `tests/raid-loot.test.mjs`, updated `tests/raid.test.mjs`.
