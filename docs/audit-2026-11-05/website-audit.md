# Al Sultan Cosmetics — Original Package offer card and website audit (2026-11-05)

## Part 1 — Original Package "Buy 2, get 1 free" card (dev theme only)

**Status:** live is untouched.
- Committed `a9249b3` on `feat/original-package-offer` and pushed to GitHub.
- Pushed to the development theme (166458294370) only.
- Preview: `https://s0fxf8-rf.myshopify.com/collections/original-package?preview_theme_id=166458294370`

### Discount rules: how they were confirmed
Shopify admin wasn't reachable from my browsers, so I tested the live automatic discount with real carts: no orders, no codes, carts cleared afterwards. 16 carts in total.

| Cart | Result |
|---|---|
| 3 different items, $10 + $35 + $95 | $10 off. **The lowest-priced item is free.** Discount title "Buy 2 Get 1". |
| Same perfume ×3 | One unit free |
| 2 items | No discount |
| 2 Original Package items + 1 refill | No discount: **refills don't count** |
| 4 items | One item free |
| 6 items | **Still only one free item**, so the discount applies once per order |
| Gift set + 2 perfumes | Applies (gift sets in the collection count) |
| Body mist + 2 perfumes | Applies |
| 8 random three-item carts from across the 1,167-product collection | 8/8: the lowest-priced item was free |

**Claims the copy can safely make:**
- automatic;
- mix and match;
- any three items from the collection;
- the lowest-priced item is free;
- one free item per order.

### Shopify Admin confirmation (read-only, 2026-11-05)
Discounts → **Buy 2 Get 1** (Active, Automatic, Buy X get Y, product discount, used 620 times). Nothing was edited.
- **Customer buys:** minimum quantity 2, any items from the collection **Original Package** (1,171 products).
- **Customer gets:** quantity 1, any items from **Original Package**, value **Free**. **Maximum uses per order: 1.**
- **Eligibility:** all customers; POS excluded.
- **Combinations:** none. It **won't combine with other product, order or shipping discounts**, so it can't stack with Refill Pair, WELCOME-10 or Wheelio codes.
- **Schedule:** active from Jun 28, **no end date**. The ticker's repeating 5-day countdown therefore isn't tied to a real end date (audit item 3).

The card copy matches this configuration. It doesn't mention the no-combination rule. Optional fine-print addition, if the owner wants it: "Can't be combined with other offers."

**Deploy readiness (checked 2026-11-05):**
- Live `sections/main-collection-product-grid.liquid` equals the parent commit, so there's no conflict.
- `als-trio-offer.*` doesn't exist on live yet.
- **Blocker:** the theme library is 20/20, so a backup slot must be freed first. That needs explicit approval.

