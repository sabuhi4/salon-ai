# UX standards — Salon AI (landing pages + app)

Built as: **rules**, **chosen look**, **must-haves / nice-to-haves per page type**, the **gate** every page passes before Sabuhi sees it, **us vs them** with proof, **candidates** and **mistakes found**.
Started 2026-11-15. Update after every UI change and every benchmark. Method: open the competitor page in Chrome, screenshot the first screen and the page end at phone width, read the page text, score each line.

## The gate (run before showing Sabuhi any new or changed page)
Sabuhi does not check pages line by line; Claude does, every time.
1. Pick the page type below; score every **Must** line 0/1 and every **Nice** line 0/1.
2. Screenshot at phone width (≈400 px) and desktop (≈1280 px): first screen **and** page end.
3. Compare with the **chosen look**: same colors, type, spacing, button styles.
4. `npm run lint` + `npx tsc --noEmit` pass; `python3 scripts/shared-sentences.py` shows only product facts (M14); no console errors.
5. Show Sabuhi only: score "Must x/y · Nice x/y", the fails left (with why), 1–2 screenshots. A page with any Must = 0 is not published, unless Sabuhi says so for that page.

## Rules (keep)
1. **One layout, one copy object per industry.** `/` = salons, `/groomers` = dog groomers (`src/components/industry-landing.tsx`). A new segment = a new copy object, never a new app. Industry standard: CatchMyCustomer `/salons`, Upfirst `/industries/salons`, Dialbox `/industries/hair-salons`, Jobber per trade.
2. **Demo data only:** "Demo Salon", "Demo Grooming", (617) 555-01xx numbers, `.example` links.
3. **No personal data** of Sabuhi anywhere on a page. Brand and company = "Northfield Labs" (never "Salon AI" in public, 2026-12-12), email northfieldlabs.ai@gmail.com.
4. **A1 words, short lines.** One idea per sentence.
5. **Never claim what the app does not do** (e.g. "keep your number" until checked in code), and no made-up numbers or reviews.

## Learned from Kompot (kompotai/c10r.io, read 2026-11-15)
Sabuhi's other project: one brand ("business platform with AI employees"), one page per industry ("CRM for <trade>"), strict content brief per page. Taken: M13–M17, N6–N11, the color rule "one accent, used rarely; text stays dark", the "they know my business" test. Not taken: GSAP scroll-tell (too big for now), two languages.

## Chosen look (stick to it; change only with Sabuhi's OK)
**"Warm front desk"** = our own palette and type, page structure from two references:
| From | What we take | Proof (2026-11-15, Chrome) |
|---|---|---|
| Ours (style bank `growth/style-northfieldlabs.md`) | cream background `#f7f4ee`, plum primary, dark ink `#1f1b16`, heading font + mono small labels, one phone preview in the hero, flat (no gradients, no glow) | live site |
| **GlossGenius** (top booking app for beauty pros) | the page **ends strong**: a full-color band with one big line + one button + one small trust line, then a **dark footer** with columns (Platform / Company / Legal) | glossgenius.com page end |
| **CatchMyCustomer /salons** (closest competitor) | **section order**, pain section "Why salons use…", trust row with checks, "Also built for other trades" chips, footer with company + support email | catchmycustomer.com/salons |
Not taken: GlossGenius photos of people and lime color (not ours), CatchMyCustomer dark-red hero (not warm).

