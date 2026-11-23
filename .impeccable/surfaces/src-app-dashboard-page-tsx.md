---
version: 1
slug: "src-app-dashboard-page-tsx"
primary_target: "src/app/dashboard/page.tsx"
related_targets: ["src/app/dashboard/try/page.tsx","src/app/dashboard/settings/page.tsx"]
---

Scope: owner app shell + Inbox, Try it, Settings pages (/dashboard, /dashboard/try, /dashboard/settings); /admin shares the shell. Mode: Operate.
Audience: busy salon owner, phone and computer equally. Task: see what needs them, read chats, test the AI, edit salon facts.
Craft bar: GlossGenius (chosen by Sabuhi 2026-11-22): soft, simple, phone-friendly.

## Direction contract
THESIS: The category standard, done cleanly: a business app the owner already knows how to use. Refuses the one long scrolling page with every setting at equal weight.
OWN-WORLD: White work area, light zinc side menu, near-black ink, one violet accent (#7c3aed family) for the main action, active nav and "Needs you". Geist type, rounded-xl surfaces, hairline zinc borders, soft offset shadows only on raised items.
STORY: Owner opens the app, sees at once whether anything needs them, opens that chat, marks it done; tests the AI in Try it; edits facts in Settings.
FIRST VIEWPORT: Desktop: 240px zinc side menu (brand, Inbox, Try it, Settings; Admin for operators; Sign out at the bottom). Main: "Inbox" heading with salon name, AI on/off row, three stat cards, then the conversation list as one bordered list with a status tag per row. Phone: top bar with brand, bottom tab bar (Inbox, Try it, Settings).
FORM: canon (standing exit chosen by the user); seed: 32a943e8de86ed5d
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
