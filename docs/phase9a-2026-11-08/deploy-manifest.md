# Phase 9A live deployment manifest (prepared 2026-11-09, NOT deployed)

**Status:** ready. Waiting for the owner's three separate approvals:
1. **Delete one backup** (exact ID below).
2. **Create the fresh live backup.**
3. **Deploy.**

**Source:** branch `feat/original-package-offer` at `dabc55b`, pushed to GitHub.
- Code commits: `38cc273`, `3aaeb24`, `676ca64`, `99f4376`, `8d4bd12`.
- Report commit: `dabc55b`.

**Targets:**
- **Live:** theme 143709175906, "AlSultan - Approved Homepage Redesign".
- **Development:** theme 166458294370. All 12 files there match `HEAD` byte for byte (pulled 2026-11-09).

## 1. Deployment files (12)
**Current live (pulled 2026-11-09):** each of the 11 existing files is byte-identical (line endings ignored) to its version at `3e2cbc6`, the commit before Phase 9A. So the push contains only the Phase 9A changes: no conflicts, nothing unrelated, and no edits made in the Shopify editor since the last deploy.

| # | File | Live today | Change |
|---|---|---|---|
| 1 | `layout/theme.liquid` | = `3e2cbc6` | Titles on one line; long titles use the short suffix; homepage title; page-specific meta descriptions; `noindex, follow` rule; hidden homepage `<h1>` |
| 2 | `sections/header.liquid` | = `3e2cbc6` | The homepage logo wrapper is a `<div>`, not an `<h1>` |
| 3 | `sections/main-product.liquid` | = `3e2cbc6` | Renders the breadcrumbs; hides a vendor line that only repeats the store name |
| 4 | `snippets/als-product-breadcrumbs.liquid` | **new** | Visible breadcrumb trail |
| 5 | `assets/als-pdp.css` | = `3e2cbc6` | Breadcrumb styles |
| 6 | `snippets/product-thumbnail.liquid` | = `3e2cbc6` | Alt-text fallback |
| 7 | `snippets/product-media.liquid` | = `3e2cbc6` | Alt-text fallback (zoom) |
| 8 | `assets/als-collection.css` | = `3e2cbc6` | Collection banner on phones |
| 9 | `assets/als-boutique.css` | = `3e2cbc6` | Contrast fixes; search overlay layering; 44 px close button |
| 10 | `assets/als-boutique.js` | = `3e2cbc6` | Ticker repeats hidden from assistive technology |
| 11 | `snippets/perfume-builder.liquid` | = `3e2cbc6` | Stage scene rendered in the HTML |
| 12 | `snippets/meta-tags.liquid` | = `3e2cbc6` | Homepage `og:title` |

**Never pushed.** These are the owner's files or settings:
- `config/settings_data.json`
- `sections/main-page.liquid`
- `sections/newsletter.liquid`
- `snippets/header-drawer.liquid`
- `snippets/header-dropdown-menu.liquid`
- `templates/index.json`
- `assets/section-header.css`
- `checkout-prep/`
- `review-media/`
- `docs/`

**Not touched:**
- products, collections, discounts, prices or inventory;
- apps, app embeds, pixels or tracking;
- Shopify Admin settings.

## 2. Backup slot: DONE 2026-11-09
**Deleted:** 166730465378, after the owner approved this exact ID. It was re-confirmed as unpublished immediately before deletion.

**Library now:** 19 of 20. Live 143709175906 and development 166458294370 are unchanged.

**Pre-deletion check (kept for the record):**
**Library:** 20 of 20 (live + 19 unpublished). The development theme doesn't count.

**Candidate:** **166730465378** "Backup-live-pre-cta-fix-2026-10-29". It's unpublished, and it's an intermediate snapshot taken the same day as three other backups.

**Full pull, checked file by file:**
- **Files:** 441.
- **Unique files: 0.**
  - 426 are identical to the earlier backup 166728859746 "Backup-live-pre-perfume-launch-2026-10-29".
  - 13 are identical to a version in Git history.
  - 2 JSON templates (`page.create-your-perfume.json`, `product.perfume-builder.json`) are structurally identical to Git commit `c3b86f4`; only Shopify's generated header comment differs.
- **Recovery coverage:** 100%.

**Not recommended:**
- **Old pre-2026 themes** (Dawn, kalles, V03–V05, "Copy of AlSultan", Test_Design): they may hold design work outside Git.
- **The four newest backups:** they are the realistic rollback points.

