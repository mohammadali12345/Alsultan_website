# Phase 7 — Performance, stability and mobile UX (deployed 2026-10-27)

## Records
| Item | Value |
|---|---|
| Commit | `b62522f` on `feat/phase1-design-tokens` (pushed to GitHub) |
| Live theme | 143709175906 |
| Dev theme | 166458294370 |
| Pre-deploy backup | theme **166671122530** "Backup-live-pre-Phase7-2026-10-27": pulled back and verified identical to live (427/427 files) |
| Live conflict check | The 5 target files on live matched the previous commit (20ab69d). The only other differences from the repo: `sections/header-group.json` (ticker text edited in the admin) and `sections/newsletter.liquid` (pre-existing local edit). Neither was touched. |
| Post-deploy check | Live pulled back: exactly 5 files changed, and each is byte-identical to `b62522f`. |

## Changes
| File | Change |
|---|---|
| `assets/section-header.css` | The ticker padding rule now matches through the ticker's parent. The old `.section:has(.sultan-ticker) [class*='-padding']` put every class change into Chrome's `:has()` invalidation set, which restyled about 1,000 elements and caused about 40% of load-time style work. |
| `assets/als-motion-advanced.js` | Card reveals and the gateway (CG) parallax now read all positions first, then write. The hero height comes from a ResizeObserver. |
| `assets/als-mobile-motion.js` | Ticker pacing now uses a ResizeObserver. The "Why" numerals and the Instagram depth effect read first, then write. |
| `assets/als-collection.js` | `prepareCards` is now two-pass: read every card's position, then write classes. |
| `layout/theme.liquid` | Preconnects to `cdn.shopify.com` instead of the unused `fonts.shopifycdn.com`. |

## Measurements (lab: 390 px, 4× CPU, medians of interleaved runs)
| Page | Style recalc before → after | Blocking before → after |
|---|---|---|
| Home | 3,284 → 2,330 ms (−29%) | 6,880 → 6,627 ms |
| Men | 3,043 → 1,965 ms (−35%) | 6,246 → 6,048 ms |
| Product page | 2,247 → 1,433 ms (−36%) | 6,529 → 5,771 ms |

**Scroll test (Men, 8 s wheel scroll):** frames over 100 ms went from 18/10 to 4/6 (two runs each), and style work fell by about 25%.

**Lighthouse (mobile):** the score barely moved (30–37 before and after). Third-party scripts dominate the score; see `phase-7.1-third-party.md`.

## Live regression tests after deploy (all pass)
- **Navigation and home:** the mobile menu and submenu work. Rail drag, fling and resume work. Search goes through to results. Tapping a home card opens the product page.
- **Collections:** the Men grid passes at 320/375/390/430/1280/1440 px. All 32 cards are clickable, sort and pagination work, and nothing overflows.
- **Cart:** add, quantity, totals, the item chip and hiding the chat widgets all work, and the handoff reaches `/checkouts/cn`. Checkout logs one existing 403 console error.
- **Product page:** the zoom viewer and the sticky add-to-cart bar work at 390 and 1350 px.
- **Countdown and ticker:** the countdown ticks, the ticker parent's padding is 0, and the ticker runs at 40 px/s with 6 messages and the Refill link.
- **Refill Pair messaging:** the Refill collection card has no overflow, the product-page note survives a variant switch, and none of this appears on non-refill pages.

## Rollback
- **Fastest:** Shopify admin → Themes → publish backup 166671122530.
- **File-level:** `git show 20ab69d:<file>`, then `shopify theme push --theme 143709175906 --allow-live --only <file>` for each of the 5 files.
