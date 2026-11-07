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
