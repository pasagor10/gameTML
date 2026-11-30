# Pink arcade damage numbers

Release `/opt/tilmo/releases/20261123-pink-damage`, stamp `pinkdamage1`. Based on the active cute-monsters release, preserving its art and runtime changes; previous release retained for rollback.

Damage uses bold pink gradients with ivory and dark berry outlines, a short scale-pop, upward drift and fade. Critical hits add a small gold sparkle. Enemy IDs group hits into at most five rows per target; at most forty numbers render per frame. Font size and stack spacing remain steady across camera zoom. Numbers paint after skill effects to remain legible. Continuous-hit aggregation and actual HP loss remain unchanged; individual hit text lasts 0.75 seconds.

108 tests pass, including per-target/global caps, zoom spacing, filtering and no mutation of combat effects. Local actual gameplay and styled preview checked with no browser errors. Public stamped game import and exact damage module contents verified. Static release only; relay stayed active. Preview: output/pink-damage-preview.jpg.

## Critical color and smaller normal hits

Normal hits now use 17px pink text (previously 25px) with proportionally thinner outlines and a 120px width cap. Critical hits use 25px gold-to-orange text, warm dark outlines and the existing gold sparkle. Stack spacing stays unchanged so mixed normal/critical hits remain separate. Focused layout/render tests pass. Static live release: `/opt/tilmo/releases/20261123-damage-crit-colors`, stamp `damagecrit1`; public module matches local contents and relay remains active.
