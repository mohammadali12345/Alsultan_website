# Phase 8 — Mobile UX refinement and Phase 8.1 — Animation engine (2026-10-27)

**Status:** Phase 8 fixes are committed as `fc6db10` and on the dev theme. They wait in the deploy queue because the store is at the theme limit (see `PROGRESS.md`). Phase 8.1 made no code changes, by design (see below).

## Phase 8 audit method
`ux-audit.js` (scratchpad) ran on dev at **320, 375, 390, 430, 768 and 1350 px** across these pages: home, Men, Refill collection, standard PDP (sauvage-o), refill PDP (musk-al-tahara), search, and cart. Before measuring, it scrolls through each page so the reveal animations run. It checks:
- page-level horizontal overflow;
- interactive elements smaller than 40 px;
- visible text under 11.5 px;
- clipped text;
- page errors.

I also reviewed the homepage visually at 390 px through viewport slices.

## Findings
| # | Finding | Widths | Action |
|---|---|---|---|
| 1 | **Horizontal page overflow of 40 px at 750–989 px (tablet) on every page.** Cause: the footer contact e-mail link (244 px wide) couldn't wrap inside its 150 px footer column. | 768 and 820 (also 1024: overflowed its column, but not the page) | **Fixed:** `overflow-wrap: anywhere` on footer menu links. 0 px overflow at 768 and 1024; the e-mail wraps cleanly onto two lines. |
| 2 | **Contact e-mail typo:** the footer shows `alsultancosmetics4@gmail.con` (`.con`, not `.com`). Mail to it bounces. | All | **Owner action:** it's set in the footer contact block or menu (Shopify admin), not in theme code. |
| 3 | **Small touch targets** on the homepage: hero slide controls (75–92 × 18 px), "View all Original Package", "Explore Refills", "View all Best Sellers" (19 px tall), testimonials "Next story" (16–17 px). | All | **Fixed:** an invisible `::before` layer gives each one a 44 px-tall tap area. Element and child boxes are verified identical at 390 and 1350, and taps 10 px above and below now land on the control. |
| 4 | Collection card titles flagged as small links (148 × 21). | Mobile | No change: the whole card is clickable (Phase 5). |
| 5 | Ticker text at 11 px, gateway index numbers at 10.5 px. | Mobile | No change: deliberate letter-spaced uppercase design. Legible. |
| 6 | Ticker items flagged as overflowing. | All | No change: it's the marquee track, clipped by its container by design. |
| 7 | Newsletter block ("GET UPDATE", black send button, Poppins, "Subscribe our newsletter and get discount 10% off") doesn't match the burgundy/gold/serif system. | All | **Recommendation only.** `sections/newsletter.liquid` holds the owner's own uncommitted edits, so it was left untouched. Suggested copy: "Join the Al Sultan circle — 10% off your first order." Serif heading, gold rule, burgundy button. Keep the WELCOME-10 flow as is. |
| 8 | The footer uses Dawn's bold uppercase Poppins headings with large gaps. | All | **Recommendation** (design decision): serif headings (Cormorant), smaller gold eyebrow labels, tighter rhythm. |
| 9 | The dev homepage shows the unfinished "Create your scent" (Signature) section. | Dev only | Not touched (Create-Your-Perfume feature). |

**Checked with no issues:**
- **Navigation:** mobile menu open and close, submenus, scroll lock, search open and close, Escape key.
- **PDP:** zoom, sticky add-to-cart, variant switching and price.
- **Cart:** add to cart, drawer, quantity changes and checkout handoff.
- **Collection grid:** sort and pagination; images centered at all six widths.
- **Ticker:** the countdown and the Refill Pair messaging (regression suite).

## Phase 8.1 — Animation engine
| Animation | State | Measurement | Decision |
|---|---|---|---|
| Drifting product rails (`DriftRail`) | Already pauses off-screen (IntersectionObserver with 120 px margin) and in background tabs. Skips unchanged cards; updates only the cards within ±1.8 viewport widths of center. | About 45 elements and 7.4 ms of style per frame at 4× CPU (≈2 ms on a mid-range phone), with Phase 7.2 applied. Was 8.7 ms before 7.2. | Keep. A further cut would mean moving `--f`/`--p` onto the consuming children (a rework), so that's left as an optional prototype. |
| Hero Ken Burns and progress bar | Both are `transform` animations on the compositor (progress moved off `width` in Phase 6). | Trace: composited (no failure reason) | Keep. |
| Ticker scroll, diamond "breathe" and sheen | All `transform`/`opacity`, composited. | Trace: composited | Keep. |
| Pausing the ticker and hero animations while off-screen | Tested by injecting `animation-play-state: paused` at the footer. | Idle main-thread time over 3 s: 759/1002 ms (none) vs 1426/1092 (ticker paused) vs 975/749 (ticker and hero paused). **No measurable gain.** | Not implemented: your brief says only measurable improvements. |
| Testimonials, why-numerals, Instagram depth, CG parallax | Work only on scroll or while in view (rAF throttled). Read-then-write since Phase 7. | — | Keep. |
| Reduced motion | `prefers-reduced-motion` handled in `als-mobile-motion.css`, `als-collection.css`, the hero slider (`--reduced-motion`) and the JS (`REDUCED` guards). | Code review | OK. |

**Remaining idle cost** (homepage, nothing moving, about 25–35% of the main thread at 4× CPU): compositor commits, IntersectionObserver checks, TikTok's `main.js` timers, the 1-second countdown update, and GC. The theme's own animation work there is small.
