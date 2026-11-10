# Phase 9A live deploy (2026-11-09)

**Result:** deployed and verified on live theme 143709175906 ("AlSultan - Approved Homepage Redesign").
- **Pushed:** 19:43 UTC.
- **Source:** commit `dabc55b` (code commits `38cc273`, `3aaeb24`, `676ca64`, `99f4376`, `8d4bd12`), on GitHub branch `feat/original-package-offer`.
- **Not touched:**
  - products, collections, discounts, prices, inventory, customers and Admin settings;
  - tracking, pixels, apps and app embeds (`config/settings_data.json` is identical before and after);
  - Judge.me (stays off).

## 1. Owner-approved steps
| Step | Result |
|---|---|
| Delete backup **166730465378** "Backup-live-pre-cta-fix-2026-10-29" | Deleted after the owner approved this exact ID. Re-confirmed unpublished first. 0 unique files: 441 files, all covered by backup 166728859746 or Git history (see `deploy-manifest.md`). |
| Fresh backup | **167070597218** "Backup-live-pre-phase9a-2026-11-09" (`shopify theme duplicate`). Its 458 files are identical to a full live pull (`diff -rq`, line endings ignored). |
| Deploy | 12 files, with `--only` per file, `--nodelete` and `--allow-live`, from a `git archive dabc55b` stage. |

**Push details:**
- **First attempt: nothing pushed.** The CLI stopped at its "not a theme directory" prompt; a pull confirmed all 12 files were still the old versions.
- **Second attempt: succeeded.** I added `config/settings_schema.json` to the stage only so the CLI recognises a theme folder. It was identical to live and was not in the `--only` list.

## 2. Conflict check and push-back
- **Before the push:** live was pulled again. 11 of 11 existing files were identical to `3e2cbc6`, and the breadcrumb snippet was absent.
- **After the push:** a full live pull (459 files) differs from the pre-deploy pull in **exactly the 12 paths**, and all 12 are byte-identical to `dabc55b`.

## 3. Live verification (theme 143709175906 confirmed on every check)
| Area | Result |
|---|---|
| The 16 fixes | **18 of 18 rendered checks passed** (`live-2026-11-09/fix16-live.json`) |
| noindex | All 75 collection, page and blog URLs checked. **Exactly the 10 intended** URLs carry `noindex, follow`. 30/50/100 ml, brand, main and commercial pages are all indexable. |
| SEO head vs the pre-deploy backup | Only the intended changes: titles, the homepage h1 and og:title, and the product breadcrumbs. Canonicals, og:url, og:image, the twitter card and JSON-LD (types, block counts, 0 invalid) are identical. |
| Regression suite (Playwright) | 39 passed, 4 failed, 3 inconclusive. **The 4 failures are the Judge.me badge and widget, which are off on live by design.** That check expects the dev preview, where reviews are on. The 3 inconclusive are the desktop cart steps (Shopify HTTP 429 on `/cart/add`). |
| Desktop cart (in-app browser, 1366 px) | **Quick add:** drawer opened with the item. **Reminder:** "Add 2 more… / Add 1 more…" after the quantity change. |
| Offers | 3 originals $105 → $70; 6 mixed originals $202 → $140; 2 refills $12 → $10; 3 refills $18 → $16; 4 refills $24 → $20 |
| Checkout handoff | 6 originals: checkout shows 6 items at $140.00, the same as the cart. **Nothing entered, no order.** |
| Builder | 6 steps; 6 notes, the 7th and 8th blocked at "6 of 6". Added at $35 with all six notes, name, intensity and reference in the line properties. Stage scene in the HTML. No errors. |
| Test carts | Cleared (0 items) |

## 4. Lighthouse after deploy
Mobile; the pre-deploy backup preview vs live; 3 alternating pairs each.

| Page | Before (backup) | After (live) |
|---|---|---|
| Collection `/collections/original-package` | Score 43, LCP 4.2 s (4.1–6.9) | **Score 47, LCP 3.8 s (3.8–3.9)** |
| Builder `/pages/create-your-own-perfume` | Score 33, LCP 9.6 s (9.0–10.7) | **Score 41, LCP 4.8 s (3.5–4.9)** |

- **Collection page:** no regression. Live was faster in all 3 pairs, which confirms the earlier 49 → 43 dev result was noise.
- **CLS:** unchanged.

## 5. Rollback
- **File level (keeps the live theme ID; preferred):** push the `3e2cbc6` versions of the 11 existing files with `--only … --nodelete --allow-live`. Optionally delete `snippets/als-product-breadcrumbs.liquid`.
- **Whole theme:** publish backup **167070597218**.

**Library:** 20 of 20.
