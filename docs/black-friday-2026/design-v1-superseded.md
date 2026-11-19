# Black Friday 2026: The Noir Accord

**Status:** built and tested on the development theme 166458294370. **Not live. Not committed.**
**Campaign:** Monday 23 to Friday 27 November 2026, Lebanon time.
- **Starts:** 2026-11-23 00:00 Beirut (22:00 UTC on the 22nd).
- **Gone:** 2026-11-28 00:00 Beirut.

**Review link (dev only):** `https://al-sultancosmetics.com/?preview_theme_id=166458294370&als_bf=preview`
- Add `&als_bf=off` to leave preview.
- To test the real clock gate, use `&als_bf=sim&als_bf_now=2026-11-23T00:00:00%2B02:00`.

Both flags work only on unpublished themes and are ignored on the live theme.

## The concept

A fragrance is described by its notes: top, heart and base. The three Black Friday offers become the three notes of one accord.

| Note | Offer | Vial filled to |
|---|---|---|
| Top | Original Package | 40% |
| Heart | Arabian Perfumes | 20% |
| Base | Refills | 10% |

- Each offer is drawn as a small gold-capped vial whose liquid level is the discount itself. The visitor reads the size of each offer before reading the number.
- **Look:** black lacquer, the site's own gold (`#C8952A` / `#E5B84E`), Cormorant for headings and Jost for labels.
- **Colour note:** the noir is the burgundy-black already used in the hero (`--als-burgundy-deep`), so the campaign is a darker evening edition of the house style.

### Concepts I considered and dropped
- **Wax-sealed invitation that opens:** beautiful once, tiresome on the fifth page view, and heavy on phones.
- **Countdown hero banner:** the kind of banner you asked to avoid. It also needs homepage artwork changes, which require approval.
- **"−40%" chips on every product card:** clutter across 1,167 cards, and they can't be accurate for products that sit in two collections.
- **Spin-to-reveal:** too close to the Wheelio app already on the store, and gimmicky.

## How visitors meet it

1. **The seal (every page).** A 58–64 px black lacquer seal rests bottom-left. Its gold ring of text turns slowly once every 48 s, and three tiny vials show the three levels.
   - **Placement:** bottom-left is the only free corner; WhatsApp, the chat button and Share are all on the right.
   - **Product pages:** the seal rises above the sticky Add to cart bar when that bar slides in.
   - **Open drawers:** the seal hides while the menu or cart drawer is open.
2. **First visit of the day.** About 1.8 s after the page loads, a label slides out of the seal ("Black Friday · until Friday — Three offers, up to 40% off"; on phones "Black Friday — Up to 40% off") and slides back after 6.5 s.
   - **No popup and no overlay:** it doesn't come back for 24 hours.
   - **Phones:** the short phone label is sized so it never reaches the WhatsApp button.
3. **The Noir Accord (on tap).**
   - **Phones:** a bottom sheet rises.
   - **Desktop:** a card unfolds from the seal.
   - **Inside:** the vials fill one after another, and each note links to its collection. Below the notes:
     - **Countdown:** "Closes in 3 days 4 hours".
     - **Close time:** "Friday 27 November, midnight · Beirut time".
     - **Terms:** your terms line.
   - **Closing:** Esc, the ×, or tapping outside closes it.
4. **In context.**
   - **Product pages:** a note under the price says which offer applies to that product ("40% off this piece").
   - **The three campaign collections:** a band above the products, with "All three offers".
   - **Cart drawer and cart page:** one line naming the offers.
5. **Quiet mode (on by default).** During the campaign the theme hides the regular offer messages so they can't contradict Black Friday:
   - the Buy 2 Get 1 and Refill Pair cards and notes;
   - the cart reminders;
   - the two offer items in the top ticker. Only "Delivery all around Lebanon" stays.

   They come back automatically on 28 November.

## Accessibility
- The seal is a real `<button>`. Its accessible name is the label text, and it has `aria-haspopup="dialog"` and `aria-expanded`.
- The accord is a native modal `<dialog>`, so focus stays inside it.
  - Opening it moves focus to the title.
  - Closing it returns focus to the seal.
  - Esc closes it.
- All tap targets are at least 44 px. Text contrast is on near-black.
- `prefers-reduced-motion` stops the ring turning, the glint and the fills.
- **axe-core 4.10 (WCAG 2.1 AA and best practice):** 0 violations in the open accord, the seal, the collection band and the product note.

## Performance
- **Outside the campaign on live:** nothing. The snippet outputs no HTML, CSS or JS unless the switch is on and the date is within a day of the window.
- **During the campaign:**
  - 4.7 KB of inline head code (the gate plus styles for the in-page notes);
  - a 6.4 KB inert `<template>`;
  - `als-black-friday.css` (3.7 KB gzip) and `als-black-friday.js` (2.2 KB gzip), loaded after the page.
  - No images, no new fonts and no libraries.