## Page type 1 — Industry landing (`/`, `/groomers`, any new segment)
Section order: header → hero → why (pain) → demo video → how it works → price → FAQ → closing band → footer.
| # | Must | Why / proof |
|---|---|---|
| M1 | Eyebrow or headline names the **product kind + industry** within 5 s | all 4 industry pages |
| M2 | One main button with a clear action, same button repeated in price + closing band | all competitors |
| M3 | Second button "See how it works" (scrolls to demo), visible border | CatchMyCustomer, Jobber |
| M4 | **Trust row** under the button (first month free · no contract · stop any time · we set it up) | CatchMyCustomer, Upfirst |
| M5 | Real-looking result preview (phone with the text chat), demo data only | CatchMyCustomer, us |
| M6 | **Why section**: 3 pains of this industry in their words | CatchMyCustomer "Why salons…", GlossGenius "How it works" cards |
| M7 | 3 steps "How it works" | all |
| M8 | Price on the page with what is included | CatchMyCustomer |
| M9 | FAQ: cost, setup time, "one-chair / mobile?", "what if the AI can't answer" | CatchMyCustomer, GlossGenius |
| M10 | **Closing band**: full-color block, one big line, the main button, one trust line | GlossGenius, CatchMyCustomer |
| M11 | **Real footer**: brand + one line, "Built for" industry links, Company links (Support, Privacy, Terms, Log in), email, © Northfield Labs | GlossGenius, CatchMyCustomer |
| M12 | Phone width: no side scroll, buttons ≥ 44 px tall, text ≥ 16 px for body | must |
| M13 | Page title (50–60 chars) + description (120–160) name the industry; one H1 | Instagram DM preview; Kompot `use-cases.md` |
| M14 | **"They know my business" test:** pains, why, steps and lead use the trade's own nouns; no such sentence repeats on another industry page (product facts in FAQ/price may) | Kompot `industry-brief.md` rule 1 |
| M15 | Every promise names a real part of the app; FAQ says plainly what it does **not** do | Kompot `marketing-content.md` "Honest limits" |
| M16 | No invented numbers, reviews, client names or "trusted by" | Kompot brief rules 3–4 |
| M17 | Page is in `sitemap.xml`, `robots.txt` allows it, text is in the server HTML | Kompot `marketing-content.md` "Search metadata" |
| | **Nice** | |
| N1 | Proof: one real shop story or quote (only with their OK) | Jobber, GlossGenius |
| N2 | Self-serve start ("Start free month" form) instead of only Instagram/email | all competitors |
| N3 | Video made for this industry (not "the video shows a salon") | — |
| N4 | "What a missed call costs" line with a sourced number | CatchMyCustomer |
| N5 | Light motion on scroll (fade-in), respects reduced motion | GlossGenius |
| N6 | Comparison "us vs voicemail / vs AI receptionist" | Kompot use-case section 9 |
| N7 | Pain → solution pairs (5), each solution names the app part | Kompot `industry-brief.md` `pains` |
| N8 | "One order from call to booking" workflow in the trade's words | Kompot `workflow` field |
| N9 | Link preview picture (OG image) per page | Kompot `public/og/` |
| N10 | FAQPage schema; Lighthouse mobile Performance ≥ 85, Accessibility ≥ 95 | Kompot `landing-redesign-ru.md` verification |
| N11 | Motion respects `prefers-reduced-motion` | Kompot same |

## Page type 2 — Legal / info (`/privacy`, `/terms`, `/support`)
| # | Must |
|---|---|
| L1 | Same header + footer as landing (brand links home) |
| L2 | Title, "Last updated" date, readable width (≤ 70 characters a line) |
| L3 | Support page shows the email and what happens next |
| | **Nice:** L4 table of contents for long pages |

## Page type 3 — Login / password pages
| # | Must |
|---|---|
| A1 | One card, centered, brand on top, one main button |
| A2 | Clear error text under the field, not only red color |
| A3 | Links: forgot password, back to home |
| | **Nice:** A4 show-password toggle |

## Page type 4 — App (dashboard, admin)
| # | Must |
|---|---|
| D1 | One stats row first (calls saved, replies), then the work list |
| D2 | Empty states say what to do next |
| D3 | Every action shows a result (saved / error) |
| D4 | App look "Standard app" (2026-11-22, Sabuhi picked it): white work area, zinc side menu (bottom tab bar on phones), one violet accent, Geist; craft bar GlossGenius. The landing keeps "Warm front desk". |
| | **Nice:** D5 short dates ("Today 2:14 PM"), D6 keyboard focus visible |

