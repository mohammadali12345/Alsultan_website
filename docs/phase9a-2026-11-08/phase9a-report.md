# Phase 9A: technical SEO, mobile and accessibility fixes (development theme)

**Date:** 2026-11-08.

**Status:**
- Implemented and tested on the **development theme 166458294370**.
- **Nothing is deployed to live** (143709175906).

**Not changed:**
- products, collections, discounts, tracking, apps and Admin settings;
- your modified files (`config/settings_data.json`, `sections/main-page.liquid`, `sections/newsletter.liquid`, `snippets/header-drawer.liquid`, `snippets/header-dropdown-menu.liquid`);
- the untracked folders `checkout-prep/` and `review-media/`;
- dev-only changes I found on the development theme (`assets/section-header.css`, `templates/index.json`). They were not touched or pushed.

**Commits on `feat/original-package-offer`:**
| Commit | Change |
|---|---|
| `38cc273` | SEO: one-line titles, page-specific meta descriptions, `noindex` for thin pages, descriptive homepage h1 |
| `3aaeb24` | Product page: visible breadcrumbs, no store-name vendor line, alt-text fallback |
| `676ca64` | Mobile and accessibility: collection banner, contrast, search overlay, ticker |
| `99f4376` | Perfume builder: render the stage scene in the page (largest paint) |
| `8d4bd12` | SEO: homepage share title matches the page title (2026-11-09) |

## 1. Fixes (exact)
| # | Audit ref | Fix | Files |
|---|---|---|---|
| 1 | §5 | **Title tag on one line.** The old markup put a line break before "– Al Sultan Cosmetics" on every page. | `layout/theme.liquid` |
| 2 | §5, #17 | **Title length:** the store suffix becomes "– Al Sultan" when the full one would pass 60 characters. Product titles from the records are unchanged. | `layout/theme.liquid` |
| 3 | §5 | **Homepage title:** "Al Sultan Cosmetics" → "Al Sultan Cosmetics – Perfumes & Refills in Lebanon" (51 characters). Applies only while the Admin homepage title is the bare store name; a title set in Admin wins. | `layout/theme.liquid` |
| 4 | #31, #32 | **Meta descriptions:** collections without SEO text no longer show product counts ("0 products"). Pages, policies and the blog get their own descriptions instead of the shared store one. Records with their own SEO description are untouched. | `layout/theme.liquid` |
| 5 | #23, #32, #34 | **`noindex, follow`** for empty collections (`featured`, `mandatory-fees`), tag-filtered collection URLs, a blog with no articles (`/blogs/news`), and 4 legacy pages (`/pages/about`, `/pages/contact-us`, `/pages/valentine-landing-page`, `/pages/search-results-page`). Nothing is unpublished, and it's reversible. **The size collections (30/50/100 ml) are unchanged,** as you asked. | `layout/theme.liquid` |
| 6 | §5 | **Homepage `<h1>`:** the logo was the page's only heading. There is now one semantic `<h1>`, "Al Sultan Cosmetics – Perfumes, Arabic Perfumes & Perfume Refills in Lebanon", at the start of the main content, visually hidden. The logo wrapper becomes a `<div>` with the same class, so nothing changes visually. | `layout/theme.liquid`, `sections/header.liquid` |
| 7 | #43, B5 | **Visible product breadcrumbs** (Home / Original Package or Refill Bottles or the collection opened from / product), matching the existing BreadcrumbList data. **No new structured data.** | `snippets/als-product-breadcrumbs.liquid` (new), `sections/main-product.liquid`, `assets/als-pdp.css` |
| 8 | #7 | **Vendor line on product pages:** hidden when it is only the store name (92.9% of products), so Dior's Sauvage no longer reads "AL SULTAN COSMETICS". Real brands still show. The data is unchanged. | `sections/main-product.liquid` |
| 9 | #25 | **Alt-text fallback** on the product gallery and zoom: the product title ("… – view 2" for extra images) when the image has no alt. An alt written in Admin wins. | `snippets/product-thumbnail.liquid`, `snippets/product-media.liquid` |
| 10 | #14 | **Collection banner on phones (≤ 768 px):** a legacy `top: -90px` rule hid the "The Collection" label and the title under the header. Reset. On phones (≤ 749 px) the photo now fills the lower 62% of a 560 px banner, so the heading reads on ivory and the bottles show in full. | `assets/als-collection.css` |
| 11 | #26 | **Contrast:** the video section's call to action was set to the deep gold meant for ivory, on a burgundy background (~2.6:1). It's back to the bright gold (5.8:1). The contact/about breadcrumb current page is now at full opacity. | `assets/als-boutique.css` |
| 12 | #44 | **Search results page on phones:** the sticky "Filter and sort" pill covered the open search suggestions. The header lifts above page content while search is open. | `assets/als-boutique.css` |
| 13 | #46 | **Ticker:** repeated promo links (the marquee repeats each item) are hidden from keyboard and screen readers; the first of each remains a normal link. | `assets/als-boutique.js` |
| 14 | #45 | **Search close button:** 20 px → 44 px wide. (The hero's "01 / 02" buttons the audit listed at 18 px already have a 44 px touch layer; no change needed.) | `assets/als-boutique.css` |
| 15 | #27 | **Builder largest paint:** the stage scene (bottle photos and lighting) is now in the HTML instead of created by `perfume-builder.js`. The markup is identical; the script still sets colours, liquid and plaque. | `snippets/perfume-builder.liquid` |
| 16 | §5 | **Homepage share title** (`og:title`, used by WhatsApp and Facebook previews) now matches the new `<title>`; same Admin-wins rule. | `snippets/meta-tags.liquid` |

