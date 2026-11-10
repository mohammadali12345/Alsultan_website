# Phase 9B/9C live deployment record: 2026-11-10

**Live theme:** 143709175906 "AlSultan - Approved Homepage Redesign"
**Pushed:** 16:32 UTC, 11 files from branch `feat/phase9b-9c` (code commits `8272a35`…`5298163`), using `--only` per file with `--nodelete --allow-live`.
**Each step was approved by the owner in chat.**

## Steps

| Step | Result |
|---|---|
| Delete backup **166739312738** "Backup-live-pre-photo-fix-2026-10-29" | Deleted after the owner approved this exact ID. Re-confirmed as unpublished first. 0 unique files: 438 of its 443 files are in Git history, and the other 5 matched live. Library went to 19/20. |
| Fresh backup **167098744930** "Backup-live-pre-phase9b-2026-11-10" | Created. A full pull is identical to live (459 files, line endings ignored). Library is back at 20/20. |
| Conflict re-check | Live was identical to the post-9A pull (459 files). The 9 existing files equaled `c09ced4`, and the 2 new snippets were absent. |
| Stage | `git archive HEAD` of the 11 files. Every staged file was identical to the tested development theme. |
| Push | 11 files to live. |
| Push-back check | A full live pull (461 files) differs from the pre-push pull in exactly the 11 paths (`live-2026-11-10/push-back-diff.txt`), each byte-identical to the commit. |

## Live checks

| Check | Result |
|---|---|
| Phase 9B checks (`b1check.js`, THEME=live) | **PASS 9/9** (`live-2026-11-10/phase9b-checks-live.txt`) |
| Product schema | **PASS.** `/products/sauvage-o` and `/products/sauvage`: valid JSON-LD, no store-name brand, no "Default Title". `faan-qasida-bakhur-perfume` keeps `brand: FAAN`. |
| Stylesheet loading | **PASS.** Cart look CSS is non-blocking; drawer and price CSS stay blocking; no slideshow CSS on home. |
| Cart drawer on a phone (375 px, in-app browser) | **PASS.** Opens visible, full width, 2.67 px gold left border, offer reminder, checkout button. |
| Offers | **PASS.** 3 × $35 originals: $105 → $70. 2 × 30 ml refills: $12 → $10. 3 × 30 ml refills: $18 → $16. 6 mixed originals: not re-run, since no deployed file calculates prices. Cart cleared; no order. |
| Collection page on a phone (`/collections/original-package`) | **PASS.** 180 px photo band, no sideways scroll, 42 links, no self-link, minimum tap height 44 px, h1 → h2 order. |
| Collection meta descriptions (32 collections) | **PASS.** None empty; rasasi and lavern use the fallback (`live-2026-11-10/collection-meta-live.txt`). |
| Delivery component | **PASS.** Off: 0 `[data-als-delivery]` on collection, product and drawer. |
| Perfume builder | **PARTIAL.** Renders "Step 1 of 6", 50 ml at $35, 12 controls. The full 6-note flow was not re-run on live. Builder files were not part of this deploy. |

## Not run: connection degraded

From about 16:40 UTC this computer's connection was badly degraded:
- Google took 6–20 s, and a 1-hour wait never saw 5 fast requests in a row;
- `ERR_SOCKET_NOT_CONNECTED` errors in the browser;
- the backup theme was equally slow (first response 18.6 s), so the slowness is not the deploy.

These were therefore not run, or timed out:

| Check | Status |
|---|---|
| Regression suite (`t-regress-live.js`, includes the builder flow) | **INCONCLUSIVE.** It timed out on the first page load. Re-run when the connection is normal. |
| Phase 9A fixes (`fix16-live.js`) | **INCONCLUSIVE.** It timed out on the first page load. Re-run. |
| Lighthouse, live vs backup 167098744930 (`lhpkg/lhpost9b.js`, 3 pairs) | **NOT RUN.** Results under this network would be meaningless. Caveat for the re-run: the backup is loaded in preview mode, which adds the preview bar. |
| Tracking events (observe only) | **NOT RUN.** No tracking files were deployed. |

**No performance gain is claimed.**

## Rollback
- **Whole theme:** publish backup **167098744930**.
- **File level:** push the `c09ced4` versions of the 9 existing files and delete the 2 new snippets. See `deploy-manifest.md` §3.

## Not changed
Products, collections, discounts, tracking, apps, Shopify Admin settings and live `settings_data.json`.
