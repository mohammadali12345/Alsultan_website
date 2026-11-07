# Buy 2 Get 1: repeating offer (2026-11-07)

## Admin change (approved by the owner)
- **Discount:** "Buy 2 Get 1", automatic, Buy X get Y, ID `1421695418466`.
- **Before:** "Set a maximum number of uses per order" was ticked, Allocation limit **1**. The summary read "1 use per order".
- **Change:** that box unticked and saved. After a reload, the limit field is absent and the summary no longer shows a per-order limit.
- **Unchanged:**
  - title and status;
  - automatic, all customers, POS excluded;
  - buys 2 from Original Package, gets 1 from Original Package, value Free;
  - no combining (product, order and shipping combinations all off);
  - start Jun 28, no end date;
  - no new discount created; no price changed.

## Behaviour before the change (live cart, 2026-11-07)
3, 6, 9 and 12 mixed-price items all got **1** free item ($10).

## Behaviour after the change (live cart, mixed prices)
| Cart | Unit prices ($) | Free units (Shopify) | Discount |
|---|---|---|---|
| 3 originals | 10, 35, 50 | 1 ($10) | −$10 |
| 4 | 10, 29, 38, 50 | 1 ($10) | −$10 |
| 5 | 10, 27, 35, 39, 50 | 1 ($10) | −$10 |
| 6 | 10, 20, 30, 37, 40, 50 | **2** ($10, $20) | −$30 |
| 9 | 10, 18, 27, 30, 35, 37, 39, 45, 50 | **3** ($10, $18, $27) | −$55 |
| 12 | 10, 18, 20, 27, 30, 32, 35, 37, 39, 40, 45, 50 | **4** ($10, $18, $20, $27) | −$75 |
| 6 × one product ($30) | 30 × 6 | 2 | −$60 |
| 6 originals + 2 refills | — | 2 (refills don't count; Refill Pair not combined) | −$30 |

**Free items are always the lowest-priced eligible items.**

**Checkout (12-item cart, no order placed):** "12 items", total price $388.00 → discounted price **$313.00** ($383 of products + $5 shipping − $75).

## Theme follow-up (dev 166458294370, not live yet)
- **`snippets/als-cart-offers.liquid`:** shows how many items are free (e.g. "Buy 2, get 1 free applied: 2 items free"). Adds "Add N more items for another free one" when the count isn't a multiple of 3. Verified on dev for 1–7 and 12 items against the discounts Shopify applied.
- **`templates/page.faq.json`:** the answer now says the offer repeats for every three items. It was "once per order".
- **`snippets/als-trio-offer.liquid`:** code comment only (no visible change).
- **The offer card and product-page note** ("Mix & match any three… the lowest-priced is free") stay correct and need no change.

## Live deployment of the messaging (2026-11-07)
**Owner approval:** "Yes, proceed with deploying the updated Buy 2 Get 1 Free cart reminder and FAQ text to live". The theme deletion was approved separately, by exact ID.

| Step | Result |
|---|---|
| Changed files reviewed | **3, messaging only:** `snippets/als-cart-offers.liquid` (reminder text and counting), `templates/page.faq.json` (one answer), `snippets/als-trio-offer.liquid` (code comment only; keeps live in sync with Git). |
| Conflict check | All 3 live files equal `d0643fb` (the FAQ JSON compared structurally): no conflicts, before and after the backup. |
| Theme deleted (approved) | **166671122530** "Backup-live-pre-Phase7-2026-10-27": unpublished; 427 files, 423 in Git history, 4 identical to backup 166679248994, **0 unique**. |
| **Fresh backup** | **167012499554** "Backup-live-pre-b2g1-messaging-2026-11-07": **457 / 457 files identical** to live. |
| Push | Exactly these 3 files (`--only`, `--nodelete`). Pulled back identical. A full live pull against the backup shows **only these 3 files changed**. |

### Live verification (theme 143709175906)
The reminder text was checked on both the cart page and the cart drawer, and they matched every time.

| Original Package items | Free (Shopify) | Reminder |
|---|---|---|
| 1 | 0 | Add 2 more Original Package items and the lowest-priced is free. |
| 2 | 0 | Add 1 more Original Package item and the lowest-priced is free. |
| 3 | 1 | Buy 2, get 1 free applied. Your lowest-priced original is free. |
| 4 | 1 | …applied. Add 2 more items for another free one. |
| 5 | 1 | …applied. Add 1 more item for another free one. |
| 6 | 2 | Buy 2, get 1 free applied: 2 items free. Your 2 lowest-priced originals are free. |
| 9 | 3 | …3 items free. Your 3 lowest-priced originals are free. |
| 12 | 4 | …4 items free. Your 4 lowest-priced originals are free. |

- **FAQ template** (`/pages/contact?view=faq`): "…It applies automatically in your cart and repeats for every three items: 6 items get 2 free, 9 get 3 free, and so on." The FAQPage JSON-LD carries the same text. **No FAQ page was published** (`/pages/faq` returns 404).
- **Unchanged:** Refill Pair −$2 on 2 refills; the Buy 2 Get 1 discount (not edited again); prices; Judge.me (0 elements on live).
- **Test carts:** cleared (0 items).
- **Rollback:**
  - **Quickest:** publish backup 167012499554.
  - **File level:** push the `d0643fb` versions of the 3 files.
