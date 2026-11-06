# Live deployment manifest: November improvements, *without* Judge.me (prepared 2026-11-05)

**Status:** **deployed on 2026-11-06** (backup 166964985954), see `deploy-live-2026-11-06.md`. Judge.me publication is a **separate, later decision**.

## What goes live
28 theme files from branch `feat/original-package-offer`. One exception: `templates/product.json` is taken from **`deploy/live-no-reviews/templates/product.json`**, the same template with the Judge.me star badge and reviews section removed.

| Group | Files |
|---|---|
| Offer clarity and the card | `sections/header-group.json`, `snippets/als-trio-offer.liquid`, `assets/als-trio-offer.css`, `sections/main-collection-product-grid.liquid` |
| Trust copy | `templates/page.aboutus.json`, `sections/custom-store-features.liquid`, `snippets/product-premium-micro-trust.liquid` |
| Default Title and hero | `snippets/product-variant-picker.liquid`, `snippets/cart-drawer.liquid`, `sections/main-cart-items.liquid`, `sections/cart-notification-product.liquid`, `sections/luxury-hero-slider.liquid` |
| Cart offers and the product-page note | `snippets/als-cart-offers.liquid`, `assets/cart-premium.css`, `sections/main-cart-footer.liquid`, `sections/main-product.liquid` |
| Contrast, stability and SEO | `assets/als-boutique.css`, `assets/als-pdp.css`, `assets/global.js`, `layout/theme.liquid` |
| Round 2 | `sections/footer.liquid`, `sections/custom-map.liquid`, `snippets/perfume-builder.liquid`, `sections/als-faq.liquid`, `assets/als-faq.css`, `templates/page.faq.json` |
| Reviews, inert on live | `assets/als-reviews.css` (only loads when a reviews block is present, so it never loads on live), `templates/product.json` (**no-reviews variant**) |

## What stays off on live
- **Judge.me app embed:** not enabled. Live has never had it, and the live `settings_data.json` isn't touched.
- **Product template:** no Judge.me badge or reviews section.
- **Verified on dev** with the no-reviews variant pushed temporarily, then restored:
  - 0 badges, 0 widgets, 0 stars, no reviews stylesheet;
  - the offer note, sizes and Add to Cart all work;
  - no horizontal overflow;
  - fast-fling CLS 0.000–0.042.

## Conflict check against the live theme (read-only, 2026-11-05)
- **27 of 28 files:** the live file is identical to our starting point (`09e40d1`), or the file is new.
- **`sections/header-group.json`:** differs from `09e40d1` *by design*, because it was synced from live before editing. A structured comparison with live today shows **only** our intended change: 3 countdown items replaced by the permanent offer link. Nothing else changed.

**Repeat this check right before deploying.** Stop if any file changed on live in the meantime.

## Deploy steps (together, when you approve)
1. **Free one theme slot** (the library is at 20/20). Deleting a theme needs your approval and its **exact ID**.
2. **Back up the live theme.**
   - Duplicate it.
   - Check the copy's file count and spot-check key files.
   - Record its ID.
3. **Re-run the conflict check** above.
4. **Copy the no-reviews template into place**, then push with `--only`, file by file, to live theme `143709175906`.
   - Copy the no-reviews product template into the working copy temporarily, or push it from `deploy/live-no-reviews` with `--path`.
   - Never push the owner's files: `config/settings_data.json`, `sections/main-page.liquid`, `sections/newsletter.liquid`, `snippets/header-drawer.liquid`, `snippets/header-dropdown-menu.liquid`.
5. **Run the live regression** at 390 and 1350 px:
   - home and ticker, collections and the offer card;
   - a product page (no Default Title, the note, no stars);
   - the cart reminders;
   - the footer links, the About page, the Contact map, and the perfume builder.
6. **Record the deploy and backup ID** in docs, then commit and push.

## Admin steps after the theme deploy (each needs your approval; not part of the theme push)
- **FAQ page:** create a page with template `faq` and add it to the footer menu.
- **Shipping policy:** publish it once the [TO CONFIRM] items are filled in.
- **Unpublish or redirect the duplicate pages.**

## Later and separate: Judge.me publication
- **To publish:** enable the Judge.me embed in the live theme editor, and push the repo's `templates/product.json` (the version *with* reviews).
- **Before that, decide on:**
  - the moderation and replies, see `low-reviews-moderation-audit.md`;
  - the reminder settings;
  - the permission request.
