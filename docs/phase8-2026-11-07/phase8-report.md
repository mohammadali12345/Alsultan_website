# Phase 8: performance, conversion and premium UX (2026-11-07)

**Status:**
- **Dev:** all changes are on dev theme 166458294370 and committed to `feat/original-package-offer`.
- **Live:** **deployed 2026-11-07** (all 9 files; backup 167016857698). See `deploy-live-2026-11-07.md`; third-party plan in `third-party-proposal-2026-11-07.md`.
- **Not touched:** discounts, prices, products, inventory, Judge.me settings, apps and pixels.

## 1. Live baseline: where the time actually goes
**Benchmark conditions:**
- Live theme only; every row confirmed as theme 143709175906 (no preview mode).
- Pixel 7 at 4× CPU, and desktop at 1350 px unthrottled.
- 3 runs per page, spaced out; 42 loads in total, 0 blocked by Shopify.
- Raw data: `evidence/live-benchmark-2026-11-07.json`.

| Page | Mobile LCP | Mobile long tasks (TBT-like) | Mobile CLS | Desktop LCP | Requests | Transfer | JS |
|---|---|---|---|---|---|---|---|
| Home | 1.54 s | 6.9 s | 0.000 | 2.33 s | 173 | 2.1 MB | 1.27 MB |
| Original Package | 5.01 s* | 6.3 s | 0.002 | 0.98 s | 172 | 1.9 MB | 1.29 MB |
| Refill bottles | 1.70 s* | 5.6 s | 0.001 | 2.66 s | 172 | 1.8 MB | 1.29 MB |
| Product (Sauvage) | 2.86 s | 6.9 s | 0.008 | 2.49 s | 196 | 1.7 MB | 1.41 MB |
| Search "dior" | 3.76 s | 8.6 s | 0.001 | 1.74 s | 175 | 1.7 MB | 1.30 MB |
| Cart | 1.47 s | 5.5 s | 0.002 | 1.82 s | 162 | 1.6 MB | 1.31 MB |
| Perfume builder | 4.93 s | 8.1 s | **0.108** | 2.57 s | 159 | 1.9 MB | 1.32 MB |

\* **The collection banners aren't at fault.** The Original Package runs were 5.0 / 8.5 / 4.4 s and the Refill runs 1.7 / 1.7 / 5.1 s. Both banners are efficient WebP files (Original Package: 105 KB at 750 px wide and 165 KB at 1100 px, from a 1080 × 1242 source). The spread comes from main-thread contention.

**CPU profile** (`evidence/cpu-profile-and-analytics.txt`, home and product page, 4× CPU, 15 s):

| Script | Home | Product |
|---|---|---|
| Google tag (`googletagmanager.com/gtag/js`) | 0.80 s | 1.08 s |
| Shopify web-pixel sandbox (`wpm`) | 0.46 s | 0.70 s |
| Meta (`fbevents.js` + config) | 0.68 s | 1.11 s |
| TikTok pixel | 0.40 s | 0.72 s |
| Instafeed widget | **0.37 s** | **0.11 s** (no feed on this page) |
| OpenAI ads pixel (`bzrcdn.openai.com` + app) | 0.28 s | 0.36 s |
| **All theme JS** (`/cdn/shop/t/21/assets/*`) | **≈0.21 s** | **≈0.22 s** |

**Conclusion:** theme JavaScript is about 5% of script CPU. Tracking and app scripts dominate. Theme code can't make the store "significantly faster" on its own; that requires the app decisions in section 8.

### Analytics duplication, proven at event level (live, one page view each)
| Tag | Script loads | Events actually sent |
|---|---|---|
| Google (G-2G5TV8PRF3, GT-WP5SQVNF) | **3** `gtag/js` loads (G- once, GT- twice) | **1** `page_view` per page, **1** `view_item` on the product page, plus 1 Merchant Center `page_view`. **Not duplicated.** |
| Meta | 1 | 1 `PageView`, plus `ViewContent` on the product page. Not duplicated. |
| TikTok | 1 (theme, after load) | LandingPageView, Pageview, EngagedSession (normal for one pixel) |
| Snapchat | config only | — |
| Tixel (app) | — | `product_viewed` on the product page |

**Result:** the triple Google tag load is **wasted CPU (≈0.8–1.1 s at 4× CPU), not double counting.** It comes from the Google & YouTube channel and a GT- container loading the G- destination again. That's an Admin or app setting, not theme code.

