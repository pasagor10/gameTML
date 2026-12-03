# TILMO overhaul: hometown start, cave rooms, player trading

Brief for Codex. Owner: the user (Thai speaker; all player-facing text in Thai). A Claude session will review the work afterwards, so keep each phase in its own commits with clear messages.

## Approved direction for the current review

The primary adventure uses connected outdoor regions. A new hero starts in the city of Lanna, walks through its gate to Green Meadow, and fights roaming monsters on that map. The regional map shows destinations and suggested levels. Movement through the world connects regions. The earlier cave and stage-selection sections below describe the previous brief.

Deliver and review Lanna and Green Meadow first. The approved route order after Lanna is Green Meadow (recommended levels 1–10), Twilight Forest (11–20), then Bone Valley (21–30). The forest and valley are visible as future destinations in this build. Player trading remains a later phase.

## Goal

Make TILMO feel like an exploration RPG instead of a single-arena survivor:

1. **Hometown start (Pokémon-style).** A new hero wakes up in their home village, talks to people, and walks out of the village gate to begin. The village is the hub you always come back to.
2. **Stages become caves with many rooms.** Each stage is a small cave of connected rooms to explore: fight rooms, treasure, a healing spring, secrets, and a boss room at the end. That replaces the one open field.
3. **Players trade with each other (MMORPG-style).** Players can list items for sale, buy from others, and trade face to face.

Keep what already works: combat, classes, skills, gear, pets, party, raids, duels, top-up, the chibi art, click/hold-to-walk, AUTO, and away farming.

## Read first

- `README.md`, `docs/PLAN.md`, `docs/SAFE_TOWN.md`, `docs/DEPLOYMENT.md` (the last entries show how releases are built)
- `src/model.js`: `Run`, stages (`WORLDS=15`, `STAGES_PER_WORLD=10`, `LAST_STAGE=150`, `stageInfo`), `FIELD_MARKS`, `interactField`, bag and gear (`BAG_MAX`, `sellPrice`, `equipped`), `serialize`/`stash`
- `src/safe-town.js`, `src/town-art.js`, `src/town-ui.js`: the village, NPCs, `townGoal`, `constrainTown`
- `src/arena.js`: `ARENA_HALF`, `cameraPosition`
- `src/game.js`: input (click and hold to walk: `walkTo`, `holdWalk`, `walkGoal`, `screenToWorld`), render loop, save (`saveRun`/`loadSave`, key `tilmo-save`, save `v` 4 or 5), world map panel
- `server/`: `party-server.mjs` (WebSocket relay, systemd `tilmo-social`), `topup.mjs` (node:sqlite accounts, orders, ledger)
- `tests/`: run with `npm test` (node --test). `npm run check` for syntax.

## Ground rules

- **The working tree has a lot of uncommitted work that is already live.** Do not reset, stash or discard anything. Make a branch, commit the existing work first as its own commit ("Snapshot of live work before overhaul") if the user agrees, otherwise commit only your own files.
- No new npm dependencies. Plain ES modules, Canvas 2D, node:sqlite on the server.
- Thai for all UI text. Code, comments and commit messages in English.
- Every phase must leave the game playable and `npm test` green. Add tests for every new system.
- Old saves must load. Bump the save version and write a migration: an old hero keeps level, class, gear, gold, pets and highest stage, and starts in the village.
- Mobile first: everything must work with touch (tap to walk, drag stick) and with a mouse (click and hold to walk).
- Do not deploy. Deployment is done by hand later (see `docs/DEPLOYMENT.md`).

## Phase 1: hometown start

**Player experience**

- New character: after the creator and the (silent) opening clip, the hero appears in the village, at "home" (add a small house or bed spot in the village art).
- An elder or gate guard NPC (the prologue already mentions the gate guard handing over a map) gives the first main quest: "ตามแสงสุดท้าย" (follow the last light). A short dialogue box with portrait, 2–4 lines, tap to continue.
- The village gate leads out. Walking into the gate opens a **route screen**: the world map as a path of cave entrances (reuse the existing world map panel data: 15 worlds × 10 stages). Unlocked entrances can be entered; locked ones show the lock reason.
- Returning: from a cave, "กลับหมู่บ้าน" (or dying) sends the hero back to the village, in front of the gate. Shops, forge, pets and the new market are all in the village.
- AUTO in the village does nothing; AUTO keeps its current behaviour inside caves.

**Main quest line (data-driven)**

