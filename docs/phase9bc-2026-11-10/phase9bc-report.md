# Phase 9B + 9C: implementation report (2026-11-10)

**Status:** implemented and tested on the development theme (166458294370). **Not deployed to live.**

- **Branch:** `feat/phase9b-9c`, from `c09ced4` (the Phase 9A live state).
- **Commits:** 6 code commits plus 1 docs commit.
- **Products, collections, discounts, tracking, apps and Admin:** unchanged.

## 0. Baseline (verified first)
- **Phase 9A is live:**
  - A full pull of live (459 files) on 2026-11-10 is identical to the post-deploy pull of 2026-11-09.
  - Live is 143709175906; development is 166458294370.
- **Working tree:**
  - Your 5 modified files, `checkout-prep/`, `review-media/` and `docs/strategy-2026-11-08/` were left untouched.
  - New work is on its own branch.
- **Already done before this phase, so not repeated:**
  - titles, meta descriptions, noindex, homepage h1;
  - product breadcrumbs, alt fallback, contrast, ticker;
  - builder stage, share title;
  - image priorities: hero eager with high priority; first product image not lazy; first 2 grid cards eager.

## 1. What was implemented (development theme)
| # | Area | Change | Evidence |
|---|---|---|---|
| 1 | Performance | **Cart-drawer CSS no longer blocks first paint** outside `/cart`: `cart-premium.css` (17.8 KB), `component-cart`, `-totals`, `-discounts`. The drawer stays hidden and off-screen thanks to the CSS that remains blocking. The cart page keeps everything blocking. `<noscript>` fallback included. | Lighthouse flagged `cart-premium.css` render-blocking (est. 300 ms) on collection and product pages. Verified on dev: non-blocking on home, blocking on `/cart`, drawer closed = hidden, opened = fully styled. |
| 2 | Performance | **Slideshow CSS only when needed.** The empty announcement bar loaded `component-slideshow.css` render-blocking on every page; it now loads only with 2+ announcements or on product pages (whose complementary slider reuses it). | Lighthouse: est. 300 ms on home. Every rule in the file is `.slideshow`-scoped. |
| 3 | Mobile UX | **Compact collection banner on phones.** Heading block in flow, then a 180 px photo band, instead of a fixed 560 px. Products start about 170 px sooner at 390 px. The photo can never sit under the heading, even with a description. | Screenshots `screens/`. |
| 4 | SEO | **Product schema:** no "brand: Al Sultan Cosmetics" on designer products (dropped only when vendor = store name); no "Default Title" in variant names. | Dev: valid JSON-LD on `/products/sauvage-o` and `/products/sauvage`; offers intact. |
| 5 | SEO | **Collection meta description fallback:** Rasasi and Lavern had an **empty** meta description (markup-only description field). | Dev: both now have a description. |
| 6 | SEO / internal links | **"Shop by category" + "Shop by brand (A–Z)"** at the foot of every collection page. Existing collections with 3+ products only; no self-link; 44 px chips. | Dev: 10 categories + 32 brands on `/collections/lattafa`; no overflow at 375 px. |
| 7 | Accessibility | **Collection heading order:** hidden h2 before the product grid (h1 → h2 → card h3). | Lighthouse heading-order failure on live. |
| 8 | Delivery / trust | **Delivery information component** for product pages, cart drawer and cart page: fee, time, cut-off, free-delivery threshold with a progress bar (on the discounted total), returns line, policy link. **Off by default; every value comes from Theme settings.** | Tested with a temporary SAMPLE copy on dev (see §4). The real snippet is restored and verified on dev (0 SAMPLE strings). |

## 2. Investigated and deliberately not changed
| Finding | Why no change |
|---|---|
| Theme JavaScript | It is about 30 ms of script per page out of 1.9–2.7 s. Scroll effects are already throttled (rAF) and run only while in view (IntersectionObserver); boot is idempotent. No measurable gain available. |
| Homepage idle animations | 16 running animations, all transform/opacity (GPU). Pausing them all saved about 0.2 s of main thread per 5 s at 4× CPU. Removing them would change the approved design. |
| Collection CLS 0.033 (Lighthouse) | Real throttled loads measured 0.000 (2 runs). Below the 0.1 "good" threshold; consistent with simulated font swap. |
| Contrast flags on product/home | Elements caught mid scroll-reveal (they reach full contrast once visible); a design choice, as in Phase 9A. The 3.55:1 green is the WhatsApp app. |
| Size chips "100 ml" in the collection refine row | Generated from the Search & Discovery "Collection" filter, which is an Admin setting (N6 in the navigation plan). |
| Lattafa banner shows an Afnan bottle | Collection image in Admin. Owner action. |
| "a Amber" meta grammar | Comes from product text, not the theme. In the product worklist. |