## 2. Implemented on dev (7 commits)
| # | Issue (evidence) | Change | Files |
|---|---|---|---|
| 1 | The "Add to wishlist" heart on every product card had **no script or app behind it** (dead control). The bag icon **silently added the first available size** of multi-size products (e.g. refills). | Heart removed. Multi-size products: the bag icon links to the product page, "Choose a size: …". Single-size products keep one-tap add (verified: adds and opens the drawer). Never adds an unavailable variant. | `snippets/card-product.liquid` |
| 2 | Refills and originals share titles. Search and predictive search showed "SAUVAGE $6" and "SAUVAGE $35" with nothing to tell them apart. | A small **Refill** / **Original** label from the product's collection, on cards and in predictive search. Hidden inside those same collections. | `snippets/als-product-kind.liquid` (new), `card-product.liquid`, `sections/predictive-search.liquid`, `assets/als-boutique.css` |
| 3 | The size pills on multi-size products showed only "30 ml / 50 ml / 100 ml"; each price appeared only after a tap. | When sizes are priced differently, each pill shows its price ($6 / $8 / $12). Sold-out sizes stay struck through, price included. | `snippets/product-variant-options.liquid`, `assets/als-pdp.css` |
| 4 | With 3 or 5 refills, Shopify applied the Refill Pair (−$2 / −$4), but the reminder said only "Add 1 more refill to save $2", as if nothing applied. | "Refill Pair applied[: $N off]. $2 off every pair… Add 1 more refill to save another $2." Links use `routes` (theme check). | `snippets/als-cart-offers.liquid` |
| 5 | The FAQ said the refill saving was "on the pair"; live tests show it repeats (4 refills −$4, 6 refills −$6). | The answer now says it repeats for every pair. | `templates/page.faq.json` (template only; no page published) |
| 6 | **Perfume builder CLS 0.102–0.108 on phones** (over the 0.1 "good" limit). Cause: Dawn hides empty divs, so the scene and step panel collapsed until the builder script ran, then the page jumped. | CSS only, scoped to before initialisation (`:not(.is-building)`). Reserves the measured first-step sizes for phone, tablet and desktop. **Lab: 0.102–0.108 → 0.001 (n = 3 each).** No visual or behaviour change; the V2 scene, steps, limit and cart are re-verified. | `assets/perfume-builder.css` |

**Investigated and rejected (no change):**
- **Search first-row reveal:** our script already shows on-screen cards immediately. The edit was reverted.
- **Product-page main image:** already eager with high priority.
- **Hero and collection banners:** already preloaded or eager, responsive WebP.
- **Global theme scripts:** all deferred, about 0.2 s CPU in total.
- **Splitting `als-mobile-motion`:** its rules include desktop styles, so a rule-by-rule audit is needed first (not done).

