# Live deployment, 2026-11-06: November improvements (no Judge.me) and the offer card text

Live theme: **143709175906** "AlSultan - Approved Homepage Redesign". Store: https://al-sultancosmetics.com

There were two deploys, each with its own approved theme deletion, fresh backup, conflict check and live tests.

| | Deploy 1: 28-file improvement package | Deploy 2: offer card text |
|---|---|---|
| Owner approval | "FINAL APPROVAL — DELETE BACKUP AND DEPLOY LIVE" | "I approve completing this text-only live update", plus the exact theme ID approved in chat |
| Theme deleted (unpublished, 0 unique files) | 166626328674 "AlSultan BACKUP Live 2026-10-26 pre-phase5.1" | 166644613218 "Backup pre-Phase 6 (2026-10-27)" |
| **Backup before deploy** | **166964985954** "Backup-live-pre-nov-improvements-2026-11-06" | **166965641314** "Backup-live-pre-card-text-2026-11-06" |
| Backup verification | 449 / 449 files identical to live (full pull of both, line endings ignored) | 456 / 456 files identical to live |
| Conflict check | 27 files equal base `09e40d1` or are new. `header-group.json` equals the 11-05 live snapshot; its only difference is the planned ticker change. | Live `snippets/als-trio-offer.liquid` equals `e94d954`, and nothing on live changed since deploy 1 (full diff: 0 files). |
| Files pushed | 28 (list below), with `--only` per file | 1: `snippets/als-trio-offer.liquid` |
| Post-push check | 28 / 28 pulled back identical. `page.faq.json` differs only by Shopify's auto-generated header comment; the JSON is equal. A full live pull against the backup showed exactly these 28 files changed (449 → 456 files, 7 new). | Pulled back identical; the removed line is absent. |

## What deploy 1 shipped (28 files)
- **Assets:** `als-boutique.css`, `als-faq.css`, `als-pdp.css`, `als-reviews.css`, `als-trio-offer.css`, `cart-premium.css`, `global.js`
- **Layout:** `layout/theme.liquid`
- **Sections:** `als-faq.liquid`, `cart-notification-product.liquid`, `custom-map.liquid`, `custom-store-features.liquid`, `footer.liquid`, `header-group.json`, `luxury-hero-slider.liquid`, `main-cart-footer.liquid`, `main-cart-items.liquid`, `main-collection-product-grid.liquid`, `main-product.liquid`
- **Snippets:** `als-cart-offers.liquid`, `als-trio-offer.liquid`, `cart-drawer.liquid`, `perfume-builder.liquid`, `product-premium-micro-trust.liquid`, `product-variant-picker.liquid`
- **Templates:** `page.aboutus.json`, `page.faq.json`, `product.json`, using the **no-reviews** variant from `deploy/live-no-reviews/`

**Not pushed:** the owner's files `config/settings_data.json`, `sections/main-page.liquid`, `sections/newsletter.liquid`, `snippets/header-drawer.liquid`, `snippets/header-dropdown-menu.liquid`.

## What deploy 2 changed
In the Original Package collection card, the line "One free item per order ◆ Cannot be combined with other offers." was removed.
- The heading, eyebrow, description, emblem, colours, animation and responsive layout are unchanged.
- Its CSS rules were left as they are (now unused) so that nothing else changes.
- The product-page note and the Refill card were not touched.
- The Shopify discount was not touched. It still doesn't combine with other discounts, as before.

## Live test results
### Judge.me stays off (22 page loads: 11 pages, mobile and desktop)
- **Pages checked:** home, Original Package, Refill bottles, 3 product pages, search, cart, About, Contact, and the perfume builder.
- **Result:** on every page, the theme is 143709175906 with:
  - 0 Judge.me elements, 0 visible stars, 0 Judge.me scripts;
  - 0 Judge.me network requests;
  - the reviews stylesheet not loaded;
  - 0 horizontal overflow and 0 page errors.
- **Settings:** no Judge.me or review settings were changed.

### Offer card (live, after deploy 2)
| Width | Card | Heading | Terms line | "One free item…" | "Cannot be combined…" | Overflow |
|---|---|---|---|---|---|---|
| 320 | yes | Buy 2, get 1 free | gone | gone | gone | 0 |
| 390 | yes | Buy 2, get 1 free | gone | gone | gone | 0 |
| 430 | yes | Buy 2, get 1 free | gone | gone | gone | 0 |
| 768 | yes | Buy 2, get 1 free | gone | gone | gone | 0 |
| 1350 | yes | Buy 2, get 1 free | gone | gone | gone | 0 |