## 3. Before/after measurements
See `performance/lighthouse-9b-ab.json` and the table below. (Filled in from the controlled A/B: live = before, dev = after, alternating pairs, mobile defaults.)

**No performance gain is claimed.** Today's network and test conditions were too noisy to confirm or rule out an effect of the expected size (~0.3 s, Lighthouse's estimate for the two stylesheets that stopped blocking).

| Measurement | Result |
|---|---|
| Lighthouse A/B, live (before) vs dev (after), 3 alternating pairs, mobile | **Home:** score 29 → 36, LCP 6.2 → 4.9 s (pairs: +0.9, +0.1, −2.2 s). **Collection:** score 41 → 49, LCP 4.1 → 3.6 s (pairs: −0.2, −1.7, +4.4 s). **Product:** confounded (below). |
| Why the product page can't be compared | Dev's product page carries Judge.me reviews (374 references, `loader.js`, a reviews section, +36 KB inline script) and Shopify's dev hot-reload script. Live has neither. This setup existed before this phase. Dev first paint was 8–19 s vs ~3 s on live: a dev-preview artefact, not Phase 9B. |
| A/A noise test (live page vs the same live page, 6 rounds × 3 pages, throttled, third parties blocked) | Identical pages differed by up to ±5.9 s in first paint and ±21 s in LCP. The planned "live HTML + 9B head change" rewrite did not apply (0 substitutions), so this run measures noise only and is labelled as such (`performance/aa-noise-test-2026-11-10.*`). |
| What is verified instead | The mechanism. On dev the 4 drawer stylesheets load non-blocking; slideshow CSS is gone from home and collection; the phone banner is ~170 px shorter. Lighthouse itself listed these files as render-blocking (est. 300 ms each on home/collection/product). |
| **Plan** | Re-measure at deploy: live after vs the fresh backup, 3 alternating pairs on home, collection and product, on a calm network. The same files are identical on both except these changes, so the comparison is clean. |

Third-party cost per page (live, measured): see `performance/third-party-proposal.md`. Theme JavaScript is ~30 ms of 1.9–2.7 s of script per page.

## 4. Tests on dev
| Test | Result |
|---|---|
| Phase 9B checks (`evidence/phase9b-checks-dev.txt`) | **9/9 passed:** schema (2 products), stylesheet blocking (home, cart page, product), grid h2, closed drawer hidden and styled after load |
| All 16 Phase 9A fixes still on dev (`evidence/phase9a-fixes-still-pass-dev.txt`) | **18/18 passed** |
| Regression suite (`evidence/regression-dev-2026-11-10.txt`) | **42 passed, 0 failed (theme), 4 inconclusive.** Inconclusive: 3 desktop cart steps (Shopify HTTP 429 on `/cart/add`), and 1 "page error" from Shopify's web-pixel worker (`importScripts`). The same pixel scripts returned 429 on live and dev at the time; the theme has no workers. |
| Cart drawer on a phone (in-app browser, dev) | **Passed.** Add to cart → drawer active; at its end state visible, full width at 375 px, gold border, ivory background, "Add 2 more…" reminder, checkout visible. (Headless repeat was 429-blocked: inconclusive.) |
| Offers (dev) | **Passed.** 3 originals $105 → $70; 6 originals $202 → $140; 2 refills $12 → $10; 3 refills $18 → $16. Cart page $16 with the Refill Pair reminder. |
| Checkout handoff (dev) | **Passed.** $23.00 → $21.00 = $16 cart + $5 shipping. Nothing entered, no order. |
| Builder (dev) | **Passed.** Stage scene (5 images); 6 steps; 6 of 8 notes taken (7th and 8th blocked); $35; notes and name in the cart line; 0 errors |
| Delivery component (dev, temporary SAMPLE copy) | **Passed:** product page lines; cart progress ($6 → "Add $94.00 more"; 18 refills $90 after Refill Pair → "Add $10.00 more"); hidden in an empty cart. Real snippet restored; 0 SAMPLE strings on dev. |
| Collection links (dev, 375 px) | **Passed:** 10 categories + 32 brands; no self-link; chips 44 px; no horizontal overflow |
| Accessibility, axe WCAG 2.2 AA (`evidence/axe-dev-2026-11-10.txt`) | Collection (Lattafa, Original Package) and product at 390 and 1350 px: **0 theme violations** (2 WhatsApp-app nodes each). Home: the known focus-fade carousel / "Why" numbers (a Phase 9A design decision). Original Package at 390: inconclusive (bot check). |
| Layout shift (collection, live, throttled real loads) | **0.000** (2 runs) |
| Theme check (`evidence/theme-check-summary.txt`) | **0 offenses in the new snippets and schema.** 3 old warnings in edited files (unused variable, `continue`, `scheme_classes`); the rest are old locale-key checks |
| Carts | Cleared after every test; **no orders placed** |

