# Contact the dev team (player feedback)

Players open "✉ ติดต่อทีมพัฒนา" from the pause menu or the character lobby, pick a kind (บั๊ก / อยากให้เพิ่ม / ปรับความยาก / หน้าจอใช้งานยาก / อื่น ๆ), write up to 1,000 characters and optionally a contact (LINE / Facebook / email). Class, level, stage, area (battle/town/menu/lobby), device type and release stamp are attached; no save data.

- API: `POST /api/topup/feedback` (same-origin; 8 per IP per hour, 3 per browser per 10 minutes), `GET /api/topup/feedback/summary` (public counts only, no text). Admin: `GET /api/topup/admin/feedback`, `POST /api/topup/admin/feedback/FB-XXXXXXXX` with `{status:new|seen|planned|done, note}`. Paths sit under /api/topup because nginx already forwards it and the admin cookie is scoped there; no nginx change.
- Admin inbox: `/feedback-admin.html`, same password/session as `/topup/admin` (`topupAdminCheck`).
- Storage: `feedback.json` next to METRICS_PATH (production `/var/lib/tilmo/feedback.json`), newest 2,000 kept, browser id stored only as a salted hash.
- Dashboard: "ผู้เล่นอยากให้ปรับอะไร?" card with unread / 7-day / per-kind counts and a link to the inbox.
- Files: server/feedback.mjs, src/feedback.js, src/feedback.css, feedback-admin.html, src/feedback-admin.js, src/feedback-admin.css, src/dashboard-feedback.js; tests/feedback.test.mjs.

Live: `/opt/tilmo/releases/20261123-feedback`, stamp `feedback1`, built on `20261123-auto-present` (recorded in `/tmp/tilmo-feedback-base.txt`). Relay restarted after backing up `/var/backups/tilmo/topup-before-feedback-20261123-162517.sqlite` and `metrics-before-feedback-20261123-162517.json`. Verified live: summary 200 with zero items, admin list 401 without login, foreign origin 403, too-short message 400, pause-menu dialog opens, dashboard card renders, no console errors. No test message was sent to production. Rollback: point `/opt/tilmo/current` at `20261123-auto-present` and restart `tilmo-social`.
