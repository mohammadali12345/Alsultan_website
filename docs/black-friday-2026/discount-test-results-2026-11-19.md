# Real discount calculations: 19 November 2026 (no orders placed)

**Method:**
- Three restricted test **codes** copied the three Black Friday discounts exactly: same value, collection and "combines with product discounts only".
- Each code was a random 14-character code, limited to 1 use and one per customer, and expired at 23:00 tonight.
- Carts were built on the live storefront with all three codes applied together.
- Shopify's own line allocations were read from `/cart.js`, and the real checkout page was opened to read subtotal, discounts and total. Checkout was never submitted.
- **Afterwards:** all three codes were **deactivated** (Expired, 0 uses). The test kit is `discount-test-kit.js`.

**Codes:**

| Code | Discount ID |
|---|---|
| BFT45-… | 1509709086818 |
| BFT20-… | 1509709283426 |
| BFT10-… | 1509709512802 |

All three: **Expired**, 0 uses.

| # | Cart | Shopify result | Checkout | Verdict |
|---|---|---|---|---|
| 1 | 1 original (Sauvage $35) | $19.25, −$15.75 by BFT45 | $19.25 + $5 shipping = **$24.25** | PASS |
| 2 | 3 originals ($105) | $57.75, −$15.75 on each line (45%), **no Buy 2 Get 1** | $62.75 | PASS: Shopify gave the better offer; Buy 2 Get 1 did not stack |
| 3 | 1 Arabian perfume (Angham $27) | $21.60, −$5.40 by BFT20 | $26.60 | PASS |
| 4 | 1 refill 30 ml ($6) | $5.40, −$0.60 by BFT10 | $10.40 | PASS |
| 5 | 2 refills ($12) | $10.00 by **Refill Pair** (−$2); BFT10 not applied | $15.00 | **Expected before launch:** Refill Pair is still active and can't combine, so Shopify chose the better offer ($2 > $1.20). After launch Refill Pair is deactivated and 10% applies. **Recheck at launch.** |
| 6 | Original + Arabian + refill ($68) | $46.25: −$15.75 / −$5.40 / −$0.60, each line its own rate | $51.25 | PASS: mixed cart, no stacking |
| 7 | Lattafa × Al Hambra original (in Original Package; Arabian brand) | $9.90, 45% only | $14.90 | PASS: overlap gets 45%, never 45% + 20% |
| 8 | Khamrah Oudkhan refill (Arabian scent, a refill) | $5.40, 10% only | $10.40 | PASS: overlap gets 10%, never 20% + 10% |
| 9 | Non-eligible product (Tubees, $10) | $10.00, no discount | $15.00 | PASS |
| 10 | Case 6 + WELCOME-10 | WELCOME-10 **not applied**; Black Friday lines kept | $29.65 for original + refill | PASS: no stacking with WELCOME-10. Wheelio codes have the same "can't combine" setting. |

**Not testable before launch:**
- **The automatic versions** (IDs 1509708398690 / 1509708562530 / 1509708791906): switching them on early would expose them to every customer. They use the identical value, collection and combination settings as the tested codes.
- **The launch check:** the kit runs again with `CODES=` (empty) right after launch. Case 5 must then show $10.80.
