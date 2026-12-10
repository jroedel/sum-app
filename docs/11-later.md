# 11 — Later

Everything on the board that is not in the MVP. Each item has a line on what
it is and what the MVP must not block. Kept here so the MVP documents do not
grow into them.

| Item | What it is | What the MVP must not block |
|---|---|---|
| Meeting scheduling | ? | Life group meeting times in [04](04-roster-and-life-groups.md) |
| LG coordination | ? Possibly the life group semester checklist in [09](09-checklists-and-milestones.md) | |
| Alumni functionality | Alumni as users. Alumni who mentor a life group can already sign in in the MVP ([03](03-accounts-and-access.md)) | Widening that account to everything else alumni might do |
| Leadership roles | Core team positions in the app. The secretary is already in the MVP ([03](03-accounts-and-access.md)) | Adding more core team roles without changing how roles work |
| Native applications | App store apps | The web app working well when installed |
| Passkeys | Decided 2026-12-02 for after the MVP. Signing in with Face ID or a fingerprint instead of a code: the app offers to save one after a man signs in with a code, and the code becomes the way in on a new phone or after losing one. A passkey lives in iCloud Keychain or Google Password Manager, so it works both in the installed app and in Safari. Costs a Go WebAuthn library, a table of saved passkeys, and a list where a man removes a lost device's | **The domain is decided first.** A passkey is tied to one domain (`sumatx.us` or `app.sumatx.us`) for good, and moving breaks every saved one. An account's ID never being its phone or email, so a passkey can belong to the account ([03](03-accounts-and-access.md)) |
| Event sign-ups | Through drop-in forms ([12](12-forms.md)); tied to events later | Events from [09](09-checklists-and-milestones.md) |
| Evaluations | Proposed 2026-11-22: a short evaluation generated automatically after each event, answered in about 30 seconds. Its questions are phrased to bring constructive feedback and not to feel personal. It can be answered anonymously or not. The core team gets the statistics and the feedback on the docket for its next meeting. It never scores a man ([09](09-checklists-and-milestones.md), "A leadership path") | Events from [09](09-checklists-and-milestones.md), so each event has something to evaluate |
| Voting | ? | |
| COG | ? | |
| Song media and streaming | Chords, recordings, video recordings for learning a song on guitar, and guitar tabs, and playing songs in the app. Recordings and video could be on YouTube or on the app's server Middle-term and very important: music is a large part of how the branch passes on its values and ideals | Songs as pages in [07](07-pages-and-menu.md): the lyrics come first and open fast, on a page that can later hold chords, tabs, audio and video |
| Photo database | A central place for photos of the branch's events. The branch means to book a photographer for every event, and has no central place for the photos today | Events in [09](09-checklists-and-milestones.md), so that a photo can belong to an event |
| Apartment display | A screen in the apartment that shows the schedule from [05](05-apartment-schedule.md) | The schedule kept in the database in a form a screen can read |
| Checklists and milestones | Life group semesters, events, personal milestones | See [09](09-checklists-and-milestones.md) |

## Open questions

- What "COG" stands for.
- Whether song recordings and video live on YouTube or on the app's own server.
  On the server, the app would need a way to upload them, and the server is in
  Germany while video is heavy. Whose recordings the branch may put in the app
  is also open.
- For the photo database: who uploads, who may see the photos, whether members
  consent to being shown, and whether booking a photographer is a step in each
  event's checklist ([09](09-checklists-and-milestones.md)).
- What meeting scheduling, LG coordination and voting each mean.
- Whether the evaluation above is what the board meant by "evaluations", what
  its questions are, and whether the person answering chooses to be anonymous
  or the branch sets it for each form.
