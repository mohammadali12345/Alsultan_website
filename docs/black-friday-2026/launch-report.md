# Black Friday 2026: The Noir Accord: production readiness (19 Nov 2026)

**Nothing is live.** No discount, collection, product or setting has been changed in Shopify. The theme work is on branch `feat/black-friday-2026`, verified on dev theme 166458294370.

**Preview links (dev theme; `als_bf=preview` shows the campaign before its dates):**

| Page | Link |
|---|---|
| Original Package (45%) | https://al-sultancosmetics.com/collections/original-package?preview_theme_id=166458294370&als_bf=preview |
| Arabian brand page (20%) | https://al-sultancosmetics.com/collections/lattafa?preview_theme_id=166458294370&als_bf=preview |
| Refills (10%) | https://al-sultancosmetics.com/collections/refill-bottles?preview_theme_id=166458294370&als_bf=preview |
| Product notes | https://al-sultancosmetics.com/products/sauvage-o?preview_theme_id=166458294370&als_bf=preview (45%) and `/products/angham-o` (20%) |
| Exit preview | add `&als_bf=off` |

**Screenshots:** `final-screens/`, real renders: phone 375 px and desktop 1440 px.

## 1. Design
Three cards, one family, each with its own personality:

| Card | Palette | Detail |
|---|---|---|
| **Original Package · 45%**, the hero | Black lacquer | A warm gold key light, metallic gold numeral, gold pill button, gold vial |
| **Arabian Perfumes · 20%** | Deep wine | Champagne-gold numeral and button, ambient rose light, the logo's eight-point star etched faintly behind the numeral, champagne vial |
| **Refills · 10%** | Ivory and champagne | Burgundy type, deep-gold numeral, burgundy pill button, soft daylight |

**Shared by all three:**
- 30 px rounded corners (24 px on phones) with an inset rounded hairline frame;
- layered shadows;
- a vial filled to the discount.

**Motion:**
- one entrance and one sheen pass, then still;
- on desktop the key light drifts toward the pointer.
- Reduced-motion users get none of it.

**Phone heights:**

| Card | Height |
|---|---|
| Original Package | 290 px |
| Arabian | 313 px |
| Refills | 272 px |

None scrolls sideways.

**The Noir Accord:**
- each note row and its vial take their card's colours (gold, wine-champagne, ivory), and so do the seal's three vials;
- the sheet has rounder corners and deeper light;
- the seal stays bottom-left, away from WhatsApp, Share, cart and the sticky Add to Cart bar.

## 2. Arabian Perfumes eligibility (ready for approval)
[bf-arabian-collection-members.csv](bf-arabian-collection-members.csv): **365 verified products** with product IDs and evidence. Brand counts:

| Brand | Products |
|---|---|
| Lattafa | 85 |
| Ibraq | 60 |
| Laverne | 58 |
| Assaf + Laverne (in both collections) | 52 |
| Afnan | 36 |
| Assaf | 20 |
| Swiss Arabian | 19 |
| Ajmal | 11 |
| Reef | 9 |
| Qasida | 8 |
| Elezz for Oud | 6 |
| Afnan + Reef (in both collections) | 1 |

**Outside sources confirmed** the sub-labels:
- Arrogate, Wild Colt, Frankel and Noble are Assaf;
- the "Tubees" Laverne items are Laverne fragrances;
- FAAN Qasida is Qasida.

**Excluded by rule:**
- **6 Arabian products in Original Package:** they get 45%.
- **13 refills:** they get 10%.

**Pending your confirmation:** 4 products whose brand no outside source confirms. They are Enable Rebel, Gris Erik, Morning Collection and Pegasus, listed in [bf-arabian-pending-owner.csv](bf-arabian-pending-owner.csv).

## 3. Exact Shopify changes (each waits for your approval)
Full field-by-field settings are in [discount-plan.md](discount-plan.md).

| # | Action | Exact change |
|---|---|---|
| A1 | Create collection | **Black Friday – Arabian Perfumes**, manual, handle `black-friday-arabian-perfumes`, Online Store, the 365 products |
| A2 | Create discount | **Black Friday – 45% Original Package**: automatic, amount off products 45%, collection Original Package, no minimum, combines with product discounts only, **Nov 23 12:00 AM → Nov 28 12:00 AM** (active through 27 Nov 23:59:59, Beirut) |
| A3 | Create discount | **Black Friday – 20% Arabian Perfumes**: same, 20%, collection from A1 |
| A4 | Create discount | **Black Friday – 10% Refills**: same, 10%, collection Refill Bottles |
| A5 | Edit discount | **Buy 2 Get 1** (1421695418466): end date **Nov 22 11:59 PM**. Nothing else changes; not deleted. |
| A6 | Edit discount | **Refill Pair – Save $2** (1498642481250): end date **Nov 22 11:59 PM**. Nothing else changes; not deleted. |
| A7 | Test codes (optional, recommended) | `BFTEST45`, `BFTEST20`, `BFTEST10`: copies of A2–A4 as codes, 3 uses each, ending tonight. Deleted after the test. |

**Effect of the dates:**
- A2–A4 show as **Scheduled** until 23 Nov 00:00, so customers can't use them earlier.
- A5–A6 expire at that same moment and **do not come back by themselves**.

## 4. Test results