## Us vs them (2026-11-15, Chrome, phone width; old 10-line checklist)
| Page | 1 Headline | 2 Self-serve | 3 How it works btn | 4 Trust row | 5 Price | 6 Preview | 7 Steps | 8 FAQ | 9 Proof | 10 Other industries | Score |
|---|---|---|---|---|---|---|---|---|---|---|---|
| CatchMyCustomer /salons — "Missed call text back for salons & spas." | 1 | 1 ($0.99 for 14 days) | 1 | 1 | 1 ($49) | 1 | 1 | 1 | 0 | 1 | **9/10** |
| Upfirst /industries/salons | 1 | 1 (try free, no card) | 0 (book a demo) | 1 | 0 | 1 (photo) | 1 | — | 0 | 1 | ~6 |
| Dialbox /industries/hair-salons | 1 | 1 (7-day trial, card) | 0 (contact sales) | 0 | 0 | 0 (photo) | — | — | 0 | 1 | ~4 |
| Jobber Receptionist | 1 | 1 | 1 (try it yourself) | 0 | 0 | 1 | 1 | 1 | 1 (4.5★) | 1 | ~8 |
| Beside (general) | 0 | 1 | 0 | 0 | 0 | 1 | — | — | 0 | 0 | ~2 |
| GlossGenius (booking app, not a competitor) | 1 | 1 (free trial, no card) | 1 (get a demo) | 1 | — | 1 | 1 | 1 | 1 (120,000+ shops) | 1 | ~9 |
| **Us** `/` live (before C1–C9) | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 0 | 0 | 0 | **4/10** |

## Gate results
| Date | Page | Must | Nice | Fails left |
|---|---|---|---|---|
| 2026-11-15 | `/` localhost | 17/17 (after robots/sitemap + trade-specific sentences) | 1/11 | N1 proof, N2 self-serve form, N4 cost number, N5 motion, N6 comparison |
| 2026-11-15 | `/groomers` localhost | 17/17 | 0/11 | same + N3 (video shows a salon) |
| 2026-11-15 | `/privacy`, `/terms`, `/support` localhost | 3/3 | 0/1 | L4 table of contents |
| 2026-11-15 | `/dashboard` localhost (features 13–14) | 4/4 (D1–D4) | 2/2 (D5 short dates, D6 focus) | Win-back list with clients not seen (no client older than 6 weeks in demo data; logic checked by script); nav now always a second row (6 links do not fit the 768 px bar) |
| 2026-11-22 | `/dashboard` localhost, new "Try your assistant" card | 4/4 by script (D2 empty state with sample questions, D3 reply / alert / error shown, D4 same bubbles and card) | D6 not checked | Screenshots not taken: Chrome extension down and the tab was not on screen; take phone + desktop shots before going live |
| 2026-11-22 | `/dashboard`, `/dashboard/try`, `/dashboard/settings` localhost, new "Standard app" look (branch design/standard-app) | 4/4 (D1 stats then list, D2 empty states, D3 results shown, D4 new app look) | D5 1/1, D6 not checked | Phone + desktop screenshots in `.impeccable/review/`; no side scroll at 390 px; 0 console errors; long prices ("from $120") are cut in the phone services table |
| — | login | not scored yet | | next UI change there |

## Candidates
| # | Change | Line | Status |
|---|---|---|---|
| C1 | Eyebrow "Missed-call text-back for salons / dog groomers" | M1 | live 385d356 |
| C2 | Trust row under the button | M4 | live 385d356 |
| C3 | "See how it works" button, stronger border | M3 | live 385d356 |
| C4 | FAQ, 4 questions | M9 | live 385d356 |
| C5 | Industry links ("Built for") | M11 | live 385d356 (in footer, `src/components/landing-footer.tsx`) |
| C6 | Email next to Instagram | M2 | live 385d356 |
| C8 | Why section, 3 pains per industry | M6 | live 385d356 |
| C9 | Closing band + dark footer (also on Privacy / Terms / Support) | M10, M11, L1 | live 385d356 |
| C11 | robots.txt, sitemap.xml, metadataBase (`src/lib/site.ts`) | M17 | live 385d356 |
| C12 | Trade-specific sentences (groomer why + cost answer, salon callback line); `scripts/shared-sentences.py` | M14 | live 385d356 |
| C7 | Proof story after the first live shop | N1 | later |
| C10 | "Start free month" form | N2 | later (feature) |

## Mistakes found
- 2026-11-15: landing was polished once (unslop, 11-14) from general rules, never compared with competitors → this file.
- 2026-11-15: groomers were sent to a page saying "salon" → fixed with `/groomers` (5d728df).
- 2026-11-15: first checklist checked words and sections only, not how the page ends → page ended with plain text links (Sabuhi: "boring") → added page types, Must/Nice, chosen look and the gate.