## 2. Structured data: validated, not duplicated
Every `ld+json` block was parsed on 19 URLs, live and dev (`evidence/seo-validation-live-vs-dev.*`).
- **Type counts are identical** on live and dev for every URL:
  - product pages: `ProductGroup` or `Product` ×1, `BreadcrumbList` ×1, `Organization` ×1;
  - collections: `BreadcrumbList` ×1, `Organization` ×1;
  - home: `Organization` ×1, `WebSite` ×1;
  - pages: `Organization` ×1.
- **0 invalid blocks.**
- **Not changed:**
  - `brand` in product data still comes from the vendor field ("Al Sultan Cosmetics"); fixing it is a product-data change (see the correction report, file 05);
  - no SKU or GTIN in the data;
  - no `aggregateRating` while reviews are off.

## 3. Before/after
### Lighthouse: controlled live (before) vs dev (after) comparison
**Method:** Lighthouse 12.8.2 with its standard mobile throttling (simulated slow 4G, 4× CPU). A fresh headless Chrome for every run.
- **Before** = the live theme, which has the same code minus the Phase 9A changes; **after** = the dev theme.
- **Alternating order:** live and dev runs alternate (A/B, then B/A), so network and machine drift affect both equally.
- **Discarding:** runs blocked by Shopify's bot check, or with no first paint, are discarded and retried.
- **Reporting:** median, with min–max in brackets. Raw data: `evidence/lighthouse-ab.json`.

**Why ranges matter:** blocked time on these pages is dominated by third-party scripts, which vary a lot from run to run (2.5–9.7 s on the same page). Only large, consistent differences mean anything.

**Builder page (`/pages/create-your-own-perfume`, the page changed for speed), 5 runs each:**
| Metric | Before (live) | After (dev) |
|---|---|---|
| Performance score | 35 (31–37) | 44 (34–51) |
| LCP | 13.6 s (5.3 s–16.0 s) | 4.2 s (3.5 s–8.2 s) |
| FCP | 2.3 s (2.2 s–2.8 s) | 2.2 s (2.1 s–2.6 s) |
| Speed Index | 13.3 s (7.1 s–14.6 s) | 10.3 s (8.5 s–15.9 s) |
| TBT | 4.4 s (2.5 s–9.7 s) | 4.9 s (2.6 s–9.2 s) |
| CLS | 0.001 (0.001–0.002) | 0.001 (0.001–0.002) |

- **The largest element is the same in all 10 runs** (`div.pb-scene--stage`). It now paints with the HTML instead of after the builder script.
- **LCP:** median 13.6 s → 4.2 s, and the worst dev run (8.2 s) beats 3 of the 5 live runs.
- **Blocked time:** no meaningful difference (both are dominated by third-party scripts).
- **CLS:** unchanged and near zero.

**Other pages: reduced set, 3 alternating pairs each** (checks for regressions; no speed change expected there). Median, with min–max:
| Page | Metric | Before (live) | After (dev) |
|---|---|---|---|
| Home | Score | 46 (31–50) | 46 (42–47) |
| Home | LCP | 3.8 s (3.6–5.9) | 4.0 s (3.7–4.0) |
| Home | TBT | 2.8 s (2.7–6.8) | 4.0 s (3.2–5.9) |
| Product (refill) | Score | 34 (30–52) | 34 (33–36) |
| Product (refill) | LCP | 7.0 s (3.3–8.3) | 8.1 s (6.4–9.5) |
| Product (refill) | TBT | 4.3 s (3.5–7.5) | 4.5 s (3.7–5.0) |
| Collection | Score | 49 (47–58) | 43 (25–47) |
| Collection | LCP | 3.6 s (3.1–4.1) | 4.5 s (4.0–10.3) |
| Collection | TBT | 3.1 s (3.0–7.1) | 2.7 s (2.6–5.3) |

