# Phase 7.2 — Advanced mobile performance (2026-10-27)

**Status:** committed as `2f3e960` and on the **dev theme**. **Not deployed:** the store is at Shopify's 20-theme limit, so no fresh backup theme can be created (`A shop may only have 20 themes`). See "Deployment blocker" below.

## Findings
**Method:** live site, Pixel 5 emulation, 4× CPU. Each page was traced from load until 6–10 s after.

| # | Finding | Evidence | Action |
|---|---|---|---|
| 1 | **`body:has()` rules restyle the whole page whenever any script adds a node to `<body>`.** Tracking pixels (Meta `fbevents.js`, TikTok, Google) insert nodes repeatedly. Instafeed's app CSS rule `.gfa-widget:has(...) .gfa-content div` puts *every div* into Chrome's merged `:has()` invalidation set, so each insertion restyled about 600 elements. | Invalidation trace on home: 49 body `:has` invalidations; recalcs of about 600 elements roughly every 0.5 s after load. Stripping the `body:has` rules in flight cut home style work by about 40% (exp.js, n=3). | **Fixed** (see changes 1–3). |
| 2 | `als-collection.js` `prepareCards` forced two full style recalcs: `columns()` read, then class writes, then a `getBoundingClientRect` read. | Trace on Men: `columns` 204 ms (1,269 elements), then `prepareCards` 256 ms (838 elements). | **Fixed** (change 4). |
| 3 | The hero slider's `restartProgressAnimation` uses the `offsetWidth` reflow trick on each slide change. | 3 forced recalcs per load, now small after fix 1. | Left as is: once per slide (about every 6 s), and the risk of changing it outweighs the gain. |
| 4 | App and pixel forced layouts: Meta `fbevents.js` (5×), Instafeed `Kc`, the app script `scripts.js setHeaderHeight`, TikTok `extractFeatures`. | Trace | Not theme code; see the Phase 7.1 report. |
| 5 | Fonts: 6 self-hosted variable woff2 files (latin and latin-ext) with `font-display: swap` and `unicode-range`. | `snippets/als-fonts.liquid` | Already optimal (Phase 6). No change. |
| 6 | Images: the LCP image is the hero on home, the banner on collections and the main image on the PDP. Each loads eager with `fetchpriority=high`. Responsive `srcset`/`sizes` pick correct candidates, and nothing above the fold is lazy-loaded. | `lcpimg.js`, `imgsrc.js` | No code change needed. |
| 7 | **Content: the mobile hero image (`winter_-_mobile_jpg.jpg`) is only about 680 px wide.** On a 390–430 px phone at 2.75× density it renders at about 1.6× and looks slightly soft. | `naturalWidth` 292 at a 430 px CSS width when the 1000w file is requested | **Recommendation:** re-upload the mobile hero at ≥1290 px wide (JPEG/WebP, about 150–250 KB). |
| 8 | Scroll and resize listeners in theme JS are all passive and rAF-throttled. | Code review | No change. |

## Changes (commit `2f3e960`)
| File | Change |
|---|---|
| `assets/als-boutique.js` | New `watchOverlays()`: a MutationObserver on the search modal, header drawer and cart drawer mirrors their open state onto `<html>` as `als-ov-search`, `als-ov-menu` and `als-ov-cart`. Callbacks run before the next frame, so the timing is unchanged. |
| `assets/als-boutique.css` | The chat-widget hiding rules for search/menu/cart now use those `html` classes instead of `body:has(...)`. |
| `layout/theme.liquid` | `<html>` gets `als-pdp-page` on product pages (`request.page_type`). `.product-premium` only exists in `main-product`, which only `product.json` uses, so this matches exactly. |
| `assets/als-pdp.css`, `assets/section-main-product-premium.css` | The PDP chat-widget transition and offset rules use `html.als-pdp-page body …` instead of `body:has(.product-premium) …`. |
| `assets/base.css`, `sections/header.liquid` | Dawn's two announcement/utility-bar rules keyed on `body:has(.section-header .drawer-menu)` now live in the header section's inline `<style>`, emitted from `section.settings.menu_type_desktop`. |
| `assets/als-collection.js` | `prepareCards` reads the column count and all card positions before any write. |

No `body:has`, `html:has` or `:root:has` selector remains in the theme.

## Verification
**Equivalence (dev, `t-chat.js`, 390 and 1350 px):** the computed opacity, visibility, pointer-events and bottom of every chat widget are identical before and after in every state: idle, search open, search closed, menu open, menu closed, PDP, cart open and cart closed. The utility-bar and announcement `page-width` padding and max-width are also identical. The only difference is the new `html` classes.

**Live A/B (local asset override, interleaved, n=3, 4× CPU, load + 8 s), medians:**

| Page | Style recalc before → after | Blocking |
|---|---|---|
| Home | 3,822 → 2,744 ms (**−28%**) | Within noise (9.1 → 9.5 s) |
| Men | 3,381 → 2,686 ms (**−21%**) | Within noise (8.9 → 7.9 s) |
| PDP | 2,164 → 2,156 ms (no change) | Within noise |

This A/B did not include the `als-collection.js` change or the Liquid changes. Those were verified on dev.

**Dev regression suite (all pass):**
- Menu, rail, search, home tap-through.
- Grid at 6 sizes: 32/32 clickable, no overflow.
- Cart through to `/checkouts/cn`.
- Countdown, on-screen card reveal, sticky add-to-cart.
- Ticker at 40 px/s and the Refill Pair messaging.

Known non-theme console messages: a Shopify pixel metrics fetch that is aborted on navigation, and checkout's existing 403.

## Deployment blocker
The store has 21 themes (20 plus dev); unpublished themes count toward Shopify's limit. Candidates for the owner to delete (deletion is permanent, so this is left to the owner):
- **Old copies:** Dawn 130983919714, kalles 130998075490, Al Sultan Cosmetic 139263737954, [V03] 140005146722, [v04] 140156010594, [v05] 140185632866, AlSultan 140201001058, Copy of AlSultan 141227786338, Test_Design 143633449058.
- **Older dated backups:** keep the newest two or three.

Once a slot is free, deploy with:
`bash docs/tools/deploy.sh p72 b62522f 2f3e960 <the 8 files>`

The script does a full pull, uploads it as a backup theme, verifies the backup is identical, checks for conflicts, pushes only the target files, and pulls back to verify. Rollback: publish the backup theme, or push the `b62522f` versions of the 8 files.
