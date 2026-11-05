# Website improvements — development results (2026-11-05)

**Status:** everything is on the **development theme only** (166458294370).
- Branch `feat/original-package-offer`, pushed to GitHub.
- **Nothing is live.** No theme was deleted, no page was deleted, and no app, pixel, discount, price, product or policy was changed.

## Phases and commits
| Phase | Commit | What changed |
|---|---|---|
| Offer card | `a9249b3` | Original Package "Buy 2, get 1 free" collection card |
| 1 Offer clarity | `1344ebd` | The ticker's repeating 5-day countdown is replaced by a permanent linked message ("Buy 2, get 1 free — mix & match Original Package"). The card adds the line "Cannot be combined with other offers." |
| 2 Trust copy | `64333c1` | **Product pages:** "Worldwide shipping" → "Delivery across Lebanon"; "Security Payments" → "Secure checkout"; "24/7 Support" → "WhatsApp support". **About Us:** removed "Free Shipping capped at $39", "Up to 12 months installments", "14-Day Returns" and "24/7 Support". Every claim now comes from the checkout config, the refund policy or the published hours. |
| 3 Sizes and images | `e54057f` | **Sizes:** "Default Title" is hidden on the product page, cart drawer, cart page and add-to-cart notification. Real sizes are unchanged. **Hero:** the mobile hero lists 1290w and 1500w sources, so a sharper re-upload is used automatically. |
| 4 Reviews | `41789ab` | Judge.me star badge under the title, and a review widget section, restyled in the house style. The badge is hidden when a product has no reviews. Judge.me adds its own review schema (Product `aggregateRating`). |
| 6 Cart and offers | `6594205` | **Cart reminders** in the drawer and on the cart page, computed from the real cart and the discounts Shopify actually applied. **Original Package product pages** get a Buy 2 Get 1 note. |
| 6 Accessibility | `6f49198` | Small gold labels on ivory use #8a6220 (2.35:1 → about 4.9:1). |
| 6 Stability and SEO | `b08a1e5`, `692eaa0` | **Product page:** "You may also like" starts loading earlier and reserves its height, which stops the footer jump. **SEO:** fuller collection meta description fallback, using verified facts only. |

| Round 2 fixes | `6335a0c`, `fd92340`, and the round-2 commit | **Footer:** the e-mail item opens mail, the phone dials, and the address opens Contact. **Contact map:** accessible title. **Perfume builder:** 6 step buttons named. **FAQ:** a draft template (`page.faq`). Round 2 is detailed at the end of this report. |

**Files to deploy:** 28.
- **The original 22,** listed below.
- **Round 2 adds 6:** `sections/footer.liquid`, `sections/custom-map.liquid`, `snippets/perfume-builder.liquid`, `sections/als-faq.liquid`, `assets/als-faq.css` and `templates/page.faq.json`.
- **FAQ template:** inert until a page uses it.
- **CSS:** `assets/als-boutique.css`, `als-pdp.css`, `als-reviews.css`, `als-trio-offer.css`, `cart-premium.css`
- **JS:** `assets/global.js`
- **Layout:** `layout/theme.liquid`
- **Sections:** `sections/cart-notification-product.liquid`, `custom-store-features.liquid`, `header-group.json`, `luxury-hero-slider.liquid`, `main-cart-footer.liquid`, `main-cart-items.liquid`, `main-collection-product-grid.liquid`, `main-product.liquid`
- **Snippets:** `snippets/als-cart-offers.liquid`, `als-trio-offer.liquid`, `cart-drawer.liquid`, `product-premium-micro-trust.liquid`, `product-variant-picker.liquid`
- **Templates:** `templates/page.aboutus.json`, `templates/product.json`

**Extra live step:** turn on the **Judge.me** app embed in the **live** theme's editor. It was switched on in the dev editor only; `settings_data.json` isn't committed. Without it, the review blocks render nothing.

## Verification (dev theme)
**Cart offer reminders**, checked against Shopify's own discount result in 9 real carts (no orders):

| Cart | Shopify applied | Reminder shown |
|---|---|---|
| 1 original | — | Add 2 more Original Package items and the lowest-priced is free |
| 2 originals | — | Add 1 more… |
| 3 originals | Buy 2 Get 1 (−$35) | Buy 2, get 1 free applied |
| 1 refill | — | Add 1 more refill to save $2 on the pair |
| 2 refills | Refill Pair (−$2) | Refill Pair applied |
| 3 refills | Refill Pair (−$2) | Add 1 more refill… |
| 1 original + 1 refill | — | Both nudges + "Offers can't be combined. Your cart keeps the larger saving." |
| 3 originals + 1 refill | Buy 2 Get 1 | Applied, plus the no-combination note |
| 2 originals + 2 refills | Refill Pair | "Add 1 more original" + "Refill Pair applied" + the note |