**Reading:**
- **Home and product pages:** ranges overlap fully; no measurable change.
- **Collection page:** the LCP element is the same banner image on both. One dev run was a network outlier (first paint 9.1 s); the other dev runs, 4.0–4.5 s against live's 3.1–4.1 s, could hide a small increase from the taller phone banner. I can't confirm it with 3 runs. **Re-measure at deploy.**
- **CLS:** at or below 0.003 on every page, before and after (collection live 0.023 in one run).
- **No runs discarded.** Raw data: `evidence/lighthouse-ab.json`.

### SEO (19 URLs, live vs dev)
| Check | Live | Dev |
|---|---|---|
| Title line break before the store name | every page | none |
| Product title, e.g. `/products/sauvage` | "Sauvage Perfume \| Calabrian Bergamot & Ambroxan – Al Sultan Cosmetics" (69) | "… – Al Sultan" (59) |
| Homepage `<title>` | "Al Sultan Cosmetics" | "Al Sultan Cosmetics – Perfumes & Refills in Lebanon" |
| Homepage `<h1>` | logo image | one text h1 (count = 1) |
| Pages, policies and blog sharing the store description | 9 of 9 tested | 0 |
| Collection descriptions with product counts | all (incl. "0 products") | none |
| `noindex` on thin pages | 0 | 7 tested pages (2 empty/tag collections, blog, 4 legacy pages) |
| `noindex` on size collections | none | none (unchanged, as requested) |
| Structured data types and counts | — | identical to live |
| Gallery image alt on a product without alt (`/products/oud-abyad`) | "" | "OUD ABYAD" |

### Accessibility (axe, WCAG 2.0/2.1/2.2 A and AA): `evidence/accessibility-axe-dev.txt`
| | Audit (live) | Dev |
|---|---|---|
| Theme colour-contrast nodes, contact 390 | 1 | **0** |
| Video section call to action (home) | failing | **passes** |
| Home 390 / 1350 | 14 / 5 | 13 / 4: the remaining nodes are product-rail cards and "Why" steps while faded by their **focus animation** (design decision, see §6) |
| Product, collection, builder, about (390 and 1350) | 0 | 0 |
| Third-party (WhatsApp) nodes | 2 per page | 2 per page (app, unchanged) |

### Mobile screenshots: `screens/`
| Pair | What it shows |
|---|---|
| `live-collection-375.png` vs `dev-collection-375.png` | Banner label and title visible below the header (label top 70 px under the 117 px header on live → 160 px on dev); photo below the heading |
| `live-pdpOriginal-375.png` vs `dev-pdpOriginal-375.png` | Breadcrumbs; no "AL SULTAN COSMETICS" line |
| `dev-builder-375.png` | Stage renders from HTML |
| 1350 px versions of each | Desktop checks |

**Every page and width checked:** 1 `<h1>`, no horizontal scroll, no page errors.

## 4. Regression tests (dev)
**Re-run 2026-11-09 after the share-title change:**
- **Automated suite: 42 of 46 tests passed** (3 notes). The 4 failures are the same as on 2026-11-08: the phone-only "rails" expectation, and 3 desktop cart steps.
- **Root cause of the desktop cart failures, confirmed:** Shopify answers the test browser's cart requests with **HTTP 429** on **both live and dev** (`POST /cart/add 429`, `POST /cart/clear.js 429`). It's a rate limit on headless traffic, not a theme defect.
- **Those steps, verified in a real browser on dev at 1366 px:**
  - size switch to 30 ml (variant URL updated);
  - Add to cart → drawer with "Add 1 more refill to save $2 on the pair";
  - checkout at $6.
- **Offers:** Buy 2 Get 1, 3 items $105 → $70 and 6 items $202 → $140; Refill Pair, 2 refills $12 → $10 and 3 refills $18 → $16.
- **Search:** "lattafa" returns 152 results; predictive suggestions show the Refill/Original labels.
- **Builder:** 6 of 6 notes, the 7th blocked, one stage scene, 0 errors.
- **Test carts cleared; no orders.**

### 2026-11-08 run
**Automated suite** (`evidence/regression-dev.txt`): **42 / 48 passed.** All 6 failures were verified by hand:
| Failure | What happened | Manual result |
|---|---|---|
| "home rails @1350" | That effect exists only on phones (known wrong expectation, same as Phase 8) | n/a |
| Desktop add-to-cart → drawer, quantity, checkout (4) | The test's add didn't register, and Shopify's bot check then hit `/cart` | **Passed** in the in-app browser on dev at 1366 px: Add to cart → drawer opens with the offer reminder → checkout shows $35 |
| Phone run of the same steps | | Passed |