## 2b. Fresh live backup: DONE 2026-11-09
- **Backup theme:** **167070597218** "Backup-live-pre-phase9a-2026-11-09", unpublished. Created with `shopify theme duplicate --theme 143709175906`.
- **Verification:**
  - Pulled in full after processing finished: 458 files.
  - Identical to a fresh full live pull, also 458 files (`diff -rq`, line endings ignored).
- **Library:** 20 of 20.
- **Conflict re-check against that same live pull:**
  - 11 of 11 existing files are identical to `3e2cbc6`.
  - `als-product-breadcrumbs.liquid` is absent, as expected.
- **Rollback point:** this backup is the rollback point for the Phase 9A deploy.

## 3. Procedure (only after each approval)
1. **Delete the approved backup** (approval 1): `shopify theme delete --theme 166730465378 --force --store s0fxf8-rf.myshopify.com`. Then list the themes to confirm 19/20.
2. **Fresh backup** (approval 2):
   - In Admin, open Themes, then live ⋯ › **Duplicate**. Rename the copy "Backup-live-pre-phase9a-YYYY-MM-DD".
   - After processing, pull it in full and confirm it matches a fresh live pull (`diff -rq`, line endings ignored).
3. **Conflict re-check, immediately before the push:**
   - Pull the 12 paths from live with `--only`.
   - Each of the 11 existing files must still equal `git show 3e2cbc6:<file>`, and the breadcrumb snippet must be absent.
   - **On any difference, stop and report.**
4. **Push** (approval 3):
   - Stage the files with `git archive dabc55b` (only the 12 files).
   - Run `shopify theme push --theme 143709175906 --store s0fxf8-rf.myshopify.com --path <stage> --only <each of the 12 files> --nodelete --allow-live`.
5. **Push-back check:**
   - Pull the 12 paths from live; they must be byte-identical to `dabc55b`.
   - A full live pull must differ from the pre-push pull in exactly these 12 paths.

## 4. Rollback
- **Fastest (whole theme, about 1 minute):** publish the fresh backup from step 2.
  - Note: publishing changes the live theme ID.
  - Its customizer settings are those at backup time, the same moment as the deploy.
- **File level (keeps the live theme ID; preferred):**
  1. Stage `git archive 3e2cbc6` with the 11 existing files.
  2. Push them with `--only … --nodelete --allow-live`.
  3. Optionally delete `snippets/als-product-breadcrumbs.liquid`. Once `main-product.liquid` is reverted nothing renders it, so it is harmless if left.
- **Single fix:** each fix is in its own file or block. For example, reverting only `assets/als-collection.css` undoes the banner change.
- **Rollback triggers:** any of the following.
  - Cart, discount or checkout behaviour differs from before.
  - A theme JavaScript error appears.
  - The builder fails.
  - Structured data has duplicates or errors.
  - A page that should be indexable shows `noindex`.

## 5. Post-deployment checklist (live; confirm `Shopify.theme.id = 143709175906` on every check)
**SEO head**
- [ ] **Homepage:**
  - title "Al Sultan Cosmetics – Perfumes & Refills in Lebanon" on one line;
  - `og:title` matches it;
  - exactly one `<h1>`, the visually hidden one;
  - the logo isn't a heading.
- [ ] **Long product title:** the AFNAN SET product ends in "– Al Sultan".
- [ ] **Meta descriptions:**
  - `/collections/kids`, `/pages/about-us` and `/policies/refund-policy` each have their own description;
  - no collection description contains "N products".
- [ ] **`noindex, follow` on exactly these URLs:**
  - `/collections/featured`, `/collections/mandatory-fees`;
  - tag URLs such as `/collections/qasida/qasida`;
  - `/blogs/news`;
  - `/pages/about`, `/pages/contact-us`, `/pages/valentine-landing-page`, `/pages/search-results-page`.
- [ ] **No `noindex` on:**
  - `/collections/30-ml`, `/collections/50-ml`, `/collections/100-ml`;
  - `/collections/original-package`, `/collections/refill-bottles`, `/collections/men`, `/collections/women`, `/collections/all`;
  - `/pages/about-us`, `/pages/contact`, `/pages/create-your-own-perfume`.
- [ ] **Canonicals, `og:url`, `og:image` and twitter card** are unchanged from before on home, product, collection and builder.
- [ ] **Structured data:** JSON-LD type counts are unchanged, with 0 invalid blocks.

**Product page**
- [ ] **Breadcrumbs:** visible, e.g. "Home / Original Package / SAUVAGE".
- [ ] **Vendor line:** no "AL SULTAN COSMETICS" line on `/products/sauvage-o`.
- [ ] **Alt text:** `/products/oud-abyad` image alt is "OUD ABYAD".
- [ ] **Sizes:** the variant switch works on `/products/sauvage`.

