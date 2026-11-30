# TILMO deployment

Deployed 2026-11-23 to the TML VPS, root@157.85.96.64.

- Public hostname: https://tilmo.pikad.online/
- Static release: /opt/tilmo/releases/20261123-lobby-characters
- Active symlink: /opt/tilmo/current
- Nginx: /etc/nginx/sites-available/tilmo
- No Node service or database required; game progress is browser localStorage.
- TML service and configuration remain independent.

Validation: npm run check and all 57 tests passed; origin index, src/game.js and style.css return HTTP 200. nginx -t passes; tml-game remains active.

Public HTTPS now returns 200. Certificate issued for tilmo.pikad.online with automatic renewal. Nginx serves both HTTP and HTTPS to support the current Cloudflare origin mode. Manifest uses application/manifest+json; service worker and live files use no-cache/no-store headers. PWA support follows TML: standalone launch, Apple touch icon, maskable icon, manual iOS guidance and navigation-only offline fallback. Game assets and saves are never cached by the service worker. All 60 tests pass. Browser verified the logo and install guidance on the live domain; physical iOS/Android installation remains a device check.

Future releases: upload index.html, style.css, sprite-lab.html, manifest.webmanifest, sw.js, offline.html, src/ and assets/ to a new timestamped release directory, then update /opt/tilmo/current. Preserve old releases for rollback. Do not upload .git, output/ or references/.

## Party relay (v0.27+)

Party play needs a small Node process (no npm dependencies) that relays presence over WebSocket. Game saves still stay in the browser.

1. Upload `server/` next to the static release, e.g. `/opt/tilmo/current/server/`.
2. systemd unit `/etc/systemd/system/tilmo-party.service`:

   ```ini
   [Unit]
   Description=TILMO party relay
   After=network.target

   [Service]
   ExecStart=/usr/bin/node /opt/tilmo/current/server/party-server.mjs
   Environment=PARTY_PORT=5191
   Restart=always
   User=www-data

   [Install]
   WantedBy=multi-user.target
   ```

   Then `systemctl daemon-reload && systemctl enable --now tilmo-party`.
3. In `/etc/nginx/sites-available/tilmo`, inside both server blocks:

   ```nginx
   location /ws {
     proxy_pass http://127.0.0.1:5191;
     proxy_http_version 1.1;
     proxy_set_header Upgrade $http_upgrade;
     proxy_set_header Connection "upgrade";
     proxy_read_timeout 120s;
   }
   ```

   Then `nginx -t && systemctl reload nginx`. Cloudflare passes WebSockets through by default.
4. Check: `curl http://127.0.0.1:5191` returns `tilmo party ok`; in the game, Party → create shows a 6-character code.

Without the relay the game still runs; the party panel only shows that it cannot connect.

## Prevent mixed browser/CDN releases

Before activating a staged release, run `python3 tools/stamp-release.py /path/to/release UNIQUE_RELEASE_ID`. This versions all HTML entry assets and every transitive JavaScript import, including nested model and art modules. Versioning only game.js leaves cached model.js active and can crash gameplay with missing methods (observed: `run.canJoinRaid is not a function`). Never stamp the source checkout.

2026-11-23 recovery: `/opt/tilmo/releases/20261123-cache-fix`, version `cachefix1`. Verified live resume, movement, advancing game clock and inventory with no browser errors. Existing local saves are preserved.

2026-11-23 world boss loot / party invites / calm music: `/opt/tilmo/releases/20261123-raid-party-music`, stamp `raidparty1`, copied from `20261123-feedback` with only the changed files uploaded (src/loot.js, raid.js, model.js, party.js, game.js, sound.js, style.css, server/party.mjs, assets/music/CREDITS.md). `tilmo-social` restarted after backing up topup.sqlite and metrics.json to `/var/lib/private/tilmo/backup-20261123-raidparty/`. Verified: stamped entry and imports return 200, live relay answers `who`/`invite`, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261123-feedback` and restart `tilmo-social`.

2026-11-23 softer combat sounds: `/opt/tilmo/releases/20261123-soft-sfx`, stamp `softsfx1`, copied from `20261123-raid-party-music` with only `src/sound.js` uploaded (monster death "ฟุ้บ" instead of the recorded groan, hit "ป๊อก", softer SFX bus). Static only, relay not restarted. `hit-sounds.html` (sound picker) is a local tool and was not deployed. Verified the live page loads `sound.js?v=softsfx1`, no `die*.mp3` requests, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261123-raid-party-music`.

