# Level 70 progression and world-six balance

Live release: `/opt/tilmo/releases/20261123-ascended8`, stamp `ascended8v1`.
Rollback target: `/opt/tilmo/releases/20261123-direct`.

At level 70, awakened classes gain eight active slots. Three new actives per class unlock at levels 70, 75 and 80, each with ten ranks. Ascension is a shared level-70 passive with thirty ranks, granting +5% damage and +25 HP per rank. Existing skill points pay one point per rank; saves retain their builds and unspent points. Auto allocation prioritizes fifteen Ascension ranks for late-game durability.

The shop now offers every wearable tier through Eternal (level 80), with guaranteed top-tier weapons and each armour slot. Old low-level stock upgrades on opening the shop when a higher tier is available. Purchases still cost gold; no free gear is granted.

Normal world-six incoming mob damage is reduced by 35%. This does not stack with tuned final-boss damage and does not change Hard or world raids.

Validation: 104 tests pass, including all nine new offensive skills, point conservation/save restore, level/class/slot limits, shop migration and purchases, damage scope, and eighteen seeded solo clears of 6-6/6-7 across three classes at level 75 with Cosmic +5 gear and potions. Local desktop/mobile UI checked eight slots and high-level shop stock. Public HTML and model serve `ascended8v1`; relay stayed active and no restart was needed.
