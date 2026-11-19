# Black Friday 2026: Shopify discount changes (PROPOSED, NOT APPLIED)

Read in Shopify Admin on 19 November 2026; nothing was changed. Every step below needs your approval of the exact change.

## 1. What exists today (verified in Admin)

| Discount | ID | Method / type | Scope | Value | Combines with | Dates | Used |
|---|---|---|---|---|---|---|---|
| Buy 2 Get 1 | 1421695418466 | Automatic, Buy X get Y | Buy 2 from **Original Package** (1,171 incl. drafts), get 1 from Original Package | Free | Nothing | Active from Jun 28, **no end date** | 645 |
| Refill Pair – Save $2 | 1498642481250 | Automatic, Buy X get Y | Buy 1 from **Refill Bottles** (634), get 1 from Refill Bottles | $2.00 off | Nothing | Active from Oct 27 11:21 AM, **no end date** | 183 |
| WELCOME-10 | 1487795781730 | Code, amount off order | Entire order, one use per customer | 10% | Nothing | Active from Sep 28 | 2 |
| WHEELIO 10% (832 codes) | 1411855614050 | Codes (Wheelio app), amount off order | Entire order, 1 use each | 10% | Nothing | Active from May 23 | 60 |
| WHEELIO 5% (7,811 codes) | 1411855777890 | Codes (Wheelio app), amount off order | Entire order | 5% | Nothing | Active | 237 |
| WHEELIO-FBCK 5% / 10% | 1411855745122 / 1411855581282 | 1 code each | Entire order | 5% / 10% | Nothing | Active | 0 |
| Refill Bundle – Save $2 (Wi BOGO+ app) | — | App | — | — | — | **Expired** | 0 |
| BUY2GET1, FREESHIP, WELCOME10, older Wheelio | — | Codes | — | — | — | **Expired** | — |

**Store time zone:**
- Discount dates are shown as GMT+3 for dates in September and GMT+2 for dates from late October onward, which is Beirut's daylight-saving change. So the store runs on Beirut time.
- 23 November 00:00 in the Admin date picker is therefore 23 November 00:00 Beirut, or 22:00 UTC on 22 November.

**Shopify's own rule for product discounts** (from the discount combination panel): "Product discounts: Multiple can apply per order · One per product (best value wins)." This is what makes the priority work without stacking. It must still be confirmed in a real cart (section 5).

## 2. Suspend the two regular promotions (deactivate, do not delete)

**Capability (verified in Admin):**
- Each discount has **Set end date** and **More actions › Deactivate**.
- An expired discount keeps all its settings and stays in the list: today's expired BUY2GET1 and Refill Bundle prove it.
- Nothing restarts an expired discount automatically. It only comes back if someone sets a new end date or activates it, which is what you asked for.

**Proposed change** (two edits, no deletion):

| Discount | Field | Today | Proposed |
|---|---|---|---|
| Buy 2 Get 1 (1421695418466) | End date | none | **22 Nov 2026, 11:59 PM** (expires at 23 Nov 00:00 Beirut, the moment Black Friday starts) |
| Refill Pair – Save $2 (1498642481250) | End date | none | **22 Nov 2026, 11:59 PM** |

**Why an end date rather than "Deactivate" now:**
- The offers keep running until the minute Black Friday starts.
- They are never active at the same time as the Black Friday discounts.

**Everything else stays unchanged:**
- title;
- collections;
- quantities;
- value;
- eligibility;
- combinations;
- usage history.

**Later restoration (only when you say so):** open each discount, remove the end date (or set a new start date), and save. Then clear "Regular offers end" in Theme settings so their messages come back.

**Theme side (built, on dev):**
- **Automatic hiding:** a "Regular offers end" setting (default `2026-11-23T00:00:00+02:00`) hides every Buy 2 Get 1 and Refill Pair message from that moment, with no settings edit needed:
  - collection cards and product notes;
  - cart reminders;
  - the empty-cart panel;
  - the two ticker items.
- **No automatic return:** the messages stay hidden until the field is cleared. They do not come back on 28 November.
- **Override:** unticking "Regular offers are active" hides them immediately.
- **If you don't approve the end dates:** clear "Regular offers end" before deploying, or the messages would disappear while the offers still run.

## 3. Create the three Black Friday discounts

All three are **automatic**, **Amount off products**, **Percentage**, **no minimum purchase requirement**, all customers, Online Store (POS excluded like the existing ones). Each runs from **Nov 23 2026, 12:00 AM to Nov 28 2026, 12:00 AM** (store time = Beirut).

