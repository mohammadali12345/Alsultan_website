# Phase 8 live deploy (2026-11-07)

**Result:** deployed and verified on live theme 143709175906 ("AlSultan - Approved Homepage Redesign").

- **Source:** commit `ecd1415` (Phase 8 code commits `ca3aac5`, `b0ed787`, `13181d6`, `7fa0983`, `a95c0ae`, `ca6a6d9`, `c2a8041`).
- **Not touched:**
  - discounts, prices, products, inventory, customers and Admin settings;
  - every pixel, app and app embed (Google, Meta, TikTok, OpenAI, Instafeed, Supachat, Customer events);
  - the FAQ page and the shipping policy (neither is published).

## 1. Theme slot (owner-approved deletion)
**Deleted:** 166679248994 "Backup-live-pre-p72-p9-2026-10-28", deleted after the owner approved this exact ID.

**Before deleting, it was checked as follows:**
- **Role:** it was unpublished.
- **Files:** 427, with **0 unique files**:
  - 423 are byte-identical (line endings ignored) to a version in Git history;
  - the other 4 are identical in the newer backup 166728859746 "Backup-live-pre-perfume-launch-2026-10-29".
- **Recovery coverage:** 100%.

## 2. Fresh live backup
- **Backup theme:** **167016857698** "Backup-live-pre-phase8-2026-11-07", unpublished.
- **Verification:** pulled in full after processing finished. Its 457 files are identical to a fresh live pull (`diff -rq`, line endings ignored).

## 3. Conflict check (before the push)
Live was pulled and compared with `7d8a948`, the commit last deployed:
- The 8 existing files were identical, with line endings ignored. `templates/page.faq.json` matched structurally; only Shopify's header comment differs.
- `snippets/als-product-kind.liquid` did not exist on live (new).
- The Buy 2 Get 1 and Refill files that were not part of this package (`als-trio-offer.liquid`, `als-refill-offer.liquid`, `main-cart-items.liquid`) also matched Git. The previous offer messaging was therefore intact.

## 4. Files deployed (9)
**Push command:** `shopify theme push --theme 143709175906 --only <file> … --nodelete --allow-live`, from a `git archive HEAD` stage.

| File | Change |
|---|---|
| `snippets/card-product.liquid` | Dead wishlist heart removed. Multi-size products link to their page ("Choose a size"); single-size products keep one-tap add. Refill/Original label. |
| `snippets/als-product-kind.liquid` (new) | The Refill / Original label. It is hidden inside the matching collection. |
| `sections/predictive-search.liquid` | Label in the search suggestions |
| `assets/als-boutique.css` | Label styles |
| `snippets/product-variant-options.liquid` | Price on each size button (single-option products with varying prices) |
| `assets/als-pdp.css` | Size-price styles; crossed out when sold out |
| `snippets/als-cart-offers.liquid` | Refill Pair reminder: says when it is applied and the total saved; the odd-refill nudge; route-based links |
| `templates/page.faq.json` | Refill answer: the saving repeats per pair (4 save $4, 6 save $6) |
| `assets/perfume-builder.css` | Reserves the first-step layout before the script runs (no visual change) |

**Push-back check:**
- A full pull of live after the push differs from the pre-deploy pull in exactly these 9 paths.
- 8 of them are byte-identical to Git. The FAQ JSON is structurally equal, and its new wording is present.

## 5. Live tests (theme 143709175906 confirmed on every check)
| Area | Result |
|---|---|
| Product cards | No wishlist button. Multi-size refills show "Choose a size: …" links to the product page; Originals keep quick add. Quick add on desktop (1366 px) and mobile (375 px) put 1 × SAUVAGE in the cart and opened the drawer. |
| Original / Refill labels | Search "sauvage": 23 of 24 cards labelled; the 24th belongs to neither collection. No labels inside the Original Package and Refill collections, as intended. |
| Predictive search | Live request and the real header search box on mobile: Refill / Original shown on each suggestion |
| Multi-size product | `/products/sauvage` (refill): buttons read 100 ml $12, 50 ml $8, 30 ml $6 |
| Sold-out sizes | `/products/azzaro-chrome`: 100 ml and 50 ml disabled with prices crossed out; the available 30 ml is preselected |
| Refill Pair | 2 refills: $12 → $10. 3: $18 → $16, with "add 1 more to save another $2". 4: $24 → $20. 6: $36 → $30. Each total matches its reminder ("Refill Pair applied: $N off"). |
| Buy 2 Get 1 | 3 items: $105 → $70 (1 free). 6, mixed prices including a $27 item: $202 → $140 (2 free, the 2 cheapest). 9: $309 → $212 (3 free). Reminder: "applied: N items free". |
| Cart page and drawer | Mobile cart page: discount line, reminder and total correct, no horizontal scroll. The drawer opens after quick add, with the Buy 2 Get 1 nudge. |
| Checkout handoff | 3 originals: checkout shows $110.00 → $75.00, the same as the cart ($70) plus $5 shipping. **No order placed.** |
| Six-note builder | Mobile (Playwright, Pixel 7): 6 steps; 6 of 6 notes; the 7th blocked; added at $35 with all 6 notes in the line properties. Desktop: the automated run was stopped by Shopify's bot check, so it was repeated in the in-app browser at 1366 px: same result, 0 errors. |
| Builder layout shift (live, Pixel 7, 4× CPU, 3 runs) | **0.001 / 0.002 / 0.009.** Before this deploy it was 0.102 to 0.108. The largest remaining shift is the WhatsApp popup (0.0067), not the builder. |
| Accessibility (axe WCAG A/AA, 390 and 1350 px) | No new violations. Flagged on search and the refill collection: the WhatsApp app buttons only. On Azzaro: the sold-out size buttons, which are unchanged from before, plus WhatsApp. |
| JavaScript errors | No theme `pageerror` on any tested page. The console errors came from Shopify's bot-check frame, the web-pixel sandbox and a 429 on Shopify's analytics endpoint, not from theme code. |
| Mobile layout | No horizontal scroll at 375, 390 and 1350/1366 px on the tested pages |
| Judge.me | Not on the theme (0 `jdgm` strings). The embed stays off. |
| Test carts | All cleared (cart API reports 0 items) |

**Not covered automatically:** Shopify's bot check blocked the Playwright accessibility run on `/products/sauvage`. That page's size buttons were checked by request in the browser instead.

**Pre-existing, outside this deploy:**
- On the phone search results page, the sticky "Filter and sort" button sits above the open search-suggestions panel.
- To fix later.

## 6. Rollback
- **Fastest:** publish backup 167016857698.
- **File level:** push the `7d8a948` versions of the 8 changed files, and delete `snippets/als-product-kind.liquid`.