- **At every width:** the animation is `als-offer-rise`, the emblem has 3 boxes, and the Refill card still reads "Buy any 2 refill bottles & save $2".
- **Screenshots:** `live-results/card-live-390.png`, `live-results/card-live-1350.png`.

### Cart and discounts (live; read-only checks with test carts, no orders)
| Cart | Discount Shopify applied |
|---|---|
| 1 original | none |
| 2 originals | none; the cart reminder reads "Add 1 more Original Package item and the lowest-priced is free." |
| 3 originals | Buy 2 Get 1 ($35) |
| 1 refill | none |
| 2 refills | Refill Pair – Save $2 ($2) |
| 3 originals + 2 refills | Buy 2 Get 1 only (it doesn't combine, as configured) |

- **Checkout handoff:** the Check out button opens the Shopify checkout (`/checkouts/cn/…/en-lb`). Nothing was entered and no order was placed.
- **Discounts, prices and products:** no changes. They were never touched.

### Six-note perfume builder (live)
| Run | How | Steps | Notes | 7th note | Cart |
|---|---|---|---|---|---|
| Mobile (Pixel 7) | Playwright | For → Personality → Notes → Intensity → Name → Reveal | 6 of 6 | blocked | 1 × "Create Your Own Perfume 50ml", $35.00, 6 notes, name and reference saved |
| Desktop 1350 | In-app browser, real click on Add to cart | same 6 steps | 6 of 6 | blocked | same: $35.00, 6 notes, name shown in the cart |

**Limitation:** the desktop run in Playwright was blocked twice. Shopify answered automated `/cart.js` requests with 429 "Verifying your connection" (rate limiting of automated traffic, not a theme fault). As agreed, desktop was checked in the in-app browser instead.

### Footer, map and FAQ (live)
- **Footer links:** `mailto:alsultancosmetics4@gmail.com` and `tel:+96176969882`; 0 `#` links.
- **Contact map:** the iframe has a descriptive title.
- **FAQ template** (`/pages/contact?view=faq`): 10 questions and FAQPage JSON-LD. No public FAQ page exists yet; creating one is an Admin step that needs approval.

### Full regression sweep (live, Playwright, 390 and 1350 px): 42 / 49 passed
- **390 px: everything passed.**
  - Home hero and the ticker offer, with no countdown.
  - The mobile menu opens and closes.
  - Predictive search returns 21 results.
  - Original Package: cards, the offer card, the filter and sort.
  - Sort by price works.
  - The Refill card is unchanged.
  - The variant switch works, and the refill product page keeps its note.
  - The original product page: no Default Title, the offer note, no stars and no review widget.
  - The zoom viewer and the sticky Add to Cart.
  - The cart drawer reminder: "Add 2 more" changes to "Add 1 more" after a quantity change.
  - Checkout handoff.
- **Overflow at 320–1350 px:** none on home, the collection, 2 product pages, About or the cart.
- **Page errors:** 0 at both widths.
- **The 7 failures (none are defects):**
  - **"Home rails present @1350":** a wrong expectation in the test. The drift rail is a mobile-only effect (`als-mobile-motion.css`).
  - **The cart drawer, quantity and checkout steps @1350 (3):** Shopify showed its bot check to automated cart traffic at that moment (logged in the run). The same desktop flow passed by hand in the in-app browser: the cart reminder and the checkout handoff (see above).
  - **The other 3:** the same blocked cart sequence (dependent steps).

## Test carts
All test carts were cleared: both test browsers reported 0 items. No orders were placed and nothing was entered at checkout.

## Rollback
- **Quickest:** Shopify Admin → Themes → publish backup **166965641314** (state before the card text change) or **166964985954** (state before the whole package).
- **File level:**
  - card text only: push `snippets/als-trio-offer.liquid` from `e94d954`;
  - whole package: push the `09e40d1` versions of the 21 changed files, and delete the 7 new ones.

## Not done here (each needs separate approval)
- Judge.me publication: the embed, the with-reviews `product.json`, and moderation.
- FAQ page creation and its menu link.
- Shipping policy publication.
- Duplicate pages.
- The theme library is at 20/20 again. Free a slot, with approval, before the next deploy.