**Phone (390 px)**
- [ ] **Collection banner:** label and title sit below the header, the photo is under the heading, and there's no horizontal scroll.
- [ ] **Search results page:** opening search puts the header group at z-index 10; the close button is ≥ 44 px wide.
- [ ] **Ticker:** repeated items have `aria-hidden`; the first copies don't.

**Desktop**
- [ ] **Video section:** the call to action is bright gold.
- [ ] **Contact page:** the breadcrumb is at full opacity.

**Commerce (in-app browser; no order)**
- [ ] **Add to cart:** the drawer opens with the reminder.
- [ ] **Buy 2 Get 1:** 3 originals $105 → $70; 6 originals → $140.
- [ ] **Refill Pair:** 2 refills $12 → $10; 3 refills → $16.
- [ ] **Checkout:** the handoff reaches checkout with the matching total; nothing is entered.
- [ ] **Clean-up:** clear the carts.

**Builder**
- [ ] **Stage scene:** present in the page HTML.
- [ ] **Notes:** 6 steps; 6 notes allowed, the 7th blocked.
- [ ] **Cart:** the line properties hold all the notes; 0 errors.

**Tracking (observe only, change nothing)**
- [ ] **Google, Meta and TikTok:** each still fires `page_view`/`PageView` once per page.
- [ ] **WhatsApp:** the widget is present.
- [ ] **Judge.me:** still off on live.

**Performance**
- [ ] **Lighthouse mobile A/B** (3 pairs: live after the deploy vs the backup preview) on `/collections/original-package` and `/pages/create-your-own-perfume`.
- [ ] **Collection page:** expect no change (see §6).
- [ ] **Builder:** expect a lower LCP.

**Errors**
- [ ] **JavaScript:** no theme `pageerror` at 390 and 1350 px.

## 6. Final checks on 2026-11-09 (evidence in `final-checks/`)
**Collection-page Lighthouse (49 → 43): no confirmed regression.**
- **Same LCP element and request** on live and dev: the banner image `Artboard_9.png`, the 750 px file, 106 KB, high priority, eager, requested at the same point.
- **What changed:** only its box. On live it's 412×400 at the top. On dev it's 412×347, lower in the banner.
- **Isolation test:** identical page HTML, with only the new banner CSS added to live. Throttled like Lighthouse: 150 ms RTT, 1.6 Mbps, 4× CPU; third parties blocked; 6 alternating rounds.
  - Median LCP 3.26 s without the CSS, 3.52 s with it.
  - The direction split 3–3 between rounds.
  - Two identical dev configurations differed by 1.2 s, so 0.26 s is inside the run-to-run noise.
- **Isolation test caveat:** the "strip the CSS from dev" variant didn't apply, because Shopify minifies CSS and removes the comment it was keyed on. It is excluded.
- **Lighthouse deep runs:** more pairs gave noisy medians (live 3.8 s, dev 6.3 s LCP). The phases are dominated by render delay and TTFB swings that move both themes; the image download is the same.
- **Conclusion:** no code fix is warranted. Re-measure after the deploy.

**Regression suite (dev):** 43 passed, 0 failed, 3 inconclusive.
- **Desktop rails expectation:** the earlier failure is corrected. Drift rails are touch-only by design (`!isFinePointer`), so on desktop the test now expects carousels and no drift rails.
- **Inconclusive:** the 3 desktop cart steps. Shopify returned HTTP 429 to the test browser's `/cart/add`, so they are not counted as passed.
- **Manual cart evidence:** the in-app browser check (2026-11-09) stands: sizes, drawer, both offers and the checkout handoff.

**All 16 fixes on dev:** 18 of 18 rendered checks passed in one clean run (`fix16-final.json`). Earlier runs hit Shopify's bot check and 429s, which were not theme failures.

**noindex:** all 75 collection, page and blog URLs from the sitemap and menus were checked on dev and live (`robots-all-urls.json`).
- **noindex on dev:** exactly the 10 intended URLs.
- **Live:** no `noindex` anywhere.
- **Commercial landing pages:** none excluded.
- **Menu links:** the 2 tag URLs (`/collections/qasida/qasida`, `/collections/summer-feel-fresh/summer`) are linked from the menu but are filtered duplicates of indexable collections (`/collections/qasida`, `/collections/summer-feel-fresh`). They aren't in the sitemap.
- **Legacy pages:** `/pages/about` and `/pages/contact-us` duplicate `/pages/about-us` and `/pages/contact`, which stay indexable. Neither is in the menu.