## 3. Verified behaviour (dev unless noted)
| Area | Result |
|---|---|
| Variants (live data) | Azzaro Chrome (100/50 ml sold out, 30 ml in stock): the page defaults to 30 ml; sold-out sizes are disabled and struck through; the card shows "From $6.00" with no sold-out badge. Choosing a sold-out size shows "Sold out", disabled; going back to 30 ml re-enables "Add to cart". |
| Buy 2 Get 1 (unchanged) | Drawer reminder 2 → 1 → "applied" as quantity rises; Shopify −$35. Checkout: 3 × $35 + $5 = $110.00, discounted to $75.00 (no order placed). |
| Refill Pair | 3 / 4 / 5 refills: −$2 / −$4 / −$4, and the reminder matches. 2 originals + 3 refills: both nudges and "can't be combined". 3 cheap originals + 12 refills: Shopify keeps Refill Pair (−$12), as configured. |
| Six-note builder | Every step; 6 of 6 notes with the 7th blocked; lighting; 3 V2 layers. Cart: 7 properties, 6 notes, $35.00. |
| Predictive search | 11 results for "dior"; labelled Refill / Original. |
| Theme check | No new offences. The 46 `TranslationKeyExists` errors are false positives (the locale file's auto-generated header stops theme check parsing it). The remaining warnings are long-standing Dawn ones. |
| Accessibility (axe A/AA, 4 changed pages × 2 widths) | No new violations. The only findings are the WhatsApp app buttons (vendor), Shopify's untitled sandbox iframe, and the sold-out pills on Azzaro. Those pills are **already** at 45% opacity on live, and inactive controls are exempt under WCAG 1.4.3. |
| Regression (Playwright, 390 and 1350) | **40 / 50.** The failures are the cart, checkout, predictive-search and "page error" steps hit by Shopify's bot check (429, logged), plus the known wrong expectation ("drift rails" at 1350 are mobile-only). The blocked cart, drawer, checkout and predictive-search steps were re-done by hand on dev and **pass**. See `evidence/dev-regression.txt`. |
| Test carts | Cleared (0 items). |

## 4. Approvals needed (Shopify Admin or vendor; not done)
1. **Google tag loaded 3×:** keep one source of each tag in Google & YouTube / Tixel.
   - **Events aren't duplicated,** so this is a safe CPU saving (≈0.8–1.1 s at 4× CPU).
   - **Verify after the change:** exactly 1 `page_view` and 1 `view_item`.
2. **Instafeed:** its app embed loads on every page (0.11 s even on product pages with no feed).
   - Limit it to the homepage in the app's settings, or replace it with a native section.
   - Embed switches live in `settings_data.json`, your file, so I didn't touch them.
3. **OpenAI ads pixel** (≈0.3 s per page): keep or remove; your marketing decision.
4. **Supachat:** it loads its CSS twice (vendor fix).
5. **Product data, for review only:** Lacoste Vert refill 30 ml is priced $8, the same as its 50 ml (other 30 ml refills are $6).
6. **Shopify search:** the gibberish query "zzqxv" returns 1 product. That's Shopify search matching; check Search & Discovery synonyms.
7. **FAQ page:** the content is ready and verified. Publishing means creating a page with template `faq` and a menu link.
8. **Shipping policy:** still waiting on 5 facts:
   - is there one flat fee across Lebanon, and a free-delivery threshold?
   - delivery times by region;
   - the dispatch cut-off and weekend processing;
   - USD or LBP cash for the driver;
   - what happens when an item is out of stock after an order.
9. **Mobile hero:** the source files are 750 × 1000. Supply 1290 × 1720 originals (JPEG or PNG, below 600 KB). The theme already serves 1290w and 1500w candidates.

## 5. Ratings (evidence-based; 2026-11-06 → now, dev)
| Area | Before | Now | Why |
|---|---|---|---|
| Performance | 4.5 | **5** | Builder CLS fixed (0.108 → 0.001). LCP and TBT are unchanged, dominated by third parties (section 1). It can't rise much further without the section 4 approvals. |
| Mobile UX | 8.5 | **8.5** | Clearer size choice and labels; no regressions. |
| Product discovery | — | **8** | Refill / Original labels, prices in size pills, honest quick add. |
| Conversion readiness | 7.5 | **8** | Accurate offer messages for every refill count, no dead wishlist control, no silent size selection. |
| SEO and accessibility | 8 | **8** | No new issues; breadcrumbs and Organization data preserved. |
| Overall | 8 | **8** | |

## 6. Recommended next priorities
1. **Approve the third-party clean-up** (section 4, items 1–3): the only lever left for real LCP and TBT gains.
2. **Deploy this package** (manifest below).
3. **A rule-by-rule audit of `als-mobile-motion.css/js`,** to load only what desktop needs.
4. **Publish the FAQ page,** and the shipping policy once its facts are confirmed.

## 7. Deployment manifest (dev → live; needs your approval)
**Conflict check (2026-11-07):** the 8 existing files are identical on live to `7d8a948`; `snippets/als-product-kind.liquid` is new. **9 files:**
1. `assets/als-boutique.css`
2. `assets/als-pdp.css`
3. `assets/perfume-builder.css`
4. `sections/predictive-search.liquid`
5. `snippets/als-cart-offers.liquid`
6. `snippets/als-product-kind.liquid` (new)
7. `snippets/card-product.liquid`
8. `snippets/product-variant-options.liquid`
9. `templates/page.faq.json` (template only; doesn't publish a page)

**Procedure:**
1. Free a theme slot (the library is at 20/20). This needs your approval of an exact ID; the candidate is the oldest backup, **166679248994** "Backup-live-pre-p72-p9-2026-10-28", checked the usual way first.
2. Duplicate live and verify the copy file by file.
3. Re-check for conflicts.
4. Push these 9 files with `--only`.
5. Live tests:
   - cards and quick add;
   - labels;
   - size pills;
   - the refill and Buy 2 Get 1 reminders;
   - checkout handoff;
   - the builder (CLS and six notes).

**Rollback:** publish the new backup, or push the `7d8a948` versions and delete `als-product-kind.liquid`.

## 8. Commits
`ca3aac5`, `b0ed787`, `13181d6`, `7fa0983`, `a95c0ae`, `ca6a6d9`, `c2a8041`, plus this report.
