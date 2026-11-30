# Critical bonuses on dropped equipment

Live release `/opt/tilmo/releases/20261123-gear-crit`, stamp `gearcrit1`. Applied a focused patch to the active release rather than replacing it with the working checkout, preserving other deployed changes. Static deployment; relay stayed active.

Monster gear drops of tier 2+ can roll CRI: rings 30% roll chance, weapons 22%, and helmets 15% from tier 4. Armour has no roll. Values are integer percentage points in tier-dependent ranges, capped at 10% per ring, 7% per weapon, 4% per helmet. Base shop stock and existing pieces gain no bonus automatically. The rolled crit field is kept through pickup, enhancing, stash and save/restore.

Every class adds equipped bonuses to Deadeye (if learned), capped at 60% combined chance. Direct hits can crit for double damage; continuous damage remains excluded. A zero chance does not consume combat RNG. Bag badges and item comparison show CRI; character totals show total CRI and ×2 critical damage. Automatic equip uses crit only as an equal-tier/equal-enhancement tie-breaker; junk selection keeps alternatives with better crit.

Validation: 112 local tests pass, including eligible roll bounds, pickup/equip/unequip, enhancement, old/new saves, all three classes, Deadeye stacking, doubled damage, continuous exclusion and junk protection. Browser tested a mage's total rising from 11% to 13% after changing rings with no errors. Staged production module smoke checked equip and save/restore. Public entry stamp and drop logic verified. Preview output/gear-crit-preview.jpg.