| Check | Result |
|---|---|
| **Black Friday discount calculations in Shopify** | **NOT VERIFIED.** The discounts don't exist yet. The isolated method is A7 plus `discount-test-kit.js`, which runs 10 cases including mixed carts, overlaps, WELCOME-10 and checkout totals, with no orders. The final repeat with the real discounts runs at 00:05 on 23 Nov. |
| Test kit baseline (today's discounts, real carts and checkout) | Kit works. 1 original: $35, checkout $40 including $5 shipping. 3 originals: Buy 2 Get 1 still gives $105 → $70. |
| Checkout handoff on dev with the campaign on | Cart $41 → checkout subtotal $41, total $46 ($5 shipping). No order. Cart cleared. |
| Product notes against the planned tiers (28 sampled products, every category) | PASS 28/28 |
| Scheduling (real gate code: boundaries, New York visitor, page left open over midnight, old-offer hiding, live ignores preview flags) | PASS 18/18 |
| Old offer messages hidden (cards, notes, cart reminders, empty cart, ticker) | PASS |
| Accessibility (axe-core 4.10, cards + Noir Accord) | 0 violations |
| JavaScript errors / failed requests (fresh load, campaign on) | none |
| Layout shift (campaign on) | 0.000 |
| Links from cards and the Noir Accord | 200 |
| Search, perfume builder ("Step 1 of 6"), cart | PASS |
| Tracking markers (Google tags, Meta, TikTok, web pixels, WhatsApp, Wheelio): live vs dev | Identical (only Judge.me differs; it is dev-only) |
| Theme check, campaign files | 0 offenses |
| Dev = branch (10 files) | identical |
| Live conflict check | 6 edited files equal the Phase 9B live version; 4 new files absent |

**Limitations:**
- Shopify's bot check now blocks the automated test browser, so the final screenshots were taken in a normal browser.
- **Desktop screenshots are 800 px wide renders** of a 1440 px page.

## 5. Backup verification (templates, settings and locales included)
- **The gap:** earlier full downloads missed `templates/*.json` and `locales/*`. Pulling those groups explicitly works.
- **Live vs backup 167098744930:** compared across all 90 template, locale, config and section-group files. They are **identical** except `settings_schema.json`, which the Phase 9B deploy changed after that backup.
- **Deletion candidate 166740721762 "pre-v2-ribbed":** 445 files. Its one unique file, an older ticker version, is now archived in Git (`c485c16`). Deleting it would lose nothing. It is still **awaiting your approval**.

## 6. Deployment manifest (10 files)

| File | Live today | Change |
|---|---|---|
| `snippets/als-black-friday.liquid` | absent | New: gate, seal and Noir Accord, cards, notes, cart line, old-offer hider |
| `snippets/als-black-friday-card-style.liquid` | absent | New: the three card designs (collection pages only) |
| `assets/als-black-friday.css` | absent | New: seal and Noir Accord |
| `assets/als-black-friday.js` | absent | New: Noir Accord behaviour and card light |
| `config/settings_schema.json` | = Phase 9B | "Black Friday campaign" settings, safe defaults (switch **off**) |
| `layout/theme.liquid` | = Phase 9B | +2 render lines |
| `sections/main-product.liquid` | = Phase 9B | +1 render line |
| `sections/main-collection-product-grid.liquid` | = Phase 9B | +1 render line |
| `sections/main-cart-footer.liquid` | = Phase 9B | +1 render line |
| `snippets/cart-drawer.liquid` | = Phase 9B | +1 render line |

**What changes on live, and when:**
- **Right after the push:** nothing visible. The campaign switch is off.
- **From 23 Nov 00:00:** the Buy 2 Get 1 and Refill Pair messages disappear, matching A5–A6.

**Procedure (each step after your approval):**
1. Delete backup **166740721762**.
2. Duplicate live → "Backup-live-pre-black-friday-2026-11-…"; verify it including templates, locales and config.
3. Re-check conflicts.
4. Push the 10 files with `--only` and `--nodelete`.
5. Check after the push: only these files changed, and live looks unchanged.
6. **After A1–A6:** in Theme settings › Black Friday campaign, enter the Arabian handle `black-friday-arabian-perfumes`, then tick "Discounts are configured and verified".
7. **Tests:** test codes (A7) whenever you approve them; then the real discounts at 00:05 on 23 Nov (cards, notes, cart, checkout totals); screenshots.

## 7. Rollback
- **Instant (no deploy):** untick "Discounts are configured and verified". Every campaign element disappears.
- **Old offers:** after restoring their discounts, clear "Regular offers end" (or tick "Regular offers are active") to bring their messages back.
- **Theme:**
  - push the Phase 9B versions (`0e07777`) of the 6 edited files and delete the 4 new files;
  - or publish the fresh backup.
- **Discounts:**
  - deactivate A2–A4;
  - for A5–A6, remove the end date (Buy 2 Get 1 and Refill Pair resume with all their settings).

## 8. Owner approvals still needed
1. **A1:** create the Arabian collection with the 365 products, plus any of the 4 pending you confirm.
2. **A2–A4:** create the three scheduled discounts.
3. **A5–A6:** set the end dates on Buy 2 Get 1 and Refill Pair.
4. **A7:** create the test codes now, so real calculations are verified before 23 Nov.
5. **Delete backup 166740721762** to free a theme slot.
6. **Live theme deploy.**