2026-11-23 quieter effects: `/opt/tilmo/releases/20261123-sfx-quiet`, stamp `sfxquiet1`, from `20261123-soft-sfx` with only `src/sound.js` (SFX_LEVEL 0.5). Static only, relay not restarted. Verified live loads `sound.js?v=sfxquiet1`, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261123-soft-sfx`.

2026-11-23 big-fight sound budget: `/opt/tilmo/releases/20261123-sfx-limit`, stamp `sfxlimit1`, from `20261123-sfx-quiet` with `src/sound.js` and new `src/sfx-limit.js`. Static only, relay not restarted. Verified both load with the new stamp and no browser errors. Rollback: point `/opt/tilmo/current` back to `20261123-sfx-quiet`.

2026-11-24 boss sound: `/opt/tilmo/releases/20261124-boss-drum`, stamp `bossdrum1`, from `20261123-sfx-limit` with only `src/sound.js` (war-drum boss entrance instead of the slowed roar recording). Static only, relay not restarted. Verified the new stamp loads, no `roar*.mp3` requests, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261123-sfx-limit`.

2026-11-24 phone HUD overlap: `/opt/tilmo/releases/20261124-hud-fix`, stamp `hudfix1`, from `20261124-boss-drum` with only a phone-width block appended to the live `style.css` (stage plate moved left of the party/rank/world-boss chips, chips fixed at 104px). Static only, relay not restarted. Verified live at 390px: plate and chips no longer overlap, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261124-boss-drum`.

2026-11-24 no-scroll phone screens: `/opt/tilmo/releases/20261124-no-scroll`, stamp `noscroll1`, from `20261124-hud-fix` with `src/game.js`, `style.css`, `topup.html`, `src/topup.js`, `src/payment.css` (commit cd7bc379: long lists page instead of scrolling, character/bag tabs, armory per class, three-step top-up on phones, compact stage plate, chat above joystick). Static only, relay not restarted. Verified live loads `style.css?v=noscroll1`, bag pages at 390x660, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261124-hud-fix`.

2026-11-24 skill-point reminder above skill slots: `/opt/tilmo/releases/20261124-skill-hint`, stamp `skillhint1`, from `20261124-no-scroll` with `index.html` and `style.css` (commit 2d76071d). Static only. Verified live loads `style.css?v=skillhint1` and the reminder sits in the skill column; at 390px its pulse still clips the right edge (fixed in 884b5427, pending deploy). Rollback: point `/opt/tilmo/current` back to `20261124-no-scroll`.

2026-11-24 high-level phone HUD: `/opt/tilmo/releases/20261124-highlvl-hud`, stamp `highlvl1`, from `20261124-skill-hint` with only `style.css` (commits 884b5427 and 37eba874: skill-point reminder pulses from its right edge, phone boss damage board under the right-hand chips, phone toasts below the top HUD). Static only. Verified live loads `style.css?v=highlvl1`, reminder right edge 382px of 390, no browser errors. Lv.100/150 eight-slot layout checked locally at 360/390px and 800x600. Rollback: point `/opt/tilmo/current` back to `20261124-skill-hint`.

2026-11-24 iPhone safe-area HUD: `/opt/tilmo/releases/20261124-safearea`, stamp `safearea1`, from `20261124-highlvl-hud` with only `style.css` (commit c74c239d: on phones, skill slots, joystick, chat, party HUD and refuge dock rise with `env(safe-area-inset-bottom)` so they clear the home-indicator action bar; the world-boss board shows top 3 plus your own row; toasts drop to 58% while the board is open). Static only. Verified live loads `style.css?v=safearea1` with no browser errors. Rollback: point `/opt/tilmo/current` back to `20261124-highlvl-hud`.

2026-11-24 no zoom + screen awake: `/opt/tilmo/releases/20261124-nozoom`, stamp `nozoom1`, from `20261124-safearea` with `style.css`, new `src/device.js`, and `index.html` patched in the release (viewport `maximum-scale=1,user-scalable=no`, `device.js` script tag) (commit f26658cc: pinch, double-tap and ctrl/cmd zoom blocked; Screen Wake Lock held while `data-screen=playing` and released on pause, lobby or a hidden tab). Static only. Verified live loads `device.js?v=nozoom1`, the new viewport and `touch-action:manipulation`, ctrl+wheel blocked, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261124-safearea`.

2026-11-24 skill cards v2: `/opt/tilmo/releases/20261124-skillcards`, stamp `skillcards1`, from `20261124-nozoom` with `style.css` and `src/game.js` (commit eb4b6ca4: tier-coloured skill cards, level pips, MAX badge, lock overlay with unlock level, slotted check mark, themed + button, section headers with icons, pager never ends a page on a lone header). Static only. Live game.js matched local apart from these changes before copying. Verified live loads `skillcards1`, the skill page renders 22 tier cards and 5 headers, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261124-nozoom`.