**Regression at 390 and 1350 px:**

*Home and navigation*
- Hero, ticker (permanent offer, no countdown), rails and rail links.
- Newsletter form and WhatsApp.
- Mobile menu (open, 50 links, Escape closes) and desktop navigation.
- Predictive search: 11 results (dior).

*Collections*
- Original Package: offer card, 32 cards, filters, sort and more.
- Price sort ascending works.
- The Refill card is unchanged.

*Product pages*
- A multi-size refill product switches variants (100/50/30 ml) and keeps its Refill note.
- An original product shows no "Default Title", has the offer note and the star badge.
- The zoom viewer opens, the sticky add-to-cart bar appears, and the Judge.me widget renders.

*Cart*
- The drawer opens; quantity changes re-render the reminder.
- The checkout handoff reaches `/checkouts/cn/…`, checked on mobile and on desktop. Desktop was checked in the in-app browser, because Shopify's bot check blocks automated desktop cart requests.

*Layout and errors*
- No horizontal overflow at 320/375/390/430/768/820/1024/1350 on home, collection, both product pages, About and cart.
- No theme script errors. The only errors were HTTP 429 rate-limit responses from the rapid test session.

## Before / after (lab, dev theme, 390 px, 4× CPU, n=3, medians)
| Page | LCP | Long-task time (TBT-like) | Load CLS | Fast-fling CLS* | JS transferred |
|---|---|---|---|---|---|
| Product (Sauvage) | 4.8 → 2.9 s | 10.2 → 7.3 s | 0.010 → 0.006 | **0.65–0.75 → ≤ 0.14** | 1.49 → 1.71 MB† |
| Product (Musk, refill) | 4.7 → 3.7 s | 10.3 → 8.1 s | 0.008 → 0.008 | **0.66 → ≤ 0.14** | (cached) |
| Home | 3.6 → 3.1 s | 11.3 → 7.8 s | 0.003 → 0.007 | 0.05 → 0.05 | — |
| Original Package | 3.8 → 2.6 s | 9.5 → 6.3 s | 0.007 → 0.007 | 0.007 → 0.007 | — |

\* **Fast-fling CLS:** load, then jump 600 px every 90 ms to the bottom. After the fix it's 0.003–0.09 at normal CPU and ≤ 0.14 at 4× CPU. What remains comes from the Judge.me widget's own layout as it initialises.

† **Judge.me cost:** about +220 KB of JavaScript and about 50 extra requests on product pages. That's the price of showing reviews.

**How to read the timings:** the LCP and long-task reductions are consistent but **within this machine's run-to-run noise**, and third parties dominate both. They aren't claimed as proven gains (rule 13). The **stability fix is a real, repeatable improvement.**

**Lighthouse:** not re-run, because the local install is damaged. **Real-user Core Web Vitals:** not accessible.

**Accessibility:** axe colour-contrast findings on home fell from 24 to 16. The remainder are deliberate motion states (faded rail cards, "Why Al Sultan" focus), app widgets (WhatsApp 3.55:1) and the decorative "Est. 1996" mark.

## Investigated, not changed
**Third-party scripts** (no tracking disabled):

| Item | Finding | Who can fix |
|---|---|---|
| Google tag | `gtag/js` loads **3×** on every page, configuring G-2G5TV8PRF3 and GT-WP5SQVNF. Not from theme code; it comes from the Google & YouTube channel and/or the TiXel Multi Pixels app. | Owner: keep one source of each tag (Admin → apps / channels) |
| Supachat (WhatsApp) | Its stylesheet loads twice, render-blocking. Only one app embed is enabled. | Vendor |
| Instafeed | 64 KB of JS on every page, plus CSS on home. | Owner decision (replace with a native Instagram section) |
| TikTok | The hard-coded pixel D3NPMN3C77U1STIOIQ30 is active and already deferred to after load. Kept. | — |
| Cormorant from Google Fonts | The perfume CTA (homepage) and the builder load Cormorant from Google Fonts, although the theme self-hosts the same font at 300–600. Removing those 3 lines saves a render-blocking request. Not edited: perfume-builder files. | Perfume-builder owner |