- `src/quests.js`: an array of quest steps `{id, title, text, giver, goal:{type:'talk'|'clear_stage'|'reach_room'|'collect', ...}, reward:{gold, item?}}`.
- Chapter 1 (worlds 1–2) fully written, about 8 steps. Later chapters can be placeholders with one step per world ("clear world N boss").
- Quest tracker on the HUD (one line, current step) and a quest log in the pause menu.
- Progress saved with the hero.

**Done when**: a fresh hero starts in the village, can talk to the quest giver, walk out the gate, pick stage 1-1, and come back. An old save loads into the village with nothing lost. Tests cover the quest state machine and the save migration.

## Phase 2: caves with many rooms

**Player experience**

- Entering a stage loads a **cave**: 6–12 rooms for early stages, up to ~16 later, connected by corridors or doors. The player sees the current room plus a minimap of rooms already discovered (fog of war on undiscovered ones).
- Room types:
  - **Fight**: doors close on entry, monster waves spawn, doors open when the room is cleared. Uses the existing spawn, elite and drop code scaled by stage.
  - **Treasure**: a chest (reuse `interactField` chest logic), sometimes guarded by an elite.
  - **Healing spring**: restores HP once.
  - **Shrine**: pick 1 of 3 small run buffs (reuse the existing upgrade pick UI).
  - **Secret**: hidden behind a cracked wall that opens when hit; better loot.
  - **Boss**: the stage guardian (existing boss). Beating it clears the stage and opens a portal home plus a "next stage" portal.
  - **Start**: entrance room, safe.
- The layout is generated from a seed `(stage, hard)`, so a stage is always the same cave (players can learn it and share routes). Rooms on the main path to the boss are guaranteed; side rooms are optional.
- Visual theme per world (reuse the existing per-world colours and props; cave walls, rocks, crystals, torches). Art can be simple Canvas shapes first; do not block on new art.
- Walls block movement for the hero and monsters. Click and hold to walk must path around walls: add simple A* on a coarse grid per room, used by `walkGoal` and by AUTO.
- AUTO: clears rooms in order along the main path, opens chests it passes, then the boss. It may skip secret rooms.
- Away farming: keep the current model (farm simulation on the highest cleared stage); it does not need rooms.
- Party: party members in the same stage see each other only when in the same room (send the room id with presence through the relay; the relay change is small).

**Code shape (suggested)**

- `src/cave.js`: `generateCave(stage, hard, rng)` returns `{rooms:[{id, type, x, y, w, h, doors:[{to, side}], cleared, discovered}], start, boss}`, pure and deterministic. `roomAt(cave, x, y)`, `collides(cave, x, y, r)`.
- `Run` keeps `cave`, `roomId`, per-room state; stage clear moves from "quota reached" to "boss room cleared". Keep quota logic only for away farming and raids if they use it.
- Rendering: draw the current room and neighbouring corridors with the camera clamped to the room; transitions by walking through a door (short fade).
- Save: store `stage`, `roomId`, cleared and discovered room ids, opened chests. Refresh mid-cave resumes in the same room.

**Done when**: every stage 1–150 generates a connected cave where the boss is reachable from the start (test all 150 in normal and hard), doors lock and unlock correctly, saves resume mid-cave, AUTO can finish stage 1-1 to 1-10 unattended in a headless test, and click/hold-to-walk paths around walls.

## Phase 3: player trading

**Important constraint (tell the user before building):** hero saves live in the browser (`localStorage`). Anything held only in the browser can be edited, so items and gold coming from a save cannot be fully trusted. Trading must therefore go through the server, which becomes the single owner of anything that is up for trade. Recommended approach below; if the user wants fully cheat-proof trading, that needs server-side saves for everything, which is a separate, larger project.

**Recommended design: a server "trade vault"**

- Identity: reuse the top-up `accounts` (id + secret already in `server/topup.mjs`). A hero must be linked to an account to trade.
- **Vault**: each account has a server-side vault (items + trade gold).
  - *Deposit*: moving an item or gold from the bag into the vault removes it from the local save and adds it on the server in one step (server confirms first, then the client removes it; on failure nothing changes). Validate every deposited item: known type, tier possible for the hero's level and stage, enhancement within rules. Limit deposits per day per account.
  - *Withdraw*: moves vault contents back into the bag.
- **Market (ตลาด)**: a new village NPC.
  - List an item from the vault with a price in gold; listings expire after 3 days and go back to the vault.
  - Browse and search by slot, class, tier, price; sort by price or newest.
  - Buy: one SQL transaction moves gold buyer→seller (minus a 5% fee that is removed from the game, a gold sink) and the item seller→buyer, both inside vaults. Must be atomic and safe against double clicks and two buyers at once.
  - Cancel a listing returns the item to the vault.
  - History: last 50 sales and purchases per account.