2026-11-24 toon skill icons + skill page phase 3: `/opt/tilmo/releases/20261124-toonskills`, stamp `toonskills1`, from `20261124-skillcards`. Built from the live files plus only commits efc6ccb0, 1108aae9 and 404ec10a (live `game.js` + phase 3 patch, live `style.css` + the three appended blocks, committed `src/skill-art.js`, new `src/skill-icons.js`) so the in-progress drunkard class in the worktree was not shipped. Cartoon SVG icons for every skill, one-row slot bar, compact hint and tier detail cards, desktop two-column skill page, symbol icon for titanbody/warlord. Static only. Verified live: 22/22 skill cards and both HUD slots use the SVG icons, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261124-skillcards`.

2026-11-24 cutout knight: `/opt/tilmo/releases/20261124-cutout-knight`, stamp `cutoutknight1`, from `20261124-toonskills` with new `src/cutout.js`, new `assets/sprites/heroes/cutout-knight/`, and the live `src/toon.js` and `src/game.js` patched with only the knight hunks (commits 5c06afd4, 5136d2b8, 08020432: knight drawn as a posed cutout rig in a bear-ear onesie hood; class cards and lobby redraw once its parts load). Static only, relay not restarted. Verified live loads `cutoutknight1`, the rig and SVG parts return 200, the knight shows the new look in play and in the HUD avatar, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261124-toonskills`.