## 5. Deliverables in this folder
| # | Deliverable | File |
|---|---|---|
| 1 | Implementation summary | this file |
| 2 | Exact modified files | `deploy-manifest.md` §1 |
| 3 | Before/after performance | `performance/` |
| 4 | Screenshots | `screens/` |
| 5 | Accessibility results | `evidence/axe-*.txt` |
| 6 | Regression results | `evidence/` |
| 7 | Collection SEO recommendations | `seo/collection-seo-recommendations.csv` (23 collections; 9 blocked for approval) |
| 8 | Product SEO worklist (for you only) | `seo/product-seo-worklist.csv`: 2,659 products, 7,220 issue rows. Groups: P1-critical 141, P1-brand 205, P2 647, P3 1,666. Offline drafts only. |
| 9 | Internal linking and navigation plan | `seo/internal-linking-and-navigation-plan.md` |
| 10 | Third-party proposal | `performance/third-party-proposal.md` |
| 11 | Deployment manifest and rollback | `deploy-manifest.md` |
| 12 | Remaining issues and approvals | §6 below |

## 6. Remaining issues, risks and approvals
**Approvals and owner actions (BLOCKED FOR APPROVAL until you decide):**

| # | Item | Needs |
|---|---|---|
| A1 | **Deploy Phase 9B/9C to live** | Approval; first approve one backup to delete (library 20/20), then a fresh backup (`deploy-manifest.md`) |
| A2 | **Delivery facts:** fee, delivery time per area, cut-off, free-delivery threshold (if any), returns line, shipping-policy page | Your confirmed wording. Enter it in Theme settings › Delivery information; the component is ready and off. |
| A3 | **Third-party changes** 1–6 | Approval per row, plus read access for validation (`performance/third-party-proposal.md`) |
| A4 | **Collection SEO titles, descriptions and intro copy** (23 collections) | Your review; 9 rows are blocked on decisions: authenticity wording, refill naming, Al Hambra spelling, consolidation |
| A5 | **Navigation:** Brands A–Z page, Arabic & Oud hub, Gift Sets, footer links, 2 menu tag links, Search & Discovery filters | Admin edits (N1–N6 in the navigation plan) |
| A6 | **Collection consolidation** (Laverne/Assaf ×4; gift sets ×2) | Decision; 301s only after approval |
| A7 | **Lattafa banner image** shows an Afnan bottle | Swap the image in Admin |
| A8 | **Product data** (your worklist): 141 P1-critical first (duplicates, missing from Original Package, 3 price errors) | Your catalogue work; nothing was imported |
| A9 | **Search Console** | Verify the property and share access, or a CSV export (steps in the navigation plan) |
| A10 | **Social share image:** the homepage and builder use the transparent logo | A 1200×630 brand image (asset request) |

**Remaining risks:**
- **Speed:** the speed effect of the CSS changes is unproven today and must be measured at deploy.
- **First second after load:** if a shopper opens the cart within about the first second, before the deferred cart CSS arrives, the drawer could briefly appear less styled. It stays hidden until opened.
- **Product-page comparisons:** dev and live differ in Judge.me, so future product-page comparisons must use a backup theme, not dev.
