# Refuge town

Live: `/opt/tilmo/releases/20261123-safe-town-final`, stamp `safetown2`. Built as a focused patch on the active ranking2 release, preserving other deployed work. Previous active release is recorded on the VPS in `/tmp/tilmo-town-final-base.txt`. A verified online SQLite top-up backup was completed before restarting `tilmo-social.service`; loopback health and public assets verified after activation.

## Playing

Use the refuge button or T to enter/leave. Walk with WASD/arrows or touch drag. Tapping a merchant shortcut walks to that NPC; use the contextual button or E within reach. The town contains gear, potion/buff, enhancement/inventory and pet services. Existing shop costs, stock and equipment apply. The gate and header button return to the prior field position.

Combat, monster movement, XP, gold rewards and field clocks freeze in town. AUTO does not wander or farm there, and a town save does not request offline farming replay. Town location persists through refresh; purchases and the field return position persist too. Map travel and world-boss entry leave the refuge correctly.

## Multiplayer

PartyHub relays a bounded town roster and movement snapshots independently of party membership. PartyLink interpolates town visitors and removes departed/stale peers. The town chat channel is delivered only to clients whose current state is in town; existing world/party chat and rate limits stay available. No fake players are counted as visitors; merchants are named NPCs.

## Files

- src/safe-town.js: shared map geometry, collision, NPC locations and town movement.
- src/town-art.js: cached Canvas village, dynamic hearth, merchants and player rendering.
- src/town-ui.js: contextual interaction, merchant navigation and town controls.
- src/model.js: safe-town lifecycle, combat pause and save restoration.
- server/party.mjs, src/party.js, src/social-ui.js: town presence and chat.

## Validation

126 tests passed, including field pause/no rewards, collision and merchant routes, purchase/save/return behavior, independent strangers, chat isolation, stale cleanup and a real two-WebSocket exchange. Browser checked desktop and 390px mobile; two local characters saw each other, exchanged a local-only town message, walked to merchants, bought a potion, refreshed without losing town/purchase state, and exited/re-entered town. No browser console errors. Production staged model smoke checked restore and field return, and the staged relay checked stranger rosters. Public HTML uses safetown2; production relay is active and responds to loopback health.

Preview: output/safe-town-preview.jpg. Town source checkout also accepts existing v4 and in-development v5 saves; the production patch preserves its existing save-version policy.

## Restyle (refuge1)

Live: `/opt/tilmo/releases/20261123-refuge-style`, stamp `refuge1`, built on `20261123-presence` (recorded in `/tmp/tilmo-refuge-base.txt`; static only, relay untouched). Adds src/refuge.css (forest/brass banner, gold "ผจญภัยต่อ" button, dock with sub-labels and nearest-shop highlight) plus lamp halos, roof tiles and garden texture in town-art.js. The town camera is framed in the band between the banner and the dock (measured from the DOM, zooming out up to 40%) and clamped to the village walls so nothing sits under the banner. Phones: banner sits beside the party/ranking chips, the hint clears the chat button and uses touch wording.