2026-11-24 knight walk + attack: `/opt/tilmo/releases/20261124-knight-moves2`, stamp `knightmoves2`, from `20261124-cutout-knight` with committed `src/cutout.js` and the live `src/toon.js`, `src/art.js`, `src/game.js` patched with only the swing and portrait hunks (commits 41b72374, e42ff60b, a002a8fa: chibi stepping walk; basic attack alternates overhead chop and rising cut with a wind-up, lunge and blade trail; HUD portrait repaints once the knight's parts load). Briefly live as `20261124-knight-moves` (stamp `knightmoves1`) before the portrait fix. Static only. Verified live loads `knightmoves2`, the knight swings with its trail and the HUD portrait shows the hood, no browser errors. Rollback: point `/opt/tilmo/current` back to `20261124-cutout-knight`.

2026-11-24 knight skill moves: `/opt/tilmo/releases/20261124-skill-moves`, stamp `skillmoves1`, from `20261124-knight-moves2` with committed `src/cutout.js` and the live `src/model.js` patched with only the skill-pose hunk (commit 5f1d2958: the skill pose names its skill; each knight skill has its own move and effect: spins with rings, flying crescent, sky-pointing judgement, dash with speed lines, ground stab with shockwave, overhead twirl, leaping two-handed chop, giant rising cut). Static only. Verified live loads `skillmoves1` with no browser errors and the knight's whirl plays in game. Rollback: point `/opt/tilmo/current` back to `20261124-knight-moves2`.

2026-11-24 character creator: `/opt/tilmo/releases/20261124-creator`, stamp `creator1`, from `20261124-skill-moves` with commits 07e6452b, 78ebba61, 4146a06d, 108a1aa9 and 51725892 applied by hand (stamps stripped, edits applied, re-stamped): quick walk, elbows, knees/ankles and human walk, chibi character creator (hair, eyes, mouth, skin, 3 outfits, restyle button in the lobby; novices and knights draw from the look), rig and part pictures fetched with the release stamp. Also passes `look` in the live `src/town-art.js`. `server/party.mjs` relays `look`, so `tilmo-social` was restarted after backing up topup.sqlite, metrics.json and restore-codes.json to `/var/lib/private/tilmo/backup-20261124-creator/`. Tests: same 2 failures as the live release (level-up pause, raid fall), new look tests pass. Verified: entry loads `game.js?v=creator1`, new modules and SVGs return 200, the creator renders all 15 thumbnails from `rig.json?v=creator1` on the live site, relay restarted active. Rollback: point `/opt/tilmo/current` back to `20261124-skill-moves` and restart `tilmo-social`.

2026-11-25 creator entry + hatless outfits: `/opt/tilmo/releases/20261125-creator3`, stamp `creator3`, from the built-but-never-live `20261124-creator2` (commit 7a5a11b1: the creator opens on a first visit and from a pause-menu button) plus commit b87e4aaa copied in (its six files matched the release before the change): every outfit is hatless (onesie, tunic, vest); saved bear-hood heroes become the onesie and cat-hood heroes the vest. Static only, server code identical to live, relay not restarted. Tests: same 2 failures as before (level-up pause, raid fall), plus topup needing `node:sqlite` locally. Verified locally that the pause button opens the creator with 3 outfits, and live serves `creator3`, the onesie list and `vest.svg`. Rollback: point `/opt/tilmo/current` back to `20261124-creator`.

2026-11-25 chibi classes: `/opt/tilmo/releases/20261125-chibi`, stamp `chibi1`, from `20261125-creator3` with commit f0aac8ad: committed `src/cutout.js` and `assets/sprites/heroes/cutout-knight/` copied in (they matched the release before the change), and the live `src/toon.js` patched with only the `CUTOUT_JOBS` line (the live file differs from the repo elsewhere). Every class except the drunkard is drawn by the chibi rig in the player's look with a class outfit (knight plate, mage/cleric robes, gunner coat, archer quiver, assassin sash); ranged classes aim; hair has shading, gloss and a forehead shadow; the face turns with the body. Static only, server code identical, relay not restarted. Tests: the same 2 known failures plus topup needing `node:sqlite` locally. Verified live loads `game.js?v=chibi1`, the rig and its pictures load (cutoutReady true), `robe.svg` returns 200, no failed requests or console errors. Rollback: point `/opt/tilmo/current` back to `20261125-creator3`.

2026-11-25 Chibi Maker page: https://tilmo.pikad.online/chibi/ serves the standalone character maker (repo `/Users/pasagor_dev/Desktop/kaykk/chibi-maker`, commit cd17c6b) from `/opt/chibi/current` -> `/opt/chibi/releases/<date>-<commit>`, separate from the game releases so a game deploy never replaces it. nginx (`/etc/nginx/sites-enabled/tilmo`, both servers) gained `location = /chibi` (302 to `/chibi/`) and `location ^~ /chibi/ { alias /opt/chibi/current/; no-cache }`; the old config is backed up as `/root/nginx-tilmo.backup-<timestamp>`, `nginx -t` passed and nginx was reloaded. Verified: `/chibi/` and its rig return 200, the creator shows 7 class chips and 15 thumbnails, no console errors, and the game at `/` still returns 200. Update: rsync the repo (without .git and tests) to a new release folder and switch `/opt/chibi/current`. Remove: delete the two nginx locations and reload.

2026-11-25 painted knight: `/opt/tilmo/releases/20261125-painted-knight`, stamp `paintedknight1`, from `20261125-chibi` with commit 39b63f99: new `src/painted-knight.js` and `assets/sprites/heroes/painted-knight/` (21 WebP pictures), `src/cutout.js` exports `poseRaw`, `smear` and `effect`, and the live `src/toon.js` and `src/game.js` patched with only the knight hunks (stamps stripped, edits applied, re-stamped). The knight class is drawn from the painted V8 parts in one blue look; a knight's custom hair, face and skin are kept in the save but not drawn. If a picture fails to load the cutout knight is drawn instead. Other classes unchanged. Static only, server code identical, relay not restarted. Tests: 167 of 167 pass in the worktree. Verified before the switch on a local copy of the release: live combat against slimes, HUD portrait, no console errors. Verified live: entry and imports load `paintedknight1`, all 21 pictures return 200, lobby shows the painted knight beside the unchanged mage and gunner, no failed requests or console errors, `/chibi/` and `/topup` still 200. Not checked on a physical phone. Rollback: point `/opt/tilmo/current` back to `20261125-chibi`.

2026-11-27 daily opening clip: `/opt/tilmo/releases/20261127-opening-daily`, stamp `openingdaily1`, from `20261127-frontier-lobby` with the live `src/game.js` and `style.css` patched with only the opening hunks (stamps stripped, edits applied, re-stamped). Pressing Play shows the prologue clip full screen with a skip button once per day (`tilmo-opening-day` in localStorage), for new and returning heroes; area music is silent while it plays; a missing clip goes straight into the game. "ดูบทนำ" keeps the boxed player with controls. Static only, relay not restarted. Tests: 176 of 176 pass locally. Verified live: entry loads `game.js?v=openingdaily1`, no old-stamp or failed requests, no console errors, `/chibi/`, `/topup` and the clip return 200. Not checked on a physical phone. Rollback: point `/opt/tilmo/current` back to `20261127-frontier-lobby`.

2026-11-27 chibi knight + bow: `/opt/tilmo/releases/20261127-chibi-knight`, stamp `chibiknight1`, from `20261127-opening-daily` with the live `src/toon.js` (the knight is drawn by the chibi cutout rig like every other class; the painted V8 knight is no longer drawn, its pictures still load) and the live `src/cutout.js` (the archer's bow is mirrored so its limbs bend toward the target). Static only, relay not restarted. Tests: 176 of 176 pass locally. Verified live: 173 modules load `chibiknight1`, no old-stamp or failed requests, no console errors, `/chibi/`, `/topup` and the prologue clip return 200. Not checked on a physical phone. Rollback: point `/opt/tilmo/current` back to `20261127-opening-daily`.

2026-11-30 silent opening clip: `/opt/tilmo/releases/20261130-silent-opening`, from `20261128-daily-duel` with the audio track stripped from `assets/story/prologue.mp4` (video stream copied, not re-encoded) and the live `index.html` and `src/game.js` patched with only the prologue hunks: the `<video>` is `muted`, its source is `prologue.mp4?v=silent1`, and `showPrologue` always plays muted (it used to unmute first). Stamps unchanged (live files are served no-store). Static only, relay not restarted. Verified live: the page serves the muted tag, the clip returns 200 with a video stream only, `/chibi/` and `/topup` return 200. Not checked on a physical phone. Rollback: point `/opt/tilmo/current` back to `20261128-daily-duel`.

2026-11-30 click to walk: `/opt/tilmo/releases/20261130-click-walk`, from `20261130-silent-opening` with the live `src/game.js` and `index.html` patched with only the click-to-walk hunks. A short click or tap on the ground (under 14 px of movement, under 450 ms) walks the hero there, in the field and in the town (the town uses its existing `townGoal`); a gold ring marks the spot. Dragging or a key takes over, AUTO resumes on arrival, and a goal the hero cannot reach is dropped after its expected travel time. The footer hint now mentions clicking. Stamps unchanged (no-store). Static only, relay not restarted. Tests on the patched release: 109 pass, 7 fail, the same 7 as the unpatched live release. Verified on a local copy of the release: the hero walks to the clicked spot and stops. Verified live: the new hint and `walkTo` are served, no failed requests or console errors, `/chibi/`, `/topup` and the clip return 200. Not checked on a physical phone. Rollback: point `/opt/tilmo/current` back to `20261130-silent-opening`.

2026-11-30 hold to walk (mouse): `/opt/tilmo/releases/20261130-hold-walk`, from `20261130-click-walk` with the live `src/game.js` patched with only the hold-walk hunks. With a mouse, holding the left button keeps the hero walking toward the cursor every frame (PC MMO style); letting go walks on to where the cursor was; the cursor over the hero stops it; other buttons do nothing. Touch keeps the drag stick and tap. Stamps unchanged (no-store). Static only, relay not restarted. Tests on the patched release: 109 pass, the same 7 known failures. Verified on a local copy of the release (browser pane hidden, so at a reduced frame rate): the hero turned with the held cursor and kept going after release. Verified live: `holdWalk` is served, no failed requests or console errors, `/chibi/`, `/topup` and the clip return 200. Not checked with a physical mouse by a person. Rollback: point `/opt/tilmo/current` back to `20261130-click-walk`.

2026-11-30 hometown + Lumina town + drunkard: `/opt/tilmo/releases/20261130-lumina-town`, stamp `lumina1`. First full-branch release: built from `git archive` of branch `codex/tilmo-town-caves-trade` at 21c9117b (without `output/`, `references/`, `hit-sounds.html`), stamped with `tools/stamp-release.py`, and rsynced over a copy of `20261130-hold-walk`. Before building, the live release was diffed against the branch with stamps stripped: nothing existed only on live. Ships Codex phase 1 (start at home in the town, main quest `src/quests.js`, gate route screen, save migration so old heroes start in town), the Lumina crystal city (`src/town-art.js`, twice the old size, zoomed out; click or tap a person to walk over and talk), the Green Meadow field, and the drunkard class (selectable). `server/party.mjs` (drunkard job, `meadow` presence) and `server/metrics.mjs` changed, so `tilmo-social` was restarted after backing up topup.sqlite, metrics.json and restore-codes.json to `/var/lib/private/tilmo/backup-20261130-lumina/`. Tests: 195 of 195 pass in the worktree. Verified on a local copy of the release: an old Lv.2 save loads in front of home with level and gold kept, 178 modules load `lumina1`, no console errors. Verified live: entry, new modules, `/chibi/`, `/topup`, `/api/ranking` and the clip return 200; a new hero goes through the creator into Lumina, no old-stamp requests and no console errors. Not checked on a physical phone. Rollback: point `/opt/tilmo/current` back to `20261130-hold-walk` and restart `tilmo-social` (not tested: saves written by this release are version 7, and whether the old release reads them back was not checked).