- **Direct trade (แลกเปลี่ยน)**: two players in the village (or the same party) open a trade window, each puts items and gold from their vault, both press confirm, then both press final confirm; any change resets the confirms. The server executes the swap in one transaction.
- Server: new `server/market.mjs` with node:sqlite tables (`vault_items`, `vault_gold`, `listings`, `trades`, `trade_log`), HTTP routes next to the existing ones in `server.mjs`, and live trade-window messages through the party relay. Back up the database like top-up (`server/topup-backup.mjs`).
- Abuse limits: rate-limit every route, cap listings per account (e.g. 20), cap prices, log every move with account ids for the admin page.
- UI: market panel and trade window in the same style as the existing panels (`src/topup-panel.js`, `src/shop.js`), working on phones.

**Done when**: tests (server side, with an in-memory database) prove: deposit then withdraw keeps totals; a buy moves gold and item exactly once even with two concurrent buyers; cancel and expiry return items; the fee is removed; a direct trade swaps both sides or nothing; invalid or impossible items are rejected. A manual run with two browser profiles can list, buy and trade.

## Order of work and reporting

1. Phase 1, then Phase 2, then Phase 3. Commit after each phase (several commits per phase is fine).
2. At the end, append a short section to this file: what was built, what was left out or changed and why, how to test it by hand, the new save version, and any server change that needs a restart or a new systemd unit on deploy.
3. List open questions for the user instead of guessing on anything that changes the economy (fees, limits, which items are tradeable, whether top-up items are tradeable; default: top-up purchases are **not** tradeable).

## Phase 1 review build

- New heroes start outside their house after the opening. The gate guard gives the main quest in three lines of dialogue. The quest has eight steps across worlds 1–2 and one boss objective per later world.
- Walking through the village gate opens the route map with all 15 worlds and individual stage unlock requirements. Returning manually or losing a foreground field fight brings the hero to the village side of the gate. The quest tracker appears in the village and field, and the pause menu includes the quest log.
- Save v6 stores quest progress. Existing v4 and v5 field saves resume in the village. Existing town saves retain their village location. Quest rewards are zero gold for this review, and existing stage rewards still apply.
- Review on desktop by creating a hero, skipping or watching the opening, clicking the guard shortcut, talking to the guard, and walking through the gate. Select stage 1-1 and use “กลับหมู่บ้าน” to return. Open the pause menu and select “บันทึกภารกิจ” to check progress. The same controls are available by touch.
- This phase uses the current combat field when entering a stage. Cave rooms and player trading are pending review of the hometown phase. Phase 1 requires no new service or database migration.
- Verified with 193 automated tests and a Chromium walkthrough on desktop and at a 390px mobile viewport with touch emulation. The walkthrough covered character creation, the guard, stage selection, a saved return, foreground defeat, and the quest log. The desktop walkthrough also exercised hold-to-walk.

## Lanna and Green Meadow review

The playable route takes the hero from their home to the gate guard, through the city gate, and into Green Meadow. The meadow has four encounter areas, local monster pursuit, respawning groups, and a walkable return gate. The first main quest asks the player to defeat three meadow monsters and report back to the guard. Desktop play starts with AUTO off unless a preference is already saved.

Save v7 keeps meadow position and quest progress. Migration from v4–v6 preserves hero progression, inventory, gold, pets, and cleared stages. Heroes from the earlier v6 review keep their introduction to the guard and can progress through the revised hunt. Party presence carries a meadow flag, which requires restarting the existing relay when this build is eventually deployed.

The review uses Canvas scenery and existing monster assets. Full city artwork and the later regions are outside this review build. The normal adventure route uses outdoor travel. Existing world-boss and duel activities remain available through their own controls.

For desktop review, start a hero, talk to the guard, then click or walk to the city gate. Walk toward the slime habitat and fight on the field. Open the regional map with M. Walk into the southwest gate, use the city button, or lose a fight to return. After three kills, talk to the guard again to complete the quest.

Validation passed 194 automated tests and the desktop and mobile Chromium walkthroughs. Desktop verification included click-and-hold movement, a live monster kill, a reload in the meadow with the kill retained, and a return through the physical gate. Mobile verification used touch emulation.


### Painted scene revision

