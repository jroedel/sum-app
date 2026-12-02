# sum-app documentation

What the app does, decided before it is built. The order is the order of
dependency: each document builds only on the ones before it.

The starting point was the branch's brainstorm, photographed in
[`whiteboard-2026-11-18.jpg`](whiteboard-2026-11-18.jpg) and transcribed in
[01](01-overview.md).

| Doc | What it decides | Status |
|---|---|---|
| **Foundation** | | |
| [01 Overview](01-overview.md) | What SUM is, who uses the app, what is in and out of the MVP | outline |
| [02 Architecture](02-architecture.md) | Installable web app, Go server in Germany, latency, notifications | drafting |
| **People** (MVP) | | |
| [03 Accounts and access](03-accounts-and-access.md) | Sign-in by texted code (email as backup), newcomers and members, the secretary | drafting |
| [04 Roster and life groups](04-roster-and-life-groups.md) | Self-maintained profiles, life groups, contact details | drafting |
| **Operations** (MVP) | | |
| [05 Apartment schedule](05-apartment-schedule.md) | Who is at the apartment, and when | outline |
| [06 Dues](06-dues.md) | $60 a semester, paid only through drop-in forms | drafting |
| **Content** (MVP) | | |
| [07 Home, pages and menu](07-pages-and-menu.md) | The home page in code; editable pages; the menu | drafting |
| **Engagement** (MVP) | | |
| [08 Daily game](08-daily-game.md) | A reason to open the app every day | outline |
| **Procedures** (partly MVP, to decide) | | |
| [09 Checklists and milestones](09-checklists-and-milestones.md) | Life group semesters, events, personal milestones, the leadership path; deadlines and reminders | drafting |
| **Integrations** | | |
| [12 Forms](12-forms.md) | Forms through drop-in forms, and what it would need to gain | drafting |
| **Delivery** | | |
| [13 CI and CD](13-ci-cd.md) | Checks, push-to-deploy, superseding a deploy, secrets and the vault | drafting |
| **For the mock-up** | | |
| [14 Stories, flows and the site map](14-stories-flows-and-site-map.md) | What each person wants to do, the steps they take, the screens, and the first mock-up | drafting |
| [The mock-ups](prototype/README.md) | Clickable screens at [app.sumatx.us/prototype](https://app.sumatx.us/prototype/), with invented content | building |
| **For review** | | |
| [15 Decisions for review](15-decisions-for-review.md) | The working decisions of 2026-11-22 across 01–10, and the pressure points for the stakeholders | for review |
| **Look and voice** | | |
| [10 Design](10-design.md) | Brand, colour, type, layout, voice | drafting |
| **Later** | | |
| [11 Later](11-later.md) | Everything on the board that is not in the MVP | outline |

Status is one of **outline** (headings and what is known), **drafting**
(being worked through), or **agreed** (the branch has signed off). Doc 15 is
**for review**: decisions made to build from, waiting on the stakeholders.
