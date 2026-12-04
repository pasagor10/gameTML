# New-player onboarding fix (auto-onboarding1)

Dashboard evidence (2026-11-23): 56 of 63 tracked browsers paused at stage 1 after under 3 observed minutes with no clear; only 1 browser ever cleared a stage and 2 opened the skill screen.

Cause: a new hero left alone cannot clear stage 1-1. Simulation of an idle novice: 45 kills at ~57 s with ~16/100 HP, the guardian elite kills it, then it keeps dying in farm mode about every 60 s even at Lv.10 (max HP stays 100). 0 of 8 seeds cleared in 5 minutes. AUTO was off by default and novices are never told they have skill points (the level-up toast is suppressed for novices), so points piled up unspent.

Fix:
- AUTO starts on unless the player has saved their own AUTO choice (`tilmo-auto`).
- While the hero is a novice, each level-up spends the point with `Run.autoLearn()`. After choosing a class, points are manual as before.

Result: 8 of 8 simulated new players clear 1-1 in 62-75 s with no deaths and reach stage 3-4 in 5 minutes. 139 tests pass. Browser check on a fresh profile: stage 1-2, Lv.7 after ~80 s with no input, no console errors.

Release: `/opt/tilmo/releases/20261123-auto-onboarding`, stamp `auto-onboarding1`. Built as a focused patch on the active `20261123-six-classes` release (recorded in `/tmp/tilmo-auto-onboarding-base.txt` on the VPS) so other uncommitted work was not shipped. Rollback: point `/opt/tilmo/current` back to `20261123-six-classes`. Static change only; relay untouched.

Watch next: the dashboard's early-pause count and stage-clear count.

## Away = not online, and stats reset (presence1)

"Online" now means at the game screen. A player is away when the tab/app is hidden, the window is not focused, or there has been no touch/mouse/key input for 5 minutes. Away players:
- are not counted in dashboard online, the in-game ranking chip or the "● ออนไลน์อยู่" mark (the relay state carries `away`; it is sent immediately on hide/blur/pagehide, so there is no 45 s lag);
- do not add playtime minutes (`play` pulses) or insight seconds; insight sessions send an `away` action and stop pulsing, so 30 minutes away counts as a pause.

Stats reset: the pre-fix numbers were cleared so the dashboard measures only the new onboarding. `days` (visitors/visits/starts/minutes) and `insights` (sessions, pauses, funnel) restart from 2026-11-23 15:10 (Bangkok). The `seen` list (recent players / ranking) was kept. Backup of the old file: `/var/backups/tilmo/metrics-before-reset-20261123-151013.json` on the VPS.

Release `/opt/tilmo/releases/20261123-presence`, stamp `presence1`, includes the auto-onboarding fix. Rollback: `20261123-auto-onboarding` (recorded in `/tmp/tilmo-presence-base.txt`); the relay must be restarted after a rollback because server files changed. 141 tests pass, including tests/away-presence.test.mjs.

## AUTO counts as present (autopresent1)

The 5-minute no-input rule wrongly marked players watching AUTO farm as away (not online, no playtime, later "paused"). Now a visible, focused game with AUTO on in the field counts as present; the idle rule applies only with AUTO off or in town. Release `/opt/tilmo/releases/20261123-auto-present`, stamp `autopresent1`, built on `20261123-refuge-style` (static only). Rollback: `20261123-refuge-style`.