- **Layout shift:** 0.000 with the campaign on. The page-level class is set in `<head>` before first paint, so the notes are part of the first layout.
- **Animation:** only `transform` and `opacity`.

## Safety and gating
- **Default off:** Theme settings › Black Friday campaign › "Discounts are configured and verified: show the campaign" is off. Nothing shows on live until you switch it on.
- **Date gate:**
  - It's checked on the visitor's clock against fixed instants that include the Beirut offset. The time is not taken from the server, because Shopify caches pages.
  - At midnight on 27/28 November an open page removes the campaign by itself (tested).
  - The server also stops outputting it a day after the end.
- **Gate tests:** `docs/black-friday-2026/gate-test.js` runs the real gate code against 17 cases, and all 17 pass:
  - one second before the start, exactly at the start and the last second of 27 November;
  - midnight on 28 November;
  - a New York visitor;
  - the switch off;
  - preview flags ignored on live.
- **Wording:** the offer wording comes from settings ("Applied automatically in your cart.", "Black Friday offers cannot be combined with other promotions."). Change it if the discounts are set up differently.
- **Not touched:** products, collections, discounts, apps, tracking and `settings_data.json`.

## Verified facts (storefront, read-only, 2026-11-14)
- **Original Package:** 1,167 products. **Refill Bottles:** 632. They share no products.
- **No "Arabian Perfumes" collection exists.** The Arabian brand collections hold 510 products, and some of them overlap the other two offers:

  | Brand | Products in Original Package | Products in Refill Bottles |
  |---|---|---|
  | Al Hambra | 38 | 0 |
  | Noor Stars | 3 | 0 |
  | Assaf | 2 | 0 |
  | Ibraq | 0 | 2 |

  All 58 **Oud Perfume Refills** are inside Refill Bottles.
- **Existing promotions:**
  - **Buy 2 Get 1:** automatic, ID `1421695418466`, Original Package, no combining, no end date.
  - **Refill Pair:** automatic, $2 off two refills.
  - **WELCOME-10** code.
  - **Wheelio** spin codes.
- **Black Friday discounts:** I can't see Shopify Discounts from the storefront, so whether they exist is **not verified**.

## BLOCKED FOR APPROVAL (Admin or business decisions)
1. **Create the three Black Friday discounts** in Shopify Discounts:
   - dated 23 Nov 00:00 to 27 Nov 23:59 (store time zone: check it is Beirut);
   - automatic, so it matches "Applied automatically in your cart";
   - each with no combinations.
2. **Define "Arabian Perfumes":** create the collection, then decide the overlaps:
   - Should the 43 Arabian originals get 40% or 20%?
   - Should the 58 Oud refills get 20% or 10%?

   If two automatic discounts both apply and can't combine, Shopify gives the customer the better one. Confirm in a test cart. Then enter the handle in Theme settings.
3. **Pause Buy 2 Get 1 and Refill Pair** for 23–27 November and resume them on the 28th. Otherwise a customer may get B2G1 instead of 40% off, or the other way round.
4. **WELCOME-10 and Wheelio codes:** confirm they don't combine with the Black Friday discounts.
5. **Verify in a test cart on the 23rd**, then switch the campaign on. I can run the cart checks then; no order would be placed.
6. **Live deployment** (separate approval): a fresh backup, then 9 files.

## Files (branch `feat/black-friday-2026`, uncommitted)

| File | Change |
|---|---|
| `snippets/als-black-friday.liquid` | New: gate, seal, accord template, product, collection and cart notes |
| `assets/als-black-friday.css` | New: seal and accord styles (loaded only during the campaign) |
| `assets/als-black-friday.js` | New: behaviour (loaded only during the campaign) |
| `config/settings_schema.json` | New "Black Friday campaign" settings group, off by default |
| `layout/theme.liquid` | Renders the head gate and the body template |
| `sections/main-product.liquid` | Product note under the price |
| `sections/main-collection-product-grid.liquid` | Collection band |
| `snippets/cart-drawer.liquid` | Cart line |
| `sections/main-cart-footer.liquid` | Cart line |

## Screenshots (`screens/`, real renders of the dev theme in preview mode)
- **Phone, 390 × 844:**
  - first-visit peek;
  - resting seal;
  - the open accord;
  - collection band;
  - product note;
  - cart drawer.
- **Desktop, 1440 × 900:**
  - first-visit peek;
  - the open accord;
  - collection band;
  - product note.
- **About the preview renders:**
  - They show a "Preview… Not live" strip inside the accord, which never appears on live.
  - The countdown reads "13 days 7 hours" because the shots were taken on 14 November.
  - The Arabian note has no link yet because no collection exists.
