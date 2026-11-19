# Black Friday 2026: The Noir Accord: launch report (19 November 2026)

**Status:**
- Built and tested on the development theme 166458294370.
- Committed on branch `feat/black-friday-2026` (`ae68ae2`), **not pushed**.
- **Nothing is live.** **No Shopify discount, collection or product was changed.**

**Offers:**

| Offer | Discount |
|---|---|
| Original Package | 45% |
| Arabian Perfumes | 20% |
| Refills | 10% |

**Campaign window:** 23 Nov 00:00 → 28 Nov 00:00, Beirut time.

**Review on dev:** `https://al-sultancosmetics.com/?preview_theme_id=166458294370&als_bf=preview`. Use `&als_bf=off` to leave preview. Both flags are ignored by the live theme.

## 1–2. Screenshots (`screens-v2/`, real renders of the dev theme)

| What | Phone (390 px) | Desktop (1440 px) |
|---|---|---|
| Original Package card (45%) | `phone-card-original.png` | `desktop-card-original.png` |
| Arabian card (20%, Lattafa brand page) | `phone-card-arabian-brand.png` | `desktop-card-arabian-brand.png` |
| Refills card (10%) | `phone-card-refills-lining-figures.jpg` (final numerals) | `desktop-card-refills.png` |
| The Noir Accord, open | `phone-accord-open.png` | `desktop-accord-open.jpg` |
| Product notes (45 / 20 / 10) | `phone-product-*.png` | `desktop-product-*.png` |
| Cart page | `phone-cart.png` | — |