## Needs your approval (Shopify Admin or business decisions)
1. **Judge.me reviews**
   - **The data:** 115 reviews, **3.58★** over 12 months, and **2.57★ over the last 30 days**. The recent ones are mostly 1-star "doesn't smell like the original" complaints. Showing stars will surface these.
   - **Already set up in the app:** auto-publish is on. The app has already sent 2,491 review requests, which is the app's own setting; I sent none.
   - **Waiting on you:** Judge.me asks for an extra permission ("read fulfillment orders"). Not granted.
2. **Footer e-mail link:** the "get in touch" menu item points to `/collections/victorias-secret`. Change it to `mailto:alsultancosmetics4@gmail.com`. Menus are store-wide, so this edit would go live immediately.
3. **Duplicate and empty pages:** `/pages/about`, `/pages/contact-us`, `/pages/valentine-landing-page`, `/pages/search-results-page` and the empty `/blogs/news` are published and indexed. Unpublish or redirect them.
4. **Shipping policy:** the store has none (404). It needs the real delivery areas, times, fees and payment-on-delivery rules, which are business facts.
5. **FAQ page:** delivery, cash on delivery, refills vs originals, returns, the builder.
6. **Contact map:** add `title="Al Sultan Cosmetics location map"` to the map embed in the Contact page content.
7. **Mobile hero:** re-upload both mobile slides at 1290 × 1720. They're 750 × 1000 now; the theme is ready to use the larger files.
8. **Product SEO titles:** shorten the "Generic / Middle Eastern …" ones (product data).
9. **Perfume builder:** its page has 6 icon buttons without accessible names, plus the duplicate Google Fonts request above. Both are for the builder's owner or session.

## Remaining known issues
- Judge.me's widget shifts about 77 px as it initialises (included in the fast-fling CLS above).
- The login page shifts slightly when Shop sign-in loads (CLS about 0.05).
- The Instafeed image has no alt text (app).

## Screenshots (`dev-results/`)
| File | Shows |
|---|---|
| `00-before-live-pdp-390.png` | Live product page today, for comparison |
| `01-offer-card-390.png`, `02-offer-card-1350.png` | Offer card with the new fine print |
| `03-about-promises-390.png` | Corrected About promises |
| `04-pdp-no-default-title-stars-390.png` | Product page without "Default Title", with stars and the offer note |
| `05-reviews-widget-390.png` | Brand-styled reviews |
| `06-cart-drawer-offer-applied-390.png`, `07-cart-page-add-one-more-390.png` | Cart reminders |

## Round 2 (2026-11-05, dev theme only)
**Footer contact links** (`sections/footer.liquid`)
- **The problem:** the Contact Us menu's e-mail item opened `/collections/victorias-secret`, and the phone and address items were dead `#` links.
- **The fix:** the theme now links an e-mail title to `mailto:`, a "+…" phone title to `tel:`, and a `#` address to `/pages/contact`.
- **No Admin change:** the menu was left untouched.
- **Verified on dev:** `mailto:alsultancosmetics4@gmail.com` and `tel:+96176969882` are rendered; the other footer links are unchanged.

**Contact map** (`sections/custom-map.liquid`): the Google map iframe gets a descriptive `title` when the pasted embed has none. Verified in the dev HTML.

**Perfume builder** (`snippets/perfume-builder.liquid`)
- **The problem:** the 6 progress buttons had no accessible name on phones, where the labels are hidden.
- **The fix:** each now has `aria-label="Step N of 6: <label>"`.
- **Checks:**
  - axe `button-name`: 6 → 0.
  - Step navigation still advances, with no page errors.
  - The base file matched live before editing.
  - Visuals and the V2 scene are unchanged.

**FAQ draft** (`sections/als-faq.liquid`, `assets/als-faq.css`, `templates/page.faq.json`)
- **What it is:** a brand-styled accordion (native `<details>`) with `FAQPage` structured data and 10 answers, each restating a verified rule (checkout, Refund & Exchange Policy, discounts, Contact page).
- **Preview:** `/pages/contact?view=faq&preview_theme_id=166458294370`.
- **Checks at 390 and 1350 px:** no overflow, a single H1, and the JSON-LD parses with 10 questions.
- **Screenshots:** `dev-results/08-faq-draft-390.png`, `09-faq-draft-1350.png`.
- **Going live:** create a page in Admin with template `faq`, then add it to the footer menu. Both are Admin changes that need your approval.

**Drafts and analysis**
- `shipping-policy-draft.md`: verified facts with [TO CONFIRM] placeholders.
- `reviews-analysis.md`: all 115 reviews.
- `third-party-scripts.md`: exact sources of the duplicate scripts.