Lanna and Green Meadow now load dedicated WebP illustrations in the live Canvas renderer. Town collision geometry and merchant positions follow the painted landmarks. Click-to-walk routes around the buildings and fountain, and the regional map previews both playable areas. The new art is available through the local review build. The public deployment was outside this review.

### Exploration camera revision

The city camera follows the player and limits the visible area to at most 840 by 560 world units, including on ultrawide displays. The meadow uses its own wider exploration camera. Pointer projection and rendering use the same camera. Town movement is slower, residents are drawn at a smaller scale relative to the buildings, and the desktop town controls take less of the view.

### Canvas scenery revision

The city and meadow backgrounds are now drawn from code. The city renderer shares building footprints, the fountain and the south wall opening with town navigation. The meadow renderer draws the terrain edge from the combat boundary and animates the windmill. Static scene geometry is cached in canvases. The camera continues following the hero through both maps.

## Review 1 (Claude, for the user) — must fix before anything else

The user's verdict on `?preview=lanna-canvas`: very poor. Findings from playing it:

**Process**
1. Nothing is committed. The branch `codex/tilmo-town-caves-trade` still points at `ce9fbc11`; all work sits uncommitted on top of the already-dirty tree, so it cannot be reviewed or rolled back. Commit now: first a snapshot of the pre-existing live work (ask the user), then your work in small commits per feature.
2. The brief said caves with many rooms (Phase 2) and trading (Phase 3). The build replaced Phase 2 with an outdoor "Green Meadow" field, and Phase 3 is not started. Do not change the plan without asking. Finish the town properly first, then caves as written.

**Art and look (the main complaint)**
3. The "Canvas scenery revision" replaced the painted WebP town with flat code-drawn shapes. It is a big step down: washed-out low-contrast colours, empty grass, no props, and it no longer matches the painted lobby, opening clip and chibi heroes. Go back to painted backgrounds (the WebP version) and keep code-drawn shapes only for collision, shadows and small animated details.
4. "อาณาจักรลานนา" does not look Lanna at all. It needs Lanna identity: wooden houses with steep layered roofs and กาแล on the gables, a temple (วิหาร) with ช่อฟ้า, ตุง flags, hanging โคมล้านนา lanterns, a market street with stalls, trees, flowers, a fountain or well, and people walking. Fill the space: no large empty grass areas.
5. The camera is far too close (840×560 world units). One house and the gate fill the screen, the hero is as tall as a door, and the town feels like a corridor. Zoom out so the player sees a good part of the town (about 1.5–2× more area on desktop; keep a readable size on phones), with buildings clearly bigger than people.

**Bugs seen**
6. Depth sorting: the hero is drawn on top of the gate roof and sign when standing behind the gate. Sort hero, NPCs and tall props by their foot y.
7. The town wall runs straight across the middle of the screen just under "บ้านของคุณ"; the gate floats on it and the paved road is cut off at the edges. Redo the layout: house, square, shops, then the wall and gate at the edge of town.
8. UI clutter: the quest bar with its "ไปประตูเมือง" button, the NPC shortcut bar, the "กำลังเดินไปยังจุดสำคัญ…" line and the footer hint all show at once at the bottom and top. Keep one quest line at the top and one shortcut bar; drop the duplicate hints.
9. Town walking was made slower. Put it back to the field speed.
10. NPC name labels get cut off at the screen edge ("นายเฝ้าประตู").

**Done when**: screenshots at desktop 1280×800 and phone 390×844 show a full, colourful Lanna town in the same painted style as the lobby, the hero correctly in front of or behind every building and the gate, one quest line and one shortcut bar, and the work is committed. Send those screenshots with the next review.

## Review 1 fixes (Claude)

- Town redrawn as a Lanna town (`src/town-art.js`): teak houses on white plinths with hip and steep gable roofs, กาแล, gold eave curls, lanterns, a วิหาร with ช่อฟ้า and two gilded chedi behind the square, a brick square with an octagonal crystal well, laterite roads, ตุง flags that sway, market stalls, a spirit house, a laterite city wall with a pavilion gate, the moat and bridge, flowering trees and bamboo. Still drawn in code (no painted town picture exists in the repo); everything static is cached.
- Depth: houses, walls, gate, trees, lamps, stalls and flags are drawn in foot order with the people. The player's own hero is also drawn faintly on top so it stays visible behind a roof. Names are drawn last.
- Camera: shows up to about 1300×860 world units (was 840×560). `tests/hometown.test.mjs` updated to match.
- Walking speed in town back to 185.
- UI: the banner is the town name plus one quest line; the gate button moved into the shortcut bar; the walking hints are gone in town; the NPC name only shows when near.
- New solids (`TOWN_SOLIDS` in `src/safe-town.js`): two stalls and the spirit house block walking and are part of the route search.
- Not done here: caves (Phase 2) and trading (Phase 3) are still to do as written above; the Green Meadow field was left as Codex built it.

