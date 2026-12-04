# Player pause / retention analysis

Live dashboard: https://tilmo.pikad.online/dashboard. Release `/opt/tilmo/releases/20261123-player-insights-v2`, stamp `insights2`. Previous release preserved in `/tmp/tilmo-insights-base.txt`. Existing live files were compared to the source baseline before replacement; game integration was applied as a focused patch to preserve save fixes, restore codes, town and other deployed features.

## What the dashboard can establish

The original telemetry had visitor/start/playtime totals and last-seen name+class records, but no failure or exit-event history. Name+class records merge duplicate display names, so the old last-stage distribution is explicitly contextual and is never used as a count of unique people quitting.

The new section groups coarse first-party events by hashed browser/session identifiers. A browser with no new event for 30 minutes is labelled paused, not permanently churned. Its latest session is used, so returning in another session clears a stale pause classification. Evidence categories: three same-stage losses near the end; less than three observed minutes with no clear; at least five unused skill points; ten foreground battle minutes without a clear/level; a reported error near the end. Categories can overlap and are correlations, not stated player motivations.

Town time and offline farming replay are excluded from stalled-combat measurements. Next-calendar-day retention uses Bangkok days and waits until that following day has fully completed. Immature cohorts show pending/null, never a fabricated 0%.

## Collection and privacy

src/play-insights.js sends small batches of allowlisted model events and visible-session pulses. UI state changes measure shop/skill openings. Visibility/pagehide and frame-error signals are coarse flags. No chat text, display name, raw error message, account data or save contents are sent by this feature. Visitor/session inputs are hashed on the server; dashboard analysis returns aggregate counts only. Existing display-name lists remain as before. Telemetry is browser-reported and approximate; it starts with the update, cannot reconstruct old causes, and requires players to reload to send it.

server/player-insights.mjs caps retained sessions and per-stage counters, retains up to 90 days, and supplies signals/recommendations rather than an invented diagnosis. New state persists alongside existing metrics.json aggregates. Existing playtime is not double-counted by the new pulse stream.

## Validation and deployment

134 tests pass, including pause thresholds, returning browsers, loss-streak reset, town-time exclusion, mature Bangkok cohorts, cross-midnight activity, persistence/legacy counts, bounded input and identifier privacy. Local browser gameplay produced a session and skill-open milestone in the dashboard. Public browser verified the shipped analyzer receiving its first real session, honest pending retention, new milestone counts, legacy cautions and desktop/mobile layout without console errors.

A verified SQLite top-up backup and `/var/backups/tilmo/metrics-before-insights-20261123.json` were created before the relay restart. Legacy metrics loaded successfully in the staged implementation. Public API retains old aggregates and now includes insights; relay health is active. v2 was a static wording correction to explain the name+class limitation; backend stayed running. Screenshot: output/player-insights-live.jpg.
