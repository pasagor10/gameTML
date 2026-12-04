# Party invites from the online list / search

Party panel → "ชวนผู้เล่นที่ออนไลน์": lists players at the screen right now (state not `away`, updated within 45 s —
same rule as `onlineKeys` in `server/metrics.mjs`), sorted by level, max 30, with a name search. Tap **เชิญ**.
The invited player sees a card (เข้าร่วม / ไม่ตอนนี้) for 60 s; accepting joins the inviter's party.

Relay messages (`server/party.mjs`):
- `{t:'who', q}` → `{t:'who', q, list:[{id,name,job,lv,stage,hard,town,raid,mate,full}]}` — only the connection id and
  public hero state the relay already shares; no IPs, codes or other ids. Max 1 per second (`whoError: rate`;
  the client retries the latest query once).
- `{t:'invite', to}` → target gets `{t:'invite', from, name, job, lv, size, ttl}`, sender `{t:'invited'}` or
  `{t:'inviteError', why: offline|already|rate|full|unavailable}`. Inviting without a party creates one.
  Limits: burst 3 then 1 per 10 s per sender, the same target once per 30 s, ≤5 pending invites per target.
- `{t:'inviteReply', from, ok}` → joins the inviter's party (the code is never sent to the invitee);
  decline notifies the inviter; expired/unknown invites get `error: expired`.

Client: `PartyLink.who/invite/answer/pendingInvites` (`src/party.js`), UI in `renderParty` and `#inviteCard`
(`src/game.js`, `style.css`). Tests in `tests/party.test.mjs`. Needs a `tilmo-social` restart on deploy (server change).