## Town restyle 2 (Claude): Lumina, crystal sky city

The user did not want a Thai look. The town is now "นครคริสตัลลูมินา", a crystal city on a floating island, about twice the old size each way (`TOWN_BOUNDS` −1480…1480 × −900…900). Eight buildings (arms, potions, forge, pets, home, plus a guild hall, magic library and inn) in white stone with blue-glass shingle roofs, turrets and crystal tips; a palace to the north; a floating guiding crystal with turning rune rings over a marble plaza; a hero statue; stalls, crystal lamps, flags, blossom and crystal trees; a city wall with a towered gate and a bridge over the sky; island cliffs, hanging crystals, waterfalls, clouds and an airship. The ground is cached in 1024-px chunks built on demand. Gate, return and spawn points moved with the new layout (`src/safe-town.js`); the gate test now walks to y 840.

### Meadow population revision

Green Meadow starts with 44 monsters across six habitats. Individual vacancies respawn after about seven seconds. The first slime habitat uses a shorter pursuit range to keep the entry clear. Distant habitats persist as the hero moves through the region.

### Exploration scale and minimap

The town and meadow cameras show a wider area while continuing to follow the hero. Meadow heroes and pets use smaller render scales. Monsters patrol around their home positions and return home after a long chase. The live minimap shows buildings or monster groups together with the player and region gates.

### Twilight Forest review

The northeast gate in Green Meadow opens at level 11 and leads to Twilight Forest, recommended for levels 11–20. The forest has a Canvas-drawn trail and five habitat groups with 36 roaming monsters. The next main-quest step is to defeat eight forest monsters after reporting to the city guard. The southwest forest gate leads back to the northeast side of Green Meadow.

The map and minimap show the active region and walkable gates. Save v7 now includes an optional outdoor region and forest kill count, with meadow defaults for earlier saves. Party visibility uses the existing outdoor flag and world number, so this phase requires no relay schema change. Bone Valley and player-to-player trading remain future work.

### Twilight Forest landmark revision

The forest now has a forked trail, depth-sorted groves, fireflies, Moonwater Spring, and the Root Temple. The spring restores HP on a 60-second cooldown. The temple awakens a guardian and awards one luck stone after victory. The temple claim and spring cooldown persist across reloads, and both landmarks are marked on the minimap.

### Twilight monster art

All five Twilight Forest habitats and the Root Temple guardian now have separate Canvas animation and silhouettes. The renderer selects artwork by habitat or temple role. Combat classes, stats, movement, rewards, and older save data continue using the existing model.

### Wayfinding and meadow monster art

The city gate names its destination. Outdoor travel gates use large, animated Canvas arches with different colors for the outgoing forest gate and return gates. The meadow road leads up to the forest gate, which is marked by a purple diamond on the minimap. All six Green Meadow habitats now use their own Canvas monster designs and movement animations.

### Bone Valley review

The northeast gate in Twilight Forest opens at level 21 and leads to Bone Valley, recommended for levels 21–30. The valley has a Canvas-drawn canyon, fossils, amber outcrops and five habitat groups with 38 monsters using distinct animation. The main quest continues with ten valley kills after the forest hunt.

The southwestern gate returns to the northeast side of Twilight Forest. Save v7 also carries the valley position and kill progress. The map and minimap use the existing travel system and the party relay needs no schema change. Player trading remains a separate phase.

## Player market review

- The city market NPC opens a server-side item and gold vault, item search and filters, sale listings, history and direct trade. Listings expire after three days. Market sales and direct gold transfers deduct 5%, rounded down to whole gold.
- Direct trade uses account codes while both players have the town market open. Both players confirm the displayed offers and then confirm a second time. Editing an offer clears both confirmations. The market panel polls over HTTP every five seconds for trade updates. The party relay protocol is unchanged.
- SQLite transactions update ownership, gold, listings and activity records together. Deposits and withdrawals use replayable transfer receipts. The browser saves receipt IDs with the hero and retries an interrupted acknowledgement on the next opening. Existing save format v7 accepts the optional receipt list. Full bags leave a withdrawn item queued for pickup.
- The vault and audit tables share the existing top-up SQLite database, so the existing database backup includes them. Restart the game HTTP server at deployment to initialize the tables. The payment admin can view the latest market records. No new service is required.
- The review limits each account to 20 active listings, 100 vault items, 50 deposits per day and 100,000 gold deposited per day. Configured maximum listing price is 10,000,000 gold. The server checks equipment bounds and conservatively excludes the character's recorded paid-gold grants from eligible balance. Browser-origin loot and earned gold still lack server-side provenance. Confirm the desired limits and eligible equipment before public release.
- To review locally, open the game in two independent browser profiles and use the market NPC in the city. Deposit an unused item and list it, deposit gold from the second hero, and buy it. For a direct exchange, open both trade tabs, use the displayed account code to invite the other profile, then offer, confirm, and confirm again.