**Manual checks on dev:**
| Area | Result |
|---|---|
| Six-note builder, desktop 1366 and phone 375 | All 6 steps; 6 of 6 notes; the 7th blocked; one stage scene (no duplicate); colours and plaque still driven by the script ("PHASE NINE" on the bottle); added at $35 with all 7 properties; 0 errors |
| Discounts | Buy 2 Get 1: 3 originals $105 → $70. Refill Pair: 4 refills $24 → $20. Unchanged. |
| Search overlay on phones | Suggestions panel sits above the filter pill |
| Theme check | No new findings in the changed files (the existing `TranslationKeyExists` false positives remain) |
| Test carts | Cleared. **No order placed.** |

## 5. Product-correction report: `product-corrections/` (complete, 2026-11-09)
**11 CSV files plus a README.** No product records were changed.

**Priorities:** P1 346 (141 with a severe issue), P2 647, P3 1,666.

**Key counts:**
| Area | Count |
|---|---|
| Titles | 1,861 ALL CAPS; ≈1,700 without a size; 49 misspelt; 64 with visible codes |
| Descriptions | 311 empty Body HTML; 13 groups of identical descriptions |
| Images | **961 of 2,662 images without alt (all 2,659 products checked)**; 2,656 single-image products |
| Brands | 1,877 vendor = store; a suggested brand for 1,087 |
| Collections | 860 in neither line; 56 typed "Original Package" outside it |
| Pricing | 3 refill price errors |
| Duplicates | 44 groups |
| URLs | 2 broken handles |
| Collection records | 63 |

## 6. Remaining issues (not changed in this phase)
| Issue | Why not changed | Needs |
|---|---|---|
| Product-rail cards, "Why" step numbers and the numbers-section label fall below 4.5:1 while faded by their focus animation | Changing the focus effect changes the design | Your decision |
| WhatsApp widgets: 3 floating elements, white-on-green contrast | Third-party app | App settings or vendor |
| Hero text baked into the image (cropped) | Needs new artwork | Design assets |
| Brand, sizes, titles, descriptions, images, SKUs, duplicates, collection membership | Product data | You (correction report) |
| Size collections 30/50/100 ml | Kept as they are, as instructed | Search Console data |
| Shipping policy, FAQ page, refund wording, claims | Admin, business information | You |
| Third-party scripts (Google ×3, TikTok, Instafeed, OpenAI) | Tracking is not to be changed | Your approval (separate proposal) |
| Product titles over 60 characters before the suffix | They come from the product SEO titles | Product data |
| Collection page LCP: possible small increase on phones after the taller banner (unconfirmed, 3 runs) | Within run-to-run noise | Re-measure at deploy; easy to tune the banner height |
| Homepage and builder share image (`og:image`) is the transparent logo file | Set in theme settings (your `config/settings_data.json`) | A 1200×630 share image in theme settings |

## 7. Deployment manifest (for your approval; not deployed)
**Base:** commit `3e2cbc6`. Before pushing, dev was verified identical to `3e2cbc6` for all 10 existing files. Live was last deployed from these same versions (Phase 8, `b62c94f`). It will be checked file by file against `3e2cbc6` at deploy time, and the deploy stops if anything differs.

| File | Change |
|---|---|
| `layout/theme.liquid` | Fixes 1–6 |
| `sections/header.liquid` | Fix 6 (logo wrapper div on the homepage) |
| `sections/main-product.liquid` | Fixes 7, 8 |
| `snippets/als-product-breadcrumbs.liquid` (new) | Fix 7 |
| `assets/als-pdp.css` | Fix 7 styles |
| `snippets/product-thumbnail.liquid` | Fix 9 |
| `snippets/product-media.liquid` | Fix 9 |
| `assets/als-collection.css` | Fix 10 |
| `assets/als-boutique.css` | Fixes 11, 12, 14 |
| `assets/als-boutique.js` | Fix 13 |
| `snippets/perfume-builder.liquid` | Fix 15 |
| `snippets/meta-tags.liquid` | Fix 16 |

**Procedure** (as for earlier deploys):
1. Your approval of an exact backup theme to delete (the library is 20/20).
2. Fresh live backup, verified.
3. Conflict check of these 11 files against live.
4. Push with `--only <file> … --nodelete --allow-live`.
5. Pull back and compare.
6. Live tests: SEO validation, builder, discounts, cart, checkout handoff, mobile screenshots, axe.

**Rollback:** publish the new backup, or push the `3e2cbc6` versions of the 11 existing files and delete `snippets/als-product-breadcrumbs.liquid`.

**Never pushed:** your files listed at the top, and the dev-only `assets/section-header.css` and `templates/index.json`.
