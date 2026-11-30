# Six awakening paths

At level 10, heroes can now choose archer (นักธนู), assassin (นักฆ่า), or cleric (นักบวช), alongside the original three classes. Existing heroes retain their chosen class; create a new character to explore another path.

Each new class has six regular active skills (levels 10–30), three ascended actives (70/75/80), and two passives (14/25). They share the existing four-slot / eight-slot progression, respec and auto-learn rules. Archer uses long-range piercing arrows and slowing thorn fields; assassin uses rapid close-range daggers, poison and critical passives; cleric uses light magic with self-healing. Healing does not affect remote party members.

All 16 weapon tiers have class-specific names, native Canvas silhouettes and perks. Drops, shop and equipment requirements use the shared class-aware gear rules. Save migration still maps the old prototype ranger to gunner. New class IDs are accepted by multiplayer presence and dashboard counters.

Artwork remains native Canvas, including distinct outfits, headgear and modest effects. New skill plates are generated from metadata in CSS; the existing painted atlas remains unchanged.

Validation: 138 tests passed, including all class actives dealing damage, weapon locks, save restoration, multiplayer class IDs, passive/healing behavior, and finite Canvas geometry at every weapon tier.