Notes on the screenshots:
- **Preview strip:** the Noir Accord shows a "Preview… Not live" strip that never appears on live.
- **Countdown:** it counts from today.
- **Arabian landing card:** the Arabian collection page card uses the same design with "Arabian Perfumes · every piece". It renders once the proposed collection exists. The Lattafa page shows the brand-page version.
- **Refills screenshot:** `desktop-card-refills.png` and `phone-card-refills.png` were taken before the numeral fix ("10" in Cormorant's light "1" read like "IO"). The `.jpg` shows the fix.

### Creative decisions
- **The collection card is a perfume box:**
  - a black-burgundy lacquer panel with a fine guilloché texture;
  - a double hairline frame and four gold corner marks, like foil on a carton;
  - a large gold-gradient numeral with "% OFF" set beside it;
  - on the right, a graduated vial filled to the discount (a 10-step scale for desktop).
- **Motion:**
  - the card rises in once;
  - one soft sheen crosses it;
  - the vial fills over 1.6 s.
  - Nothing loops, and `prefers-reduced-motion` turns all of it off.
- **Size on a phone:** the card is about 260 px tall, with the numeral beside the title and the vial in the corner. The products start soon after it.
- **Mixed collections:** the ten brand pages carry the Heart note card. It says "Eligible Lattafa perfumes at 20% off. Each one shows the Black Friday note on its page", plus "Original Package pieces: 45%". It never claims that every product on the page is 20% off. The product page note always states the one discount that product gets.
- **The Noir Accord:**
  - updated to 45/20/10;
  - the floating seal stays bottom-left, the only free corner;
  - it rises above the sticky Add to Cart bar and hides behind open drawers;
  - its first-visit label never reaches the WhatsApp button.
- **No ticker and no announcement bar:** the ticker's two offer items are hidden, and only "Delivery all around Lebanon" remains.

## 3. Exact Shopify discount changes required
See [discount-plan.md](discount-plan.md):
- **Existing discounts:** all of them, verified in Admin.
- **New discounts:** the three new automatic discounts, with every field.
- **Combinations:** product discounts on; order and shipping discounts off.
- **Arabian collection:** a new manual collection, "Black Friday – Arabian Perfumes".
- **Test plan.**
- **Order of operations.**

## 4. Arabian Perfumes eligibility ([arabian-eligibility.csv](arabian-eligibility.csv))

**Method:**
- Read-only export of the storefront catalog: 2,657 products and 31 collections (19 Nov).
- Signals: the brand collections, the vendor field, and brand names with spelling variants in the title (Latafa/Lattafa, Lavern/Laverne, El Ezz/Elezz).
- **Key finding:** the vendor field is "Al Sultan Cosmetics" for 308 of them, so vendor alone can't define eligibility.

| Result | Products | Discount they get |
|---|---|---|
| **Eligible: include in the new collection** | **359** | 20% |
| Eligible if you confirm: brand in the title but missing from the brand collection (9 Lattafa, 1 Ibraq) | 10 | 20% once confirmed |
| In Original Package (3 Lattafa × Al Hambra, Ajmal Amber Wood, 2 Frankel sets) | 6 | **45%** |
| Store refills of Arabian scents (incl. 2 designer refills, Kayali Sweet Diamond and Versace Yellow Diamond, listed in the **Ibraq** collection) | 13 | **10%** |

**Eligible products per brand:**

| Brand | Eligible products |
|---|---|
| Afnan | 36 |
| Ajmal | 11 |
| Assaf | 24 |
| Assaf and Laverne (in both collections) | 52 |
| Elezz for Oud | 6 |
| Ibraq | 59 |
| Lattafa | 76 |
| Laverne | 58 |
| Qasida | 8 |
| Reef | 9 |
| Swiss Arabian | 19 |
| Afnan and Reef (in both collections) | 1 |

**Flags in the CSV `notes` column:**
- **Sub-labels:** 43 eligible products have a sub-label as vendor (Frankel, Arrogate, Enable, Noble, Wild Colt, Tubees, FAAN, Sets). They are included because the store lists them under Assaf, Laverne or Qasida. Please confirm.
- **Gift sets:** 66 eligible products are gift sets of these brands.
- **Sold out:** 10 eligible products are currently sold out.

**Recommendations:**
- **Arabian refills stay at 10%.** They are the store's refills, not brand-packaged perfumes, and this keeps the 20% and 10% collections apart.
  - If you prefer refills of Arabian scents at 20%, add the 11 that name an Arabian brand to the collection. Shopify's best-value rule then gives them 20%.
  - The two designer refills listed under Ibraq should stay at 10% either way.
- **Fix the Ibraq collection after the campaign:** it lists two designer refills. That collection change needs your approval and isn't required for the campaign.

## 5. Existing promotion deactivation plan
- **Discount side:** in Shopify, set the **end date** of Buy 2 Get 1 (1421695418466) and Refill Pair (1498642481250) to **22 Nov 11:59 PM**.
  - They expire as Black Friday starts.
  - Every setting is preserved; nothing is deleted.
  - Nothing reactivates them on 28 November.
  - Full detail is in discount-plan.md §2.
- **Theme side (built, on dev):** from the same moment, every message about them is hidden:
  - collection cards and product notes;
  - cart reminders;
  - the empty cart;
  - the ticker items.

  They stay hidden after 28 November until you clear "Regular offers end".

## 6. Discount stacking and overlap: test results

| Test | Result |
|---|---|
| Product notes on dev against the planned tiers. Sample of 28 products: 6 Arabian, 3 Arabian-in-Original, 4 Arabian-named refills, 2 title-only, 4 designer originals, 4 designer refills, 5 non-eligible. | **PASS 28/28** |
| Today's live discounts in a dev cart (3 originals) | Buy 2 Get 1 still applies: $105 → $70. Expected until its end date. |
| **Actual Black Friday calculations in Shopify** | **NOT RUN.** The discounts don't exist yet, and creating them needs your approval (discount-plan.md §5, options A or B). **No claim is made that the discounts work.** |

## 7. Campaign scheduling: test results (`gate-test.js`, real code)
**PASS 18/18:**
- live, switch off;
- one second before the start;
- the exact start;
- a New York visitor;
- mid-campaign;
- the last second of 27 Nov;
- midnight 28 Nov;
- 5 Dec, where the regular offers stay hidden;
- a week before, where the regular offers are still shown;
- preview and simulation flags ignored on live;
- dev preview and simulated boundaries;
- a page opened at 23:00 on 22 Nov switching both the campaign on and the regular offers off after exactly 3,600,000 ms.

Earlier, in a real browser: a page open across midnight 27/28 removed the campaign by itself.

**What follows the schedule:**
- the seal and the Noir Accord;
- the collection cards;
- the product notes;
- the cart line.

They all hang off the same `html.als-bf-on` class, set before first paint, so there is no layout shift.

**Other checks:**
- **Accessibility:** axe-core 4.10 reported 0 violations on the cards, notes and cart line. Earlier rounds covered the seal and the open Noir Accord.
- **Headings:** h1 collection → h2 card → h2 grid.
- **Theme check:** 0 offenses in the campaign files.
- **Regression:**
  - search (54 results for "lattafa");
  - perfume builder ("Step 1 of 6");
  - cart add, change and remove;
  - no page errors in the final phone run or the earlier desktop runs. The final desktop run was stopped by Shopify's bot check, so the desktop cards and notes come from the run just before it.

## 8. Files changed (commit `ae68ae2`)

| File | Change |
|---|---|
| `snippets/als-black-friday.liquid` | New: gate, seal and Noir Accord, collection cards, product note, cart line, regular-offer hider |
| `assets/als-black-friday.css` | New: seal and Noir Accord (loaded only during the campaign) |
| `assets/als-black-friday.js` | New: Noir Accord behaviour (loaded only during the campaign) |
| `config/settings_schema.json` | "Black Friday campaign" settings group, all defaults safe (switch off) |
| `layout/theme.liquid` | 2 render lines (head, body) |
| `sections/main-product.liquid` | 1 render line (product note) |
| `sections/main-collection-product-grid.liquid` | 1 render line (collection card) |
| `sections/main-cart-footer.liquid` | 1 render line (cart line) |
| `snippets/cart-drawer.liquid` | 1 render line (cart line) |

## 9. Remaining blockers (BLOCKED FOR APPROVAL)
1. **Create the "Black Friday – Arabian Perfumes" collection** with the 359 products, plus any of the 10 title-only products you confirm. Also decide the Arabian refills question.
2. **Create the three Black Friday discounts** (discount-plan.md §3).
3. **Set the end dates on Buy 2 Get 1 and Refill Pair.**
4. **Choose test option A or B**, then the checks in discount-plan.md §5. The checkout results are the proof that the offers work.
5. **Live theme deploy** (below).
6. **Theme settings on live (yours):**
   - enter `black-friday-arabian-perfumes` as the Arabian handle;
   - tick "Discounts are configured and verified".
7. **Confirm the sub-labels:** the 43 eligible products whose vendor is a sub-label (Frankel, Tubees, FAAN…).

**Other notes:**
- **Earlier comparisons were narrower than stated:** the full theme downloads used for earlier comparisons contained the theme code (459 files) but **not** `templates/*.json` or `locales/`. Those earlier "identical to live" checks therefore covered code only. None of the past deploys pushed those files, so nothing deployed is affected. The cause is under investigation, and the next backup check will compare templates as well.
- **Store time zone:** confirmed as Beirut only from the discount dates (GMT+3 in September, GMT+2 from late October). The zone name itself isn't shown on the settings page.

## 10. Live deployment and rollback plan
**Deploy (each step after approval):**
1. **Theme library:** it's full at 20 of 20. Approve one old backup to delete (verified to have 0 unique files first).
2. **Fresh backup** of live 143709175906. Verify it **including templates**.
3. **Conflict check:** the 6 existing files must equal `c09ced4`/live; the 3 new files must be absent.
4. **Push the 9 files** with `--only` and `--nodelete`. Live `settings_data.json` is not touched, so everything stays **off**.
5. **Check after the push:** the site is unchanged, nothing from the campaign shows, and the Buy 2 Get 1 messages still show until 23 Nov.
6. **After the discounts and collection exist:** you enter the Arabian handle and tick the switch.
7. **At 00:05 on 23 Nov:** live checks:
   - cards, notes and cart;
   - all checkout totals in discount-plan.md §5;
   - screenshots.

**Rollback:**
- **Instant, no deploy needed:** untick "Discounts are configured and verified". Every campaign element disappears.
- **Theme:** push the previous versions of the 6 edited files and delete the 3 new files, or publish the fresh backup.
- **Discounts:** deactivate the three Black Friday discounts. To restore Buy 2 Get 1 and Refill Pair, remove their end date and clear "Regular offers end".