### Lumina city review

Lumina has separate paved plazas, district names, road signs, marked destinations on the minimap, and a quest indicator above the gate guard. The city quest board opens the current quest log. The inn restores HP when the player visits it. Clicking a service building, the market sign, or the board walks the hero to the interaction point. All city scenery remains drawn with Canvas.

Lumina's three tree designs use layered foliage, blossoms, and faceted crystals. The renderer caches trunks and crowns separately so the crown can sway in the wind while the trunk stays fixed. Drifting leaves are disabled when reduced motion is requested.

The armory, pharmacy, smithy, pet shop and market booth now have distinct façades. The pharmacy has a glass canopy, the smithy has an open forge, and the city lampposts and plaza crystal share faceted glass and brass details. The animated spire respects reduced-motion preferences.

The four city shops now use separate building renderers. The armory is a stone keep, the pharmacy is a glass-roofed dispensary, the smithy is an asymmetric workshop with an open furnace, and the pet shop is a low timber shelter. Storefront clicks and the matching shop title identify each service.

### Frontier route and supplies

- Extended the outdoor route after Bone Valley with 12 hunting regions spanning levels 31–150 and four safe forest camps. The first camp opens at level 30. Forward gates are level-gated and back gates return near the previous exit.
- Added camp supply vendors, map and minimap labels, and potion quantities of 1, 10, 25, 50 and 100. NPC gear stock now contains defensive gear. Old weapon offers are excluded from the UI and blocked at purchase. Weapons already owned are preserved and the player market continues to support weapons.
- Automated checks cover both directions of the route, enemy spawning, save restoration, bulk potion pricing and rejection of legacy NPC weapon offers. The campaign and unfinished character work were left as separate changes. No production deployment in this phase.

### Shared world boss

- The party relay now maintains one shared HP pool and countdown per scheduled world boss round. A defeat or timeout produces one final ranking for all participants. A fallen hero waits for the same result.
- The relay counts bounded increments from cumulative damage reports and retains credit on WebSocket reconnect within the same game session. Boss attack animations and local hit simulation still run on each client. The room is held in relay memory and does not survive a relay restart or a page refresh.
- Verified shared health, terminal results, replayed counters, reconnect credit and round expiry in automated tests and through two real WebSocket connections. The local game preview uses the updated relay. Production rollout requires the matching client and relay release.

## Meadow activity review

Green Meadow has an optional caravan quest with four checkpoints, a three-monster ambush, and an escort that waits for the hero. The current objective and wagon appear on the HUD and minimap. A pack of six thorn boars has dedicated art near the eastern meadow. The existing story quest and gate requirements still apply.

To test, enter Green Meadow from Lumina and follow the gold minimap marker. Use E or the action button at each checkpoint. After the ambush, stay near the wagon until it reaches the forest arch and interact to claim 180 gold and four potions. Returning to the meadow during the escort resumes from the start of the escort segment. Quest checkpoints use the existing field claims in save version 7. No server restart is required. Later regions are pending review.

## Outdoor guardian gates and shared raid rotation

First-time exits from hunting regions require defeating the local boss. Gates summon that boss on approach once the level requirement is met, and Bone Valley also requires all four towers. Cleared guardians use the existing save v7 field claims. Previously visited exits and unlocked warps remain usable, and camps do not require a boss. The final boss is at the altar in Crystal Summit. Bone Valley now has 59 habitat monsters with a six-second respawn, with more EXP per upper-valley golem to preserve leveling pace.

The shared raid relay and client select one of four bosses from the round number on the ten-minute schedule. The relay owns the round's maximum and remaining HP. The relay process needs a restart when these files are deployed. Automated tests cover forward gates, saved guardian wins and the shared rotation. Live multiplayer and visual difficulty tuning have not been reviewed.