| Title (the cart uses the "Black Friday" prefix) | Value | Applies to | Combines with |
|---|---|---|---|
| **Black Friday – 45% Original Package** | 45% | Collection **Original Package** | ☑ Product discounts · ☐ Order · ☐ Shipping |
| **Black Friday – 20% Arabian Perfumes** | 20% | New collection **Black Friday – Arabian Perfumes** (section 4) | ☑ Product discounts · ☐ Order · ☐ Shipping |
| **Black Friday – 10% Refills** | 10% | Collection **Refill Bottles** | ☑ Product discounts · ☐ Order · ☐ Shipping |

**Why the three must combine with product discounts:**
- Without it, a cart with an original and a refill would get only one of the three offers (the best one for the whole cart), not both.
- With it, Shopify applies **one product discount per product, best value wins**. So:
  - an Arabian original gets 45%, not 45% + 20%;
  - an Arabian-brand refill, if included in the Arabian collection, gets 20%, not 20% + 10%.

**Making the priority deterministic anyway (proposed):**
- The Arabian collection **excludes every Original Package product** (43 products today). Original and Arabian then never overlap, whatever Shopify's rule.
- **Arabian refills:** your priority order puts Arabian (20%) above Refills (10%). The overlap with Refill Bottles is left to best-value-wins, which gives 20%.
- **Alternative if you want refills always at 10%:** exclude refills from the Arabian collection too. See the eligibility report for the counts.

**Codes during the campaign:**
- WELCOME-10 and the Wheelio codes are **order** discounts that "can't combine with other discounts". The Black Friday discounts don't allow order combinations either.
- So a customer who enters one of these codes gets **either** the code **or** the Black Friday prices, not both.
- Which one Shopify keeps must be checked in a real checkout (section 5). Shopify normally keeps the better one, but that is not assumed here.

## 4. New collection: "Black Friday – Arabian Perfumes" (proposed)

- **Type:** manual collection, handle `black-friday-arabian-perfumes`. Manual, because brand names are not in the vendor field (for example Lattafa products have vendor "Al Sultan Cosmetics"), so a vendor-based smart collection would miss most of them.
- **Contents:** the verified list in `arabian-eligibility.csv` (`include = yes`). No existing product or collection is changed. Products are only **added** to this new collection.
- **Visibility:** published to the Online Store so it can be the 20% landing page and the Arabian note in the Noir Accord can link to it.
- **Theme:** after creating it, enter its handle in Theme settings › Black Friday campaign › "Arabian Perfumes collection handle". Until then no product shows the 20% note on live.

## 5. Tests before switching the campaign on

None of this can be tested without creating discounts, which needs your approval. Two options:

**A. Test before 23 November (recommended):**
- Create the three discounts as **codes** (`BFTEST45`, `BFTEST20`, `BFTEST10`) with the same scope, value and combinations, limited to **1 use each and ending 22 Nov**.
- Test a cart with those codes. No order is placed.
- Then delete the three test codes. This deletion is the only one in the plan, and it removes only test codes created for this purpose.
- **Limitation:** Buy 2 Get 1 and Refill Pair are still active then and can't combine, so the cart must avoid triggering them (one original only, one refill only), or the test waits until 23 Nov.

**B. Test at 00:05 on 23 November:** I run the full cart and checkout checks on the live store (no order placed) before you switch the campaign on.

**Checks:**

| # | Cart | Expected |
|---|---|---|
| 1 | 1 Original Package item ($35) | −45% → $19.25 |
| 2 | 1 Arabian perfume (not in Original Package) | −20% |
| 3 | 1 refill (30 ml, $6) | −10% → $5.40 |
| 4 | 1 original + 1 Arabian + 1 refill | each line its own %, nothing else |
| 5 | 1 Arabian-brand original (e.g. Al Hambra) | 45% only |
| 6 | 1 Arabian-brand refill, if any | 20% only |
| 7 | 3 originals | 45% each; **no** Buy 2 Get 1 |
| 8 | 2 refills | 10% each; **no** Refill Pair |
| 9 | Case 4 + WELCOME-10 at checkout | record what Shopify keeps |
| 10 | Checkout handoff | totals equal the cart; shipping unchanged; no order |

## 6. Order of operations (each step only after your approval)
1. Create the "Black Friday – Arabian Perfumes" collection with the approved product list.
2. Create the three Black Friday discounts (scheduled; inactive until 23 Nov 00:00).
3. Set the end dates on Buy 2 Get 1 and Refill Pair.
4. Run test option A or B.
5. **Theme deploy:** backup, then the 9 campaign files to live. Then in Theme settings:
   - enter the Arabian handle;
   - tick "Discounts are configured and verified".
6. After 23 Nov 00:00: live checks (section 5), screenshots, report.
