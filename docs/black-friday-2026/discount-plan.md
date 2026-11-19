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

**Schedule:**
- **Shopify end time:** Shopify sets end times to the minute, so **Nov 28, 12:00 AM** is the setting that keeps the offers active through 27 Nov 23:59:59.
- **Before 23 Nov:** the discounts show as **Scheduled**. Customers can't use them before 23 Nov 00:00.

**Priority without stacking (final):**
- The Arabian collection contains **no Original Package product and no refill**. The three discounts therefore cover separate products, and no line can match two of them.
- On top of that, Shopify's own rule for product discounts applies: "One per product (best value wins)".
- Expected result:
  - an Arabian original gets 45%;
  - an Arabian-scent refill gets 10%;
  - an Arabian perfume gets 20%.

**WELCOME-10 and Wheelio codes:**
- These are **order** discounts that "can't combine with other discounts". The Black Friday discounts don't allow order combinations either.
- So a customer gets the code **or** the Black Friday prices, not both.
- Which one Shopify keeps is **recorded** by the test kit (case 10). It is not assumed.

## 4. New collection: "Black Friday – Arabian Perfumes" (ready for approval)

- **Type:** manual collection, title **Black Friday – Arabian Perfumes**, handle `black-friday-arabian-perfumes`, published to the Online Store.
- **Why manual:** the vendor field doesn't hold the brand (for example 308 Lattafa and other Arabian products have vendor "Al Sultan Cosmetics"), so a vendor rule would miss them.
- **Members: 365 products,** listed in [bf-arabian-collection-members.csv](bf-arabian-collection-members.csv) with product IDs and the evidence for each:
  - 355 are in the ten brands' own collections;
  - 10 name the brand in their title (9 Lattafa, 1 Ibraq);
  - sub-labels are included only where an outside source confirms the brand:
    - Arrogate, Wild Colt, Frankel and Noble are Assaf;
    - Laverne fragrances are sold by the distributor Tubees;
    - Qasida is FAAN's line.
- **Left out:**
  - the 6 Arabian-brand products in Original Package, which get 45%;
  - the 13 refills, which get 10%;
  - 4 products **pending your confirmation** (Enable Rebel, Gris Erik, Morning Collection, Pegasus), listed in [bf-arabian-pending-owner.csv](bf-arabian-pending-owner.csv).
- **No existing product or collection is changed;** products are only added to this new collection.
- **Theme:** enter `black-friday-arabian-perfumes` in Theme settings › Black Friday campaign › "Arabian Perfumes collection handle".

## 5. Real calculation tests

**Shopify limits:**
- An automatic discount can't be tried before its start date.
- Making it active early would expose it to every customer.

**Isolated method (recommended, needs approval):**
1. Create three **test codes** that copy the automatic discounts exactly:

   | Code | Value | Applies to | Combines with | Limits |
   |---|---|---|---|---|
   | `BFTEST45` | 45% | Original Package | Product discounts only | 3 uses, ends tonight 23:59 |
   | `BFTEST20` | 20% | Black Friday – Arabian Perfumes | Product discounts only | 3 uses, ends tonight 23:59 |
   | `BFTEST10` | 10% | Refill Bottles | Product discounts only | 3 uses, ends tonight 23:59 |

   They work only for someone who types them, so customers aren't exposed.
2. Run [discount-test-kit.js](discount-test-kit.js) with `CODES=BFTEST45,BFTEST20,BFTEST10`. It builds each cart, reads Shopify's own line discounts from the cart, opens the real checkout and reads Subtotal, Discount and Total. It never submits an order.
3. Delete the three test codes. This removes only the codes created in step 1.

**Limitation of the codes test:**
- Buy 2 Get 1 and Refill Pair are still active until 23 Nov and can't combine. In the "3 originals" and "2 refills" carts, Shopify picks one offer, and the result is recorded.
- The final check therefore repeats with the real automatic discounts at **00:05 on 23 Nov** (`CODES=` empty).

**Kit status:**
- **Baseline run today:** the kit builds carts and reads Shopify's cart and checkout. No orders, carts cleared.
  - **1 original:** $35, and checkout showed $40 including $5 shipping.
  - **3 originals:** Buy 2 Get 1 still gives $105 → $70.
  - **1 Arabian perfume:** $27.
- Shopify rate-limited the run after 3 of 10 carts. Retries are now built in.
- **No Black Friday calculation has been verified yet.**

**Cases and expected results (computed from live prices at run time):**

| # | Cart | Expected |
|---|---|---|
| 1 | 1 Original Package item (Sauvage $35) | $19.25 |
| 2 | 3 originals | 45% on each, no Buy 2 Get 1 on top |
| 3 | 1 Arabian perfume (Angham $27) | $21.60 |
| 4 | 1 refill 30 ml ($6) | $5.40 |
| 5 | 2 refills | 10% each, no Refill Pair on top |
| 6 | Original + Arabian + refill | each line at its own % |
| 7 | Al Hambra × Lattafa original | 45% only |
| 8 | Khamrah Oudkhan refill | 10% only |
| 9 | Non-eligible product | no discount |
| 10 | Case 6 + WELCOME-10 | record what Shopify keeps |

## 6. Order of operations (each step only after your approval)
1. Create the "Black Friday – Arabian Perfumes" collection with the approved product list.
2. Create the three Black Friday discounts (scheduled; inactive until 23 Nov 00:00).
3. Set the end dates on Buy 2 Get 1 and Refill Pair.
4. Run test option A or B.
5. **Theme deploy:** backup, then the 9 campaign files to live. Then in Theme settings:
   - enter the Arabian handle;
   - tick "Discounts are configured and verified".
6. After 23 Nov 00:00: live checks (section 5), screenshots, report.