### What was built
| File | Change |
|---|---|
| `snippets/als-trio-offer.liquid` | New card. Eyebrow "The Original Package Offer". Title "Buy 2, *get 1 free*". Note: "Mix & match any three items from this collection. The lowest-priced one is free, applied automatically in your cart." Fine print: "One free item per order". |
| `assets/als-trio-offer.css` | Warm ivory card with gold-foil hairlines, which reads like the sealed box of an original perfume. It contrasts with the burgundy Refill card. A "2 + 1 free" emblem (two gold boxes and a burgundy "Free" box) reveals once. On phones the emblem stacks above the text. Small gold text uses the deeper antique gold (#8a6220) for contrast. |
| `sections/main-collection-product-grid.liquid` | Renders the card only when `collection.handle == 'original-package'`. The Refill condition is unchanged. |

**Reuse:** the card reuses the Refill card's layout, rise and light-sweep (`als-refill-offer.css`, not modified).

**No CTA:** the card sits on the collection it promotes, so a button would only loop back to the same page.

### Tests (dev theme)
| Check | 320 | 375 | 390 | 430 | 768 | 1350 |
|---|---|---|---|---|---|---|
| Card renders, correct title | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Page horizontal overflow | 0 | 0 | 0 | 0 | 0 | 0 |
| axe WCAG A/AA on card | 0 | 0 | 0 | 0 | 0 | 0 |
| Product cards (32), filters, sort present | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Page errors | 0 | 0 | 0 | 0 | 0 | 0 |

**Other collections:**
- Refill Bottles and Oud Refills: Refill card still renders, same box (357×172 at 390 px, 1210×148 at 1350 px), same background, same title. No trio card.
- Men: neither card.

**Reduced motion:** card, emblem and sheen animations are all off.

**Screenshots:**
- `original-package-offer-390.png`
- `original-package-offer-1350.png`
- `refill-offer-unchanged-390.png`

**To deploy (after approval):** use `docs/tools/deploy.sh` with these 3 files.
- `sections/main-collection-product-grid.liquid` on live currently equals the parent commit.
- A theme slot is needed for the backup: the library was last reported at 20/20.

---

## Part 2 — Website audit

### Method and limits
**Evidence collected:**
- **Live crawl** (2026-11-05) of 20 URLs at 390 px (Pixel 7 profile) and 10 URLs at 1350 px.
  - Lab metrics under 4× CPU throttling: LCP, CLS on load and while scrolling, long-task time, bytes, requests.
  - axe-core WCAG A/AA.
  - SEO tags, image sizing and tap targets.
  - Full-page screenshots of key pages.
- **Code review** of the theme: earlier phases, plus Liquid and JS for the items below.
- **Live cart tests** for discounts.
- **Earlier phase reports** (7.1 third-party, 9 SEO/a11y, 10 Lighthouse).

**Not verified:**
- Real-user Core Web Vitals: Shopify admin's Web performance report and the PageSpeed field data weren't accessible.
- Shopify admin settings: discounts, shipping, apps.
- The Shopify checkout itself, which is bot-protected and wasn't automated.
- Customer-account pages after sign-in.
- Real iPhone/Android hardware: emulation only.

**Lighthouse:** not re-run today; the local Lighthouse install is damaged. Latest numbers, live mobile, 2026-10-27, n=3 medians:
- Home 34, Men 38, Refill 44, product page 33.
- LCP 4.3–7.3 s; TBT 3.7–3.9 s; CLS ≈ 0.

### Ratings (evidence-based)
| Area | Score | Why |
|---|---|---|
| **Overall** | **7 / 10** | **Strong:** a distinctive, coherent luxury design system on home, collections and product pages; working promotions; no overflow; good keyboard and focus work. **Held back by:** trust contradictions on content pages, third-party speed cost, and a few visible product-page defects. |
| **Mobile UX** | **7.5 / 10** | **Good:** 44 px targets, clean 2-column grid with filters and sort, sticky add-to-cart, rails, WhatsApp. **Weak:** a blurry hero (750 px source), "Size: Default Title" on ~98% of original-perfume product pages, off-brand About and newsletter blocks, Contact heading overlapping its banner, a long marquee ticker. |
| **Desktop UX** | **7.5 / 10** | Same strengths; the 4-column grid and product page compose well. The same content issues apply. |
| **Performance** | **4 / 10** | Lighthouse mobile 33–44. About 11 s of long-task time at 4× CPU on home. Home transfers 2.3 MB, 1.4 MB of it JS. 16–21 third-party hosts on every page. Product-page main image appears at about 4 s (mobile) and about 9 s (desktop) in the lab. Theme work alone can't fix this: third-party scripts take about 5.5 s of main thread versus about 0.7 s for the theme. |
| **Conversion readiness** | **6 / 10** | **Good:** offers are clear and automatic, the cart shows discounts, WhatsApp help, sticky add-to-cart. **Missing:** no visible product reviews, a recurring countdown that resets every 5 days, About-page promises that contradict policy, no shipping policy or FAQ, no "add one more for a free item" nudge. |

### Genuine problems (prioritised)
| # | Issue | Page or component | Recommendation | Benefit | Priority | Effort | Where |
|---|---|---|---|---|---|---|---|
| 1 | The About Us page promises "14-Day Returns", "Free Shipping — capped at $39 per order" and "Security Payments — up to 12 months installments". The refund policy says returns only for defective, damaged or wrong items within 2 days, and personal-care products are non-returnable. Nothing supports instalments. These look like template leftovers. | `/pages/about-us` (feature blocks) | Replace them with true statements, e.g. "Authentic brands", "Delivery across Lebanon", "WhatsApp support", "Damaged or wrong item? Tell us within 2 days". Or remove the block. | Avoids disputes and chargebacks, and protects credibility. | **Critical** | XS | Shopify Admin (theme editor content) |
| 2 | Delivery claims conflict: "Worldwide shipping" on product pages, while checkout ships only to Lebanon. No shipping policy page (`/policies/shipping-policy` returns 404). "Security Payments" typo. | PDP trust strip and assurance tile, About page, policies | The owner confirms Lebanon-only or international-via-WhatsApp. Then fix the wording and publish a shipping policy: delivery areas, times, fees, cash on delivery. | Trust at the decision point, and fewer pre-sale WhatsApp questions. | **Critical** | S | Admin (policies) + theme snippet text |
| 3 | The Buy 2 Get 1 countdown restarts automatically every 5 days (fixed cycle since 2026-09-28), so it never really ends. | Announcement ticker (`header-group` custom liquid) | Either give the offer a real end date, or remove the timer and keep the offer text. | A perpetual timer is false urgency. It is a consumer-protection risk, and returning customers notice. | **High** | XS | Theme content |
| 4 | "Size: Default Title" pill shown on single-size products: 246 of the first 250 Original Package products. | Product page variant picker | Hide the picker when `product.has_only_default_variant`. | Removes a defect that is visible on nearly every original-perfume product page. | **High** | XS | Theme code |
| 5 | Third-party scripts dominate CPU: TikTok via Omega with no pixel connected, Google tag loaded 3×, OpenAI/Orichi as embed and pixel, Snapchat, Meta, Instafeed's 64 KB on every page, Supachat's duplicate render-blocking CSS. Home TBT 3.7 s. | All pages | Phase 7.1 decision list: remove the empty Omega TikTok pixel, merge the Google tags, decide on OpenAI/Snapchat, replace Instafeed with a native Instagram section, ask Supachat to fix its duplicate CSS. | The biggest speed gain available. Better mobile experience and ad-landing quality. | **High** | M | Third-party / Admin (+ theme for Instagram) |
| 6 | Mobile hero sources are 750 × 1000. That's soft on modern phones, and it's the LCP image. | Home hero slides | Re-upload at 1290 × 1720 from the original design files. Optional: add 1290w/1500w srcset candidates. | A sharp first impression. | **High** | XS (+S) | Admin (+ theme) |
| 7 | Product-page main image is slow to appear: about 4 s on mobile and about 9 s on desktop in the lab at 4× CPU (Lighthouse LCP 7.3 s). | PDP gallery (`image-magnify-lightbox`) | Give the first image `fetchpriority=high` and `loading=eager`, with no reveal/fade on it. Make sure the 713/990 px source isn't upscaled. | Faster perceived load on the page that converts. | **High** | S | Theme code |
| 8 | No product reviews are visible on product pages. The Judge.me widget doesn't render, although Judge.me appeared in the Oct third-party audit. | PDP | Verify the Judge.me install. Enable review-request emails and show real reviews and a star badge. Never seed fake reviews. | Social proof is the strongest missing conversion lever. | **High** | M | Third-party app / Admin (+ theme placement) |
| 9 | Product page jumps when the footer enters view: CLS 0.65 at 4× CPU, with the footer growing 49 px and footer icons collapsing. Not reproduced at normal CPU speed. | PDP footer area | Reserve the footer's final height, and find which script resizes it late. | Stability on slower phones, and the CWV score. | **Medium** | S–M | Theme code |
| 10 | Duplicate and placeholder pages are published and in the sitemap: `/pages/about` vs `/pages/about-us`, `/pages/contact-us` ("ContactUs"), an empty `/pages/valentine-landing-page`, `/pages/search-results-page`, and an empty blog `/blogs/news`. | Pages / SEO | Unpublish or redirect the duplicates (URL redirects), and hide the empty blog. | Cleaner index, no thin content, no confused visitors. | **Medium** | XS | Shopify Admin |
| 11 | Contact page heading and breadcrumb overlap the banner artwork ("LEAVE YOUR Mark" text in the image) on mobile. | `/pages/contact` banner | Use a banner image without baked-in text, or move the heading below the banner on mobile. | A polished contact page. | **Medium** | XS–S | Admin image / theme |
| 12 | The footer e-mail menu item links to `/collections/victorias-secret`. | Footer "Contact Us" menu | Change the link to `mailto:alsultancosmetics4@gmail.com`. | Customers can e-mail you. | **Medium** | XS | Admin (menu) |
| 13 | Gold text on ivory fails contrast: axe flags 16–20 nodes on home and 2 on every page, as low as 1.7–2.4:1. | Eyebrows, "View all…", footer labels | Use #8a6220 (≈4.9:1) for small gold text on light backgrounds. The new offer card already does. | Readability for every shopper, and accessibility compliance. | **Medium** | S | Theme code (brand decision) |
| 14 | `WELCOME-10` wasn't accepted in carts that already had an automatic discount (Refill Pair) in the October cart tests. | Cart / discounts | Confirm in Admin whether WELCOME-10 should combine with automatic offers. If not, say "can't be combined with other offers" where WELCOME-10 is promoted. | New customers aren't surprised when the code fails at checkout. | **Medium** | XS | Shopify Admin (discount combinations), unverified |
| 15 | Perfume builder page: 6 buttons without accessible names, load CLS 0.11 on mobile, LCP about 6.3 s. | `/pages/create-your-own-perfume` | Name the icon buttons and reserve the action-bar and identity heights. | Accessibility and stability of a showcase feature. | **Medium** | S | Theme code |
| 16 | Generic or thin meta: pages reuse the shop description; collections get "Shop Men at Al Sultan Cosmetics: 519 products."; some product titles are 83 characters, starting "Generic / Middle Eastern…". | SEO across templates | Write short descriptions for the top 10 collections and the key pages. Shorten product SEO titles where the vendor is "Generic / Middle Eastern". | Better search snippets and click-through. | **Medium** | M | Admin (SEO fields) |
| 17 | Login page shifts on load (CLS 0.05; the footer moves when the sign-in fonts arrive). Classic accounts. | `/account/login` | Reserve the form height, or move to new customer accounts. | Minor polish. | **Low** | S | Theme / Admin |
| 18 | Contact map iframe has no title. | `/pages/contact` | Add `title="Al Sultan Cosmetics location map"`. | Accessibility. | **Low** | XS | Admin (page content) |

### Optional enhancements (not defects)
| # | Enhancement | Where | Benefit | Priority | Effort | Where |
|---|---|---|---|---|---|---|
| E1 | Cart nudge: "Add 1 more Original Package item, and the lowest-priced is free". Plus "Add 1 more refill to save $2". Based on the real rules confirmed above. | Cart drawer | Raises average order value at the moment of decision. | High | M | Theme code |
| E2 | A quiet Buy 2 Get 1 note on Original Package product pages, matching the Refill note (proposal P2). Copy now verified. | PDP | Offer visibility where people decide. | High | S | Theme code |
| E3 | FAQ page: delivery areas and times, cash on delivery, authenticity, refills vs originals, returns, the perfume builder. | New page + footer link | Answers WhatsApp questions before they're asked, and improves SEO. | Medium | M | Admin page (+ template) |
| E4 | Native Instagram section to replace Instafeed (P6). | Home | Speed, plus on-brand presentation. | Medium | M | Theme code (app removal needs approval) |
| E5 | Brand-styled newsletter, About page and footer (Cormorant headings, gold rules, burgundy button; no black Poppins blocks). | Newsletter, About, footer | Consistency with the premium redesign. | Medium | M | Theme code |
| E6 | Scent-finder entry point: "Not sure? Create your own or take a 3-question finder", linking the builder from collections. | Collections / home | Discovery across 1,100+ products. | Low | M | Theme code |
| E7 | Structured data: `BreadcrumbList` and `CollectionPage`; Organization `sameAs` (Instagram/TikTok). | SEO | Richer search results. | Low | S | Theme code |

### Recommended top five next
1. **Fix the trust contradictions** (#1, #2, #12, the "Security Payments" typo). Mostly Admin and content, under an hour once the delivery facts are confirmed. Highest risk-to-effort ratio.
2. **Third-party decisions from Phase 7.1** (#5). The only route to meaningful Lighthouse and TBT gains.
3. **Product-page quick fixes** (#4, #7, #9): hide "Default Title", prioritise the main image, stop the footer jump. One small theme change set.
4. **Offer conversion** (E1 + E2): cart "add one more" nudges and the product-page Buy 2 Get 1 note, now that the discount rules are verified. Plus decide the countdown (#3).
5. **Real reviews and FAQ / shipping policy** (#8, E3, #2): social proof and answers at the decision point.

**Quick wins alongside these:**
- Re-upload the mobile hero (#6).
- Unpublish the duplicate and empty pages (#10).
- Fix the contact banner (#11).
